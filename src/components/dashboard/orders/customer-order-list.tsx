"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  CalendarDays,
  ClipboardList,
  LoaderCircle,
  MapPin,
  MessageSquare,
  Store,
  X,
} from "lucide-react"
import { EmptyState } from "@/components/dashboard/empty-state"
import { menuImageSrc } from "@/lib/url"
import { OrderTimeline } from "@/components/dashboard/orders/order-timeline"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { UserAvatar } from "@/components/user-avatar"
import { ApiError, apiFetch } from "@/lib/api"
import { formatOrderDate, formatOrderPrice } from "@/lib/order-format"
import { cn } from "@/lib/utils"
import type { CustomerOrder } from "@/types/order"

const filters = ["pending", "accepted", "rejected", "cancelled", "all"] as const
type Filter = (typeof filters)[number]

const filterLabels: Record<Filter, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
  cancelled: "Cancelled",
  all: "All orders",
}

export function CustomerOrderList({ orders }: { orders: CustomerOrder[] }) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null)

  const counts = filters.reduce<Record<Filter, number>>(
    (result, value) => {
      result[value] = value === "all" ? orders.length : orders.filter((order) => order.status === value).length
      return result
    },
    { pending: 0, accepted: 0, rejected: 0, cancelled: 0, all: 0 },
  )

  const visibleOrders = filter === "all" ? orders : orders.filter((order) => order.status === filter)

  async function cancelOrder(order: CustomerOrder) {
    setBusyId(order.id)

    try {
      await apiFetch(`/api/orders/${order.id}/cancel`, { method: "PATCH" })

      toast.add({
        type: "success",
        title: "Order cancelled",
        description: `${order.itemName} is no longer requested for ${formatOrderDate(order.deliveryDate)}.`,
      })

      setConfirmCancelId(null)
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not cancel this order",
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
        title="You have not ordered yet"
        description="Browse the menu, open a pizza you like and send an order request to the vendor. Your requests will appear here."
        action={
          <Link
            href="/menu"
            className={buttonVariants({ className: "h-10 rounded-xl px-4 text-sm font-semibold" })}
          >
            Browse the menu
          </Link>
        }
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
                ? "bg-foreground text-background"
                : "bg-card text-foreground/65 ring-1 ring-black/8 hover:bg-black/3 hover:text-foreground",
            )}
          >
            {filterLabels[value]}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[0.65rem]",
                filter === value ? "bg-background/15 text-background" : "bg-black/6 text-foreground/60",
              )}
            >
              {counts[value]}
            </span>
          </button>
        ))}
      </div>

      {visibleOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-card/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-foreground">Nothing here</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try another status filter to see the rest of your orders.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleOrders.map((order) => {
            const busy = busyId === order.id
            const confirming = confirmCancelId === order.id
            const vendorName = order.vendor?.businessName?.trim() || order.vendor?.name

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-black/6 bg-card shadow-[0_14px_40px_-34px_rgba(23,19,16,0.4)]"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-36 w-full shrink-0 bg-secondary sm:h-auto sm:w-40">
                    {order.itemImage ? (
                      <Image
                        src={menuImageSrc(order.itemImage)}
                        alt={order.itemName}
                        fill
                        sizes="(max-width: 640px) 100vw, 160px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-xs font-semibold text-foreground/40">
                        No photo
                      </div>
                    )}
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">
                            {order.itemName}
                          </h2>
                          <StatusBadge status={order.status} />
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Requested {formatOrderDate(order.createdAt)}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-brand">{formatOrderPrice(order.price)}</p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-black/3 px-3 py-2">
                      <UserAvatar name={order.vendor?.name ?? "Vendor"} image={order.vendor?.image ?? null} className="size-8" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {vendorName ?? "Vendor unavailable"}
                        </p>
                        <p className="inline-flex items-center gap-1 truncate text-xs text-muted-foreground">
                          <Store className="size-3" />
                          {order.vendor?.premium ? "Premium vendor" : "PizzaHub vendor"}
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
                          <dd className="font-medium text-foreground">{formatOrderDate(order.deliveryDate)}</dd>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <MapPin className="mt-0.5 size-4 shrink-0 text-brand" />
                        <div className="min-w-0">
                          <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                            Delivery address
                          </dt>
                          <dd className="break-words font-medium text-foreground">{order.deliveryAddress}</dd>
                        </div>
                      </div>

                      {order.message ? (
                        <div className="flex items-start gap-2">
                          <MessageSquare className="mt-0.5 size-4 shrink-0 text-brand" />
                          <div className="min-w-0">
                            <dt className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                              Your message
                            </dt>
                            <dd className="break-words text-foreground/80">{order.message}</dd>
                          </div>
                        </div>
                      ) : null}
                    </dl>

                    <OrderTimeline
                      status={order.status}
                      createdAt={order.createdAt}
                      updatedAt={order.updatedAt}
                      deliveryDate={order.deliveryDate}
                    />

                    {order.status === "pending" ? (
                      <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-black/6 pt-4">
                        {confirming ? (
                          <>
                            <span className="text-sm font-semibold text-red-900">
                              Cancel this order?
                            </span>
                            <Button
                              type="button"
                              variant="destructive"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => cancelOrder(order)}
                            >
                              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <X className="size-4" />}
                              Yes, cancel
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => setConfirmCancelId(null)}
                            >
                              Keep order
                            </Button>
                          </>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-9 rounded-xl px-3"
                            disabled={busy}
                            onClick={() => setConfirmCancelId(order.id)}
                          >
                            <X className="size-4" />
                            Cancel request
                          </Button>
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
