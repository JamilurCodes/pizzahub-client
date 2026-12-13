import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Sparkles } from "lucide-react";
import { menuImageSrc } from "@/lib/url";
import type { MenuItem } from "@/types/menu";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

export function MenuCard({ item }: { item: MenuItem }) {
  const image = menuImageSrc(item.images[0]);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-black/6 bg-card shadow-[0_12px_36px_-28px_rgba(23,19,16,0.45)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_20px_45px_-28px_rgba(23,19,16,0.4)]">
      <Link
        href={`/menu/${item.id}`}
        className="relative block aspect-4/3 overflow-hidden bg-secondary focus-visible:outline-3 focus-visible:outline-offset-[-3px] focus-visible:outline-brand"
        aria-label={`View ${item.itemName} details`}
      >
        <Image
          src={image}
          alt={item.itemName}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {item.vendor?.premium && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-brand shadow-sm backdrop-blur">
            <Sparkles className="size-3.5" /> Premium
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.13em] text-brand-orange">
              {item.category}
            </p>
            <h3 className="mt-2 line-clamp-1 text-lg font-semibold tracking-tight text-foreground">
              {item.itemName}
            </h3>
          </div>
          <p className="shrink-0 text-base font-bold text-brand">
            {currency.format(item.price)}
          </p>
        </div>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/6 pt-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">
              {item.vendor?.name ?? "Local restaurant"}
            </p>
            <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
              <MapPin className="size-3.5 shrink-0" /> {item.location}
            </p>
          </div>
          <Link
            href={`/menu/${item.id}`}
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-brand px-3.5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            Details <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
