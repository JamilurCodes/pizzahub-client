import { cn } from "@/lib/utils"
import { formatOrderPrice } from "@/lib/order-format"
import type { AdminTransaction, TransactionStatus } from "@/types/admin"

const statusStyles: Record<TransactionStatus, string> = {
  succeeded: "bg-green-100 text-green-800",
  pending: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
})

export function AdminTransactionsTable({ transactions }: { transactions: AdminTransaction[] }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-black/6 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <caption className="sr-only">Premium subscription payments</caption>
          <thead className="bg-black/3 text-xs uppercase tracking-[0.12em] text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">Vendor</th>
              <th scope="col" className="px-4 py-3 font-semibold">Plan</th>
              <th scope="col" className="px-4 py-3 font-semibold">Amount</th>
              <th scope="col" className="px-4 py-3 font-semibold">Status</th>
              <th scope="col" className="px-4 py-3 font-semibold">Date</th>
              <th scope="col" className="px-4 py-3 font-semibold">Stripe session</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => {
              const vendorName =
                transaction.vendor?.businessName?.trim() ||
                transaction.vendor?.name ||
                "Unknown vendor"

              return (
                <tr key={transaction.id} className="border-t border-black/6 align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-foreground">{vendorName}</p>
                    {transaction.vendor ? (
                      <p className="text-xs text-muted-foreground">{transaction.vendor.name}</p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 capitalize text-foreground/80">{transaction.plan}</td>
                  <td className="px-4 py-3 font-semibold text-brand">
                    {formatOrderPrice(transaction.amount, transaction.currency)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={cn(
                        "inline-flex rounded-full px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em]",
                        statusStyles[transaction.status],
                      )}
                    >
                      {transaction.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {dateFormatter.format(new Date(transaction.createdAt))}
                  </td>
                  <td className="px-4 py-3">
                    <span className="font-mono text-xs text-foreground/60">
                      {transaction.stripeSessionId.slice(0, 18)}…
                    </span>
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
