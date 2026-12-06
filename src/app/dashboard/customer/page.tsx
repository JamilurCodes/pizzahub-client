import Link from "next/link"
import { ArrowRight, CheckCircle2, ClipboardList, Clock, Package, XCircle } from "lucide-react"
import { DashboardBarChart } from "@/components/dashboard/bar-chart"
import { StatCard } from "@/components/dashboard/stat-card"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ApiError } from "@/lib/api"
import { formatOrderDate, formatOrderPrice } from "@/lib/order-format"
import { serverApiFetch } from "@/lib/server-api"
import type { CustomerOrder, CustomerOrdersResponse } from "@/types/order"

export const metadata = {
  title: "Customer overview",
}

export default async function CustomerOverviewPage() {
  let orders: CustomerOrder[] = []
  let errorMessage = ""

  try {
    const result = await serverApiFetch<CustomerOrdersResponse>("/api/orders/mine")
    orders = result.orders
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load your orders. Make sure the PizzaHub API is running and try again."
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <header>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Customer dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">Overview</h1>
        </header>

        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">Your dashboard could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      </div>
    )
  }

  const countByStatus = {
    pending: orders.filter((order) => order.status === "pending").length,
    accepted: orders.filter((order) => order.status === "accepted").length,
    rejected: orders.filter((order) => order.status === "rejected").length,
    cancelled: orders.filter((order) => order.status === "cancelled").length,
  }

  const recentOrders = orders.slice(0, 3)
  const totalSpend = orders
    .filter((order) => order.status === "accepted")
    .reduce((total, order) => total + order.price, 0)

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Customer dashboard</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">Overview</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            Track your order requests and see what the vendors have confirmed.
          </p>
        </div>

        <Link
          href="/menu"
          className={buttonVariants({ className: "h-11 rounded-xl px-5 text-sm font-semibold" })}
        >
          Browse the menu
          <ArrowRight className="size-4" />
        </Link>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total orders"
          value={orders.length}
          hint="Every request you have sent"
          icon={<Package className="size-5" />}
        />
        <StatCard
          label="Pending"
          value={countByStatus.pending}
          hint="Waiting for the vendor"
          icon={<Clock className="size-5" />}
          accent="amber"
        />
        <StatCard
          label="Accepted"
          value={countByStatus.accepted}
          hint="Confirmed by the vendor"
          icon={<CheckCircle2 className="size-5" />}
          accent="green"
        />
        <StatCard
          label="Declined"
          value={countByStatus.rejected}
          hint="Rejected by the vendor"
          icon={<XCircle className="size-5" />}
          accent="ink"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <DashboardBarChart
          title="Order status"
          description="Where your requests stand right now."
          data={[
            { label: "Pending", value: countByStatus.pending, hint: "Awaiting a response" },
            { label: "Accepted", value: countByStatus.accepted, hint: "Confirmed" },
            { label: "Rejected", value: countByStatus.rejected, hint: "Declined by vendor" },
            { label: "Cancelled", value: countByStatus.cancelled, hint: "Cancelled by you" },
          ]}
        />

        <Card className="rounded-2xl border-0 shadow-[0_14px_40px_-32px_rgba(23,19,16,0.45)] ring-1 ring-black/6">
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            {recentOrders.length === 0 ? (
              <div className="rounded-xl border border-dashed border-black/12 px-4 py-6 text-center">
                <ClipboardList className="mx-auto size-6 text-foreground/30" />
                <p className="mt-2 text-sm font-semibold text-foreground">No orders yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Your latest requests will show up here.
                </p>
              </div>
            ) : (
              <ul className="space-y-2">
                {recentOrders.map((order) => (
                  <li
                    key={order.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-black/6 px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{order.itemName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {order.vendor?.businessName?.trim() || order.vendor?.name || "Vendor"} ·{" "}
                        {formatOrderDate(order.createdAt)}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-black/6 pt-4">
              <p className="text-xs text-muted-foreground">
                Accepted orders total{" "}
                <span className="font-semibold text-foreground">{formatOrderPrice(totalSpend)}</span>
              </p>
              <Link
                href="/dashboard/customer/orders"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:underline"
              >
                All orders
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
