"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, LoaderCircle, Pencil, PlusCircle, Trash2, UtensilsCrossed } from "lucide-react"
import { EmptyState } from "@/components/dashboard/empty-state"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api"
import { menuImageSrc } from "@/lib/url"
import { cn } from "@/lib/utils"
import type { MenuStatus, VendorMenuItem, VendorMenuItemResponse } from "@/types/menu"

const filters = ["all", "pending", "approved", "rejected", "inactive"] as const
type Filter = (typeof filters)[number]

const filterLabels: Record<Filter, string> = {
  all: "All items",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  inactive: "Inactive",
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium" })

function statusNote(status: MenuStatus) {
  if (status === "pending") return "Waiting for admin review."
  if (status === "rejected") return "Edit the content to resubmit this item for review."
  if (status === "inactive") return "Hidden from customers. Activate it when you are ready."
  return "Visible on the public menu."
}

export function VendorMenuList({ items }: { items: VendorMenuItem[] }) {
  const router = useRouter()
  const [filter, setFilter] = useState<Filter>("all")
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const counts = filters.reduce<Record<Filter, number>>(
    (result, value) => {
      result[value] = value === "all" ? items.length : items.filter((item) => item.status === value).length
      return result
    },
    { all: 0, pending: 0, approved: 0, rejected: 0, inactive: 0 },
  )

  const visibleItems = filter === "all" ? items : items.filter((item) => item.status === filter)

  async function toggleStatus(item: VendorMenuItem) {
    const nextStatus = item.status === "approved" ? "inactive" : "approved"
    setBusyId(item.id)

    try {
      await apiFetch<VendorMenuItemResponse>(`/api/vendor/menu/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      })
      toast.add({
        type: "success",
        title: nextStatus === "approved" ? "Item activated" : "Item hidden",
        description:
          nextStatus === "approved"
            ? "The item is visible on the public menu again."
            : "The item has been moved to inactive.",
      })
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not update this item",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setBusyId(null)
    }
  }

  async function deleteItem(item: VendorMenuItem) {
    setBusyId(item.id)

    try {
      await apiFetch<{ deleted: boolean }>(`/api/vendor/menu/${item.id}`, { method: "DELETE" })
      toast.add({
        type: "success",
        title: "Item deleted",
        description: `${item.itemName} has been removed from your menu.`,
      })
      setConfirmDeleteId(null)
      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not delete this item",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setBusyId(null)
    }
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={UtensilsCrossed}
        title="Your menu is empty"
        description="Add your first pizza or side. New items stay pending until an admin approves them."
        action={
          <Link
            href="/dashboard/vendor/menu/new"
            className={buttonVariants({ className: "h-10 rounded-xl px-4 text-sm font-semibold" })}
          >
            <PlusCircle className="size-4" />
            Add your first item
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

      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-black/15 bg-card/70 px-6 py-10 text-center">
          <p className="text-sm font-semibold text-foreground">No {filterLabels[filter].toLowerCase()}</p>
          <p className="mt-1 text-sm text-muted-foreground">Try another status filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleItems.map((item) => {
            const busy = busyId === item.id
            const confirming = confirmDeleteId === item.id

            return (
              <article
                key={item.id}
                className="overflow-hidden rounded-2xl border border-black/6 bg-card shadow-[0_14px_40px_-34px_rgba(23,19,16,0.4)]"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-40 w-full shrink-0 bg-secondary sm:h-auto sm:w-44">
                    <Image
                      src={menuImageSrc(item.images[0])}
                      alt={item.itemName}
                      fill
                      sizes="(max-width: 640px) 100vw, 176px"
                      className="object-cover"
                    />
                  </div>

                  <div className="flex min-w-0 flex-1 flex-col p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="truncate text-lg font-semibold tracking-tight text-foreground">
                            {item.itemName}
                          </h2>
                          <StatusBadge status={item.status} />
                        </div>
                        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-brand-orange">
                          {item.category}
                        </p>
                      </div>
                      <p className="text-lg font-bold text-brand">{currency.format(item.price)}</p>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>{item.location}</span>
                      <span>Added {dateFormatter.format(new Date(item.createdAt))}</span>
                    </div>

                    <p className="mt-3 text-xs font-medium text-foreground/65">{statusNote(item.status)}</p>

                    <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-black/6 pt-4">
                      {confirming ? (
                        <>
                          <span className="text-sm font-semibold text-red-900">Delete this item permanently?</span>
                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            className="h-9 rounded-xl px-3"
                            disabled={busy}
                            onClick={() => deleteItem(item)}
                          >
                            {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
                            Yes, delete
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-9 rounded-xl px-3"
                            disabled={busy}
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          <Link
                            href={`/dashboard/vendor/menu/${item.id}/edit`}
                            className={buttonVariants({
                              variant: "outline",
                              size: "sm",
                              className: "h-9 rounded-xl px-3",
                            })}
                          >
                            <Pencil className="size-3.5" />
                            Edit
                          </Link>

                          {item.status === "approved" || item.status === "inactive" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="h-9 rounded-xl px-3"
                              disabled={busy}
                              onClick={() => toggleStatus(item)}
                            >
                              {busy ? <LoaderCircle className="size-4 animate-spin" /> : <Eye className="size-3.5" />}
                              {item.status === "approved" ? "Deactivate" : "Activate"}
                            </Button>
                          ) : null}

                          {item.status === "approved" ? (
                            <Link
                              href={`/menu/${item.id}`}
                              className={buttonVariants({
                                variant: "ghost",
                                size: "sm",
                                className: "h-9 rounded-xl px-3",
                              })}
                            >
                              View public page
                            </Link>
                          ) : null}

                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="ml-auto h-9 rounded-xl px-3 text-red-700 hover:bg-red-50 hover:text-red-800"
                            disabled={busy}
                            onClick={() => setConfirmDeleteId(item.id)}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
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
