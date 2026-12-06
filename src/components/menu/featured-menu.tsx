import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import { Reveal } from "@/components/home/reveal";
import { MenuCard } from "@/components/menu/menu-card";
import { publicApiFetch } from "@/lib/api";
import type { FeaturedMenuResponse } from "@/types/menu";

export async function FeaturedMenu() {
  let result: FeaturedMenuResponse | null = null;

  try {
    result = await publicApiFetch<FeaturedMenuResponse>("/api/menu/featured");
  } catch {
    // Keep the storefront available when the API is temporarily unreachable.
  }

  return (
    <section className="mx-auto w-full max-w-370 px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
      <Reveal className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
            <Flame className="size-4" /> From our local kitchens
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
            Pizzas worth gathering for
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Discover freshly prepared favourites from restaurants in your neighbourhood.
          </p>
        </div>
        <Link
          href="/menu"
          className="inline-flex h-11 items-center gap-2 self-start rounded-xl border border-brand/20 px-4 text-sm font-semibold text-brand transition-colors hover:bg-brand/5 sm:self-auto"
        >
          Browse all pizzas <ArrowRight className="size-4" />
        </Link>
      </Reveal>

      {result?.items.length ? (
        <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {result.items.slice(0, 6).map((item, index) => (
            <Reveal key={item.id} delay={index * 0.05}>
              <MenuCard item={item} />
            </Reveal>
          ))}
        </div>
      ) : (
        <Reveal className="mt-9">
          <div className="rounded-2xl border border-dashed border-black/15 bg-card/70 px-6 py-12 text-center">
            <p className="font-semibold text-foreground">The menu is getting ready</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Approved pizzas from local restaurants will appear here soon.
            </p>
            <Link href="/menu" className="mt-4 inline-flex text-sm font-semibold text-brand hover:underline">
              Explore the menu
            </Link>
          </div>
        </Reveal>
      )}
    </section>
  );
}
