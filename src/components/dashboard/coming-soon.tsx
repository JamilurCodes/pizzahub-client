import { Construction, type LucideIcon } from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"

export function DashboardComingSoon({
  title,
  description,
  icon: Icon = Construction,
}: {
  title: string
  description: string
  icon?: LucideIcon
}) {
  return (
    <section className="flex min-h-80 flex-col items-start justify-center rounded-2xl border border-dashed border-black/15 bg-white/70 p-8">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-brand/8 text-brand">
        <Icon className="size-6" />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-[-0.035em] text-ink sm:text-3xl">
        {title}
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">{description}</p>
      <Link
        href="/dashboard"
        className={buttonVariants({
          variant: "outline",
          className: "mt-6 h-10 rounded-xl px-4 text-sm font-semibold",
        })}
      >
        Back to dashboard
      </Link>
    </section>
  )
}
