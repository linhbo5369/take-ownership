import type { Category, Grade, Product } from "./types";

export async function fetchProducts(): Promise<Product[]> {
  const res = await fetch("/api/products");
  if (!res.ok) throw new Error("Không tải được danh sách sản phẩm");
  return res.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetch(`/api/products/${id}`);
  if (!res.ok) throw new Error("Không tìm thấy sản phẩm");
  return res.json();
}

export async function fetchMeta(): Promise<{ categories: Category[]; grades: Grade[] }> {
  const res = await fetch("/api/meta");
  if (!res.ok) throw new Error("Không tải được dữ liệu danh mục");
  return res.json();
}

export interface CustomerInfo {
  customer_name: string;
  phone: string;
  email: string;
  address: string;
}

export interface PlaceOrderResult {
  code: string;
  subtotal: number;
  shipping: number;
  total: number;
}

export async function placeOrder(
  customer: CustomerInfo,
  lines: { productId: string; quantity: number }[]
): Promise<PlaceOrderResult> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...customer, lines }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(body?.detail ?? "Không đặt được đơn hàng");
  }
  return body;
}

export interface OrderLineOut {
  productId: string;
  name: string;
  image: string;
  quantity: number;
  unit_price: number;
}

export interface OrderOut {
  id: number;
  code: string;
  customer_name: string;
  phone: string;
  email: string;
  address: string;
  shipping: number;
  total: number;
  status: string;
  created_at: string;
  lines: OrderLineOut[];
}

export async function fetchOrders(): Promise<OrderOut[]> {
  const res = await fetch("/api/orders");
  if (!res.ok) throw new Error("Không tải được danh sách đơn hàng");
  return res.json();
}

export async function fetchOrderByCode(code: string): Promise<OrderOut> {
  const res = await fetch(`/api/orders/code/${code}`);
  if (!res.ok) throw new Error("Không tìm thấy đơn hàng");
  return res.json();
}
