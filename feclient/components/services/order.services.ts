import type { CartItem } from "@/components/store/useCartStore";

export type OrderStatus = "pending" | "confirmed" | "preparing" | "completed" | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "failed";

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  size: string;
  basePrice: number;
  priceAdjustment: number;
  toppings: { toppingId: string; name: string; price: number }[];
  quantity: number;
  customization: {
    iceLevel: string;
    sugarLevel: string;
    isHot: boolean;
  };
  totalPrice: number;
}

export interface Order {
  _id: string;
  tableId: { _id: string; tableNumber: string; slug: string };
  items: OrderItem[];
  totalAmount: number;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  sessionId: string | null;
  note: string;
  createdAt: string;
  updatedAt: string;
}

interface OrderPayload {
  tableId: string;
  items: {
    productId: string;
    size: string;
    quantity: number;
    toppingIds: string[];
    customization: {
      iceLevel: string;
      sugarLevel: string;
      isHot: boolean;
    };
  }[];
  paymentMethod?: string;
  note?: string;
}

export interface OrderResponse {
  message: string;
  order: Order;
}

export interface OrdersListResponse {
  message: string;
  orders: Order[];
}

function ensurePercent(val: string): string {
  if (val === "hot") return "0%";
  return val.endsWith("%") ? val : `${val}%`;
}

function mapCartToPayload(tableId: string, items: CartItem[], note: string): OrderPayload {
  return {
    tableId,
    items: items.map((item) => ({
      productId: item.productId,
      size: item.size,
      quantity: item.quantity,
      toppingIds: item.toppings.map((t) => t.toppingId),
      customization: {
        iceLevel: ensurePercent(item.customization.iceLevel),
        sugarLevel: ensurePercent(item.customization.sugarLevel),
        isHot: item.customization.isHot,
      },
    })),
    paymentMethod: "cash",
    note,
  };
}

export async function createOrder(
  tableId: string,
  items: CartItem[],
  note = ""
): Promise<OrderResponse> {
  const payload = mapCartToPayload(tableId, items, note);

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}/client/order/create`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Đặt hàng thất bại" }));
    throw new Error(err.message);
  }

  return res.json();
}

export async function getOrdersByTableId(tableId: string): Promise<OrdersListResponse> {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/client/order/${tableId}`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Lấy đơn hàng thất bại" }));
    throw new Error(err.message);
  }
  return res.json();
}

export async function createMoMoPayment(orderId: string, tableSlug?: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payment/momo/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderId, tableSlug }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Tạo thanh toán thất bại" }));
    throw new Error(err.message);
  }
  return res.json() as Promise<{ message: string; payUrl: string; qrCodeUrl: string }>;
}