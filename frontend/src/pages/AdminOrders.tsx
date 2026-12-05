import { useEffect, useState } from "react";
import { fetchOrders, type OrderOut } from "../api";
import { fmtMoney } from "../format";

export const STATUS_LABELS: Record<string, string> = {
  New: "Mới",
  Shipping: "Đang giao",
  Completed: "Hoàn tất",
  Cancelled: "Đã hủy",
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderOut[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (orders === null) return <p className="state-loading">Đang tải đơn hàng…</p>;

  return (
    <section className="admin-orders">
      <h1>Quản lý đơn hàng</h1>
      {orders.length === 0 ? (
        <p className="form-note">Chưa có đơn hàng nào.</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Mã đơn</th>
              <th>Khách hàng</th>
              <th>Sản phẩm</th>
              <th>Tổng cộng</th>
              <th>Trạng thái</th>
              <th>Ngày đặt</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="num">{o.code}</td>
                <td>
                  <div>{o.customer_name}</div>
                  <div className="cell-sub">{o.phone}</div>
                </td>
                <td>
                  {o.lines.map((l) => (
                    <div key={l.productId} className="cell-sub">
                      {l.name} × {l.quantity}
                    </div>
                  ))}
                </td>
                <td className="num">{fmtMoney(o.total)}</td>
                <td>
                  <span className={`status status-${o.status}`}>
                    {STATUS_LABELS[o.status] ?? o.status}
                  </span>
                </td>
                <td className="cell-sub">
                  {new Date(o.created_at).toLocaleString("vi-VN")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
