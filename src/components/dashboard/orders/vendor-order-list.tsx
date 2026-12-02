"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import {
  CalendarDays,
  Check,
  ClipboardList,
  LoaderCircle,
  MapPin,
  MessageSquare,
  X,
} from "lucide-react"
import { EmptyState } from "@/components/dashboard/empty-state"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { UserAvatar } from "@/components/user-avatar"
import { ApiError, apiFetch } from "@/lib/api"
import { cn } from "@/lib/utils"
import type { OrderResponse, OrderStatus, VendorOrder } from "@/types/order"

const filters = ["pending", "accepted", "rejected", "cancelled", "all"] as const
type Filter = (typeof filters)[number]

const filterLabels: Record<Filter, string> = {
  pending: "Needs a response",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
  all: "All orders",
}

const emptyLabels: Record<Filter, string> = {
  pending: "pending orders",
  accepted: "accepted orders",
  rejected: "rejected orders",
  cancelled: "cancelled orders",
  all: "orders",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

function formatDate(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? "—" : dateFormatter.format(date)
}

export function VendorOrderList({ orders }: { orders: VendorOrder[] }) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>(() =>
    orders.some((order) => order.status === "pending") ? "pending" : "all",
  )
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmRejectId, setConfirmRejectId] = useState<string | null>(null)

  const counts = filters.reduce<Record<Filter, number>>(
    (result, value) => {
      result[value] = value === "all" ? orders.length : orders.filter((order) => order.status === value).length
      return result
    },
    { pending: 0, accepted: 0, rejected: 0, cancelled: 0, all: 0 },
  )

  const visibleOrders = filter === "all" ? orders : orders.filter((order) => order.status === filter)

  async function updateStatus(order: VendorOrder, status: Extract<OrderStatus, "accepted" | "rejected">) {
    setBusyId(order.id)

    try {
      await apiFetch<OrderResponse>(`/api/vendor/orders/${order.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })

      toast.add({
        type: "success",
        title: status === "accepted" ? "Order accepted" : "Order rejected",
        description:
          status === "accepted"
            ? `${order.itemName} is confirmed for ${formatDate(order.deliveryDate)}.`
            : `${order.customer?.name ?? "The customer"} will see that this order was rejected.`,
      })

      setConfirmRejectId(null)
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not update this order",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })

      if (error instanceof ApiError && error.status === 409) {
        router.refresh()
      }
    } finally {
      setBusyId(null)
    }
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No orders yet"
        description="When a customer orders one of your approved items, the request appears here for you to accept or reject."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => setFilter(value)}
            aria-pressed={filter === value}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === value
                ? "bg-ink text-white"
                : "bg-white text-ink/65 ring-1 ring-black/8 hover:bg-black/3 hover:text-ink",
            )}
          >
            {filterLabels[value]}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[0.65rem]",
                filter === value ? "bg-white/15 text-white" : "bg-black/6 text-ink/60",
              )}
            >
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-white/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-ink">Nothing here</p>
          <p className="mt-1 text-sm text-muted-foreground">
            There are no {emptyLabels[filter]}.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => {
            const busy = busyId === order.id
            const confirming = confirmRejectId === order.id

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-black/6 bg-white shadow-[0_14px_40px_-34px_rgba(23,19,16,0.4)]"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-36 w-full shrink-0 bg-[#f0e5d8] sm:h-auto sm:w-40">
                    {order.itemImage ? (
                      <Image
                        src={order.itemImage}
                        alt={order.itemName}
                        fill
                        sizes="(max-width: 640px) 100vw, 160px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs font-semibold text-ink/40">
                        No photo
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-lg font-semibold tracking-tight text-ink">
                            {order.itemName}
                          </h2>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Ordered {formatDate(order.createdAt)}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-brand">{currency.format(order.price)}</p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-black/3 px-3 py-2">
                      <UserAvatar
                        name={order.customer?.name ?? "Customer"}
                        image={order.customer?.image ?? null}
                        className="size-8"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {order.customer?.name ?? "Customer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.customer?.email ?? "Email unavailable"}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-3 grid gap-2 text-sm">
                      <div className="flex items-start gap-2">
                        <CalendarDays className="mt-0.5 size-4 shrink-0 text-brand" />
                        <div>
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                            Delivery date
                          </dt>
                          <dd className="font-medium text-ink">{formatDate(order.deliveryDate)}</dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                        <div className="min-w-0">
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                            Delivery address
                          </dt>
                          <dd className="break-words font-medium text-ink">{order.deliveryAddress}</dd>
                        </div>
                      </div>

                      {order.message ? (
                        <div className="flex items-start gap-2">
                          <MessageSquare className="mt-0.5 size-4 shrink-0 text-brand" />
                          <div className="min-w-0">
                            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                              Customer message
                            </dt>
                            <dd className="break-words text-ink/80">{order.message}</dd>
                          </div>
                        </div>
                      ) : null}
                    </dl>

                    {order.status === "pending" ? (
                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-black/6 pt-4">
                        {confirming ? (
                          <>
                            <span className="text-sm font-semibold text-red-900">
                              Reject this order?
                            </span>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => updateStatus(order, "rejected")}
                            >
                              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <X className="size-4" />}
                              Yes, reject
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => setConfirmRejectId(null)}
                            >
                              Keep pending
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => updateStatus(order, "accepted")}
                            >
                              {busy ? (
                                <LoaderCircle className="size-4 animate-spin" />
                              ) : (
                                <Check className="size-4" />
                              )}
                              Accept order
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => setConfirmRejectId(order.id)}
                            >
                              <X className="size-4" />
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
