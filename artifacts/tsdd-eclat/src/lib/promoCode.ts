// src/lib/promoCode.ts
import { apiRequest } from "./apiClient";

export type PromoCode = {
  code: string;
  discount: number;
  type: "percentage" | "fixed";
  offerId: string;
  minOrderAmount: number;
};

/* =====================================
   VALIDATE PROMO CODE (PROTECTED API)
===================================== */
export async function validatePromoCode(
  code: string
): Promise<PromoCode | null> {
  if (!code || !code.trim()) return null;

  const normalized = code.trim().toUpperCase();

  try {
    const res = await apiRequest<{ valid: boolean; promo: PromoCode }>(
      "/api/promo/validate",
      {
        method: "POST",
        body: { code: normalized },
      },
    );
    return res?.promo || null;
  } catch (err) {
    console.warn("Failed to validate promo code", err);
    return null;
  }
}

/* =====================================
   CALCULATE DISCOUNT (SAFE)
===================================== */
export function calculateDiscount(
  subtotal: number,
  promoCode: PromoCode
): number {
  if (!Number.isFinite(subtotal) || subtotal <= 0) return 0;

  const discount = Number(promoCode.discount);
  if (!Number.isFinite(discount) || discount <= 0) return 0;

  if (promoCode.type === "percentage") {
    return Math.round((subtotal * discount) / 100);
  }

  // fixed
  return Math.min(discount, subtotal);
}
