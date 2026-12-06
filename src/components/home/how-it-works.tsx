import Link from "next/link";
import { ArrowRight, Bike, CalendarCheck, Search } from "lucide-react";
import { Reveal } from "@/components/home/reveal";

const steps = [
  {
    icon: Search,
    title: "Find your craving",
    description:
      "Browse approved pizzas from local kitchens, filter by category or area, and compare prices.",
  },
  {
    icon: CalendarCheck,
    title: "Order in a few taps",
    description:
      "Pick your delivery date, add your address and send the order straight to the restaurant.",
  },
  {
    icon: Bike,
    title: "Track it to your door",
    description:
      "Follow the order status from pending to accepted and get ready for a hot delivery.",
  },
];

export function HowItWorks() {
  return (
    <section className="mx-auto w-full max-w-370 px-5 py-20 sm:px-8 lg:px-10 lg:py-24">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-orange">
          How PizzaHub works
        </p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
          From craving to doorstep in three steps
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          No phone calls, no guesswork. Just a clear path from the menu to your table.
        </p>
      </Reveal>

      <div className="relative mt-12 grid gap-6 md:grid-cols-3">
        <div
          aria-hidden="true"
          className="absolute top-11 right-[16.6%] left-[16.6%] hidden h-px bg-linear-to-r from-transparent via-brand/30 to-transparent md:block"
        />

        {steps.map(({ icon: Icon, title, description }, index) => (
          <Reveal key={title} delay={index * 0.1} className="relative">
            <div className="flex h-full flex-col items-center rounded-2xl border border-black/6 bg-card px-6 py-8 text-center shadow-[0_18px_45px_-38px_rgba(23,19,16,0.55)]">
              <span className="relative inline-flex size-14 items-center justify-center rounded-2xl bg-brand/8 text-brand">
                <Icon aria-hidden="true" className="size-6" />
                <span className="absolute -top-2 -right-2 inline-flex size-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                  {index + 1}
                </span>
              </span>
              <h3 className="mt-5 text-lg font-semibold tracking-tight text-foreground">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{description}</p>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-12">
        <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-10 text-center text-white sm:px-12 sm:py-12">
          <div
            aria-hidden="true"
            className="absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-12 size-56 rounded-full bg-brand-orange/30 blur-2xl"
          />

          <div className="relative">
            <h2 className="text-balance text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              Hungry yet? Your next favourite is one click away.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
              Join thousands of pizza lovers supporting local restaurants in their
              neighbourhood.
            </p>
            <Link
              href="/menu"
              className="group mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-card px-6 text-sm font-semibold text-brand shadow-lg transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              Explore Pizza Menu
              <ArrowRight
                aria-hidden="true"
                className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
