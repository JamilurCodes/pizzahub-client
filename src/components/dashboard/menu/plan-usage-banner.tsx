import Link from "next/link"
import { ArrowRight, Crown } from "lucide-react"
import type { VendorSubscriptionPlan } from "@/types/vendor"

export function PlanUsageBanner({
  plan,
  activeItems,
  limit,
}: {
  plan: VendorSubscriptionPlan
  activeItems: number
  limit: number | null
}) {
  const isPremium = plan === "premium" || limit === null
  const remaining = limit === null ? null : Math.max(0, limit - activeItems)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-black/6 bg-card px-4 py-3 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex size-9 items-center justify-center rounded-xl bg-brand/8 text-brand">
          <Crown className="size-4" />
        </span>
        <div>
          <p className="text-sm font-semibold text-foreground">
            {isPremium ? "Premium plan" : "Free plan"}
          </p>
          <p className="text-xs text-muted-foreground">
            {isPremium
              ? "Unlimited active menu items."
              : remaining === 0
                ? `All ${limit} active slots are used. Deactivate an item or upgrade to publish more.`
                : `${activeItems} of ${limit} active slots used · ${remaining} remaining.`}
          </p>
        </div>
      </div>

      {!isPremium ? (
        <Link
          href="/dashboard/vendor/subscription"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
        >
          Upgrade
          <ArrowRight className="size-4" />
        </Link>
      ) : null}
    </div>
  )
}
