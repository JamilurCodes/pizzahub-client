"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ArrowLeft,
  ClipboardList,
  Crown,
  LayoutDashboard,
  PlusCircle,
  ReceiptText,
  ShieldCheck,
  UserRound,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react"
import { UserAvatar } from "@/components/user-avatar"
import { cn } from "@/lib/utils"
import type { DashboardRole } from "@/types/user"

type DashboardUser = {
  name: string
  email: string
  image?: string | null
  businessName?: string | null
}

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
  exact?: boolean
}

const roleLabel: Record<DashboardRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

const navByRole: Record<DashboardRole, NavItem[]> = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/vendor/menu", label: "My menu", icon: UtensilsCrossed },
    { href: "/dashboard/vendor/menu/new", label: "Add item", icon: PlusCircle, exact: true },
    { href: "/dashboard/vendor/orders", label: "Customer orders", icon: ClipboardList },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound, exact: true },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/customer/orders", label: "My orders", icon: ClipboardList },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound, exact: true },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/dashboard/admin/users", label: "Manage users", icon: Users },
    { href: "/dashboard/admin/menu", label: "Manage menu", icon: ShieldCheck },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: ReceiptText },
    { href: "/dashboard/profile", label: "Profile", icon: UserRound, exact: true },
  ],
}

function isActive(pathname: string, item: NavItem, siblings: NavItem[]) {
  if (item.exact) return pathname === item.href

  // `/dashboard/vendor/menu/new` is its own nav entry, so the broader
  // "My menu" entry must not also stay highlighted on that page.
  if (siblings.some((sibling) => sibling.exact && sibling.href === pathname && sibling.href !== item.href)) {
    return false
  }

  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

export function DashboardShell({
  role,
  user,
  children,
}: {
  role: DashboardRole
  user: DashboardUser
  children: ReactNode
}) {
  const pathname = usePathname()
  const displayName = user.businessName?.trim() || user.name

  return (
    <div className="mx-auto flex w-full max-w-370 flex-1 flex-col gap-6 px-5 py-8 sm:px-8 lg:flex-row lg:gap-10 lg:px-10 lg:py-12">
      <aside className="lg:w-64 lg:shrink-0">
        <div className="rounded-2xl border border-black/6 bg-card p-4 shadow-sm lg:sticky lg:top-28">
          <div className="flex items-center gap-3">
            <UserAvatar name={displayName} image={user.image} className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">{displayName}</p>
              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            </div>
          </div>

          <p className="mt-3 inline-flex rounded-full bg-brand/8 px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-brand">
            {roleLabel[role]} dashboard
          </p>

          <nav
            aria-label={`${roleLabel[role]} dashboard navigation`}
            className="mt-4 flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
          >
            {navByRole[role].map((item) => {
              const active = isActive(pathname, item, navByRole[role])

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-brand text-white shadow-[0_8px_18px_-12px_rgba(198,58,46,0.9)]"
                      : "text-foreground/70 hover:bg-black/4 hover:text-foreground",
                  )}
                >
                  <item.icon className="size-4" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </Link>
              )
            })}
          </nav>

          <Link
            href="/menu"
            className="mt-4 inline-flex items-center gap-2 border-t border-black/6 pt-4 text-xs font-semibold text-foreground/60 transition-colors hover:text-brand"
          >
            <ArrowLeft className="size-3.5" />
            Back to storefront
          </Link>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
