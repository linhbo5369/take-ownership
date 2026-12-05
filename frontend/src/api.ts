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
