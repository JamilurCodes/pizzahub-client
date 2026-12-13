import Link from "next/link"
import {
  ArrowRight,
  BadgeDollarSign,
  ClipboardList,
  ShieldCheck,
  Store,
  UserRound,
  Users,
  UtensilsCrossed,
} from "lucide-react"
import { DashboardBarChart } from "@/components/dashboard/bar-chart"
import { StatCard } from "@/components/dashboard/stat-card"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ApiError } from "@/lib/api"
import { formatOrderPrice } from "@/lib/order-format"
import { serverApiFetch } from "@/lib/server-api"
import type { AdminOverview, AdminOverviewResponse } from "@/types/admin"

export const metadata = {
  title: "Admin overview",
}

export default async function AdminOverviewPage() {
  let overview: AdminOverview | null = null
  let errorMessage = ""

  try {
    const result = await serverApiFetch<AdminOverviewResponse>("/api/admin/overview")
    overview = result.overview
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load the platform overview. Make sure the PizzaHub API is running and try again."
  }

  if (!overview) {
    return (
      <div className="space-y-6">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Admin dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">Overview</h1>
        </header>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">The platform overview could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      </div>
    )
  }

  const admins = Math.max(0, overview.totalUsers - overview.totalVendors - overview.totalCustomers)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Admin dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">Overview</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Moderation queue, marketplace activity and subscription revenue at a glance.
          </p>
        </div>

        <Link
          href="/dashboard/admin/menu?status=pending"
          className={buttonVariants({ className: "h-11 rounded-xl px-5 text-sm font-semibold" })}
        >
          <ShieldCheck className="size-4" />
          Review pending items
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={overview.totalUsers}
          hint={`${overview.totalCustomers} customers · ${overview.totalVendors} vendors`}
          icon={<Users className="size-5" />}
        />
        <StatCard
          label="Vendors"
          value={overview.totalVendors}
          hint="Stores on the marketplace"
          icon={<Store className="size-5" />}
          accent="amber"
        />
        <StatCard
          label="Customers"
          value={overview.totalCustomers}
          hint="Accounts that can order"
          icon={<UserRound className="size-5" />}
          accent="green"
        />
        <StatCard
          label="Premium revenue"
          value={formatOrderPrice(overview.totalRevenue)}
          hint={`${overview.totalTransactions} successful payment${overview.totalTransactions === 1 ? "" : "s"}`}
          icon={<BadgeDollarSign className="size-5" />}
          accent="brand"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Menu items"
          value={overview.totalItems}
          hint="Across every vendor"
          icon={<UtensilsCrossed className="size-5" />}
          accent="ink"
        />
        <StatCard
          label="Pending review"
          value={overview.pendingItems}
          hint="Waiting for an admin decision"
          icon={<ShieldCheck className="size-5" />}
          accent="amber"
        />
        <StatCard
          label="Orders"
          value={overview.totalOrders}
          hint="All customer requests"
          icon={<ClipboardList className="size-5" />}
          accent="brand"
        />
        <StatCard
          label="Transactions"
          value={overview.totalTransactions}
          hint="Successful premium payments"
          icon={<BadgeDollarSign className="size-5" />}
          accent="green"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <DashboardBarChart
          title="Accounts by role"
          description="Who is using PizzaHub right now."
          data={[
            { label: "Customers", value: overview.totalCustomers, hint: "Ordering accounts" },
            { label: "Vendors", value: overview.totalVendors, hint: "Store accounts" },
            { label: "Admins", value: admins, hint: "Moderators" },
          ]}
        />

        <DashboardBarChart
          title="Marketplace activity"
          description="Menu supply against demand and premium conversions."
          data={[
            { label: "Menu items", value: overview.totalItems, hint: `${overview.pendingItems} pending` },
            { label: "Orders", value: overview.totalOrders, hint: "All time" },
            { label: "Premium payments", value: overview.totalTransactions, hint: "Succeeded" },
          ]}
        />
      </div>

      <Card className="rounded-2xl border-0 shadow-[0_14px_40px_-32px_rgba(23,19,16,0.45)] ring-1 ring-black/6">
        <CardHeader>
          <CardTitle>Management</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-2 sm:grid-cols-3">
          {[
            {
              href: "/dashboard/admin/users",
              label: "Manage users",
              description: "Search accounts, change roles, block or unblock them.",
              icon: Users,
            },
            {
              href: "/dashboard/admin/menu",
              label: "Manage menu",
              description: "Approve, reject or delete marketplace items.",
              icon: ShieldCheck,
            },
            {
              href: "/dashboard/admin/transactions",
              label: "Transactions",
              description: "Read the Premium payment log.",
              icon: BadgeDollarSign,
            },
          ].map((entry) => (
            <Link
              key={entry.href}
              href={entry.href}
              className="group flex items-start gap-3 rounded-xl border border-black/6 px-3 py-3 transition-colors hover:bg-black/3"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/8 text-brand">
                <entry.icon className="size-4" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-sm font-semibold text-foreground">
                  {entry.label}
                  <ArrowRight className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                </span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                  {entry.description}
                </span>
              </span>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
