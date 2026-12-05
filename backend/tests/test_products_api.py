"""Milestone 1: the API serves the 10 seed products with all required fields."""
from fastapi.testclient import TestClient

from app.db import init_db, reset_database
from app.main import app


def client():
    init_db()
    return TestClient(app)


def test_products_returns_ten():
    with client() as c:
        resp = c.get("/api/products")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data) == 10
    ids = {p["id"] for p in data}
    assert ids == {f"d{i:02d}" for i in range(1, 11)}


def test_product_fields_present():
    with client() as c:
        p = c.get("/api/products/d01").json()
    assert p["name"] == "MacBook Air M1"
    assert p["category"] == "laptop"
    assert p["grade"] == "A"
    assert p["battery"] == 92
    assert p["price"] == 14900000
    assert p["stock"] == 4
    assert p["image"] == "images/macbook-air-m1.jpg"


def test_accessories_have_no_battery():
    with client() as c:
        p = c.get("/api/products/d09").json()
    assert p["battery"] is None


def test_unknown_product_404():
    with client() as c:
        assert c.get("/api/products/zz9").status_code == 404


def test_reset_restores_ten():
    reset_database()
    with client() as c:
        data = c.get("/api/products").json()
    assert len(data) == 10
