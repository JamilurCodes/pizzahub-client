"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Ban, Check, LoaderCircle, Trash2, X } from "lucide-react"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api"
import { formatOrderPrice } from "@/lib/order-format"
import { menuImageSrc } from "@/lib/url"
import type { MenuItem, MenuStatus } from "@/types/menu"

type PendingAction = "approve" | "reject" | "inactive" | "delete"

export function AdminMenuTable({ items }: { items: MenuItem[] }) {
  const router = useRouter()
  const [busyId, setBusyId] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<{ id: string; action: PendingAction } | null>(null)

  async function setStatus(item: MenuItem, status: MenuStatus) {
    setBusyId(item.id)

    try {
      await apiFetch(`/api/admin/menu/${item.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })

      toast.add({
        type: "success",
        title:
          status === "approved"
            ? "Item approved"
            : status === "rejected"
              ? "Item rejected"
              : "Item set to inactive",
        description:
          status === "approved"
            ? `${item.itemName} is now visible on the public menu.`
            : `${item.itemName} will not appear on the public menu.`,
      })

      setConfirm(null)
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

  async function deleteItem(item: MenuItem) {
    setBusyId(item.id)

    try {
      await apiFetch(`/api/admin/menu/${item.id}`, { method: "DELETE" })

      toast.add({
        type: "success",
        title: "Item deleted",
        description: `${item.itemName} was removed from the marketplace.`,
      })

      setConfirm(null)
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

  return (
    <div className="overflow-hidden rounded-2xl border border-black/6 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <caption className="sr-only">Marketplace menu items</caption>
          <thead className="bg-black/3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Item</th>
              <th scope="col" className="px-4 py-3 font-semibold">Vendor</th>
              <th scope="col" className="px-4 py-3 font-semibold">Price</th>
              <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">Moderation</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => {
              const busy = busyId === item.id
              const confirming = (action: PendingAction) =>
                confirm?.id === item.id && confirm.action === action
              const vendorName = item.vendor?.businessName?.trim() || item.vendor?.name

              return (
                <tr key={item.id} className="border-t border-black/6 align-top">
                  <td className="px-4 py-3">
                    <div className="flex items-start gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-secondary">
                        {item.images[0] ? (
                          <Image
                            src={menuImageSrc(item.images[0])}
                            alt={item.itemName}
                            fill
                            sizes="48px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{item.itemName}</p>
                        <p className="text-xs text-brand-orange">{item.category}</p>
                        <p className="truncate text-xs text-muted-foreground">{item.location}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">{vendorName ?? "Unknown vendor"}</p>
                      {item.vendor?.premium ? (
                        <p className="text-xs font-semibold text-brand-orange">Premium</p>
                      ) : (
                        <p className="text-xs text-muted-foreground">Free plan</p>
                      )}
                    </div>
                  </td>

                  <td className="px-4 py-3 font-semibold text-brand">
                    {formatOrderPrice(item.price)}
                  </td>

                  <td className="px-4 py-3">
                    <StatusBadge status={item.status} />
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {confirming("delete") ? (
                        <>
                          <span className="text-xs font-semibold text-red-900">Delete permanently?</span>
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => deleteItem(item)}
                          >
                            {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <Trash2 className="size-3.5" />}
                            Delete
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => setConfirm(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : confirming("reject") ? (
                        <>
                          <span className="text-xs font-semibold text-red-900">Reject this item?</span>
                          <Button
                            type="button"
                            variant="destructive"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => setStatus(item, "rejected")}
                          >
                            {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <X className="size-3.5" />}
                            Reject
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="rounded-lg"
                            disabled={busy}
                            onClick={() => setConfirm(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <>
                          {item.status !== "approved" ? (
                            <Button
                              type="button"
                              size="xs"
                              className="rounded-lg"
                              disabled={busy}
                              onClick={() => setStatus(item, "approved")}
                            >
                              {busy ? <LoaderCircle className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
                              Approve
                            </Button>
                          ) : null}

                          {item.status !== "rejected" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              className="rounded-lg"
                              disabled={busy}
                              onClick={() => setConfirm({ id: item.id, action: "reject" })}
                            >
                              <X className="size-3.5" />
                              Reject
                            </Button>
                          ) : null}

                          {item.status === "approved" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="xs"
                              className="rounded-lg"
                              disabled={busy}
                              onClick={() => setStatus(item, "inactive")}
                            >
                              <Ban className="size-3.5" />
                              Inactive
                            </Button>
                          ) : null}

                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="rounded-lg text-red-700 hover:bg-red-50 hover:text-red-800"
                            disabled={busy}
                            onClick={() => setConfirm({ id: item.id, action: "delete" })}
                          >
                            <Trash2 className="size-3.5" />
                            Delete
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
