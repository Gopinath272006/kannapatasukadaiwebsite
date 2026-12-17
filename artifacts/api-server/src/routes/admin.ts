import crypto from "node:crypto";
import { Router, type IRouter } from "express";
import { requireAuthorizedDeployment } from "../middlewares/deploymentAuth";
import {
  ADMIN_COOKIE_NAME,
  isAdminAuthConfigured,
  issueAdminSessionToken,
  requireAdminSession,
  verifyAdminCredentials,
  type AdminRequest,
} from "../lib/adminSession";
import {
  addDocument,
  deleteDocument,
  getDocument,
  isFirestoreConfigured,
  listCollection,
  serverTimestampMarker,
  setDocument,
  updateDocument,
} from "../lib/firestoreAdmin";

const router: IRouter = Router();
router.use(requireAuthorizedDeployment);

const ALLOWED_CATALOG_COLLECTIONS = new Set([
  "products",
  "categories",
  "brands",
  "offers",
  "announcements",
  "banners",
  "testingVideos",
]);

const ALLOWED_ORDER_STATUSES = new Set([
  "Payment Pending",
  "Under Verification",
  "Verified",
  "Rejected",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
]);

const loginAttempts = new Map<string, { count: number; resetAtMs: number }>();

function checkLoginRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAtMs) {
    loginAttempts.set(ip, { count: 1, resetAtMs: now + 5 * 60_000 });
    return true;
  }
  if (entry.count >= 15) {
    return false;
  }
  entry.count += 1;
  return true;
}

function generateSecureOrderId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(crypto.randomInt(0, chars.length));
  }
  return `ECL-${code}`;
}

function getTimestampMillis(doc: Record<string, any>): number {
  const c = doc.createdAt;
  if (!c) return 0;
  if (typeof c === "number") return c;
  if (typeof c === "string") {
    const ms = Date.parse(c);
    return Number.isNaN(ms) ? 0 : ms;
  }
  if (typeof c === "object" && typeof c.seconds === "number") {
    return c.seconds * 1000;
  }
  return 0;
}

router.post("/admin/login", (req, res) => {
  if (!isAdminAuthConfigured()) {
    res.status(503).json({
      error: "Admin authentication is not configured on the server.",
      code: "ADMIN_NOT_CONFIGURED",
    });
    return;
  }

  const clientIp = req.ip || "unknown";
  if (!checkLoginRateLimit(clientIp)) {
    res.status(429).json({ error: "Too many login attempts. Try again later." });
    return;
  }

  const username = String(req.body?.username || "").trim();
  const password = String(req.body?.password || "");

  if (!verifyAdminCredentials(username, password)) {
    res.status(401).json({
      error: "Invalid credentials. Please check your username and password.",
    });
    return;
  }

  const { token, expiresAt } = issueAdminSessionToken(username);
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 2 * 60 * 60 * 1000,
    path: "/",
  });
  res.json({
    authenticated: true,
    username,
    token,
    expiresAt,
  });
});

router.post("/admin/logout", (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: "/" });
  res.json({ authenticated: false });
});

router.use("/admin", requireAdminSession);

router.get("/admin/session", (req: AdminRequest, res) => {
  res.json({
    authenticated: true,
    username: req.adminUser?.sub || "admin",
    expiresAt: (req.adminUser?.exp || 0) * 1000,
  });
});

router.get("/admin/overview", async (_req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  try {
    const [orders, products] = await Promise.all([
      listCollection("orders"),
      listCollection("products"),
    ]);
    orders.sort((a, b) => getTimestampMillis(b) - getTimestampMillis(a));
    res.json({ orders, productCount: products.length });
  } catch {
    res.status(500).json({ error: "Failed to load admin overview." });
  }
});

router.get("/admin/orders", async (_req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  try {
    const orders = await listCollection("orders");
    orders.sort((a, b) => getTimestampMillis(b) - getTimestampMillis(a));
    res.json({ orders });
  } catch {
    res.status(500).json({ error: "Failed to fetch orders." });
  }
});

router.patch("/admin/orders/:orderId/status", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const orderId = String(req.params.orderId || "").trim();
  const status = String(req.body?.status || "").trim();
  if (!orderId || !ALLOWED_ORDER_STATUSES.has(status)) {
    res.status(400).json({ error: "Invalid order ID or status." });
    return;
  }
  try {
    const existing = await getDocument("orders", orderId);
    if (!existing) {
      res.status(404).json({ error: "Order not found." });
      return;
    }
    const updated = await updateDocument("orders", orderId, {
      orderStatus: status,
      updatedAt: serverTimestampMarker(),
    });
    res.json({ order: updated });
  } catch {
    res.status(500).json({ error: "Failed to update order status." });
  }
});

router.get("/admin/invoices", async (_req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  try {
    const invoices = await listCollection("invoices");
    invoices.sort((a, b) => getTimestampMillis(b) - getTimestampMillis(a));
    res.json({ invoices });
  } catch {
    res.status(500).json({ error: "Failed to fetch invoices." });
  }
});

