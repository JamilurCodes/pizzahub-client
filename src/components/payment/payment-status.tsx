"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { CheckCircle2, Clock, LoaderCircle, RotateCw, TriangleAlert } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { ApiError, apiFetch } from "@/lib/api"
import type { SubscriptionStatusResponse } from "@/types/subscription"

type Phase = "checking" | "active" | "still-processing" | "error"

const POLL_INTERVAL_MS = 3000
const MAX_ATTEMPTS = 15

export function PaymentStatus({ sessionId }: { sessionId?: string }) {
  const [phase, setPhase] = useState<Phase>("checking")
  const [errorMessage, setErrorMessage] = useState("")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let tries = 0

    async function run() {
      try {
        const result = await apiFetch<SubscriptionStatusResponse>("/api/subscriptions/status")

        if (cancelled) return

        if (result.subscription.plan === "premium") {
          setPhase("active")
          return
        }

        tries += 1

        if (tries >= MAX_ATTEMPTS) {
          setPhase("still-processing")
          return
        }

        timer = setTimeout(run, POLL_INTERVAL_MS)
      } catch (error) {
        if (cancelled) return

        setErrorMessage(
          error instanceof ApiError
            ? error.message
            : "We could not reach the PizzaHub API to confirm your plan.",
        )
        setPhase("error")
      }
    }

    void run()

    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [attempt])

  function retry() {
    setErrorMessage("")
    setPhase("checking")
    setAttempt((current) => current + 1)
  }

  if (phase === "active") {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center sm:p-8">
        <CheckCircle2 className="mx-auto size-10 text-green-700" />
        <h1 className="mt-3 text-2xl font-semibold text-green-950">Premium is active</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-green-900">
          Your payment was confirmed and your account now has unlimited active menu items.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            href="/dashboard/vendor/menu"
            className={buttonVariants({ className: "h-10 rounded-xl px-4 text-sm font-semibold" })}
          >
            Publish a new item
          </Link>
          <Link
            href="/dashboard/vendor/subscription"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 rounded-xl px-4 text-sm font-semibold",
            })}
          >
            View subscription
          </Link>
        </div>
      </div>
    )
  }

  if (phase === "still-processing") {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-center sm:p-8">
        <Clock className="mx-auto size-9 text-amber-700" />
        <h1 className="mt-3 text-2xl font-semibold text-amber-950">Payment still processing</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-amber-900">
          Stripe accepted the payment but the webhook has not updated your plan yet. This usually
          takes a few seconds — refresh once it completes, or contact support if it never arrives.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className={buttonVariants({ className: "h-10 rounded-xl px-4 text-sm font-semibold" })}
          >
            <RotateCw className="size-4" />
            Check again
          </button>
          <Link
            href="/dashboard/vendor/subscription"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 rounded-xl px-4 text-sm font-semibold",
            })}
          >
            Open subscription page
          </Link>
        </div>
      </div>
    )
  }

  if (phase === "error") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center sm:p-8">
        <TriangleAlert className="mx-auto size-9 text-red-700" />
        <h1 className="mt-3 text-2xl font-semibold text-red-950">We could not confirm your payment</h1>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-red-900">{errorMessage}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={retry}
            className={buttonVariants({ className: "h-10 rounded-xl px-4 text-sm font-semibold" })}
          >
            <RotateCw className="size-4" />
            Try again
          </button>
          <Link
            href="/dashboard/vendor/subscription"
            className={buttonVariants({
              variant: "outline",
              className: "h-10 rounded-xl px-4 text-sm font-semibold",
            })}
          >
            Subscription settings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-black/6 bg-card p-8 text-center shadow-sm">
      <LoaderCircle className="mx-auto size-9 animate-spin text-brand" />
      <h1 className="mt-3 text-2xl font-semibold text-foreground">Confirming your payment…</h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
        Stripe has sent you back to PizzaHub. We are waiting for the webhook to activate Premium on
        your account.
      </p>
      {sessionId ? (
        <p className="mt-4 break-all text-xs text-muted-foreground/80">
          Checkout session: <span className="font-mono">{sessionId}</span>
        </p>
      ) : null}
    </div>
  )
}
