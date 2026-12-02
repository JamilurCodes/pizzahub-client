import type { ReactNode } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RestrictedAccount } from "@/components/dashboard/restricted-account"
import { requireDashboardRole } from "@/lib/dashboard"

export default async function VendorDashboardLayout({ children }: { children: ReactNode }) {
  const { session, blocked } = await requireDashboardRole("vendor")

  if (blocked) return <RestrictedAccount />

  return (
    <DashboardShell
      role="vendor"
      user={{
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
        businessName: session.user.businessName,
      }}
    >
      {children}
    </DashboardShell>
  )
}
