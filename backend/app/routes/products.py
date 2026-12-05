"""Product API routes: list, get one, and admin add/edit."""
from __future__ import annotations

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, update

from ..db import get_engine, products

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
    from ..db import load_seed_data
    data = load_seed_data()
    return {"categories": data["categories"], "grades": data["grades"]}


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: int | None = None
    price: int
    stock: int
    description: str
    image: str


@router.post("/admin/products")
def create_product(product: ProductIn):
    """Add a new product. ID is generated as p<timestamp>."""
    import time
    new_id = f"p{int(time.time() * 1000)}"
    engine = get_engine()
    with engine.begin() as conn:
        conn.execute(
            products.insert().values(
                id=new_id,
                name=product.name.strip(),
                category=product.category,
                grade=product.grade,
                battery=product.battery,
                price=product.price,
                stock=product.stock,
                description=product.description.strip(),
                image=product.image.strip(),
            )
        )
    return {"id": new_id, **product.model_dump()}


@router.put("/admin/products/{product_id}")
def update_product(product_id: str, product: ProductIn):
    engine = get_engine()
    with engine.begin() as conn:
        existing = conn.execute(
            select(products).where(products.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy sản phẩm")
        conn.execute(
            update(products)
            .where(products.c.id == product_id)
            .values(
                name=product.name.strip(),
                category=product.category,
                grade=product.grade,
                battery=product.battery,
                price=product.price,
                stock=product.stock,
                description=product.description.strip(),
                image=product.image.strip(),
            )
        )
    return {"id": product_id, **product.model_dump()}

