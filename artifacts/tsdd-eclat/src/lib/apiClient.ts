import { auth } from "./firebase";

const ADMIN_TOKEN_STORAGE_KEY = "eclat_admin_token";
const ORDER_TOKEN_PREFIX = "eclat_order_token_";

export function getApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE || "").trim();
  return raw.replace(/\/+$/, "");
}

export function buildApiUrl(path: string): string {
  const base = getApiBaseUrl();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}

export function getAdminSessionToken(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setAdminSessionToken(token: string): void {
  try {
    sessionStorage.setItem(ADMIN_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage restriction errors; HttpOnly cookie remains active when same-origin.
  }
}

export function clearAdminSessionToken(): void {
  try {
    sessionStorage.removeItem(ADMIN_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function setOrderAccessToken(orderId: string, token: string): void {
  try {
    sessionStorage.setItem(`${ORDER_TOKEN_PREFIX}${orderId}`, token);
    sessionStorage.setItem("last_order_token", token);
  } catch {
    // Ignore
  }
}

export function getOrderAccessToken(orderId?: string): string | null {
  try {
    if (orderId) {
      const specific = sessionStorage.getItem(`${ORDER_TOKEN_PREFIX}${orderId}`);
      if (specific) return specific;
    }
    return sessionStorage.getItem("last_order_token");
  } catch {
    return null;
  }
}

export async function getFirebaseIdToken(): Promise<string | null> {
  try {
    if (!auth?.currentUser) return null;
    return await auth.currentUser.getIdToken();
  } catch {
    return null;
  }
}

export async function apiRequest<T = any>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    admin?: boolean;
    firebaseAuth?: boolean;
    orderIdForToken?: string;
    headers?: Record<string, string>;
  } = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    ...(options.headers || {}),
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (options.admin) {
    const adminToken = getAdminSessionToken();
    if (adminToken) {
      headers.Authorization = `Bearer ${adminToken}`;
    }
  } else if (options.firebaseAuth) {
    const fbToken = await getFirebaseIdToken();
    if (fbToken) {
      headers.Authorization = `Bearer ${fbToken}`;
    }
  }

  if (options.orderIdForToken) {
    const orderToken = getOrderAccessToken(options.orderIdForToken);
    if (orderToken) {
      headers["x-order-token"] = orderToken;
    }
  }

  const res = await fetch(buildApiUrl(path), {
    method: options.method || "GET",
    headers,
    credentials: "include",
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const text = await res.text();
  let parsed: any = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = null;
  }

  if (!res.ok) {
    const err = new Error(parsed?.error || `Request failed (${res.status})`) as Error & {
      status?: number;
      code?: string;
    };
    err.status = res.status;
    err.code = parsed?.code;
    throw err;
  }

  return parsed as T;
}

export interface StorefrontCatalogResponse {
  products: any[];
  categories: any[];
  brands: any[];
  offers: any[];
  announcements: any[];
  banners: any[];
  testingVideos: any[];
}

let catalogPromise: Promise<StorefrontCatalogResponse> | null = null;
let catalogTimestamp = 0;
const CATALOG_CACHE_TTL_MS = 10_000;

export function notifyCatalogUpdated(collectionName?: string): void {
  catalogPromise = null;
  catalogTimestamp = 0;
  window.dispatchEvent(
    new CustomEvent("eclat:catalog-updated", { detail: { collection: collectionName } }),
  );
}

export async function fetchStorefrontCatalog(
  forceRefresh = false,
): Promise<StorefrontCatalogResponse> {
  const now = Date.now();
  if (
    !forceRefresh &&
    catalogPromise &&
    now - catalogTimestamp < CATALOG_CACHE_TTL_MS
  ) {
    return catalogPromise;
  }

  catalogTimestamp = now;
  catalogPromise = apiRequest<StorefrontCatalogResponse>("/api/store/catalog").catch(
    (err) => {
      catalogPromise = null;
      catalogTimestamp = 0;
      throw err;
    },
  );
  return catalogPromise;
}

export async function createCatalogItem<T = any>(
  collectionName: string,
  data: Record<string, unknown>,
): Promise<T> {
  const res = await apiRequest<{ item: T }>(
    `/api/admin/catalog/${encodeURIComponent(collectionName)}`,
    { method: "POST", body: data, admin: true },
  );
  notifyCatalogUpdated(collectionName);
  return res.item;
}

export async function updateCatalogItem<T = any>(
  collectionName: string,
  id: string,
  data: Record<string, unknown>,
): Promise<T> {
  const res = await apiRequest<{ item: T }>(
    `/api/admin/catalog/${encodeURIComponent(collectionName)}/${encodeURIComponent(id)}`,
    { method: "PUT", body: data, admin: true },
  );
  notifyCatalogUpdated(collectionName);
  return res.item;
}

export async function deleteCatalogItem(
  collectionName: string,
  id: string,
): Promise<void> {
  await apiRequest(
    `/api/admin/catalog/${encodeURIComponent(collectionName)}/${encodeURIComponent(id)}`,
    { method: "DELETE", admin: true },
  );
  notifyCatalogUpdated(collectionName);
}
