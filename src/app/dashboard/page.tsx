import { redirect } from "next/navigation"
import { RestrictedAccount } from "@/components/dashboard/restricted-account"
import { dashboardHome, getDashboardSession } from "@/lib/dashboard"
import { normalizeRole } from "@/types/user"

export default async function DashboardPage() {
  const session = await getDashboardSession("/dashboard")

  if (session.user.isBlocked) {
    return <RestrictedAccount />
  }

  redirect(dashboardHome[normalizeRole(session.user.role)])
}
