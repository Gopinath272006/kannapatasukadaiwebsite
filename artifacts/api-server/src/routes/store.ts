import crypto from "node:crypto";
import { Router, type IRouter, type Request, type Response } from "express";
import { requireAuthorizedDeployment } from "../middlewares/deploymentAuth";
import {
  extractAdminTokenFromRequest,
  issueOrderAccessToken,
  verifyAdminSessionToken,
  verifyOrderAccessToken,
} from "../lib/adminSession";
import {
  getDocument,
  isFirestoreConfigured,
  listCollection,
  queryWhereEqual,
  serverTimestampMarker,
  setDocument,
  updateDocument,
  verifyFirebaseIdToken,
} from "../lib/firestoreAdmin";
import { loadServerEnv } from "../lib/deployment-guard.mjs";

const router: IRouter = Router();
router.use(requireAuthorizedDeployment);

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

function sortByCreatedDesc(items: Record<string, any>[]): Record<string, any>[] {
  return [...items].sort((a, b) => getTimestampMillis(b) - getTimestampMillis(a));
}

async function resolveOptionalFirebaseUser(req: Request): Promise<{ uid: string; email?: string } | null> {
  const authHeader = req.header("authorization") || "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  return verifyFirebaseIdToken(token);
}

async function validateOfferCode(rawCode: string) {
  const normalized = String(rawCode || "").trim().toUpperCase();
  if (!normalized) return null;
  const matches = await queryWhereEqual("offers", "code", normalized);
  if (!matches.length) return null;

  const doc = matches[0];
  const isActive = doc.active === true || doc.active === "true";
  if (!isActive) return null;

  const discount = Number(doc.discount);
  if (!Number.isFinite(discount) || discount <= 0) return null;

  const type = doc.type === "fixed" ? ("fixed" as const) : ("percentage" as const);
  return {
    code: normalized,
    discount,
    type,
    offerId: String(doc.id),
    minOrderAmount: Number(doc.minOrderAmount) || 0,
  };
}

function computePromoDiscount(
  subtotal: number,
  promo: { discount: number; type: "percentage" | "fixed" },
): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0) return 0;
  if (promo.type === "percentage") {
    return Math.round((subtotal * promo.discount) / 100);
  }
  return Math.min(promo.discount, subtotal);
}

function ensureStoreConfigured(res: Response): boolean {
  if (!isFirestoreConfigured()) {
    res.status(503).json({
      error: "Server database configuration is missing.",
      code: "DB_NOT_CONFIGURED",
    });
    return false;
  }
  return true;
}

router.get("/store/settings", async (_req, res) => {
  loadServerEnv();
  const razorpayKeyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  if (!isFirestoreConfigured()) {
    res.json({
      storeName: "Kannan Pattasu Kadai",
      minOrderAmount: 0,
      upiId: "",
      upiPayeeName: "Kannan Pattasu Kadai",
      razorpayKeyId,
    });
    return;
  }

  try {
    const settings = await getDocument("settings", "storeSettings");
    res.json({
      storeName: settings?.storeName || "Kannan Pattasu Kadai",
      storePhone: settings?.storePhone || "",
      storeEmail: settings?.storeEmail || "",
      storeWhatsApp: settings?.storeWhatsApp || "",
      minOrderAmount: Number(settings?.minOrderAmount || 0),
      upiId: settings?.upiId || "",
      upiPayeeName: settings?.upiPayeeName || "Kannan Pattasu Kadai",
      razorpayKeyId,
    });
  } catch {
    res.status(500).json({ error: "Failed to load store settings." });
  }
});

router.get("/store/catalog", async (_req, res) => {
  if (!ensureStoreConfigured(res)) return;
  try {
    const [products, categories, brands, offers, announcements, banners, testingVideos] =
      await Promise.all([
        listCollection("products"),
        listCollection("categories"),
        listCollection("brands"),
        listCollection("offers"),
        listCollection("announcements"),
        listCollection("banners"),
        listCollection("testingVideos"),
      ]);
    res.json({
      products: sortByCreatedDesc(products),
      categories: sortByCreatedDesc(categories),
      brands: sortByCreatedDesc(brands),
      offers: [...offers].sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
      announcements: [...announcements].sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
      banners: [...banners].sort((a, b) => Number(a.order || 0) - Number(b.order || 0)),
      testingVideos: [...testingVideos].sort(
        (a, b) => Number(a.displayOrder || 0) - Number(b.displayOrder || 0),
      ),
    });
  } catch {
    res.status(500).json({ error: "Failed to load catalog." });
  }
});

router.post("/promo/validate", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;
  const code = typeof req.body?.code === "string" ? req.body.code.trim() : "";
  if (!code) {
    res.status(400).json({ error: "Promo code is required." });
    return;
  }
  try {
    const promo = await validateOfferCode(code);
    if (!promo) {
      res.status(404).json({ error: "Invalid or expired promo code." });
      return;
    }
    res.json({ valid: true, promo });
  } catch {
    res.status(500).json({ error: "Failed to validate promo code." });
  }
});

