import { ClipboardList } from "lucide-react"
import { CustomerOrderList } from "@/components/dashboard/orders/customer-order-list"
import { ApiError } from "@/lib/api"
import { serverApiFetch } from "@/lib/server-api"
import type { CustomerOrder, CustomerOrdersResponse } from "@/types/order"

export const metadata = {
  title: "My orders",
}

export default async function CustomerOrdersPage() {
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

  const pending = orders.filter((order) => order.status === "pending").length
  const accepted = orders.filter((order) => order.status === "accepted").length

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Customer dashboard</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <ClipboardList className="size-7 text-brand" />
          My orders
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Only pending requests can be cancelled. Once a vendor accepts an order, contact them if you
          need to change it.
        </p>
      </header>

      {errorMessage ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">Your orders could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              { label: "Pending", value: pending, hint: "Waiting for a vendor" },
              { label: "Accepted", value: accepted, hint: "Confirmed deliveries" },
              { label: "Total", value: orders.length, hint: "Every request you sent" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-black/6 bg-card px-4 py-3 shadow-sm"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground">{stat.hint}</p>
              </div>
            ))}
          </div>

          <CustomerOrderList orders={orders} />
        </>
      )}
    </div>
  )
}
