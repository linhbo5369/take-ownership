export type GradeCode = "A" | "B" | "C" | "Parts";

export interface Product {
  id: string;
  name: string;
  category: string;
  grade: GradeCode;
  battery: number | null;
  price: number;
  stock: number;
  description: string;
  image: string;
}

export interface Category {
  slug: string;
  name: string;
}

export interface Grade {
  code: GradeCode;
  name: string;
}
