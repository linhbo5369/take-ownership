"""Order creation: stock checks, stock deduction, required fields, listing."""
from fastapi.testclient import TestClient

from app.db import init_db, reset_database
from app.main import app


def client():
    reset_database()
    return TestClient(app)


def place(c, lines, name="Nguyễn Văn A", phone="0901234567", email="a@example.com", address="1 Lê Lợi, Hà Nội"):
    return c.post(
        "/api/orders",
        json={
            "customer_name": name,
            "phone": phone,
            "email": email,
            "address": address,
            "lines": lines,
        },
    )


def test_place_order_reduces_stock():
    with client() as c:
        before = c.get("/api/products/d01").json()["stock"]  # 4
        resp = place(c, [{"productId": "d01", "quantity": 2}])
        assert resp.status_code == 200
        body = resp.json()
        assert body["code"].startswith("TO-")
        assert body["subtotal"] == 29_800_000
        assert body["shipping"] == 0
        assert body["total"] == 29_800_000
        after = c.get("/api/products/d01").json()["stock"]
        assert after == before - 2


def test_shipping_charged_below_threshold():
    with client() as c:
        # d09: 190.000 x 1 -> shipping 30.000
        resp = place(c, [{"productId": "d09", "quantity": 1}])
        assert resp.status_code == 200
        body = resp.json()
        assert body["shipping"] == 30_000
        assert body["total"] == 220_000


def test_over_stock_rejected():
    with client() as c:
        resp = place(c, [{"productId": "d01", "quantity": 5}])  # stock is 4
        assert resp.status_code == 400
        assert "chỉ còn 4" in resp.json()["detail"]


def test_sold_out_rejected():
    with client() as c:
        resp = place(c, [{"productId": "d03", "quantity": 1}])  # stock 0
        assert resp.status_code == 400
        assert "hết hàng" in resp.json()["detail"]


def test_stock_unchanged_after_rejection():
    with client() as c:
        resp = place(c, [{"productId": "d01", "quantity": 99}])
        assert resp.status_code == 400
        assert c.get("/api/products/d01").json()["stock"] == 4


def test_missing_customer_field_rejected():
    with client() as c:
        resp = place(c, [{"productId": "d09", "quantity": 1}], address="   ")
        assert resp.status_code == 400
        assert "Địa chỉ" in resp.json()["detail"]


def test_empty_cart_rejected():
    with client() as c:
        resp = place(c, [])
        assert resp.status_code == 400


def test_order_listed_newest_first():
    with client() as c:
        code1 = place(c, [{"productId": "d09", "quantity": 1}]).json()["code"]
        code2 = place(c, [{"productId": "d05", "quantity": 1}]).json()["code"]
        data = c.get("/api/orders").json()
        codes = [o["code"] for o in data]
        assert codes == [code2, code1]
        assert all(o["status"] == "New" for o in data)


def test_order_lookup_by_code():
    with client() as c:
        code = place(c, [{"productId": "d01", "quantity": 1}]).json()["code"]
        order = c.get(f"/api/orders/code/{code}").json()
        assert order["code"] == code
        assert order["lines"][0]["name"] == "MacBook Air M1"
        assert c.get("/api/orders/code/TO-XXXXXXXX").status_code == 404
