import Link from "next/link"
import { BadgeDollarSign, Store } from "lucide-react"
import { AdminTransactionsTable } from "@/components/dashboard/admin/transactions-table"
import { EmptyState } from "@/components/dashboard/empty-state"
import { DashboardPagination } from "@/components/dashboard/pagination"
import { buttonVariants } from "@/components/ui/button"
import { ApiError } from "@/lib/api"
import { readPage } from "@/lib/search-params"
import { serverApiFetch } from "@/lib/server-api"
import type { AdminTransactionsResponse } from "@/types/admin"

export const metadata = {
  title: "Transactions",
}

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const params = await searchParams
  const page = readPage(params.page)
  const query = new URLSearchParams({ page: String(page), limit: "20" })

  let data: AdminTransactionsResponse | null = null
  let errorMessage = ""

  try {
    data = await serverApiFetch<AdminTransactionsResponse>(
      `/api/admin/transactions?${query.toString()}`,
    )
  } catch (error) {
    errorMessage =
      error instanceof ApiError
        ? error.message
        : "We could not load the payment log. Make sure the PizzaHub API is running and try again."
  }

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">Admin dashboard</p>
        <h1 className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.045em] text-foreground sm:text-4xl">
          <BadgeDollarSign className="size-7 text-brand" />
          Transactions
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Every Premium checkout session Stripe reports. Amounts are shown in the checkout currency
          and the log is read-only.
        </p>
      </header>

      {errorMessage ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
          <h2 className="font-semibold text-red-950">The payment log could not load</h2>
          <p className="mt-2 text-sm leading-relaxed text-red-900">{errorMessage}</p>
        </div>
      ) : data ? (
        <>
          <p className="text-xs text-muted-foreground">
            {data.pagination.total} transaction{data.pagination.total === 1 ? "" : "s"} recorded.
          </p>

          {data.transactions.length === 0 ? (
            <EmptyState
              icon={Store}
              title="No transactions yet"
              description="Premium checkouts will appear here once a vendor subscribes. Stripe keys are required on the API for checkout to work."
              action={
                <Link
                  href="/dashboard/admin/users"
                  className={buttonVariants({
                    variant: "outline",
                    className: "h-10 rounded-xl px-4 text-sm font-semibold",
                  })}
                >
                  Review vendor accounts
                </Link>
              }
            />
          ) : (
            <AdminTransactionsTable transactions={data.transactions} />
          )}

          <DashboardPagination
            page={data.pagination.page}
            pages={data.pagination.pages}
            basePath="/dashboard/admin/transactions"
          />
        </>
      ) : null}
    </div>
  )
}
