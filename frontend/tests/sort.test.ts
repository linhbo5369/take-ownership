import { describe, expect, it } from "vitest";
import { sortProducts } from "../src/sort";
import type { Product } from "../src/types";

function make(id: string, price: number, battery: number | null): Product {
  return {
    id,
    name: `Sản phẩm ${id}`,
    category: "laptop",
    grade: "A",
    battery,
    price,
    stock: 1,
    description: "",
    image: "",
  };
}

const items = [make("a", 30_000_000, 80), make("b", 10_000_000, 91), make("c", 20_000_000, null)];

describe("sortProducts", () => {
  it("sorts price ascending", () => {
    expect(sortProducts(items, "price-asc").map((p) => p.id)).toEqual(["b", "c", "a"]);
  });

  it("sorts price descending", () => {
    expect(sortProducts(items, "price-desc").map((p) => p.id)).toEqual(["a", "c", "b"]);
  });

  it("sorts battery ascending, null battery last", () => {
    expect(sortProducts(items, "battery-asc").map((p) => p.id)).toEqual(["a", "b", "c"]);
  });

  it("sorts battery descending, null battery last", () => {
    expect(sortProducts(items, "battery-desc").map((p) => p.id)).toEqual(["b", "a", "c"]);
  });

  it("keeps the original order by default", () => {
    expect(sortProducts(items, "default").map((p) => p.id)).toEqual(["a", "b", "c"]);
  });
});
