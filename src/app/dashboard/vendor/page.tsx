import Link from "next/link"
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Crown,
  Eye,
  Package,
  PlusCircle,
  RefreshCw,
  Store,
  UtensilsCrossed,
} from "lucide-react"
import { DashboardBarChart } from "@/components/dashboard/bar-chart"
import { StatCard } from "@/components/dashboard/stat-card"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ApiError } from "@/lib/api"
import { serverApiFetch } from "@/lib/server-api"
import type { VendorOverview, VendorOverviewResponse } from "@/types/vendor"

export const metadata = {
  title: "Vendor overview",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

export default async function VendorOverviewPage() {
  let overview: VendorOverview | null = null
  let errorMessage = ""

  try {
    const result = await serverApiFetch<VendorOverviewResponse>("/api/vendor/overview")
    overview = result.overview
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not reach the PizzaHub API. Make sure the server is running and try again."
  }

  if (!overview) {
    return (
      <div className="space-y-6">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Vendor dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">Overview</h1>
        </header>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">Your dashboard could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
          <Link
            href="/dashboard/vendor"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-900 underline underline-offset-4"
          >
            <RefreshCw className="size-4" />
            Try again
          </Link>
        </div>
      </div>
    )
  }

  const isPremium = overview.subscriptionPlan === "premium"
  const limit = overview.activeItemLimit
  const activePercent = limit ? Math.min(100, Math.round((overview.activeItems / limit) * 100)) : 100
  const expiresAt = overview.subscriptionExpiresAt
    ? dateFormatter.format(new Date(overview.subscriptionExpiresAt))
    : null

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Vendor dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">Overview</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Track your menu, the orders waiting for a response, and your current subscription.
          </p>
        </div>

        <Link
          href="/dashboard/vendor/menu/new"
          className={buttonVariants({ className: "h-11 rounded-xl px-5 text-sm font-semibold" })}
        >
          <PlusCircle className="size-4" />
          Add menu item
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total items"
          value={overview.totalItems}
          hint="Everything you have submitted"
          icon={<Package className="size-5" />}
        />
        <StatCard
          label="Active items"
          value={overview.activeItems}
          hint="Approved and visible to customers"
          icon={<Eye className="size-5" />}
          accent="green"
        />
        <StatCard
          label="Pending orders"
          value={overview.pendingOrders}
          hint="Waiting for your response"
          icon={<ClipboardList className="size-5" />}
          accent="amber"
        />
        <StatCard
          label="Accepted orders"
          value={overview.acceptedOrders}
          hint="Orders you have confirmed"
          icon={<CheckCircle2 className="size-5" />}
          accent="green"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <DashboardBarChart
            title="Order pipeline"
            description="Pending orders need a response; accepted orders are confirmed."
            data={[
              { label: "Pending", value: overview.pendingOrders, hint: "Needs a response" },
              { label: "Accepted", value: overview.acceptedOrders, hint: "Confirmed" },
            ]}
          />

          <DashboardBarChart
            title="Menu visibility"
            description="Only approved items appear on the public menu."
            data={[
              { label: "Active", value: overview.activeItems, hint: "Visible" },
              { label: "Not active", value: Math.max(0, overview.totalItems - overview.activeItems), hint: "Pending, rejected or inactive" },
            ]}
          />
        </div>

        <div className="space-y-5">
          <Card className="rounded-2xl border-0 shadow-[0_14px_40px_-32px_rgba(23,19,16,0.45)] ring-1 ring-black/6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Crown className="size-4 text-brand-orange" />
                Subscription
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
                  {isPremium ? "Premium" : "Free plan"}
                </p>
                <span className="rounded-full bg-brand/8 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-brand">
                  {isPremium ? "Unlimited" : "3 active items"}
                </span>
              </div>

              {isPremium ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  {expiresAt ? `Active until ${expiresAt}.` : "Your Premium plan is active."}
                </p>
              ) : (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {overview.activeItems} of {limit ?? 3} active item slots used.
                  </p>
                  <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-black/6">
                    <div className="h-full rounded-full bg-brand" style={{ width: `${activePercent}%` }} />
                  </div>
                  <Link
                    href="/dashboard/vendor/subscription"
                    className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
                  >
                    Upgrade to Premium
                    <ArrowRight className="size-4" />
                  </Link>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-2xl border-0 shadow-[0_14px_40px_-32px_rgba(23,19,16,0.45)] ring-1 ring-black/6">
            <CardHeader>
              <CardTitle>Quick actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link
                href="/dashboard/vendor/menu"
                className="flex items-center justify-between rounded-xl border border-black/6 px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-black/3"
              >
                <span className="inline-flex items-center gap-2">
                  <UtensilsCrossed className="size-4 text-brand" />
                  Manage my menu
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/dashboard/vendor/orders"
                className="flex items-center justify-between rounded-xl border border-black/6 px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-black/3"
              >
                <span className="inline-flex items-center gap-2">
                  <ClipboardList className="size-4 text-brand" />
                  Review customer orders
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/dashboard/profile"
                className="flex items-center justify-between rounded-xl border border-black/6 px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-black/3"
              >
                <span className="inline-flex items-center gap-2">
                  <Store className="size-4 text-brand" />
                  Restaurant profile
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
              <Link
                href="/dashboard/vendor/subscription"
                className="flex items-center justify-between rounded-xl border border-black/6 px-3 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-black/3"
              >
                <span className="inline-flex items-center gap-2">
                  <Crown className="size-4 text-brand" />
                  Manage subscription
                </span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
