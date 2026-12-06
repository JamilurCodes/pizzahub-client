"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Home, RotateCcw, TriangleAlert } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";

export default function AppError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full rounded-3xl border border-black/6 bg-card px-6 py-12 text-center shadow-[0_24px_60px_-40px_rgba(23,19,16,0.45)]">
        <span className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <TriangleAlert className="size-8" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
          Something went wrong
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          We hit an unexpected error while preparing this page. Try again — if it keeps happening,
          come back in a moment.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Button
            type="button"
            onClick={() => retry()}
            className="h-11 rounded-xl px-5 text-sm font-semibold"
          >
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Link
            href="/"
            className={buttonVariants({
              variant: "outline",
              className: "h-11 rounded-xl px-5 text-sm font-semibold",
            })}
          >
            <Home className="size-4" />
            Back home
          </Link>
        </div>
      </div>
    </section>
  );
}
