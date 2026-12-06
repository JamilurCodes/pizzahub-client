import Link from "next/link";
import { ArrowLeft, Pizza } from "lucide-react";

export default function MenuItemNotFound() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 items-center justify-center px-5 py-20 sm:px-8">
      <div className="w-full rounded-3xl border border-black/6 bg-card px-6 py-12 text-center shadow-sm">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand/8 text-brand"><Pizza className="size-7" /></span>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">We couldn&apos;t find that pizza</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">This menu item may have been removed or is no longer available.</p>
        <Link href="/menu" className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark">
          <ArrowLeft className="size-4" /> Back to the menu
        </Link>
      </div>
    </div>
  );
}