router.post("/orders", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;

  const body = req.body || {};
  const customerName = String(body.customerName || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").trim();
  const address = String(body.address || "").trim();
  const city = String(body.city || "").trim();
  const state = String(body.state || "").trim();
  const pincode = String(body.pincode || "").trim();
  const paymentMethod = body.paymentMethod === "Razorpay" ? "Razorpay" : "Manual UPI";
  const rawItems = Array.isArray(body.items) ? body.items : [];

  if (!customerName || !email || !address || !city || !state || !pincode || rawItems.length === 0) {
    res.status(400).json({ error: "Missing required order details or items." });
    return;
  }

  try {
    const firebaseUser = await resolveOptionalFirebaseUser(req);
    const dbProducts = await listCollection("products");
    const productMap = new Map(dbProducts.map((p) => [String(p.id), p]));

    const normalizedItems: Array<Record<string, any>> = [];
    let authoritativeSubtotal = 0;

    for (const rawItem of rawItems) {
      const pid = String(rawItem?.id || rawItem?.productId || "").trim();
      const qty = Number(rawItem?.quantity);
      if (!pid || !Number.isInteger(qty) || qty <= 0 || qty > 500) {
        res.status(400).json({ error: "Invalid item or quantity." });
        return;
      }
      const dbProd = productMap.get(pid);
      const unitPrice = dbProd ? Number(dbProd.price) : Number(rawItem?.price);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        res.status(400).json({ error: "Invalid product pricing." });
        return;
      }
      authoritativeSubtotal += unitPrice * qty;
      normalizedItems.push({
        id: pid,
        name: String(dbProd?.name || rawItem?.name || "Item"),
        price: unitPrice,
        image: typeof rawItem?.image === "string" ? rawItem.image : "",
        size: String(rawItem?.size || "Single"),
        color: String(rawItem?.color || ""),
        quantity: qty,
      });
    }

    const storeSettings = await getDocument("settings", "storeSettings");
    const minOrderAmount = Number(storeSettings?.minOrderAmount || 0);
    if (minOrderAmount > 0 && authoritativeSubtotal < minOrderAmount) {
      res.status(400).json({
        error: `Minimum order amount is ₹${minOrderAmount}.`,
      });
      return;
    }

    let discount = 0;
    let appliedPromoCode: string | undefined;
    if (typeof body.promoCode === "string" && body.promoCode.trim()) {
      const promo = await validateOfferCode(body.promoCode);
      if (!promo) {
        res.status(400).json({ error: "Invalid or expired promo code." });
        return;
      }
      if (promo.minOrderAmount > 0 && authoritativeSubtotal < promo.minOrderAmount) {
        res.status(400).json({
          error: `Minimum order ₹${promo.minOrderAmount} required for this promo code.`,
        });
        return;
      }
      discount = computePromoDiscount(authoritativeSubtotal, promo);
      appliedPromoCode = promo.code;
    }

    const shipping = Number(body.shipping || 0);
    if (!Number.isFinite(shipping) || shipping < 0) {
      res.status(400).json({ error: "Invalid shipping cost." });
      return;
    }

    const total = Math.max(0, authoritativeSubtotal - discount) + shipping;
    const orderId = generateSecureOrderId();

    const orderDoc: Record<string, any> = {
      orderId,
      customerName,
      email,
      phone,
      address,
      city,
      state,
      pincode,
      items: normalizedItems,
      subtotal: authoritativeSubtotal,
      discount,
      shipping,
      total,
      paymentMethod,
      orderStatus: "Payment Pending",
      createdAt: serverTimestampMarker(),
      updatedAt: serverTimestampMarker(),
    };
    if (firebaseUser?.uid) {
      orderDoc.userId = firebaseUser.uid;
    }
    if (appliedPromoCode) {
      orderDoc.promoCode = appliedPromoCode;
    }

    const saved = await setDocument("orders", orderId, orderDoc, false);
    const orderAccessToken = issueOrderAccessToken(orderId);

    res.status(201).json({
      orderId,
      orderAccessToken,
      order: saved,
    });
  } catch {
    res.status(500).json({ error: "Failed to create order." });
  }
});

async function authorizeOrderMutation(
  req: Request,
  order: Record<string, any>,
): Promise<boolean> {
  const orderToken = req.header("x-order-token") || "";
  if (orderToken && verifyOrderAccessToken(orderToken, String(order.orderId || order.id))) {
    return true;
  }
  const firebaseUser = await resolveOptionalFirebaseUser(req);
  if (firebaseUser && order.userId && firebaseUser.uid === order.userId) {
    return true;
  }
  const adminToken = extractAdminTokenFromRequest(req);
  if (adminToken && verifyAdminSessionToken(adminToken)) {
    return true;
  }
  return false;
}

