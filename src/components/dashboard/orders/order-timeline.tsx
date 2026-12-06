import { Check, Clock, X } from "lucide-react"
import { cn } from "@/lib/utils"
import type { OrderStatus } from "@/types/order"

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
})

function formatMoment(value: string | null | undefined) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : dateFormatter.format(date)
}

type StepState = "done" | "current" | "failed" | "upcoming"

type Step = {
  label: string
  detail: string | null
  state: StepState
}

const stateStyles: Record<StepState, string> = {
  done: "bg-green-100 text-green-800",
  current: "bg-amber-100 text-amber-800",
  failed: "bg-red-100 text-red-800",
  upcoming: "bg-black/6 text-muted-foreground",
}

const stateIcons: Record<StepState, typeof Check> = {
  done: Check,
  current: Clock,
  failed: X,
  upcoming: Clock,
}

/**
 * A plain-language order timeline for the customer view. Times come from the
 * order document (`createdAt` when it was placed, `updatedAt` when the vendor
 * decided), so it never invents progress that has not happened.
 */
export function OrderTimeline({
  status,
  createdAt,
  updatedAt,
  deliveryDate,
}: {
  status: OrderStatus
  createdAt: string
  updatedAt: string
  deliveryDate: string
}) {
  const placedAt = formatMoment(createdAt)
  const decidedAt = formatMoment(updatedAt)
  const delivery = formatMoment(deliveryDate)

  const steps: Step[] = [{ label: "Request sent", detail: placedAt, state: "done" }]

  if (status === "pending") {
    steps.push(
      {
        label: "Waiting for the vendor",
        detail: "The restaurant has not answered yet",
        state: "current",
      },
      {
        label: "Delivery",
        detail: delivery ? `Planned for ${delivery}` : null,
        state: "upcoming",
      },
    )
  } else if (status === "accepted") {
    steps.push(
      { label: "Accepted by the vendor", detail: decidedAt, state: "done" },
      {
        label: "Delivery",
        detail: delivery ? `Scheduled for ${delivery}` : null,
        state: "upcoming",
      },
    )
  } else if (status === "rejected") {
    steps.push({
      label: "Rejected by the vendor",
      detail: decidedAt ? `${decidedAt} — try another restaurant` : null,
      state: "failed",
    })
  } else {
    steps.push({
      label: "Cancelled by you",
      detail: decidedAt,
      state: "failed",
    })
  }

  return (
    <div className="mt-4 border-t border-black/6 pt-4">
      <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
        Order progress
      </p>

      <ol aria-label="Order progress" className="mt-3">
        {steps.map((step, index) => {
          const Icon = stateIcons[step.state]
          const last = index === steps.length - 1

          return (
            <li key={`${step.label}-${index}`} className="relative flex gap-3 pb-4 last:pb-0">
              {last ? null : (
                <span
                  aria-hidden="true"
                  className="absolute top-6 bottom-0 left-[0.6875rem] w-px bg-black/10"
                />
              )}

              <span
                className={cn(
                  "relative z-10 mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full ring-4 ring-card",
                  stateStyles[step.state],
                )}
              >
                <Icon className="size-3.5" />
              </span>

              <div className="min-w-0">
                <p
                  className={cn(
                    "text-sm font-semibold",
                    step.state === "upcoming" ? "text-muted-foreground" : "text-foreground",
                  )}
                >
                  {step.label}
                </p>
                {step.detail ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                    {step.detail}
                  </p>
                ) : null}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
