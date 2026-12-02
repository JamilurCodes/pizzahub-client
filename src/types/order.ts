export const ORDER_STATUSES = ["pending", "accepted", "rejected", "cancelled"] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type OrderCustomer = {
  id: string;
  name: string;
  email: string;
  image: string | null;
};

/** An order as returned by `GET /api/vendor/orders`. */
export type VendorOrder = {
  id: string;
  itemId: string;
  vendorId: string;
  customerId: string;
  itemName: string;
  itemImage: string | null;
  price: number;
  deliveryDate: string;
  deliveryAddress: string;
  message: string | null;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  customer: OrderCustomer | null;
};

export type VendorOrdersResponse = {
  orders: VendorOrder[];
};

export type OrderResponse = {
  order: VendorOrder;
};

/** An order as returned by `GET /api/orders/mine`, with the vendor attached. */
export type CustomerOrder = Omit<VendorOrder, "customer"> & {
  vendor: {
    id: string;
    name: string;
    businessName: string | null;
    image: string | null;
    premium: boolean;
  } | null;
};

export type CustomerOrdersResponse = {
  orders: CustomerOrder[];
};
