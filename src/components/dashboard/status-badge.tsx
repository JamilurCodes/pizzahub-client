import { cn } from "@/lib/utils"

const statusStyles = {
  pending: "bg-amber-100 text-amber-800 ring-amber-200",
  approved: "bg-green-100 text-green-800 ring-green-200",
  rejected: "bg-red-100 text-red-800 ring-red-200",
  inactive: "bg-black/6 text-foreground/60 ring-black/10",
  accepted: "bg-green-100 text-green-800 ring-green-200",
  cancelled: "bg-black/6 text-foreground/60 ring-black/10",
} as const

export type StatusBadgeStatus = keyof typeof statusStyles

const labels: Record<StatusBadgeStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  inactive: "Inactive",
  accepted: "Accepted",
  cancelled: "Cancelled",
}

export function StatusBadge({ status }: { status: StatusBadgeStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.12em] ring-1 ring-inset",
        statusStyles[status],
      )}
    >
      {labels[status]}
    </span>
  )
}
