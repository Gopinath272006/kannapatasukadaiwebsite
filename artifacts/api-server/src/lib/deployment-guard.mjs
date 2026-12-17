import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));

function resolveServerEnvPath() {
  const candidates = [
    path.resolve(process.cwd(), "artifacts", "api-server", ".env"),
    path.resolve(process.cwd(), ".env"),
    path.resolve(MODULE_DIR, "../../../..", "artifacts", "api-server", ".env"),
    path.resolve(MODULE_DIR, "..", ".env"),
    path.resolve(MODULE_DIR, "../..", ".env"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return candidates[0];
}

function readHostMachineId() {
  const envId = (process.env.DEPLOYMENT_MACHINE_ID || "").trim();
  if (envId) return envId;
  for (const p of ["/etc/machine-id", "/var/lib/dbus/machine-id"]) {
    try {
      if (fs.existsSync(p)) {
        const val = fs.readFileSync(p, "utf8").trim();
        if (val) return val;
      }
    } catch {
      // Ignore unreadable system machine-id file
    }
  }
  return os.hostname();
}

export const UNAUTHORIZED_TERMINAL_LINES = [
  "[ERROR] Application initialization failed.",
  "[ERROR] Environment authorization unsuccessful.",
  "[ERROR] This application instance is not authorized.",
  "Process terminated.",
];

const TOKEN_ISSUER = "eclat-private-license-authority";
const CLOCK_SKEW_SECONDS = 30;
const REFRESH_BUFFER_SECONDS = 30;
const DEFAULT_INTROSPECT_CACHE_MS = 5000;
const REQUEST_TIMEOUT_MS = 4500;

let cachedGrant = null; // { token, claims, verifiedAtMs }
let lastIntrospectMs = 0;

function base64UrlDecode(input) {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, "base64");
}

function normalizePemPublicKey(rawKey) {
  if (!rawKey) return "";
  const trimmed = rawKey.trim().replace(/\\n/g, "\n");
  if (trimmed.includes("BEGIN PUBLIC KEY")) {
    return trimmed;
  }
  const wrapped = trimmed.match(/.{1,64}/g)?.join("\n") || trimmed;
  return `-----BEGIN PUBLIC KEY-----\n${wrapped}\n-----END PUBLIC KEY-----`;
}

export function loadServerEnv() {
  const envPath = (process.env.SERVER_ENV_FILE || "").trim() || resolveServerEnvPath();
  if (!fs.existsSync(envPath)) return;
  try {
    const content = fs.readFileSync(envPath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIdx = line.indexOf("=");
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      if (!key || key.startsWith("VITE_")) continue;
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore unreadable optional server env file; process.env remains authoritative.
  }
}

export function computeServerFingerprint(overrides = {}) {
  const instanceId = overrides.instanceId ?? process.env.LICENSE_INSTANCE_ID ?? "";
  const origin = overrides.deploymentOrigin ?? process.env.DEPLOYMENT_ORIGIN ?? "";
  const machineId = overrides.machineId ?? readHostMachineId();
  const material = [
    machineId,
    os.platform(),
    os.arch(),
    instanceId,
    origin,
  ].join("|");
  return crypto.createHash("sha256").update(material).digest("hex");
}

function readLicenseConfig() {
  loadServerEnv();
  const serverUrl = (process.env.LICENSE_SERVER_URL || "").trim().replace(/\/+$/, "");
  const instanceId = (process.env.LICENSE_INSTANCE_ID || "").trim();
  const instanceSecret = (process.env.LICENSE_INSTANCE_SECRET || "").trim();
  const publicKeyPem = normalizePemPublicKey(process.env.LICENSE_PUBLIC_KEY || "");
  const deploymentOrigin = (process.env.DEPLOYMENT_ORIGIN || "").trim();
  const environment = (process.env.NODE_ENV || "development").trim();

  if (!serverUrl || !instanceId || !instanceSecret || !publicKeyPem) {
    return null;
  }
  if (environment === "production" && !deploymentOrigin) {
    return null;
  }

  return {
    serverUrl,
    instanceId,
    instanceSecret,
    publicKeyPem,
    deploymentOrigin,
    environment,
  };
}

function signInstanceProof(secret, fields) {
  const canonical = fields.join("|");
  return crypto.createHmac("sha256", secret).update(canonical).digest("hex");
}

export function verifyTokenSignatureAndClaims(token, expected) {
  if (!token || typeof token !== "string") {
    return { valid: false, reason: "missing_token" };
  }
  const parts = token.split(".");
  if (parts.length !== 2) {
    return { valid: false, reason: "malformed_token" };
  }
  const [payloadB64, signatureB64] = parts;
  if (!payloadB64 || !signatureB64) {
    return { valid: false, reason: "malformed_token" };
  }

  let publicKey;
  try {
    publicKey = crypto.createPublicKey(expected.publicKeyPem);
  } catch {
    return { valid: false, reason: "invalid_public_key" };
  }

  let signatureValid = false;
  try {
    const signature = base64UrlDecode(signatureB64);
    signatureValid = crypto.verify(null, Buffer.from(payloadB64, "utf8"), publicKey, signature);
  } catch {
    signatureValid = false;
  }
  if (!signatureValid) {
    return { valid: false, reason: "invalid_signature" };
  }

  let claims;
  try {
    claims = JSON.parse(base64UrlDecode(payloadB64).toString("utf8"));
  } catch {
    return { valid: false, reason: "invalid_claims" };
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (claims.iss !== TOKEN_ISSUER) {
    return { valid: false, reason: "invalid_issuer" };
  }
  if (!claims.sub || claims.sub !== expected.instanceId) {
    return { valid: false, reason: "instance_mismatch" };
  }
  if (typeof claims.exp !== "number" || claims.exp <= nowSec) {
    return { valid: false, reason: "token_expired" };
  }
  if (typeof claims.iat !== "number" || claims.iat > nowSec + CLOCK_SKEW_SECONDS) {
    return { valid: false, reason: "token_not_yet_valid" };
  }
  if (expected.deploymentOrigin && claims.origin !== expected.deploymentOrigin) {
    return { valid: false, reason: "origin_mismatch" };
  }
  if (!claims.cnf || claims.cnf.fpt !== expected.serverFingerprint) {
    return { valid: false, reason: "fingerprint_mismatch" };
  }
  if (claims.env && expected.environment && claims.env !== expected.environment) {
    return { valid: false, reason: "environment_mismatch" };
  }

  return { valid: true, claims };
}

async function postJson(url, body) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const text = await res.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { ok: res.ok, status: res.status, data: json };
  } finally {
    clearTimeout(timer);
  }
}

async function requestFreshGrant(config, serverFingerprint) {
  const timestamp = Date.now();
  const nonce = crypto.randomBytes(16).toString("hex");
  const proof = signInstanceProof(config.instanceSecret, [
    "v1",
    "authorize",
    config.instanceId,
    String(timestamp),
    nonce,
    config.environment,
    config.deploymentOrigin,
    serverFingerprint,
  ]);

  const response = await postJson(`${config.serverUrl}/v1/license/authorize`, {
    instanceId: config.instanceId,
    timestamp,
    nonce,
    environment: config.environment,
    deploymentOrigin: config.deploymentOrigin,
    serverFingerprint,
    proof,
  });

  if (!response.ok || !response.data?.token) {
    return {
      authorized: false,
      reason: response.data?.reason || "authorization_denied",
    };
  }

  const verified = verifyTokenSignatureAndClaims(response.data.token, {
    publicKeyPem: config.publicKeyPem,
    instanceId: config.instanceId,
    deploymentOrigin: config.deploymentOrigin,
    serverFingerprint,
    environment: config.environment,
  });

  if (!verified.valid) {
    return { authorized: false, reason: verified.reason };
  }

  return {
    authorized: true,
    token: response.data.token,
    claims: verified.claims,
    verifiedAtMs: Date.now(),
  };
}

async function introspectGrant(config, serverFingerprint, grant) {
  const timestamp = Date.now();
  const nonce = crypto.randomBytes(16).toString("hex");
  const jti = grant.claims?.jti || "";
  const proof = signInstanceProof(config.instanceSecret, [
    "v1",
    "introspect",
    config.instanceId,
    String(timestamp),
    nonce,
    jti,
    serverFingerprint,
  ]);

  const response = await postJson(`${config.serverUrl}/v1/license/introspect`, {
    instanceId: config.instanceId,
    timestamp,
    nonce,
    jti,
    token: grant.token,
    serverFingerprint,
    proof,
  });

  if (!response.ok || response.data?.active !== true) {
    return {
      active: false,
      reason: response.data?.reason || "license_inactive",
    };
  }

  return { active: true };
}

export function clearAuthorizationCache() {
  cachedGrant = null;
  lastIntrospectMs = 0;
}

export async function verifyExternalLicenseToken(token, options = {}) {
  const config = readLicenseConfig();
  if (!config) {
    return { authorized: false, reason: "missing_configuration" };
  }
  const serverFingerprint = computeServerFingerprint({
    instanceId: config.instanceId,
    deploymentOrigin: config.deploymentOrigin,
    machineId: options.machineId,
  });
  const verified = verifyTokenSignatureAndClaims(token, {
    publicKeyPem: config.publicKeyPem,
    instanceId: config.instanceId,
    deploymentOrigin: config.deploymentOrigin,
    serverFingerprint,
    environment: config.environment,
  });
  if (!verified.valid) {
    return { authorized: false, reason: verified.reason };
  }
  try {
    const status = await introspectGrant(config, serverFingerprint, {
      token,
      claims: verified.claims,
    });
    if (!status.active) {
      return { authorized: false, reason: status.reason };
    }
    return { authorized: true, claims: verified.claims };
  } catch {
    return { authorized: false, reason: "license_server_unreachable" };
  }
}

export async function ensureAuthorizedRuntime(options = {}) {
  const config = readLicenseConfig();
  if (!config) {
    cachedGrant = null;
    return { authorized: false, reason: "missing_configuration" };
  }

  const serverFingerprint = computeServerFingerprint({
    instanceId: config.instanceId,
    deploymentOrigin: config.deploymentOrigin,
  });

  const nowSec = Math.floor(Date.now() / 1000);
  const rawCacheMs = process.env.LICENSE_INTROSPECT_CACHE_MS;
  const introspectCacheMs =
    rawCacheMs !== undefined && Number.isFinite(Number(rawCacheMs))
      ? Math.max(0, Number(rawCacheMs))
      : DEFAULT_INTROSPECT_CACHE_MS;

  if (cachedGrant) {
    const localCheck = verifyTokenSignatureAndClaims(cachedGrant.token, {
      publicKeyPem: config.publicKeyPem,
      instanceId: config.instanceId,
      deploymentOrigin: config.deploymentOrigin,
      serverFingerprint,
      environment: config.environment,
    });

    if (!localCheck.valid || cachedGrant.claims.exp - nowSec <= REFRESH_BUFFER_SECONDS) {
      cachedGrant = null;
    }
  }

  if (!cachedGrant) {
    try {
      const fresh = await requestFreshGrant(config, serverFingerprint);
      if (!fresh.authorized) {
        cachedGrant = null;
        return { authorized: false, reason: fresh.reason };
      }
      cachedGrant = {
        token: fresh.token,
        claims: fresh.claims,
        verifiedAtMs: fresh.verifiedAtMs,
      };
      lastIntrospectMs = Date.now();
      return { authorized: true, claims: fresh.claims };
    } catch {
      cachedGrant = null;
      return { authorized: false, reason: "license_server_unreachable" };
    }
  }

  const needsIntrospect =
    options.forceIntrospect === true ||
    Date.now() - lastIntrospectMs >= introspectCacheMs;

  if (needsIntrospect) {
    try {
      const status = await introspectGrant(config, serverFingerprint, cachedGrant);
      if (!status.active) {
        cachedGrant = null;
        return { authorized: false, reason: status.reason };
      }
      lastIntrospectMs = Date.now();
    } catch {
      cachedGrant = null;
      return { authorized: false, reason: "license_server_unreachable" };
    }
  }

  return { authorized: true, claims: cachedGrant.claims };
}

export function printUnauthorizedTermination() {
  for (const line of UNAUTHORIZED_TERMINAL_LINES) {
    process.stderr.write(`${line}\n`);
  }
}

export async function enforceStartupAuthorization() {
  const result = await ensureAuthorizedRuntime({ forceIntrospect: true });
  if (!result.authorized) {
    printUnauthorizedTermination();
    process.exit(1);
  }
  return result;
}
