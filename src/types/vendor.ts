export type VendorSubscriptionPlan = "free" | "premium"

export type VendorOverview = {
  totalItems: number
  activeItems: number
  pendingOrders: number
  acceptedOrders: number
  subscriptionPlan: VendorSubscriptionPlan
  subscriptionExpiresAt: string | null
  activeItemLimit: number | null
}

export type VendorOverviewResponse = {
  overview: VendorOverview
}
