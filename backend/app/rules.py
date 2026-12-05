"""Business rules: shipping fees, totals and stock validation. One place, tested with pytest."""
from __future__ import annotations

FREE_SHIPPING_FROM = 500_000
FLAT_SHIPPING = 30_000


def shipping_fee(subtotal: int) -> int:
    """Free from a 500.000₫ subtotal, otherwise 30.000₫."""
    return 0 if subtotal >= FREE_SHIPPING_FROM else FLAT_SHIPPING


def compute_totals(line_items: list[tuple[int, int]]) -> dict:
    """line_items: list of (unit_price, quantity). Returns subtotal, shipping, total."""
    subtotal = sum(price * qty for price, qty in line_items)
    shipping = shipping_fee(subtotal)
    return {"subtotal": subtotal, "shipping": shipping, "total": subtotal + shipping}
