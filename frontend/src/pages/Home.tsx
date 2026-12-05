import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { fetchProducts } from "../api";
import { GRADE_OPTIONS, CATEGORY_OPTIONS, SORT_OPTIONS } from "../constants";
import { sortProducts, type SortKey } from "../sort";
import type { Product } from "../types";

export default function Home() {
  const [allProducts, setAllProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [sort, setSort] = useState<SortKey>("default");

  useEffect(() => {
    fetchProducts()
      .then(setAllProducts)
      .catch((e) => setError(e.message));
  }, []);

  const filtered = (allProducts || []).filter((p) => {
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const matchCategory = categoryFilter === "all" || p.category === categoryFilter;
    const matchGrade = gradeFilter === "all" || p.grade === gradeFilter;
    return matchSearch && matchCategory && matchGrade;
  });

  const sorted = sortProducts(filtered, sort);

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (allProducts === null) return <p className="state-loading">Đang tải sản phẩm…</p>;

  return (
    <section>
      <div className="home-head">
        <h1 className="home-title">Thiết bị đã tân tạo</h1>
        <p className="home-sub">
          Mỗi máy cho biết rõ <strong>hạng</strong> và <strong>pin</strong> trước khi bạn đặt mua.
        </p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="Tìm theo tên sản phẩm…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">Danh mục: Tất cả</option>
          {CATEGORY_OPTIONS.map((cat) => (
            <option key={cat} value={cat}>
              Danh mục: {cat}
            </option>
          ))}
        </select>

        <select
          value={gradeFilter}
          onChange={(e) => setGradeFilter(e.target.value)}
          className="filter-select"
        >
          <option value="all">Hạng: Tất cả</option>
          {GRADE_OPTIONS.map((gr) => (
            <option key={gr} value={gr}>
              Hạng: {gr}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="filter-select"
          aria-label="Sắp xếp"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {sorted.length === 0 ? (
        <p className="no-results">
          Không có sản phẩm nào phù hợp với các điều kiện tìm kiếm.
        </p>
      ) : (
        <div className="product-grid">
          {sorted.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
