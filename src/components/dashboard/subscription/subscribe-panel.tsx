"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CreditCard, LoaderCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { ApiError, apiFetch } from "@/lib/api"
import {
  PREMIUM_PERIOD_DAYS,
  PREMIUM_PRICE_USD,
  type CheckoutResponse,
} from "@/types/subscription"
import type { VendorSubscriptionPlan } from "@/types/vendor"

const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function SubscribePanel({
  plan,
  expiresAt,
}: {
  plan: VendorSubscriptionPlan
  expiresAt: string | null
}) {
  const router = useRouter()
  const [starting, setStarting] = useState(false)
  const [checking, setChecking] = useState(false)
  const isPremium = plan === "premium"

  async function startCheckout() {
    setStarting(true)

    try {
      const result = await apiFetch<CheckoutResponse>("/api/subscriptions/checkout", {
        method: "POST",
      })

      window.location.assign(result.url)
    } catch (error) {
      const paymentsDisabled = error instanceof ApiError && error.status === 503

      toast.add({
        type: "error",
        title: paymentsDisabled ? "Payments are not configured yet" : "Could not start checkout",
        description: paymentsDisabled
          ? "The PizzaHub API is missing its Stripe keys. Add STRIPE_SECRET_KEY and STRIPE_WEBHOOK_SECRET, then restart the server."
          : error instanceof ApiError
            ? error.message
            : "Please check your connection and try again.",
      })

      setStarting(false)
    }
  }

  async function refreshPlan() {
    setChecking(true)

    try {
      const result = await apiFetch<{ subscription: { plan: VendorSubscriptionPlan } }>(
        "/api/subscriptions/status",
      )

      if (result.subscription.plan === "premium") {
        toast.add({
          type: "success",
          title: "Premium is active",
          description: "Your account has been upgraded. Enjoy unlimited menu items.",
        })
      } else {
        toast.add({
          type: "info",
          title: "Still on the free plan",
          description: "Stripe has not confirmed the payment yet. Try again in a moment.",
        })
      }

      router.refresh()
    } catch (error) {
      toast.add({
        type: "error",
        title: "Could not check your plan",
        description: error instanceof ApiError ? error.message : "Please try again.",
      })
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="rounded-2xl border border-black/6 bg-card p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Sparkles className="size-5 text-brand-orange" />
            PizzaHub Premium
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {PREMIUM_PERIOD_DAYS} days of unlimited menu slots and a Premium badge on the storefront.
          </p>
        </div>
        <p className="text-2xl font-semibold tracking-[-0.03em] text-foreground">
          {price.format(PREMIUM_PRICE_USD)}
          <span className="ml-1 text-sm font-medium text-muted-foreground">
            / {PREMIUM_PERIOD_DAYS} days
          </span>
        </p>
      </div>

      <ul className="mt-4 grid gap-2 text-sm text-foreground/80 sm:grid-cols-2">
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brand" />
          Publish more than three active menu items
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brand" />
          Premium badge on your menu items
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brand" />
          Featured placement on the homepage
        </li>
        <li className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-1 size-1.5 shrink-0 rounded-full bg-brand" />
          One payment — no automatic renewal
        </li>
      </ul>

      {isPremium ? (
        <div className="mt-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
          <p className="text-sm font-semibold text-green-900">
            Premium is active
            {expiresAt ? ` until ${new Date(expiresAt).toLocaleDateString("en-US", { dateStyle: "medium" })}` : ""}
            .
          </p>
          <p className="mt-1 text-xs text-green-800">
            Your plan does not renew automatically. When it ends, you can subscribe again from this
            page.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="mt-3 h-9 rounded-xl px-3"
            onClick={refreshPlan}
            disabled={checking}
          >
            {checking ? <LoaderCircle className="size-4 animate-spin" /> : null}
            Refresh status
          </Button>
        </div>
      ) : (
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button
            type="button"
            className="h-11 rounded-xl px-5 text-sm font-semibold"
            onClick={startCheckout}
            disabled={starting}
          >
            {starting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <CreditCard className="size-4" />
            )}
            {starting ? "Opening Stripe…" : "Upgrade to Premium"}
          </Button>
          <Button
            type="button"
            variant="ghost"
            className="h-11 rounded-xl px-4 text-sm font-semibold"
            onClick={refreshPlan}
            disabled={checking}
          >
            {checking ? <LoaderCircle className="size-4 animate-spin" /> : null}
            I already paid
          </Button>
        </div>
      )}

      <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
        Checkout is handled by Stripe. Your plan is activated by the Stripe webhook, not by the
        success page, so a payment can take a few seconds to appear.
      </p>
    </div>
  )
}
