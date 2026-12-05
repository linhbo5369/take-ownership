import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { cartCount, readCart, type CartLine } from "../store/cart";
import { fmtMoney } from "../format";

export default function Cart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  useEffect(() => {
    const update = () => setLines(readCart());
    update();
    window.addEventListener("to-cart-changed", update);
    return () => window.removeEventListener("to-cart-changed", update);
  }, []);

  if (lines.length === 0) {
    return (
      <section className="empty-state">
        <h1>Giỏ hàng</h1>
        <p>Giỏ hàng của bạn đang trống ({cartCount(lines)} sản phẩm).</p>
        <p>
          <Link to="/">Quay lại cửa hàng</Link>
        </p>
      </section>
    );
  }

  return (
    <section className="cart">
      <h1>Giỏ hàng ({cartCount(lines)})</h1>
      <ul className="cart-lines">
        {lines.map((l) => (
          <li key={l.productId} className="cart-line">
            <span className="cart-line-name">{l.name}</span>
            <span>× {l.quantity}</span>
            <span className="cart-line-price">{fmtMoney(l.price * l.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="cart-hint">Thay đổi số lượng và thanh toán sẽ có ở mốc 2.</p>
    </section>
  );
}
