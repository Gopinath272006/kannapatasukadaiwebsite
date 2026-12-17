import crypto from "node:crypto";
import { loadServerEnv } from "./deployment-guard.mjs";

interface ServiceAccountConfig {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

let cachedAccessToken: { token: string; expiresAtMs: number } | null = null;
let cachedCerts: { certs: Record<string, string>; expiresAtMs: number } | null = null;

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

function readServiceAccount(): ServiceAccountConfig | null {
  loadServerEnv();
  const rawJson = (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "").trim();
  if (rawJson) {
    try {
      const decoded = rawJson.startsWith("{")
        ? rawJson
        : Buffer.from(rawJson, "base64").toString("utf8");
      const parsed = JSON.parse(decoded);
      if (parsed.project_id && parsed.client_email && parsed.private_key) {
        return {
          projectId: parsed.project_id,
          clientEmail: parsed.client_email,
          privateKey: String(parsed.private_key).replace(/\\n/g, "\n"),
        };
      }
    } catch {
      return null;
    }
  }

  const projectId = (process.env.FIREBASE_PROJECT_ID || "").trim();
  const clientEmail = (process.env.FIREBASE_CLIENT_EMAIL || "").trim();
  const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "").trim().replace(/\\n/g, "\n");
  if (projectId && clientEmail && privateKey) {
    return { projectId, clientEmail, privateKey };
  }
  return null;
}

