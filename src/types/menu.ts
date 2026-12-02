export const MENU_CATEGORIES = [
  "Classic Pizzas",
  "Vegetarian Pizzas",
  "Meat Lovers",
  "Specialty / Gourmet Pizzas",
  "Sides & Appetizers",
  "Beverages & Desserts",
] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];
export type MenuStatus = "pending" | "approved" | "rejected" | "inactive";

export type MenuVendor = {
  id: string;
  name: string;
  businessName: string | null;
  image: string | null;
  premium: boolean;
};

export type MenuItem = {
  id: string;
  vendorId: string;
  itemName: string;
  category: MenuCategory;
  description: string;
  price: number;
  location: string;
  images: string[];
  status: MenuStatus;
  createdAt: string;
  updatedAt?: string;
  vendor: MenuVendor | null;
};

export type MenuListResponse = {
  items: MenuItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
};

export type FeaturedMenuResponse = {
  items: MenuItem[];
};

export type MenuDetailsResponse = {
  item: MenuItem;
};

/** A vendor's own item; the public `vendor` relation is not included. */
export type VendorMenuItem = Omit<MenuItem, "vendor">;

export type VendorMenuListResponse = {
  items: VendorMenuItem[];
};

export type VendorMenuItemResponse = {
  item: VendorMenuItem;
};

export type UploadResponse = {
  url: string;
  displayUrl: string;
  thumb: string;
  deleteUrl: string;
};
