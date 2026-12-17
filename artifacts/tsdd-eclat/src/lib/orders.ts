// src/lib/orders.ts
import { apiRequest, setOrderAccessToken } from "./apiClient";
import type { Order, OrderStatus } from "./types";

/** Generate a unique order ID like "ECL-A1B2C3" (server generates authoritative ID on submit) */
export function generateOrderId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `ECL-${code}`;
}

/** Create a new order via protected backend API */
export async function createOrder(
  order: Omit<Order, "id" | "createdAt" | "updatedAt">,
): Promise<string> {
  const result = await apiRequest<{
    orderId: string;
    orderAccessToken?: string;
  }>("/api/orders", {
    method: "POST",
    body: order,
    firebaseAuth: true,
  });

  if (result.orderAccessToken) {
    setOrderAccessToken(result.orderId, result.orderAccessToken);
  }
  return result.orderId;
}

/** Create a Razorpay order via server-side gateway integration */
export async function createRazorpayOrder(orderId: string): Promise<{
  razorpayOrderId: string;
  amount: number;
  currency: string;
  keyId: string;
}> {
  return apiRequest("/api/payments/razorpay/order", {
    method: "POST",
    body: { orderId },
    firebaseAuth: true,
    orderIdForToken: orderId,
  });
}

/** Update order with payment confirmation (transaction ID + screenshot URL) */
export async function submitPaymentConfirmation(
  orderId: string,
  transactionId: string,
  paymentScreenshotUrl: string,
): Promise<void> {
  await apiRequest(`/api/orders/${encodeURIComponent(orderId)}/confirm-upi`, {
    method: "POST",
    body: { transactionId, paymentScreenshotUrl },
    firebaseAuth: true,
    orderIdForToken: orderId,
  });
}

/** Verify Razorpay payment signature server-side and mark order verified */
export async function submitRazorpaySuccess(
  orderId: string,
  paymentPayload:
    | string
    | {
        razorpay_order_id?: string;
        razorpay_payment_id: string;
        razorpay_signature?: string;
      },
): Promise<void> {
  const body =
    typeof paymentPayload === "string"
      ? { orderId, razorpay_payment_id: paymentPayload }
      : { orderId, ...paymentPayload };

  await apiRequest("/api/payments/razorpay/verify", {
    method: "POST",
    body,
    firebaseAuth: true,
    orderIdForToken: orderId,
  });
}

/** Admin: update order status (Verify / Reject) */
export async function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  await apiRequest(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
    method: "PATCH",
    body: { status },
    admin: true,
  });
}

/** Get a single order (one-time fetch via authorized backend API) */
export async function getOrder(orderId: string): Promise<Order | null> {
  try {
    const res = await apiRequest<{ order: Order }>(
      `/api/orders/${encodeURIComponent(orderId)}`,
      {
        firebaseAuth: true,
        orderIdForToken: orderId,
      },
    );
    return res.order || null;
  } catch {
    return null;
  }
}

/** Subscription helper for a single order */
export function subscribeToOrder(
  orderId: string,
  callback: (order: Order | null) => void,
): () => void {
  let cancelled = false;
  const load = async () => {
    const order = await getOrder(orderId);
    if (!cancelled) callback(order);
  };
  load();
  const timer = window.setInterval(load, 15000);
  return () => {
    cancelled = true;
    window.clearInterval(timer);
  };
}

/** Admin subscription for all orders */
export function subscribeToOrders(
  callback: (orders: Order[]) => void,
): () => void {
  let cancelled = false;
  const load = async () => {
    try {
      const res = await apiRequest<{ orders: Order[] }>("/api/admin/orders", {
        admin: true,
      });
      if (!cancelled) callback(res.orders || []);
    } catch {
      if (!cancelled) callback([]);
    }
  };
  load();
  const timer = window.setInterval(load, 15000);
  return () => {
    cancelled = true;
    window.clearInterval(timer);
  };
}

/** Admin subscription for manual invoices */
export function subscribeToInvoices(
  callback: (invoices: Order[]) => void,
): () => void {
  let cancelled = false;
  const load = async () => {
    try {
      const res = await apiRequest<{ invoices: Order[] }>("/api/admin/invoices", {
        admin: true,
      });
      if (!cancelled) callback(res.invoices || []);
    } catch {
      if (!cancelled) callback([]);
    }
  };
  load();
  const timer = window.setInterval(load, 15000);
  return () => {
    cancelled = true;
    window.clearInterval(timer);
  };
}

/** Subscription for a specific user's orders */
export function subscribeToUserOrders(
  _userId: string,
  callback: (orders: Order[]) => void,
): () => void {
  let cancelled = false;
  const load = async () => {
    try {
      const res = await apiRequest<{ orders: Order[] }>("/api/orders/my", {
        firebaseAuth: true,
      });
      if (!cancelled) callback(res.orders || []);
    } catch {
      if (!cancelled) callback([]);
    }
  };
  load();
  const timer = window.setInterval(load, 15000);
  return () => {
    cancelled = true;
    window.clearInterval(timer);
  };
}

/** Compress an image file before upload */
export function compressImage(
  file: File,
  maxWidth = 1200,
  quality = 0.7,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read failed"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Image load failed"));
      img.onload = () => {
        const ratio = Math.min(1, maxWidth / img.width);
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error("Compression failed"));
          },
          "image/jpeg",
          quality,
        );
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

/** Fetch live store settings from protected backend API */
export async function getStoreSettings(): Promise<any> {
  try {
    return await apiRequest("/api/store/settings");
  } catch (err) {
    console.error("Failed to fetch store settings:", err);
  }
  return null;
}

/** Build UPI deep link string for Merchant Accounts */
export function buildUpiLink(
  upiId: string,
  payeeName: string,
  amount: number,
  orderId: string,
): string {
  if (!upiId) return "";
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=Order-${encodeURIComponent(orderId)}&tr=${encodeURIComponent(orderId)}`;
}
