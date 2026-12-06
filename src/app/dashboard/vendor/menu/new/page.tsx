import Link from "next/link"
import { ArrowLeft, PlusCircle } from "lucide-react"
import { MenuItemForm } from "@/components/dashboard/menu/menu-item-form"

export const metadata = {
  title: "Add menu item",
}

export default function NewMenuItemPage() {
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
          <PlusCircle className="size-7 text-brand" />
          Add menu item
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Describe the item, upload at least one photo, and submit it for admin review.
        </p>
      </header>

      <MenuItemForm mode="create" />
    </div>
  )
}
