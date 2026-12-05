import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { placeOrder, type CustomerInfo } from "../api";
import { cartSubtotal, cartShipping, clearCart, readCart } from "../store/cart";
import { fmtMoney } from "../format";

const FIELDS: { key: keyof CustomerInfo; label: string; type: string; placeholder: string }[] = [
  { key: "customer_name", label: "Họ và tên", type: "text", placeholder: "Nguyễn Văn A" },
  { key: "phone", label: "Số điện thoại", type: "tel", placeholder: "0901234567" },
  { key: "email", label: "Email", type: "email", placeholder: "ban@example.com" },
  { key: "address", label: "Địa chỉ", type: "text", placeholder: "Số nhà, đường, thành phố" },
];

export default function Checkout() {
  const navigate = useNavigate();
  const [values, setValues] = useState<CustomerInfo>({
    customer_name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const lines = readCart();
  const subtotal = cartSubtotal(lines);
  const shipping = cartShipping(subtotal);
  const total = subtotal + shipping;

  if (lines.length === 0) {
    return (
      <section className="empty-state">
        <h1>Thanh toán</h1>
        <p>Giỏ hàng trống, không thể thanh toán.</p>
      </section>
    );
  }

  function set(key: keyof CustomerInfo, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setServerError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const next: Partial<Record<keyof CustomerInfo, string>> = {};
    for (const f of FIELDS) {
      if (!values[f.key].trim()) next[f.key] = "Không được để trống";
    }

    if (!next.phone && !/^0[0-9]{9}$/.test(values.phone.trim())) {
      next.phone = "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0";
    }

    if (!next.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(values.email.trim())) {
      next.email = "Email không đúng định dạng";
    }
    
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setBusy(true);
    try {
      const result = await placeOrder(
        values,
        lines.map((l) => ({ productId: l.productId, quantity: l.quantity }))
      );
      clearCart();
      navigate(`/xac-nhan/${result.code}`);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Không đặt được đơn hàng");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="checkout">
      <h1>Thanh toán</h1>
      <form className="checkout-form card" onSubmit={submit} noValidate>
        {FIELDS.map((f) => (
          <label key={f.key} className="field">
            <span className="field-label">{f.label}</span>
            <input
              type={f.type}
              value={values[f.key]}
              placeholder={f.placeholder}
              onChange={(e) => set(f.key, e.target.value)}
            />
            {errors[f.key] && <span className="field-error">{errors[f.key]}</span>}
          </label>
        ))}
        <div className="checkout-summary">
          <div className="summary-row">
            <span>Tạm tính</span>
            <span className="num">{fmtMoney(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Phí vận chuyển</span>
            <span className="num">{shipping === 0 ? "Miễn phí" : fmtMoney(shipping)}</span>
          </div>
          <div className="summary-row summary-total">
            <span>Tổng cộng</span>
            <span className="num">{fmtMoney(total)}</span>
          </div>
        </div>
        {serverError && <p className="state-error">{serverError}</p>}
        <button type="submit" className="btn-primary" disabled={busy}>
          {busy ? "Đang đặt hàng…" : "Đặt hàng"}
        </button>
        <p className="form-note">Thanh toán khi nhận hàng, không cần thẻ ngân hàng.</p>
      </form>
    </section>
  );
}
