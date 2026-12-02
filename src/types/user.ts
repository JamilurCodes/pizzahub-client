export const DASHBOARD_ROLES = ["customer", "vendor", "admin"] as const

export type DashboardRole = (typeof DASHBOARD_ROLES)[number]

export function normalizeRole(value: unknown): DashboardRole {
  return DASHBOARD_ROLES.includes(value as DashboardRole)
    ? (value as DashboardRole)
    : "customer"
}
