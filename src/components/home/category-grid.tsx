import Link from "next/link";
import { ArrowRight, Beef, CupSoda, Leaf, Pizza, Soup, Sparkles } from "lucide-react";
import { Reveal } from "@/components/home/reveal";
import { MENU_CATEGORIES, type MenuCategory } from "@/types/menu";

const categoryMeta: Record<
  MenuCategory,
  { icon: typeof Pizza; blurb: string }
> = {
  "Classic Pizzas": {
    icon: Pizza,
    blurb: "Margherita, pepperoni and the cheese-heavy favourites you grew up with.",
  },
  "Vegetarian Pizzas": {
    icon: Leaf,
    blurb: "Garden toppings, roasted vegetables and bright herb-forward pies.",
  },
  "Meat Lovers": {
    icon: Beef,
    blurb: "Loaded with pepperoni, sausage, bacon and slow-cooked meats.",
  },
  "Specialty / Gourmet Pizzas": {
    icon: Sparkles,
    blurb: "Chef-led combinations with premium ingredients and bold finishes.",
  },
  "Sides & Appetizers": {
    icon: Soup,
    blurb: "Garlic knots, wings, salads and everything worth sharing.",
  },
  "Beverages & Desserts": {
    icon: CupSoda,
    blurb: "Cold drinks and sweet endings to round off the perfect order.",
  },
};

export function CategoryGrid() {
  return (
    <section className="border-y border-black/6 bg-card">
      <div className="mx-auto w-full max-w-370 px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
        <Reveal className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
            Find your flavour
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
            Explore by category
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            From timeless classics to gourmet specials, every craving has a corner of the
            menu waiting for it.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MENU_CATEGORIES.map((category, index) => {
            const { icon: Icon, blurb } = categoryMeta[category];

            return (
              <Reveal key={category} delay={index * 0.05}>
                <Link
                  href={`/menu?category=${encodeURIComponent(category)}`}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-black/6 bg-cream/60 p-6 outline-none transition-all duration-200 hover:-translate-y-1 hover:border-brand/25 hover:bg-card hover:shadow-[0_24px_50px_-34px_rgba(23,19,16,0.5)] focus-visible:ring-3 focus-visible:ring-ring/40"
                >
                  <span
                    aria-hidden="true"
                    className="absolute -top-8 -right-8 size-24 rounded-full bg-brand/6 transition-transform duration-300 group-hover:scale-125"
                  />

                  <div className="relative">
                    <span className="inline-flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                      <Icon aria-hidden="true" className="size-6" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">
                      {category}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{blurb}</p>
                  </div>

                  <span className="relative mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    Explore category
                    <ArrowRight
                      aria-hidden="true"
                      className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
