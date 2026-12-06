import Link from "next/link"
import { CreditCard } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { dashboardHome, getDashboardSession } from "@/lib/dashboard"
import { normalizeRole } from "@/types/user"

export const metadata = {
  title: "Checkout cancelled",
}

export default async function PaymentCancelPage() {
  const session = await getDashboardSession("/payment/cancel")
  const role = normalizeRole(session.user.role)

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 lg:py-16">
      <div className="rounded-2xl border border-black/6 bg-card p-8 text-center shadow-sm">
        <CreditCard className="mx-auto size-9 text-brand" />
        <h1 className="mt-3 text-2xl font-semibold text-foreground">Checkout cancelled</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          You left Stripe before finishing the payment, so nothing was charged and your plan has not
          changed. You can upgrade whenever you are ready.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href={role === "vendor" ? "/dashboard/vendor/subscription" : dashboardHome[role]}
            className={buttonVariants({ className: "h-10 rounded-xl px-4 text-sm font-semibold" })}
          >
            {role === "vendor" ? "Back to subscription" : "Back to my dashboard"}
          </Link>
          <Link
            href="/menu"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 rounded-xl px-4 text-sm font-semibold",
            })}
          >
            Browse the storefront
          </Link>
        </div>
      </div>
    </main>
  )
}
