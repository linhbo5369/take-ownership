import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { fetchOrderByCode, type OrderOut } from "../api";
import { fmtMoney } from "../format";

export default function Confirmation() {
  const { code = "" } = useParams();
  const [order, setOrder] = useState<OrderOut | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrderByCode(code)
      .then(setOrder)
      .catch((e) => setError(e.message));
  }, [code]);

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (!order) return <p className="state-loading">Đang tải đơn hàng…</p>;

  return (
    <section className="confirmation">
      <div className="confirm-card card">
        <h1>Đặt hàng thành công</h1>
        <p className="confirm-code-label">Mã đơn hàng của bạn</p>
        <p className="confirm-code num">{order.code}</p>
        <p className="confirm-total">
          Tổng cộng: <strong className="num">{fmtMoney(order.total)}</strong>
          {order.shipping === 0
            ? " (đã gồm miễn phí vận chuyển)"
            : ` (gồm phí vận chuyển ${fmtMoney(order.shipping)})`}
        </p>
        <ul className="confirm-lines">
          {order.lines.map((l) => (
            <li key={l.productId}>
              {l.name} × {l.quantity} — <span className="num">{fmtMoney(l.unit_price * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="form-note">
          Cảm ơn bạn đã mua hàng. Shop sẽ liên hệ qua số điện thoại để xác nhận giao hàng.
        </p>
        <p>
          <Link to="/">← Tiếp tục mua sắm</Link>
        </p>
      </div>
    </section>
  );
}
