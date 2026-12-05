/** Cart lines live in localStorage; the backend stays the source of truth for totals saved with an order. */
import type { Product } from "../types";

export interface CartLine {
  productId: string;
  name: string;
  price: number;
  image: string;
  stock: number;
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
  window.dispatchEvent(new Event("to-cart-changed"));
}

export function addToCart(product: Product, quantity: number): CartLine[] {
  const lines = readCart();
  const existing = lines.find((l) => l.productId === product.id);
  const cap = product.stock;
  if (existing) {
    existing.quantity = Math.min(cap, existing.quantity + quantity);
  } else {
    lines.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: cap,
      quantity: Math.min(cap, quantity),
    });
  }
  writeCart(lines);
  return lines;
}

export function setQuantity(productId: string, quantity: number): CartLine[] {
  const lines = readCart();
  const line = lines.find((l) => l.productId === productId);
  if (line) {
    const capped = Math.max(1, Math.min(line.stock, quantity));
    if (capped !== line.quantity) {
      line.quantity = capped;
      writeCart(lines);
    }
  }
  return lines;
}

export function removeLine(productId: string): CartLine[] {
  const lines = readCart().filter((l) => l.productId !== productId);
  writeCart(lines);
  return lines;
}

export function clearCart(): void {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event("to-cart-changed"));
}

export function cartCount(lines: CartLine[] = readCart()): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
}

/** Same rule as the backend: free from 500.000₫, otherwise 30.000₫. Display only. */
export function cartShipping(subtotal: number): number {
  return subtotal >= 500_000 ? 0 : 30_000;
}
