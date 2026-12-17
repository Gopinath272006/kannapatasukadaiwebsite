import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { loadServerEnv } from "./deployment-guard.mjs";

export const ADMIN_COOKIE_NAME = "eclat_admin_session";
const SESSION_TTL_SECONDS = 2 * 60 * 60; // 2 hours

let ephemeralSessionKey: Buffer | null = null;

function getSessionSecret(): Buffer {
  loadServerEnv();
  const configured = (process.env.ADMIN_SESSION_SECRET || "").trim();
  if (configured.length >= 16) {
    return crypto.createHash("sha256").update(configured).digest();
  }
  if (!ephemeralSessionKey) {
    ephemeralSessionKey = crypto.randomBytes(32);
  }
  return ephemeralSessionKey;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const pad = normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4));
  return Buffer.from(normalized + pad, "base64");
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminAuthConfigured(): boolean {
  loadServerEnv();
  return Boolean(
    (process.env.ADMIN_PASSWORD_HASH || "").trim() ||
      (process.env.ADMIN_PASSWORD || "").trim(),
  );
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  loadServerEnv();
  const expectedUser = (process.env.ADMIN_USERNAME || "admin").trim();
  if (!username || !password || !safeStringEqual(username, expectedUser)) {
    return false;
  }

  const storedHash = (process.env.ADMIN_PASSWORD_HASH || "").trim();
  if (storedHash) {
    // Expected format: scrypt$<saltHex>$<hashHex>
    const parts = storedHash.split("$");
    if (parts.length !== 3 || parts[0] !== "scrypt") {
      return false;
    }
    const [, saltHex, hashHex] = parts;
    if (!saltHex || !hashHex) return false;
    try {
      const expectedBuf = Buffer.from(hashHex, "hex");
      const derivedBuf = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), expectedBuf.length);
      if (derivedBuf.length !== expectedBuf.length) return false;
      return crypto.timingSafeEqual(derivedBuf, expectedBuf);
    } catch {
      return false;
    }
  }

  const configuredPassword = (process.env.ADMIN_PASSWORD || "").trim();
  if (!configuredPassword) {
    return false;
  }

  return safeStringEqual(password, configuredPassword);
}

export interface AdminSessionClaims {
  sub: string;
  role: "admin";
  sid: string;
  instanceId: string;
  iat: number;
  exp: number;
}

export function issueAdminSessionToken(username: string): {
  token: string;
  expiresAt: number;
} {
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresAt = nowSec + SESSION_TTL_SECONDS;
  const claims: AdminSessionClaims = {
    sub: username,
    role: "admin",
    sid: crypto.randomBytes(16).toString("hex"),
    instanceId: (process.env.LICENSE_INSTANCE_ID || "").trim(),
    iat: nowSec,
    exp: expiresAt,
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(claims));
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest();
  return {
    token: `${payloadB64}.${base64UrlEncode(sig)}`,
    expiresAt: expiresAt * 1000,
  };
}

export function verifyAdminSessionToken(token: string): AdminSessionClaims | null {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = base64UrlDecode(sigB64);
  } catch {
    return null;
  }

  if (
    providedSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(providedSig, expectedSig)
  ) {
    return null;
  }

  let claims: AdminSessionClaims;
  try {
    claims = JSON.parse(base64UrlDecode(payloadB64).toString("utf8"));
  } catch {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const currentInstanceId = (process.env.LICENSE_INSTANCE_ID || "").trim();
  if (
    claims.role !== "admin" ||
    !claims.sub ||
    typeof claims.exp !== "number" ||
    claims.exp <= nowSec ||
    claims.instanceId !== currentInstanceId
  ) {
    return null;
  }

  return claims;
}

export function extractAdminTokenFromRequest(req: Request): string | null {
  const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME];
  if (typeof cookieToken === "string" && cookieToken.trim()) {
    return cookieToken.trim();
  }
  const authHeader = req.header("authorization") || "";
  if (authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export interface AdminRequest extends Request {
  adminUser?: AdminSessionClaims;
}

export function requireAdminSession(
  req: AdminRequest,
  res: Response,
  next: NextFunction,
): void {
  const token = extractAdminTokenFromRequest(req);
  const claims = token ? verifyAdminSessionToken(token) : null;
  if (!claims) {
    res.status(401).json({
      error: "Admin authentication required.",
      code: "ADMIN_UNAUTHORIZED",
    });
    return;
  }
  req.adminUser = claims;
  next();
}

export function issueOrderAccessToken(orderId: string): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    typ: "order_access",
    orderId,
    instanceId: (process.env.LICENSE_INSTANCE_ID || "").trim(),
    exp: nowSec + 24 * 60 * 60, // 24 hours
  };
  const payloadB64 = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest();
  return `${payloadB64}.${base64UrlEncode(sig)}`;
}

export function verifyOrderAccessToken(token: string, expectedOrderId: string): boolean {
  if (!token || !expectedOrderId) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payloadB64)
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = base64UrlDecode(sigB64);
  } catch {
    return false;
  }
  if (
    providedSig.length !== expectedSig.length ||
    !crypto.timingSafeEqual(providedSig, expectedSig)
  ) {
    return false;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(payloadB64).toString("utf8"));
    const nowSec = Math.floor(Date.now() / 1000);
    return (
      payload.typ === "order_access" &&
      payload.orderId === expectedOrderId &&
      payload.instanceId === (process.env.LICENSE_INSTANCE_ID || "").trim() &&
      typeof payload.exp === "number" &&
      payload.exp > nowSec
    );
  } catch {
    return false;
  }
}
