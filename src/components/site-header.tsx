"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { ArrowRight, LayoutDashboard, LogOut, Menu, UserRound, X } from "lucide-react"
import { Logo } from "@/components/logo"
import { ThemeToggle } from "@/components/theme-toggle"
import { UserAvatar } from "@/components/user-avatar"
import { UserMenu } from "@/components/user-menu"
import { toast } from "@/components/ui/toast"
import { authClient } from "@/lib/auth.client"
import { cn } from "@/lib/utils"

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse menu" },
] as const

function dashboardLabel(role?: string | null) {
  if (role === "vendor") return "Vendor dashboard"
  if (role === "admin") return "Admin dashboard"
  return "My dashboard"
}

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/"
  return pathname === href || pathname.startsWith(`${href}/`)
}

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session } = authClient.useSession()
  const user = session?.user
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  // The mobile menu belongs to the route it was opened on, so navigation
  // (including browser back/forward) closes it without an effect.
  const menuOpen = menuOpenPath === pathname

  const links = user
    ? [...publicLinks, { href: "/dashboard", label: dashboardLabel(user.role) }]
    : publicLinks

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpenPath(null)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  const onSignOut = async () => {
    setSigningOut(true)
    await authClient.signOut()
    setSigningOut(false)
    setMenuOpenPath(null)
    toast.add({ type: "success", title: "Signed out", description: "See you at the next slice." })
    router.push("/")
    router.refresh()
  }

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-black/6 bg-card/95 backdrop-blur-md transition-shadow duration-300",
        scrolled && "shadow-[0_10px_30px_-18px_rgba(23,19,16,0.45)]",
      )}
    >
      <div className="mx-auto flex h-20 max-w-370 items-center gap-4 px-5 sm:px-8 lg:h-24 lg:gap-8 lg:px-10">
        <Link
          href="/"
          aria-label="PizzaHub home"
          className="shrink-0 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <Logo />
        </Link>

        <nav aria-label="Main navigation" className="hidden flex-1 justify-center gap-8 lg:flex xl:gap-12">
          {links.map((link) => {
            const active = isActive(pathname, link.href)

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative py-2 text-[0.95rem] font-medium text-foreground/70 transition-colors after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-brand after:transition-transform after:duration-300 hover:text-foreground hover:after:scale-x-100",
                  active && "text-foreground after:scale-x-100",
                )}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 sm:gap-4 lg:gap-6">
          <ThemeToggle className="size-10 sm:size-11" />

          {user ? (
            <UserMenu
              name={user.name}
              email={user.email}
              image={user.image}
              role={user.role}
            />
          ) : (
            <>
              <Link
                href="/sign-in"
                className="hidden rounded-md py-2 text-[0.95rem] font-medium text-foreground/75 outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/40 sm:inline-flex"
              >
                Sign in
              </Link>

              <Link
                href="/sign-up"
                className="group hidden h-12 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(198,58,46,0.8)] outline-none transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-[0_16px_30px_-12px_rgba(198,58,46,0.85)] focus-visible:ring-3 focus-visible:ring-ring/40 sm:inline-flex lg:h-[3.4rem] lg:px-6 lg:text-[0.95rem]"
              >
                Join PizzaHub
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() =>
              setMenuOpenPath((open) => (open === pathname ? null : pathname))
            }
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="inline-flex size-11 items-center justify-center rounded-xl border border-black/10 bg-card text-foreground outline-none transition-colors hover:bg-black/4 focus-visible:ring-3 focus-visible:ring-ring/40 lg:hidden"
          >
            {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-navigation"
          className="animate-in border-t border-black/6 bg-card fade-in slide-in-from-top-2 duration-200 lg:hidden"
        >
          <nav aria-label="Mobile navigation" className="mx-auto max-w-370 px-5 py-4 sm:px-8">
            <ul className="flex flex-col">
              {links.map((link) => {
                const active = isActive(pathname, link.href)

                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setMenuOpenPath(null)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between border-b border-black/6 py-3.5 text-base font-medium text-foreground/75 transition-colors hover:text-foreground",
                        active && "text-brand",
                      )}
                    >
                      {link.label}
                      <ArrowRight className="size-4 opacity-40" />
                    </Link>
                  </li>
                )
              })}
            </ul>

            {user ? (
              <div className="mt-4 flex flex-col gap-2 pb-2">
                <div className="mb-1 flex items-center gap-3 rounded-xl bg-black/3 p-3">
                  <UserAvatar name={user.name} image={user.image} className="size-10" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpenPath(null)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-black/10 text-sm font-semibold text-foreground transition-colors hover:bg-black/4"
                >
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>

                <Link
                  href="/dashboard/profile"
                  onClick={() => setMenuOpenPath(null)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-black/10 text-sm font-semibold text-foreground transition-colors hover:bg-black/4"
                >
                  <UserRound className="size-4" />
                  Profile settings
                </Link>

                <button
                  type="button"
                  onClick={onSignOut}
                  disabled={signingOut}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand text-sm font-semibold text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
                >
                  <LogOut className="size-4" />
                  {signingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-2 pb-2">
                <Link
                  href="/sign-up"
                  onClick={() => setMenuOpenPath(null)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
                >
                  Join PizzaHub
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/sign-in"
                  onClick={() => setMenuOpenPath(null)}
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-black/10 text-sm font-semibold text-foreground transition-colors hover:bg-black/4"
                >
                  Sign in
                </Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
