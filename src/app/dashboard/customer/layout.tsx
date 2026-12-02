import type { ReactNode } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RestrictedAccount } from "@/components/dashboard/restricted-account"
import { requireDashboardRole } from "@/lib/dashboard"

export default async function CustomerDashboardLayout({ children }: { children: ReactNode }) {
  const { session, blocked } = await requireDashboardRole("customer")

  if (blocked) return <RestrictedAccount />

  return (
    <DashboardShell
      role="customer"
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      }}
    >
      {children}
    </DashboardShell>
  )
}
