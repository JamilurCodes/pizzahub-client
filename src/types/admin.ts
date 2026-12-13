import type { MenuItem, MenuVendor } from "@/types/menu";
import type { DashboardRole } from "@/types/user";
import type { VendorSubscriptionPlan } from "@/types/vendor";

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  pages: number;
};

export type AdminOverview = {
  totalUsers: number;
  totalVendors: number;
  totalCustomers: number;
  totalItems: number;
  pendingItems: number;
  totalOrders: number;
  totalTransactions: number;
  totalRevenue: number;
};

export type AdminOverviewResponse = {
  overview: AdminOverview;
};

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: DashboardRole;
  isBlocked: boolean;
  businessName: string | null;
  subscriptionPlan: VendorSubscriptionPlan;
  subscriptionExpiresAt: string | null;
  createdAt: string;
};

export type AdminUsersResponse = {
  users: AdminUser[];
  pagination: Pagination;
};

export type AdminRoleUpdateResponse = {
  id: string;
  role: DashboardRole;
  previousRole: DashboardRole;
  /** Number of vendor listings moved to inactive when a vendor was demoted. */
  deactivatedItems: number;
};

export type AdminMenuResponse = {
  items: MenuItem[];
  pagination: Pagination;
};

export type TransactionStatus = "pending" | "succeeded" | "failed";

export type AdminTransaction = {
  id: string;
  vendorId: string;
  plan: VendorSubscriptionPlan;
  /** Already converted to dollars by the API. */
  amount: number;
  currency: string;
  stripeSessionId: string;
  stripeSubscriptionId: string | null;
  status: TransactionStatus;
  createdAt: string;
  vendor: MenuVendor | null;
};

export type AdminTransactionsResponse = {
  transactions: AdminTransaction[];
  pagination: Pagination;
};
