import Link from "next/link"
import { PaymentStatus } from "@/components/payment/payment-status"
import { buttonVariants } from "@/components/ui/button"
import { dashboardHome, getDashboardSession } from "@/lib/dashboard"
import { normalizeRole } from "@/types/user"

export const metadata = {
  title: "Payment received",
}

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>
}) {
  const { session_id: sessionId } = await searchParams
  const session = await getDashboardSession("/payment/success")
  const role = normalizeRole(session.user.role)

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8 lg:py-16">
      <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
        Checkout complete
      </p>
      <div className="mt-4">
        {role === "vendor" ? (
          <PaymentStatus sessionId={sessionId} />
        ) : (
          <div className="rounded-2xl border border-black/6 bg-card p-8 text-center shadow-sm">
            <h1 className="text-2xl font-semibold text-foreground">Payment received</h1>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Thanks for your payment. Premium subscriptions apply to vendor accounts only, so there
              is nothing else to activate here.
            </p>
            <Link
              href={dashboardHome[role]}
              className={buttonVariants({ className: "mt-5 h-10 rounded-xl px-4 text-sm font-semibold" })}
            >
              Back to my dashboard
            </Link>
          </div>
        )}
      </div>
    </main>
  )
}
