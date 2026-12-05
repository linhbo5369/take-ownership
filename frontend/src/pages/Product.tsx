import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchProduct } from "../api";
import { addToCart } from "../store/cart";
import BatteryBar from "../components/BatteryBar";
import GradeBadge from "../components/GradeBadge";
import { GRADE_MEANINGS, categoryName } from "../constants";
import { fmtMoney } from "../format";
import type { Product } from "../types";

export default function ProductPage() {
  const { id = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
    fetchProduct(id)
      .then(setProduct)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (!product) return <p className="state-loading">Đang tải sản phẩm…</p>;

  const soldOut = product.stock === 0;

  function add() {
    if (soldOut) return;
    addToCart(product!, quantity);
    setAdded(true);
  }

  return (
    <section className="product-page">
      <p className="crumbs">
        <Link to="/">← Cửa hàng</Link> / {categoryName(product.category)}
      </p>
      <div className="product-detail">
        <div className="product-photo">
          {!product.image || imageError ? (
            <div className="no-image">Chưa có ảnh</div>
          ) : (
            <img
              src={`/${product.image}`}
              alt={product.name}
              onError={() => setImageError(true)}
            />
          )}
          {soldOut && <span className="sold-out">Hết hàng</span>}
        </div>
        <div className="product-info">
          <div className="card-top">
            <GradeBadge grade={product.grade} />
            <BatteryBar value={product.battery} />
          </div>
          <h1 className="product-name">{product.name}</h1>
          <p className="product-cat">{categoryName(product.category)}</p>
          <p className="product-grade-meaning">{GRADE_MEANINGS[product.grade]}</p>
          <p className="product-price num">{fmtMoney(product.price)}</p>
          <p className="product-stock">
            {soldOut ? "Tồn kho: 0 — đã hết hàng" : `Tồn kho: ${product.stock}`}
          </p>
          <p className="product-desc">{product.description}</p>

          {!soldOut && (
            <div className="buy-row">
              <div className="qty-picker">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                >
                  −
                </button>
                <span className="num">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(product!.stock, q + 1))}
                  aria-label="Tăng số lượng"
                >
                  +
                </button>
              </div>
              <button type="button" className="btn-primary" onClick={add} disabled={soldOut}>
                Thêm vào giỏ
              </button>
            </div>
          )}
          {added && <p className="added-note">Đã thêm {quantity} vào giỏ hàng.</p>}
          {added && (
            <p>
              <Link className="go-cart" to="/cart">
                Xem giỏ hàng →
              </Link>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
