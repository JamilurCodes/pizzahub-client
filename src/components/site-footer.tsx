import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaInstagram, FaXTwitter } from "react-icons/fa6";
import { Logo } from "@/components/logo";

const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse menu" },
  { href: "/sign-up", label: "Join PizzaHub" },
] as const;

const accountLinks = [
  { href: "/sign-in", label: "Sign in" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/menu", label: "Order again" },
] as const;

const socialLinks = [
  { href: "https://x.com/pizzahub", label: "PizzaHub on X", Icon: FaXTwitter },
  { href: "https://instagram.com/pizzahub", label: "PizzaHub on Instagram", Icon: FaInstagram },
  { href: "https://facebook.com/pizzahub", label: "PizzaHub on Facebook", Icon: FaFacebookF },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-black/6 bg-card">
      <div className="mx-auto grid w-full max-w-370 gap-10 px-5 py-12 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] lg:px-10 lg:py-16">
        <div className="max-w-sm">
          <Link
            href="/"
            aria-label="PizzaHub home"
            className="inline-flex rounded-md focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-brand"
          >
            <Logo />
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Bringing pizza lovers and neighbourhood restaurants together. Find your next
            favourite, one slice at a time.
          </p>

          <div className="mt-5 flex items-center gap-2">
            {socialLinks.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-black/10 text-foreground/65 outline-none transition-colors hover:border-brand/30 hover:bg-brand/5 hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/40"
              >
                <Icon aria-hidden="true" className="size-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground">Explore</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {exploreLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="transition-colors hover:text-brand">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground">Your account</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            {accountLinks.map((link) => (
              <li key={link.label}>
                <Link href={link.href} className="transition-colors hover:text-brand">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-foreground">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li>
              <a
                href="mailto:hello@pizzahub.com"
                className="inline-flex items-start gap-2.5 transition-colors hover:text-brand"
              >
                <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
                hello@pizzahub.com
              </a>
            </li>
            <li>
              <a
                href="tel:+15550130199"
                className="inline-flex items-start gap-2.5 transition-colors hover:text-brand"
              >
                <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
                +1 (555) 013-0199
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>
                24 Crust Street
                <br />
                Brooklyn, NY 11201
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-black/6">
        <div className="mx-auto flex w-full max-w-370 flex-col gap-2 px-5 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-10">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <p>Made for pizza lovers and local kitchens.</p>
        </div>
      </div>
    </footer>
  );
}
