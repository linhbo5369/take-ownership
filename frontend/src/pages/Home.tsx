import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import { fetchProducts } from "../api";
import type { Product } from "../types";

export default function Home() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (products === null) return <p className="state-loading">Đang tải sản phẩm…</p>;

  return (
    <section>
      <div className="home-head">
        <h1 className="home-title">Thiết bị đã tân tạo</h1>
        <p className="home-sub">
          Mỗi máy cho biết rõ <strong>hạng</strong> và <strong>pin</strong> trước khi bạn đặt mua.
        </p>
      </div>
      <div className="product-grid">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
