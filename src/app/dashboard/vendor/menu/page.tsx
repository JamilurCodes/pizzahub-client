import Link from "next/link"
import { PlusCircle, UtensilsCrossed } from "lucide-react"
import { PlanUsageBanner } from "@/components/dashboard/menu/plan-usage-banner"
import { VendorMenuList } from "@/components/dashboard/menu/menu-list"
import { buttonVariants } from "@/components/ui/button"
import { ApiError } from "@/lib/api"
import { serverApiFetch } from "@/lib/server-api"
import type { VendorMenuListResponse, VendorMenuItem } from "@/types/menu"
import type { VendorOverview, VendorOverviewResponse } from "@/types/vendor"

export const metadata = {
  title: "My menu",
}

export default async function VendorMenuPage() {
  let items: VendorMenuItem[] = []
  let overview: VendorOverview | null = null
  let errorMessage = ""

  const [menuResult, overviewResult] = await Promise.allSettled([
    serverApiFetch<VendorMenuListResponse>("/api/vendor/menu"),
    serverApiFetch<VendorOverviewResponse>("/api/vendor/overview"),
  ])

  if (menuResult.status === "fulfilled") {
    items = menuResult.value.items
  } else {
    const error = menuResult.reason
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load your menu. Make sure the PizzaHub API is running and try again."
  }

  if (overviewResult.status === "fulfilled") {
    overview = overviewResult.value.overview
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Vendor dashboard</p>
          <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
            <UtensilsCrossed className="size-7 text-brand" />
            My menu
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
            New items stay pending until an admin approves them. Approved items appear on the public menu.
          </p>
        </div>

        <Link
          href="/dashboard/vendor/menu/new"
          className={buttonVariants({ className: "h-11 rounded-xl px-5 text-sm font-semibold" })}
        >
          <PlusCircle className="size-4" />
          Add item
        </Link>
      </header>

      {errorMessage ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">Your menu could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      ) : (
        <>
          {overview ? (
            <PlanUsageBanner
              plan={overview.subscriptionPlan}
              activeItems={overview.activeItems}
              limit={overview.activeItemLimit}
            />
          ) : null}

          <VendorMenuList items={items} />
        </>
      )}
    </div>
  )
}
