import { ShieldCheck } from "lucide-react"
import { AdminMenuFilters } from "@/components/dashboard/admin/menu-filters"
import { AdminMenuTable } from "@/components/dashboard/admin/menu-table"
import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPagination } from "@/components/dashboard/pagination"
import { ApiError } from "@/lib/api"
import { readPage, readParam } from "@/lib/search-params"
import { serverApiFetch } from "@/lib/server-api"
import type { AdminMenuResponse } from "@/types/admin"

export const metadata = {
  title: "Manage menu",
}

const MENU_STATUSES = ["pending", "approved", "rejected", "inactive"] as const

type SearchParams = Promise<{ search?: string; status?: string; page?: string }>

export default async function AdminMenuPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const search = readParam(params.search).slice(0, 80)
  const requestedStatus = readParam(params.status)
  const status = MENU_STATUSES.includes(requestedStatus as (typeof MENU_STATUSES)[number])
    ? requestedStatus
    : ""
  const page = readPage(params.page)

  const query = new URLSearchParams({ page: String(page), limit: "12" })
  if (search) query.set("search", search)
  if (status) query.set("status", status)

  let data: AdminMenuResponse | null = null
  let errorMessage = ""

  try {
    data = await serverApiFetch<AdminMenuResponse>(`/api/admin/menu?${query.toString()}`)
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load the menu. Make sure the PizzaHub API is running and try again."
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Admin dashboard</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <ShieldCheck className="size-7 text-brand" />
          Manage menu
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Approving an item publishes it to the storefront. Free-plan vendors are capped at three
          active items — the API returns a limit message when approval would exceed it.
        </p>
      </header>

      <AdminMenuFilters search={search} status={status} />

      {errorMessage ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">The menu could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      ) : data ? (
        <>
          <p className="text-xs text-muted-foreground">
            {data.pagination.total} item{data.pagination.total === 1 ? "" : "s"}
            {search ? ` matching “${search}”` : ""}
            {status ? ` with status “${status}”` : ""}.
          </p>

          {data.items.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No menu items match"
              description="Adjust the search term or status filter to review other items."
            />
          ) : (
            <AdminMenuTable items={data.items} />
          )}

          <DashboardPagination
            page={data.pagination.page}
            pages={data.pagination.pages}
            basePath="/dashboard/admin/menu"
            query={{ search, status }}
          />
        </>
      ) : null}
    </div>
  )
}