function getFirestoreBaseConfig(): {
  baseUrl: string;
  projectId: string;
  emulator: boolean;
  serviceAccount: ServiceAccountConfig | null;
} {
  loadServerEnv();
  const emulatorHost = (process.env.FIRESTORE_EMULATOR_HOST || "").trim();
  const serviceAccount = readServiceAccount();
  const projectId =
    serviceAccount?.projectId || (process.env.FIREBASE_PROJECT_ID || "").trim();

  if (emulatorHost && projectId) {
    const cleanHost = emulatorHost.replace(/^https?:\/\//, "");
    return {
      baseUrl: `http://${cleanHost}/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents`,
      projectId,
      emulator: true,
      serviceAccount,
    };
  }

  if (!serviceAccount) {
    throw new Error(
      "Server Firebase Admin credentials are not configured. Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_PROJECT_ID/FIREBASE_CLIENT_EMAIL/FIREBASE_PRIVATE_KEY.",
    );
  }

  return {
    baseUrl: `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(serviceAccount.projectId)}/databases/(default)/documents`,
    projectId: serviceAccount.projectId,
    emulator: false,
    serviceAccount,
  };
}

export function isFirestoreConfigured(): boolean {
  loadServerEnv();
  const emulatorHost = (process.env.FIRESTORE_EMULATOR_HOST || "").trim();
  const projectId = (process.env.FIREBASE_PROJECT_ID || "").trim();
  if (emulatorHost && projectId) return true;
  return readServiceAccount() !== null;
}

async function getGoogleAccessToken(sa: ServiceAccountConfig): Promise<string> {
  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAtMs - 60_000) {
    return cachedAccessToken.token;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = base64UrlEncode(
    JSON.stringify({
      iss: sa.clientEmail,
      scope: "https://www.googleapis.com/auth/datastore",
      aud: "https://oauth2.googleapis.com/token",
      iat: nowSec,
      exp: nowSec + 3600,
    }),
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(unsigned);
  const signature = base64UrlEncode(signer.sign(sa.privateKey));
  const assertion = `${unsigned}.${signature}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
  });

  if (!res.ok) {
    throw new Error(`Failed to obtain Google OAuth token (${res.status})`);
  }

  const data = (await res.json()) as { access_token: string; expires_in?: number };
  cachedAccessToken = {
    token: data.access_token,
    expiresAtMs: Date.now() + (data.expires_in ?? 3600) * 1000,
  };
  return data.access_token;
}

async function firestoreFetch(
  pathSuffix: string,
  init: RequestInit = {},
): Promise<Response> {
  const cfg = getFirestoreBaseConfig();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };

  if (!cfg.emulator && cfg.serviceAccount) {
    const token = await getGoogleAccessToken(cfg.serviceAccount);
    headers.Authorization = `Bearer ${token}`;
  } else {
    headers.Authorization = "Bearer owner";
  }

  return fetch(`${cfg.baseUrl}${pathSuffix}`, {
    ...init,
    headers,
  });
}

type FirestoreValue = Record<string, any>;

function isTimestampMarker(val: unknown): val is { __serverTimestamp: true } {
  return Boolean(val && typeof val === "object" && (val as any).__serverTimestamp === true);
}

export function serverTimestampMarker(): { __serverTimestamp: true } {
  return { __serverTimestamp: true };
}

function toFirestoreValue(val: unknown): FirestoreValue {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (isTimestampMarker(val)) {
    return { timestampValue: new Date().toISOString() };
  }
  if (val instanceof Date) {
    return { timestampValue: val.toISOString() };
  }
  if (typeof val === "boolean") {
    return { booleanValue: val };
  }
  if (typeof val === "number") {
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === "string") {
    return { stringValue: val };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.filter((v) => v !== undefined).map((v) => toFirestoreValue(v)),
      },
    };
  }
  if (typeof val === "object") {
    const fields: Record<string, FirestoreValue> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function toFirestoreFields(data: Record<string, unknown>): Record<string, FirestoreValue> {
  const fields: Record<string, FirestoreValue> = {};
  for (const [k, v] of Object.entries(data)) {
    if (v !== undefined) {
      fields[k] = toFirestoreValue(v);
    }
  }
  return fields;
}

function fromFirestoreValue(val: FirestoreValue): any {
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("stringValue" in val) return String(val.stringValue);
  if ("timestampValue" in val) {
    const ms = Date.parse(String(val.timestampValue));
    if (Number.isNaN(ms)) return null;
    return {
      seconds: Math.floor(ms / 1000),
      nanoseconds: (ms % 1000) * 1_000_000,
    };
  }
  if ("arrayValue" in val) {
    const arr = val.arrayValue?.values || [];
    return arr.map((item: FirestoreValue) => fromFirestoreValue(item));
  }
  if ("mapValue" in val) {
    return fromFirestoreFields(val.mapValue?.fields || {});
  }
  return null;
}

function fromFirestoreFields(fields: Record<string, FirestoreValue>): Record<string, any> {
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(fields)) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

function decodeFirestoreDoc(doc: { name: string; fields?: Record<string, FirestoreValue> }): Record<string, any> {
  const segments = doc.name.split("/");
  const id = segments[segments.length - 1];
  return {
    id,
    ...fromFirestoreFields(doc.fields || {}),
  };
}

export async function getDocument(
  collection: string,
  id: string,
): Promise<Record<string, any> | null> {
  const res = await firestoreFetch(
    `/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
    { method: "GET" },
  );
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Firestore getDocument failed (${res.status})`);
  }
  const doc = (await res.json()) as { name: string; fields?: Record<string, FirestoreValue> };
  return decodeFirestoreDoc(doc);
}

export async function listCollection(collection: string): Promise<Record<string, any>[]> {
  const allDocs: Record<string, any>[] = [];
  let pageToken = "";

  do {
    const qs = new URLSearchParams({ pageSize: "200" });
    if (pageToken) qs.set("pageToken", pageToken);
    const res = await firestoreFetch(
      `/${encodeURIComponent(collection)}?${qs.toString()}`,
      { method: "GET" },
    );
    if (res.status === 404) break;
    if (!res.ok) {
      throw new Error(`Firestore listCollection failed (${res.status})`);
    }
    const data = (await res.json()) as {
      documents?: Array<{ name: string; fields?: Record<string, FirestoreValue> }>;
      nextPageToken?: string;
    };
    for (const d of data.documents || []) {
      allDocs.push(decodeFirestoreDoc(d));
    }
    pageToken = data.nextPageToken || "";
  } while (pageToken);

  return allDocs;
}

export async function setDocument(
  collection: string,
  id: string,
  data: Record<string, unknown>,
  merge = false,
): Promise<Record<string, any>> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (k !== "id" && v !== undefined) {
      clean[k] = v;
    }
  }
  const qs = merge
    ? `?${Object.keys(clean)
        .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
        .join("&")}`
    : "";
  const res = await firestoreFetch(
    `/${encodeURIComponent(collection)}/${encodeURIComponent(id)}${qs}`,
    {
      method: "PATCH",
      body: JSON.stringify({ fields: toFirestoreFields(clean) }),
    },
  );
  if (!res.ok) {
    throw new Error(`Firestore setDocument failed (${res.status})`);
  }
  const doc = (await res.json()) as { name: string; fields?: Record<string, FirestoreValue> };
  return decodeFirestoreDoc(doc);
}

export async function addDocument(
  collection: string,
  data: Record<string, unknown>,
): Promise<Record<string, any>> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(data)) {
    if (k !== "id" && v !== undefined) {
      clean[k] = v;
    }
  }
  const res = await firestoreFetch(`/${encodeURIComponent(collection)}`, {
    method: "POST",
    body: JSON.stringify({ fields: toFirestoreFields(clean) }),
  });
  if (!res.ok) {
    throw new Error(`Firestore addDocument failed (${res.status})`);
  }
  const doc = (await res.json()) as { name: string; fields?: Record<string, FirestoreValue> };
  return decodeFirestoreDoc(doc);
}

export async function updateDocument(
  collection: string,
  id: string,
  data: Record<string, unknown>,
): Promise<Record<string, any>> {
  return setDocument(collection, id, data, true);
}

export async function deleteDocument(collection: string, id: string): Promise<void> {
  const res = await firestoreFetch(
    `/${encodeURIComponent(collection)}/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
  if (!res.ok && res.status !== 404) {
    throw new Error(`Firestore deleteDocument failed (${res.status})`);
  }
}

export async function queryWhereEqual(
  collection: string,
  field: string,
  value: unknown,
): Promise<Record<string, any>[]> {
  const res = await firestoreFetch(":runQuery", {
    method: "POST",
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: {
          fieldFilter: {
            field: { fieldPath: field },
            op: "EQUAL",
            value: toFirestoreValue(value),
          },
        },
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Firestore runQuery failed (${res.status})`);
  }
  const rows = (await res.json()) as Array<{
    document?: { name: string; fields?: Record<string, FirestoreValue> };
  }>;
  const out: Record<string, any>[] = [];
  for (const row of rows) {
    if (row.document) {
      out.push(decodeFirestoreDoc(row.document));
    }
  }
  return out;
}

async function fetchGoogleCerts(): Promise<Record<string, string>> {
  if (cachedCerts && Date.now() < cachedCerts.expiresAtMs) {
    return cachedCerts.certs;
  }
  loadServerEnv();
  const certUrl =
    (process.env.FIREBASE_AUTH_CERT_URL || "").trim() ||
    "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
  const res = await fetch(certUrl);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase auth certificates (${res.status})`);
  }
  const certs = (await res.json()) as Record<string, string>;
  const cacheControl = res.headers.get("cache-control") || "";
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 300_000;
  cachedCerts = { certs, expiresAtMs: Date.now() + ttlMs };
  return certs;
}

export async function verifyFirebaseIdToken(
  idToken: string,
): Promise<{ uid: string; email?: string } | null> {
  if (!idToken || typeof idToken !== "string") return null;
  const parts = idToken.split(".");
  if (parts.length !== 3) return null;
  const [headerB64, payloadB64, sigB64] = parts;
  if (!headerB64 || !payloadB64 || !sigB64) return null;

  let header: { kid?: string; alg?: string };
  let payload: {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
  };
  try {
    header = JSON.parse(base64UrlDecode(headerB64).toString("utf8"));
    payload = JSON.parse(base64UrlDecode(payloadB64).toString("utf8"));
  } catch {
    return null;
  }

  if (header.alg !== "RS256" || !header.kid) return null;

  loadServerEnv();
  const projectId =
    readServiceAccount()?.projectId || (process.env.FIREBASE_PROJECT_ID || "").trim();
  if (!projectId) return null;

  let certs: Record<string, string>;
  try {
    certs = await fetchGoogleCerts();
  } catch {
    return null;
  }

  const cert = certs[header.kid];
  if (!cert) return null;

  try {
    const verifier = crypto.createVerify("RSA-SHA256");
    verifier.update(`${headerB64}.${payloadB64}`);
    const sig = base64UrlDecode(sigB64);
    if (!verifier.verify(cert, sig)) {
      return null;
    }
  } catch {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (
    payload.aud !== projectId ||
    payload.iss !== `https://securetoken.google.com/${projectId}` ||
    !payload.sub ||
    typeof payload.exp !== "number" ||
    payload.exp <= nowSec ||
    typeof payload.iat !== "number" ||
    payload.iat > nowSec + 60
  ) {
    return null;
  }

  return { uid: payload.sub, email: payload.email };
}
