import type { ReactNode } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RestrictedAccount } from "@/components/dashboard/restricted-account"
import { requireDashboardRole } from "@/lib/dashboard"

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const { session, blocked } = await requireDashboardRole("admin")

  if (blocked) return <RestrictedAccount />

  return (
    <DashboardShell
      role="admin"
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
