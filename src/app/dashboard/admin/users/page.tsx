import { Users } from "lucide-react"
import { AdminUserFilters } from "@/components/dashboard/admin/user-filters"
import { AdminUserTable } from "@/components/dashboard/admin/user-table"
import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPagination } from "@/components/dashboard/pagination"
import { ApiError } from "@/lib/api"
import { getDashboardSession } from "@/lib/dashboard"
import { readPage, readParam } from "@/lib/search-params"
import { serverApiFetch } from "@/lib/server-api"
import type { AdminUsersResponse } from "@/types/admin"
import { DASHBOARD_ROLES } from "@/types/user"

export const metadata = {
  title: "Manage users",
}

type SearchParams = Promise<{ search?: string; role?: string; page?: string }>

export default async function AdminUsersPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const search = readParam(params.search).slice(0, 80)
  const requestedRole = readParam(params.role)
  const role = DASHBOARD_ROLES.includes(requestedRole as (typeof DASHBOARD_ROLES)[number])
    ? requestedRole
    : ""
  const page = readPage(params.page)

  const query = new URLSearchParams({ page: String(page), limit: "12" })
  if (search) query.set("search", search)
  if (role) query.set("role", role)

  const session = await getDashboardSession("/dashboard/admin/users")

  let data: AdminUsersResponse | null = null
  let errorMessage = ""

  try {
    data = await serverApiFetch<AdminUsersResponse>(`/api/admin/users?${query.toString()}`)
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load the account list. Make sure the PizzaHub API is running and try again."
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Admin dashboard</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <Users className="size-7 text-brand" />
          Manage users
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Blocking an account stops it from using protected PizzaHub features immediately. You cannot
          block yourself or another admin. Promote customers or vendors to admin here — you cannot
          change your own role, and the last admin cannot be demoted.
        </p>
      </header>

      <AdminUserFilters search={search} role={role} />

      {errorMessage ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">The account list could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      ) : data ? (
        <>
          <p className="text-xs text-muted-foreground">
            {data.pagination.total} account{data.pagination.total === 1 ? "" : "s"}
            {search ? ` matching “${search}”` : ""}
            {role ? ` with the ${role} role` : ""}.
          </p>

          {data.users.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No accounts match"
              description="Try a different search term or clear the role filter."
            />
          ) : (
            <AdminUserTable users={data.users} currentUserId={session.user.id} />
          )}

          <DashboardPagination
            page={data.pagination.page}
            pages={data.pagination.pages}
            basePath="/dashboard/admin/users"
            query={{ search, role }}
          />
        </>
      ) : null}
    </div>
  )
}
