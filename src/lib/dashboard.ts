import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"
import { normalizeRole, type DashboardRole } from "@/types/user"

export const dashboardHome: Record<DashboardRole, string> = {
  customer: "/dashboard/customer",
  vendor: "/dashboard/vendor",
  admin: "/dashboard/admin",
}

export async function getDashboardSession(callbackURL = "/dashboard") {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session) {
    redirect(`/sign-in?callbackURL=${encodeURIComponent(callbackURL)}`)
  }

  return session
}

/**
 * Guards a role dashboard. Blocked users are returned so the layout can show a
 * restricted-account state; users with the wrong role are sent to their own
 * dashboard instead of being shown another role's pages.
 */
export async function requireDashboardRole(role: DashboardRole) {
  const session = await getDashboardSession(dashboardHome[role])

  if (session.user.isBlocked) {
    return { session, blocked: true as const }
  }

  const actualRole = normalizeRole(session.user.role)

  if (actualRole !== role) {
    redirect(dashboardHome[actualRole])
  }

  return { session, blocked: false as const }
}
