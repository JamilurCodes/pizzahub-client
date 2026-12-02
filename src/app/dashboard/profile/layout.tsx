import type { ReactNode } from "react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { RestrictedAccount } from "@/components/dashboard/restricted-account"
import { getDashboardSession } from "@/lib/dashboard"
import { normalizeRole } from "@/types/user"

export default async function ProfileLayout({ children }: { children: ReactNode }) {
  const session = await getDashboardSession("/dashboard/profile")

  if (session.user.isBlocked) return <RestrictedAccount />

  const role = normalizeRole(session.user.role)

  return (
    <DashboardShell
      role={role}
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
