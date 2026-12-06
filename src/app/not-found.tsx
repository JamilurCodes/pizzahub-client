import Link from "next/link";
import { ArrowLeft, Pizza } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full rounded-3xl border border-black/6 bg-card px-6 py-12 text-center shadow-[0_24px_60px_-40px_rgba(23,19,16,0.45)]">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-brand/8 text-brand">
          <Pizza className="size-8" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.22em] text-brand-orange">
          404 — Page not found
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
          This slice is missing
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          The page you were looking for has been moved, removed, or never existed. Let&apos;s get
          you back to something delicious.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className={buttonVariants({ className: "h-11 rounded-xl px-5 text-sm font-semibold" })}
          >
            <ArrowLeft className="size-4" />
            Back home
          </Link>
          <Link
            href="/menu"
            className={buttonVariants({
              variant: "outline",
              className: "h-11 rounded-xl px-5 text-sm font-semibold",
            })}
          >
            Browse the menu
          </Link>
        </div>
      </div>
    </section>
  );
}
