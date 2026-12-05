"""Product API routes."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from ..db import get_engine, load_seed_data, products

router = APIRouter(prefix="/api")

ORDERED_COLUMNS = (
    "id",
    "name",
    "category",
    "grade",
    "battery",
    "price",
    "stock",
    "description",
    "image",
)


def row_to_dict(row) -> dict:
    return {col: getattr(row, col) for col in ORDERED_COLUMNS}


@router.get("/products")
def list_products():
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(select(products).order_by(products.c.id)).fetchall()
    return [row_to_dict(r) for r in rows]


@router.get("/products/{product_id}")
def get_product(product_id: str):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
    return row_to_dict(row)


@router.get("/meta")
def get_meta():
    data = load_seed_data()
    return {"categories": data["categories"], "grades": data["grades"]}
