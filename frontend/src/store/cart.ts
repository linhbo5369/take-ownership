/** Cart lines live in localStorage; the backend stays the source of truth for totals. */
import type { Product } from "../types";

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

const KEY = "to-cart-v1";

export function readCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function writeCart(lines: CartLine[]): void {
  localStorage.setItem(KEY, JSON.stringify(lines));
}

export function dispatchCartChanged(): void {
  window.dispatchEvent(new Event("to-cart-changed"));
}

export function addToCart(product: Product, quantity: number): CartLine[] {
  const lines = readCart();
  const existing = lines.find((l) => l.productId === product.id);
  if (existing) {
    existing.quantity += quantity;
  } else {
    lines.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      quantity,
    });
  }
  writeCart(lines);
  dispatchCartChanged();
  return lines;
}

export function cartCount(lines: CartLine[] = readCart()): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}