router.post("/orders/:orderId/confirm-upi", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;
  const orderId = String(req.params.orderId || "").trim();
  const transactionId = String(req.body?.transactionId || "").trim();
  const paymentScreenshotUrl = String(req.body?.paymentScreenshotUrl || "").trim();

  if (!orderId || !transactionId) {
    res.status(400).json({ error: "Order ID and Transaction ID are required." });
    return;
  }

  try {
    const order = await getDocument("orders", orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found." });
      return;
    }

    if (!(await authorizeOrderMutation(req, order))) {
      res.status(403).json({ error: "Unauthorized order modification." });
      return;
    }

    const duplicates = await queryWhereEqual("orders", "transactionId", transactionId);
    if (duplicates.some((d) => String(d.id) !== orderId)) {
      res.status(409).json({
        error: "Transaction ID already used. Please enter a different one.",
      });
      return;
    }

    const updated = await updateDocument("orders", orderId, {
      transactionId,
      paymentScreenshotUrl,
      orderStatus: "Under Verification",
      updatedAt: serverTimestampMarker(),
    });
    res.json({ order: updated });
  } catch {
    res.status(500).json({ error: "Failed to submit payment confirmation." });
  }
});

router.post("/payments/razorpay/order", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;
  loadServerEnv();

  const keyId = (process.env.RAZORPAY_KEY_ID || "").trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keyId || !keySecret) {
    res.status(503).json({ error: "Razorpay gateway is not configured on the server." });
    return;
  }

  const orderId = String(req.body?.orderId || "").trim();
  if (!orderId) {
    res.status(400).json({ error: "Order ID is required." });
    return;
  }

  try {
    const order = await getDocument("orders", orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found." });
      return;
    }
    if (!(await authorizeOrderMutation(req, order))) {
      res.status(403).json({ error: "Unauthorized payment request." });
      return;
    }

    const amountPaise = Math.round(Number(order.total || 0) * 100);
    if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
      res.status(400).json({ error: "Invalid order amount." });
      return;
    }

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: "INR",
        receipt: orderId,
      }),
    });

    if (!rzpRes.ok) {
      res.status(502).json({ error: "Failed to initialize Razorpay order." });
      return;
    }

    const rzpOrder = (await rzpRes.json()) as { id: string; amount: number; currency: string };
    await updateDocument("orders", orderId, {
      razorpayOrderId: rzpOrder.id,
      updatedAt: serverTimestampMarker(),
    });

    res.json({
      razorpayOrderId: rzpOrder.id,
      amount: rzpOrder.amount,
      currency: rzpOrder.currency,
      keyId,
    });
  } catch {
    res.status(500).json({ error: "Failed to create Razorpay order." });
  }
});

router.post("/payments/razorpay/verify", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;
  loadServerEnv();

  const keySecret = (process.env.RAZORPAY_KEY_SECRET || "").trim();
  if (!keySecret) {
    res.status(503).json({ error: "Razorpay gateway is not configured on the server." });
    return;
  }

  const orderId = String(req.body?.orderId || "").trim();
  const razorpayOrderId = String(req.body?.razorpay_order_id || "").trim();
  const razorpayPaymentId = String(req.body?.razorpay_payment_id || "").trim();
  const razorpaySignature = String(req.body?.razorpay_signature || "").trim();

  if (!orderId || !razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
    res.status(400).json({ error: "Missing Razorpay verification fields." });
    return;
  }

  try {
    const order = await getDocument("orders", orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found." });
      return;
    }
    if (!(await authorizeOrderMutation(req, order))) {
      res.status(403).json({ error: "Unauthorized payment verification." });
      return;
    }
    if (order.razorpayOrderId && order.razorpayOrderId !== razorpayOrderId) {
      res.status(400).json({ error: "Razorpay order ID mismatch." });
      return;
    }

    const expectedSig = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    const sigBuf = Buffer.from(razorpaySignature, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (
      sigBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(sigBuf, expectedBuf)
    ) {
      res.status(400).json({ error: "Invalid payment signature." });
      return;
    }

    const updated = await updateDocument("orders", orderId, {
      transactionId: razorpayPaymentId,
      paymentMethod: "Razorpay",
      orderStatus: "Verified",
      updatedAt: serverTimestampMarker(),
    });
    res.json({ verified: true, order: updated });
  } catch {
    res.status(500).json({ error: "Failed to verify Razorpay payment." });
  }
});

router.get("/orders/my", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;
  const firebaseUser = await resolveOptionalFirebaseUser(req);
  if (!firebaseUser) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  try {
    const orders = await queryWhereEqual("orders", "userId", firebaseUser.uid);
    res.json({ orders: sortByCreatedDesc(orders) });
  } catch {
    res.status(500).json({ error: "Failed to fetch user orders." });
  }
});

router.get("/orders/:orderId", async (req, res) => {
  if (!ensureStoreConfigured(res)) return;
  const orderId = String(req.params.orderId || "").trim();
  if (!orderId) {
    res.status(400).json({ error: "Order ID is required." });
    return;
  }

  try {
    const order = await getDocument("orders", orderId);
    if (!order) {
      res.status(404).json({ error: "Order not found." });
      return;
    }

    if (!(await authorizeOrderMutation(req, order))) {
      res.status(403).json({ error: "Unauthorized order access." });
      return;
    }

    res.json({ order });
  } catch {
    res.status(500).json({ error: "Failed to fetch order." });
  }
});

export default router;
