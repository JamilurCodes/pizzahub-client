/**
 * Better Auth stores the last purchased plan, so an expired subscription keeps
 * `subscriptionPlan === "premium"` until somebody buys again. Screens that show
 * the effective plan must check the expiry too.
 */
export function hasActivePremium(
  plan: string | null | undefined,
  expiresAt: Date | string | null | undefined,
) {
  if (plan !== "premium") return false;
  if (!expiresAt) return true;

  const expiry = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);

  return !Number.isNaN(expiry.getTime()) && expiry.getTime() > Date.now();
}
