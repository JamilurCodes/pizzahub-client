import Link from "next/link";
import { ArrowRight, Bike, Leaf, ShieldCheck, Store } from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const benefits = [
  {
    icon: Store,
    title: "Neighbourhood kitchens",
    description:
      "Every pizza comes from an independent local restaurant, not a faceless chain. You always know who is cooking.",
  },
  {
    icon: Leaf,
    title: "Fresh, honest ingredients",
    description:
      "Slow-risen dough, quality cheese and toppings that taste like they were prepped this morning.",
  },
  {
    icon: Bike,
    title: "Hot, tracked delivery",
    description:
      "Follow your order from the kitchen to your door and know exactly when to set the table.",
  },
  {
    icon: ShieldCheck,
    title: "Order with confidence",
    description:
      "Clear prices, secure checkout and a support team that actually picks up when something goes wrong.",
  },
];

export function WhyChoose() {
  return (
    <section className="relative isolate overflow-hidden bg-ink py-20 text-white lg:py-24">
      <div
        aria-hidden="true"
        className="absolute -top-40 -right-32 -z-10 size-96 rounded-full bg-brand/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-48 -left-24 -z-10 size-80 rounded-full bg-brand-orange/15 blur-3xl"
      />

      <div className="mx-auto grid w-full max-w-370 gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-10">
        <Reveal>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
            Why choose PizzaHub
          </p>
          <h2 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
            Built around better pizza nights
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/70 sm:text-base">
            We bring the best local kitchens into one place, then get out of the way so you
            can focus on the good part — eating.
          </p>

          <Link
            href="/menu"
            className="group mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand-orange"
          >
            Explore the menu
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </Link>
        </Reveal>

        <div className="grid gap-4 sm:grid-cols-2">
          {benefits.map(({ icon: Icon, title, description }, index) => (
            <Reveal key={title} delay={index * 0.07}>
              <div className="h-full rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm transition-colors hover:border-brand-orange/40 hover:bg-white/8">
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-brand-orange/15 text-brand-orange">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/65">{description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
