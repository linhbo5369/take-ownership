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

  const [updateError, setUpdateError] = useState<string | null>(null);
  const [updatingCode, setUpdatingCode] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders()
      .then(setOrders)
      .catch((e) => setError(e.message));
  }, []);

    async function changeStatus(
    code: string,
    status: "Shipping" | "Completed" | "Cancelled"
  ) {
    setUpdateError(null);
    setUpdatingCode(code);

    try {
      const response = await fetch(
        `/api/orders/code/${encodeURIComponent(code)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          typeof error?.detail === "string"
            ? error.detail
            : "Không cập nhật được trạng thái đơn hàng"
        );
      }

      setOrders((current) =>
        current?.map((o) => (o.code === code ? { ...o, status } : o)) ?? null
      );
    } catch (error) {
      setUpdateError(error instanceof Error ? error.message : "Đã xảy ra lỗi");
    } finally {
      setUpdatingCode(null);
    }
  }

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (orders === null) return <p className="state-loading">Đang tải đơn hàng…</p>;

  return (
    <section className="admin-orders">
      <h1>Quản lý đơn hàng</h1>
      {updateError && <p className="state-error">{updateError}</p>}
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
                  <div className="order-status-cell">
                    <span className={`status status-${o.status}`}>
                      {STATUS_LABELS[o.status] ?? o.status}
                    </span>

                    {(o.status === "New" || o.status === "Shipping") && (
                      <button
                        type="button"
                        className="order-action"
                        disabled={updatingCode !== null}
                        onClick={() =>
                          changeStatus(o.code, o.status === "New" ? "Shipping" : "Completed")
                        }
                      >
                        {updatingCode === o.code
                          ? "Đang lưu…"
                          : o.status === "New"
                            ? "Gửi hàng"
                            : "Hoàn tất đơn"}
                      </button>
                    )}

                    {(o.status === "New" || o.status === "Shipping") && (
                      <button
                        type="button"
                        className="order-action order-action-cancel"
                        disabled={updatingCode !== null}
                        onClick={() => {
                          if (window.confirm(`Hủy đơn ${o.code} và hoàn hàng về kho?`)) {
                            void changeStatus(o.code, "Cancelled");
                          }
                        }}
                      >
                        Hủy đơn
                      </button>
                    )}
                  </div>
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
