"""Order API: create an order (shipping, stock checks, stock deduction) and list orders."""
from __future__ import annotations

import re
import secrets

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, update
from typing import Literal

from ..db import get_engine, order_lines, orders, products
from ..rules import compute_totals

router = APIRouter(prefix="/api")

REQUIRED_FIELDS = {
    "customer_name": "Họ tên",
    "phone": "Số điện thoại",
    "email": "Email",
    "address": "Địa chỉ",
}


class OrderLineIn(BaseModel):
    productId: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    phone: str
    email: str
    address: str
    lines: list[OrderLineIn]


def _new_code() -> str:
    return f"TO-{secrets.token_hex(4).upper()}"


@router.post("/orders")
def create_order(order: OrderIn):
    # 1. All four customer fields are required.
    for field, label in REQUIRED_FIELDS.items():
        value = getattr(order, field)
        if not value or not value.strip():
            raise HTTPException(status_code=400, detail=f"{label} không được để trống")

    if not re.fullmatch(r"0[0-9]{9}", order.phone.strip()):
        raise HTTPException(
            status_code=422,
            detail="Số điện thoại phải có 10 chữ số và bắt đầu bằng 0",
        )

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", order.email.strip()):
        raise HTTPException(
            status_code=422,
            detail="Email không đúng định dạng",
        )

    # 2. There must be at least one line.
    if not order.lines:
        raise HTTPException(status_code=400, detail="Giỏ hàng trống, không thể đặt hàng")

    engine = get_engine()

    # 3. Every line must reference a live product with enough stock.
    with engine.begin() as conn:
        wanted: dict[str, int] = {}
        for line in order.lines:
            if line.quantity < 1:
                raise HTTPException(status_code=400, detail="Số lượng mỗi sản phẩm phải từ 1")
            wanted[line.productId] = wanted.get(line.productId, 0) + line.quantity

        rows = {
            r.id: r
            for r in conn.execute(
                select(products).where(products.c.id.in_(list(wanted.keys())))
            ).fetchall()
        }

        for pid, qty in wanted.items():
            row = rows.get(pid)
            if row is None:
                raise HTTPException(status_code=400, detail=f"Sản phẩm {pid} không tồn tại")
            if row.stock < qty:
                name = row.name
                if row.stock == 0:
                    detail = f"{name} đã hết hàng"
                else:
                    detail = f"{name} chỉ còn {row.stock} sản phẩm"
                raise HTTPException(status_code=400, detail=detail)

        # 4. Totals are computed here from DB prices, never trusted from the client.
        line_items = [(rows[pid].price, qty) for pid, qty in wanted.items()]
        totals = compute_totals(line_items)
        code = _new_code()

        result = conn.execute(
            orders.insert().values(
                code=code,
                customer_name=order.customer_name.strip(),
                phone=order.phone.strip(),
                email=order.email.strip(),
                address=order.address.strip(),
                shipping=totals["shipping"],
                total=totals["total"],
                status="New",
            )
        )
        order_id = result.inserted_primary_key[0]

        for pid, qty in wanted.items():
            conn.execute(
                order_lines.insert().values(
                    order_id=order_id,
                    product_id=pid,
                    quantity=qty,
                    unit_price=rows[pid].price,
                )
            )
            conn.execute(
                update(products)
                .where(products.c.id == pid)
                .values(stock=rows[pid].stock - qty)
            )

    return {"code": code, **totals}


def _order_with_lines(row, conn) -> dict:
    lines = conn.execute(
        select(order_lines, products.c.name, products.c.image)
        .join(products, order_lines.c.product_id == products.c.id)
        .where(order_lines.c.order_id == row.id)
        .order_by(order_lines.c.id)
    ).fetchall()
    line_dicts = [
        {
            "productId": l.product_id,
            "name": l.name,
            "image": l.image,
            "quantity": l.quantity,
            "unit_price": l.unit_price,
        }
        for l in lines
    ]
    return {
        "id": row.id,
        "code": row.code,
        "customer_name": row.customer_name,
        "phone": row.phone,
        "email": row.email,
        "address": row.address,
        "shipping": row.shipping,
        "total": row.total,
        "status": row.status,
        "created_at": row.created_at.isoformat(),
        "lines": line_dicts,
    }


@router.get("/orders")
def list_orders():
    engine = get_engine()
    with engine.connect() as conn:
        rows = conn.execute(select(orders).order_by(orders.c.id.desc())).fetchall()
        return [_order_with_lines(r, conn) for r in rows]


@router.get("/orders/code/{code}")
def get_order_by_code(code: str):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(select(orders).where(orders.c.code == code)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")
        return _order_with_lines(row, conn)


class OrderStatusUpdate(BaseModel):
    status: Literal["Shipping", "Completed", "Cancelled"]


@router.patch("/orders/code/{code}/status")
def update_order_status(code: str, body: OrderStatusUpdate):
    allowed_previous = {
        "Shipping": ("New",),
        "Completed": ("Shipping",),
        "Cancelled": ("New", "Shipping"),
    }[body.status]

    with get_engine().begin() as conn:
        result = conn.execute(
            update(orders)
            .where(
                orders.c.code == code,
                orders.c.status.in_(allowed_previous),
            )
            .values(status=body.status)
        )

        if result.rowcount != 1:
            exists = conn.execute(
                select(orders.c.code).where(orders.c.code == code)
            ).first()

            if exists is None:
                raise HTTPException(status_code=404, detail="Không tìm thấy đơn hàng")

            raise HTTPException(
                status_code=409,
                detail="Không thể chuyển đơn hàng sang trạng thái này",
            )

        if body.status == "Cancelled":
            order_id = conn.execute(
                select(orders.c.id).where(orders.c.code == code)
            ).scalar_one()

            lines = conn.execute(
                select(order_lines.c.product_id, order_lines.c.quantity)
                .where(order_lines.c.order_id == order_id)
            )

            for line in lines:
                conn.execute(
                    update(products)
                    .where(products.c.id == line.product_id)
                    .values(stock=products.c.stock + line.quantity)
                )

    return {"code": code, "status": body.status}