router.post("/admin/invoices", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const body = req.body || {};
  const customerName = String(body.customerName || "").trim();
  const items = Array.isArray(body.items) ? body.items : [];
  if (!customerName || items.length === 0) {
    res.status(400).json({ error: "Customer name and line items are required." });
    return;
  }

  const subtotal = items.reduce(
    (sum: number, item: any) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
  const discount = Number(body.discount || 0);
  const shipping = Number(body.shipping || 0);
  const total = Math.max(0, subtotal - discount) + shipping;
  const orderId = generateSecureOrderId();

  try {
    const invoice = await setDocument("invoices", orderId, {
      orderId,
      customerName,
      phone: String(body.phone || ""),
      email: String(body.email || "-"),
      address: String(body.address || "-"),
      city: String(body.city || "-"),
      state: String(body.state || "-"),
      pincode: String(body.pincode || "-"),
      items,
      subtotal,
      discount,
      shipping,
      total,
      paymentMethod: String(body.paymentMethod || "Cash"),
      orderStatus: "Delivered",
      isManualInvoice: true,
      createdAt: serverTimestampMarker(),
      updatedAt: serverTimestampMarker(),
    });
    res.status(201).json({ invoice });
  } catch {
    res.status(500).json({ error: "Failed to save invoice." });
  }
});

router.get("/admin/settings", async (_req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  try {
    const settings = await getDocument("settings", "storeSettings");
    res.json({ settings: settings || {} });
  } catch {
    res.status(500).json({ error: "Failed to load settings." });
  }
});

router.put("/admin/settings", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const body = req.body || {};
  try {
    const saved = await setDocument(
      "settings",
      "storeSettings",
      {
        storeName: String(body.storeName || "Kannan Pattasu Kadai"),
        storePhone: String(body.storePhone || ""),
        storeEmail: String(body.storeEmail || ""),
        storeWhatsApp: String(body.storeWhatsApp || ""),
        upiId: String(body.upiId || ""),
        upiPayeeName: String(body.upiPayeeName || ""),
        minOrderAmount: Number(body.minOrderAmount || 0),
        updatedAt: serverTimestampMarker(),
      },
      true,
    );
    res.json({ settings: saved });
  } catch {
    res.status(500).json({ error: "Failed to save settings." });
  }
});

router.post("/admin/system-reset", async (req: AdminRequest, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const confirmText = String(req.body?.confirmText || "");
  const password = String(req.body?.password || "");
  const username = req.adminUser?.sub || "admin";

  if (confirmText !== "DELETE ALL") {
    res.status(400).json({ error: 'Type "DELETE ALL" to confirm.' });
    return;
  }
  if (!verifyAdminCredentials(username, password)) {
    res.status(401).json({ error: "Incorrect password." });
    return;
  }

  try {
    const colls = [
      "products",
      "categories",
      "brands",
      "offers",
      "announcements",
      "orders",
      "invoices",
    ];
    let totalDeleted = 0;
    for (const coll of colls) {
      const docs = await listCollection(coll);
      await Promise.all(docs.map((d) => deleteDocument(coll, String(d.id))));
      totalDeleted += docs.length;
    }
    res.json({ reset: true, totalDeleted });
  } catch {
    res.status(500).json({ error: "Failed to reset database collections." });
  }
});

router.get("/admin/catalog/:collection", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const col = String(req.params.collection || "");
  if (!ALLOWED_CATALOG_COLLECTIONS.has(col)) {
    res.status(400).json({ error: "Unsupported catalog collection." });
    return;
  }
  try {
    const items = await listCollection(col);
    res.json({ items });
  } catch {
    res.status(500).json({ error: "Failed to fetch catalog items." });
  }
});

router.post("/admin/catalog/:collection", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const col = String(req.params.collection || "");
  if (!ALLOWED_CATALOG_COLLECTIONS.has(col)) {
    res.status(400).json({ error: "Unsupported catalog collection." });
    return;
  }
  const payload = { ...(req.body || {}) };
  delete payload.id;
  try {
    const created = await addDocument(col, {
      ...payload,
      createdAt: serverTimestampMarker(),
      updatedAt: serverTimestampMarker(),
    });
    res.status(201).json({ item: created });
  } catch {
    res.status(500).json({ error: "Failed to create catalog item." });
  }
});

router.put("/admin/catalog/:collection/:id", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const col = String(req.params.collection || "");
  const id = String(req.params.id || "").trim();
  if (!ALLOWED_CATALOG_COLLECTIONS.has(col) || !id) {
    res.status(400).json({ error: "Invalid collection or item ID." });
    return;
  }
  const payload = { ...(req.body || {}) };
  delete payload.id;
  try {
    const updated = await updateDocument(col, id, {
      ...payload,
      updatedAt: serverTimestampMarker(),
    });
    res.json({ item: updated });
  } catch {
    res.status(500).json({ error: "Failed to update catalog item." });
  }
});

router.delete("/admin/catalog/:collection/:id", async (req, res) => {
  if (!isFirestoreConfigured()) {
    res.status(503).json({ error: "Database is not configured." });
    return;
  }
  const col = String(req.params.collection || "");
  const id = String(req.params.id || "").trim();
  if (!ALLOWED_CATALOG_COLLECTIONS.has(col) || !id) {
    res.status(400).json({ error: "Invalid collection or item ID." });
    return;
  }
  try {
    await deleteDocument(col, id);
    res.json({ deleted: true, id });
  } catch {
    res.status(500).json({ error: "Failed to delete catalog item." });
  }
});

export default router;
