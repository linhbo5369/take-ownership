import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  cartCount,
  cartShipping,
  cartSubtotal,
  readCart,
  removeLine,
  setQuantity,
  type CartLine,
} from "../store/cart";
import { fmtMoney } from "../format";

export default function Cart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    const update = () => setLines(readCart());
    update();
    window.addEventListener("to-cart-changed", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("to-cart-changed", update);
      window.removeEventListener("storage", update);
    };
  }, []);

  if (lines.length === 0) {
    return (
      <section className="empty-state">
        <h1>Giỏ hàng</h1>
        <p>Giỏ hàng của bạn đang trống.</p>
        <p>
          <Link to="/">Quay lại cửa hàng</Link>
        </p>
      </section>
    );
  }

  const subtotal = cartSubtotal(lines);
  const shipping = cartShipping(subtotal);
  const total = subtotal + shipping;

  return (
    <section className="cart">
      <h1>Giỏ hàng ({cartCount(lines)} sản phẩm)</h1>
      <ul className="cart-lines">
        {lines.map((l) => (
          <li key={l.productId} className="cart-line">
            <img className="cart-line-img" src={`/${l.image}`} alt={l.name} />
            <span className="cart-line-name">
              <span className="cart-line-title">{l.name}</span>
              <span className="cart-line-unit num">{fmtMoney(l.price)} / sản phẩm</span>
            </span>
            <span className="qty-picker">
              <button
                type="button"
                onClick={() => setLines(setQuantity(l.productId, l.quantity - 1))}
                aria-label="Giảm số lượng"
              >
                −
              </button>
              <span className="num">{l.quantity}</span>
              <button
                type="button"
                onClick={() => setLines(setQuantity(l.productId, l.quantity + 1))}
                aria-label="Tăng số lượng"
              >
                +
              </button>
            </span>
            <span className="cart-line-price num">{fmtMoney(l.price * l.quantity)}</span>
            <button
              type="button"
              className="link-remove"
              onClick={() => setLines(removeLine(l.productId))}
            >
              Xóa
            </button>
          </li>
        ))}
      </ul>

      <div className="cart-summary card">
        <div className="summary-row">
          <span>Tạm tính</span>
          <span className="num">{fmtMoney(subtotal)}</span>
        </div>
        <div className="summary-row">
          <span>Phí vận chuyển</span>
          <span className="num">
            {shipping === 0 ? "Miễn phí (từ 500.000 ₫)" : fmtMoney(shipping)}
          </span>
        </div>
        <div className="summary-row summary-total">
          <span>Tổng cộng</span>
          <span className="num">{fmtMoney(total)}</span>
        </div>
        <Link to="/thanh-toan" className="btn-primary">
          Tiến hành thanh toán
        </Link>
      </div>
    </section>
  );
}
