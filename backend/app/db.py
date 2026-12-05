"""Database engine, tables and seeding. SQLite via SQLAlchemy Core, no raw SQL."""
from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    delete,
    insert,
    select,
)

ROOT = Path(__file__).resolve().parents[2]
SEED_FILE = ROOT / "seed" / "seed-products.json"
DB_PATH = Path(os.environ.get("TO_DB", str(ROOT / "data" / "shop.db")))

_engine = None
meta = MetaData()

products = Table(
    "products",
    meta,
    Column("id", String(16), primary_key=True),
    Column("name", Text, nullable=False),
    Column("category", String(32), nullable=False),
    Column("grade", String(8), nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("description", Text, nullable=False),
    Column("image", Text, nullable=False),
)

orders = Table(
    "orders",
    meta,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("code", String(16), nullable=False, unique=True),
    Column("customer_name", Text, nullable=False),
    Column("phone", String(32), nullable=False),
    Column("email", Text, nullable=False),
    Column("address", Text, nullable=False),
    Column("shipping", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String(16), nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False, default=lambda: datetime.now(timezone.utc)),
)

order_lines = Table(
    "order_lines",
    meta,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String(16), ForeignKey("products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def get_engine():
    global _engine
    if _engine is None:
        DB_PATH.parent.mkdir(parents=True, exist_ok=True)
        _engine = create_engine(f"sqlite:///{DB_PATH}", future=True)
    return _engine


def load_seed_data() -> dict:
    with open(SEED_FILE, encoding="utf-8") as f:
        return json.load(f)


def seed_products(engine, force: bool = False) -> int:
    """Insert the seed products when the table is empty (or always when force)."""
    with engine.begin() as conn:
        existing = conn.execute(select(products.c.id)).fetchall()
        if existing and not force:
            return len(existing)
        conn.execute(delete(products))
    data = load_seed_data()
    with engine.begin() as conn:
        for row in data["products"]:
            conn.execute(
                insert(products).values(
                    id=row["id"],
                    name=row["name"],
                    category=row["category"],
                    grade=row["grade"],
                    battery=row["battery"],
                    price=row["price"],
                    stock=row["stock"],
                    description=row["description"],
                    image=row["image"],
                )
            )
    return len(data["products"])


def reset_database() -> None:
    """Wipe every order and product, then reload the seed data."""
    engine = get_engine()
    meta.create_all(engine)
    with engine.begin() as conn:
        conn.execute(delete(order_lines))
        conn.execute(delete(orders))
    seed_products(engine, force=True)


def init_db() -> int:
    engine = get_engine()
    meta.create_all(engine)
    return seed_products(engine)
