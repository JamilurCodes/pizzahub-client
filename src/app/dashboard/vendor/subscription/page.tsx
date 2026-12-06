import Link from "next/link"
import { ArrowRight, Crown, ShieldCheck } from "lucide-react"
import { SubscribePanel } from "@/components/dashboard/subscription/subscribe-panel"
import { ApiError } from "@/lib/api"
import { serverApiFetch } from "@/lib/server-api"
import type { SubscriptionStatusResponse } from "@/types/subscription"
import type { VendorOverview, VendorOverviewResponse } from "@/types/vendor"

export const metadata = {
  title: "Subscription",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

export default async function VendorSubscriptionPage() {
  let subscription: SubscriptionStatusResponse["subscription"] | null = null
  let overview: VendorOverview | null = null
  let errorMessage = ""

  const [statusResult, overviewResult] = await Promise.allSettled([
    serverApiFetch<SubscriptionStatusResponse>("/api/subscriptions/status"),
    serverApiFetch<VendorOverviewResponse>("/api/vendor/overview"),
  ])

  if (statusResult.status === "fulfilled") {
    subscription = statusResult.value.subscription
  } else {
    const error = statusResult.reason
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load your subscription. Make sure the PizzaHub API is running and try again."
  }

  if (overviewResult.status === "fulfilled") {
    overview = overviewResult.value.overview
  }

  const expiresAt = subscription?.expiresAt ? dateFormatter.format(new Date(subscription.expiresAt)) : null

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Vendor dashboard</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <Crown className="size-7 text-brand" />
          Subscription
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          The free plan allows three active menu items. Premium removes that limit for a single
          payment period.
        </p>
      </header>

      {errorMessage ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">Your subscription could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      ) : null}

      {subscription ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-5">
            <div className="rounded-2xl border border-black/6 bg-card p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    Current plan
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-foreground">
                    {subscription.plan === "premium" ? "Premium" : "Free"}
                  </p>
                </div>
                <span className="rounded-full bg-brand/8 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-brand">
                  {subscription.plan === "premium" ? "Unlimited slots" : "3 active slots"}
                </span>
              </div>

              <p className="mt-3 text-sm text-muted-foreground">
                {subscription.plan === "premium"
                  ? expiresAt
                    ? `Active until ${expiresAt}.`
                    : "Your Premium plan is active."
                  : expiresAt
                    ? `Your Premium plan ended on ${expiresAt}. Subscribe again to raise the limit.`
                    : "You are on the free plan with three active item slots."}
              </p>

              {overview ? (
                <div className="mt-4 rounded-xl bg-black/3 px-3 py-2 text-sm text-foreground/80">
                  <span className="font-semibold text-foreground">{overview.activeItems}</span> active item
                  {overview.activeItems === 1 ? "" : "s"} ·{" "}
                  <span className="font-semibold text-foreground">{overview.totalItems}</span> total item
                  {overview.totalItems === 1 ? "" : "s"}
                </div>
              ) : null}
            </div>

            <SubscribePanel plan={subscription.plan} expiresAt={subscription.expiresAt} />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-black/6 bg-card p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <ShieldCheck className="size-4 text-brand" />
                Plan comparison
              </h2>
              <dl className="mt-3 space-y-3 text-sm">
                <div>
                  <dt className="font-semibold text-foreground">Free</dt>
                  <dd className="text-muted-foreground">
                    Three approved items can be active at the same time. Additional items stay
                    pending or inactive.
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-foreground">Premium</dt>
                  <dd className="text-muted-foreground">
                    Unlimited active items for 30 days, a Premium badge and featured placement.
                  </dd>
                </div>
              </dl>
            </div>

            <Link
              href="/dashboard/vendor/menu"
              className="flex items-center justify-between rounded-2xl border border-black/6 bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm transition-colors hover:bg-black/3"
            >
              Manage my menu
              <ArrowRight className="size-4 text-muted-foreground" />
            </Link>
          </aside>
        </div>
      ) : null}
    </div>
  )
}
