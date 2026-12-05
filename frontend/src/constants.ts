import type { GradeCode } from "./types";

export const CATEGORIES = [
  { slug: "laptop", name: "Laptop" },
  { slug: "dien-thoai", name: "Điện thoại" },
  { slug: "may-tinh-bang", name: "Máy tính bảng" },
  { slug: "phu-kien", name: "Phụ kiện" },
];

export const GRADE_MEANINGS: Record<GradeCode, string> = {
  A: "Như mới — hầu như không có vết xước",
  B: "Trầy nhẹ — vài vết xước nhỏ khi dùng",
  C: "Trầy rõ — thấy rõ vết xước trên thân máy",
  Parts: "Lấy linh kiện — một số bộ phận còn dùng tốt",
};

export const GRADE_NAMES: Record<GradeCode, string> = {
  A: "Như mới",
  B: "Trầy nhẹ",
  C: "Trầy rõ",
  Parts: "Lấy linh kiện",
};

export const CATEGORY_OPTIONS = ["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"];
export const GRADE_OPTIONS = ["A", "B", "C", "Parts"];

export const SORT_OPTIONS = [
  { value: "default", label: "Sắp xếp: Mặc định" },
  { value: "price-asc", label: "Giá: Thấp đến cao" },
  { value: "price-desc", label: "Giá: Cao đến thấp" },
  { value: "battery-asc", label: "Pin: Thấp đến cao" },
  { value: "battery-desc", label: "Pin: Cao đến thấp" },
];

export function categoryName(slug: string): string {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? slug;
}
