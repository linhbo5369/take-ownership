import { useEffect, useState } from "react";
import { fetchMeta, fetchProducts, type OrderOut } from "../api";
import type { Category, Grade, GradeCode, Product } from "../types";
import { fmtMoney } from "../format";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchMeta()])
      .then(([ps, meta]) => {
        setProducts(ps);
        setCategories(meta.categories);
        setGrades(meta.grades);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="state-error">Lỗi: {error}</p>;
  if (products === null) return <p className="state-loading">Đang tải sản phẩm…</p>;

  return (
    <section className="admin-products">
      <h1>Quản lý sản phẩm</h1>
      {editId ? (
        <EditForm
          productId={editId}
          product={products.find((p) => p.id === editId)}
          categories={categories}
          grades={grades}
          onSaved={() => {
            setEditId(null);
            fetchProducts().then(setProducts);
          }}
          onCancel={() => setEditId(null)}
        />
      ) : (
        <>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setEditId("__new")}
          >
            + Thêm sản phẩm
          </button>
          {editId === "__new" && (
            <EditForm
              productId="__new"
              product={undefined}
              categories={categories}
              grades={grades}
              onSaved={() => {
                setEditId(null);
                fetchProducts().then(setProducts);
              }}
              onCancel={() => setEditId(null)}
            />
          )}
          <table className="table">
            <thead>
              <tr>
                <th>Tên</th>
                <th>Danh mục</th>
                <th>Hạng</th>
                <th>Pin</th>
                <th>Giá</th>
                <th>Tồn kho</th>
                <th>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.category}</td>
                  <td>{p.grade}</td>
                  <td>{p.battery ?? "—"}</td>
                  <td className="num">{fmtMoney(p.price)}</td>
                  <td className="num">{p.stock}</td>
                  <td>
                    <button
                      type="button"
                      className="link-remove"
                      onClick={() => setEditId(p.id)}
                    >
                      Sửa
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}

function EditForm({
  productId,
  product,
  categories,
  grades,
  onSaved,
  onCancel,
}: {
  productId: string;
  product?: Product;
  categories: Category[];
  grades: Grade[];
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    name: product?.name ?? "",
    category: product?.category ?? categories[0]?.slug ?? "",
    grade: product?.grade ?? "A",
    battery: product?.battery ?? null,
    price: product?.price ?? 0,
    stock: product?.stock ?? 0,
    description: product?.description ?? "",
    image: product?.image ?? "images/",
  });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function save() {
    setBusy(true);
    setErr(null);
    try {
      const url = productId === "__new" ? "/api/admin/products" : `/api/admin/products/${productId}`;
      const method = productId === "__new" ? "POST" : "PUT";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Không lưu được sản phẩm");
      onSaved();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Lỗi");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="edit-form card">
      <label className="field">
        <span>Tên sản phẩm</span>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
      </label>
      <label className="field">
        <span>Danh mục</span>
        <select
          value={form.category}
          onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
        >
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Hạng</span>
        <select
          value={form.grade}
          onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value as GradeCode }))}
        >
          {grades.map((g) => (
            <option key={g.code} value={g.code}>
              {g.code} — {g.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        <span>Pin (%)</span>
        <input
          type="number"
          min="0"
          max="100"
          value={form.battery ?? ""}
          onChange={(e) =>
            setForm((f) => ({
              ...f,
              battery: e.target.value ? parseInt(e.target.value) : null,
            }))
          }
        />
      </label>
      <label className="field">
        <span>Giá (VND)</span>
        <input
          type="number"
          min="0"
          value={form.price}
          onChange={(e) =>
            setForm((f) => ({ ...f, price: parseInt(e.target.value) || 0 }))
          }
        />
      </label>
      <label className="field">
        <span>Tồn kho</span>
        <input
          type="number"
          min="0"
          value={form.stock}
          onChange={(e) =>
            setForm((f) => ({ ...f, stock: parseInt(e.target.value) || 0 }))
          }
        />
      </label>
      <label className="field">
        <span>Mô tả</span>
        <textarea
          value={form.description}
          onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          rows={3}
        />
      </label>
      <label className="field">
        <span>Ảnh (đường dẫn từ seed/images/ hoặc URL)</span>
        <input
          type="text"
          value={form.image}
          onChange={(e) => setForm((f) => ({ ...f, image: e.target.value }))}
        />
      </label>
      {err && <p className="state-error">{err}</p>}
      <div className="form-actions">
        <button type="button" className="btn-primary" onClick={save} disabled={busy}>
          {busy ? "Đang lưu…" : "Lưu"}
        </button>
        <button type="button" onClick={onCancel} disabled={busy}>
          Hủy
        </button>
      </div>
    </form>
  );
}
