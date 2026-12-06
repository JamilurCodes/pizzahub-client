import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Pencil } from "lucide-react"
import { MenuItemForm } from "@/components/dashboard/menu/menu-item-form"
import { ApiError } from "@/lib/api"
import { serverApiFetch } from "@/lib/server-api"
import type { VendorMenuListResponse, VendorMenuItem } from "@/types/menu"

export const metadata = {
  title: "Edit menu item",
}

export default async function EditMenuItemPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let item: VendorMenuItem | undefined
  let errorMessage = ""

  try {
    const result = await serverApiFetch<VendorMenuListResponse>("/api/vendor/menu")
    item = result.items.find((entry) => entry.id === id)
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load this item. Make sure the PizzaHub API is running and try again."
  }

  if (errorMessage) {
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h1 className="font-semibold text-red-950">This item could not load</h1>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
          <Link
            href="/dashboard/vendor/menu"
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-900 underline underline-offset-4"
          >
            <ArrowLeft className="size-4" />
            Back to my menu
          </Link>
        </div>
      </div>
    )
  }

  if (!item) notFound()

  return (
    <div className="space-y-6">
      <header>
        <Link
          href="/dashboard/vendor/menu"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground/60 transition-colors hover:text-brand"
        >
          <ArrowLeft className="size-3.5" />
          Back to my menu
        </Link>
        <h1 className="mt-3 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <Pencil className="size-6 text-brand" />
          Edit {item.itemName}
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Content changes are saved immediately. Rejected items are resubmitted for review after you
          save.
        </p>
      </header>

      <MenuItemForm mode="edit" item={item} />
    </div>
  )
}
