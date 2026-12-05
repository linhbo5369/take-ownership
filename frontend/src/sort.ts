import type { Product } from "./types";

export type SortKey = "default" | "price-asc" | "price-desc" | "battery-asc" | "battery-desc";

/** Sort a product list. Products without battery data always go last. */
export function sortProducts(products: Product[], key: SortKey): Product[] {
  const list = [...products];
  switch (key) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "battery-asc":
      return list.sort((a, b) => {
        if (a.battery === null) return 1; // no battery data -> last
        if (b.battery === null) return -1;
        return a.battery - b.battery;
      });
    case "battery-desc":
      return list.sort((a, b) => {
        if (a.battery === null) return 1; // no battery data -> last
        if (b.battery === null) return -1;
        return b.battery - a.battery;
      });
    default:
      return list;
  }
}
