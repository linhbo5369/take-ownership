import { describe, expect, it } from "vitest";
import { fmtMoney } from "./format";

describe("fmtMoney", () => {
  it("formats VND with thousands dots and currency", () => {
    expect(fmtMoney(14900000)).toBe("14.900.000 ₫");
    expect(fmtMoney(190000)).toBe("190.000 ₫");
  });

  it("formats zero", () => {
    expect(fmtMoney(0)).toBe("0 ₫");
  });
});
