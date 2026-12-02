import type { VendorSubscriptionPlan } from "@/types/vendor";

export type SubscriptionStatusResponse = {
  subscription: {
    plan: VendorSubscriptionPlan;
    expiresAt: string | null;
  };
};

export type CheckoutResponse = {
  url: string;
  sessionId: string;
};

/** Display price; the API charges `STRIPE_PREMIUM_AMOUNT` (default 1999 cents). */
export const PREMIUM_PRICE_USD = 19.99;
export const PREMIUM_PERIOD_DAYS = 30;
