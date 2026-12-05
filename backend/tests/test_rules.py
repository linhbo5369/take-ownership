"""Shipping and total rules."""
import pytest

from app.rules import FLAT_SHIPPING, FREE_SHIPPING_FROM, compute_totals, shipping_fee


@pytest.mark.parametrize(
    "subtotal,expected",
    [
        (0, FLAT_SHIPPING),
        (190_000, FLAT_SHIPPING),
        (499_999, FLAT_SHIPPING),
        (500_000, 0),  # free exactly at the threshold
        (590_000, 0),
        (14_900_000, 0),
    ],
)
def test_shipping_fee(subtotal, expected):
    assert shipping_fee(subtotal) == expected


def test_totals_below_threshold():
    totals = compute_totals([(190_000, 1)])
    assert totals == {"subtotal": 190_000, "shipping": 30_000, "total": 220_000}


def test_totals_at_threshold_free_shipping():
    totals = compute_totals([(250_000, 2)])
    assert totals == {"subtotal": 500_000, "shipping": 0, "total": 500_000}


def test_totals_mixed_lines():
    totals = compute_totals([(4_900_000, 1), (190_000, 0)])
    assert totals["subtotal"] == 4_900_000
    assert totals["shipping"] == 0
    assert totals["total"] == 4_900_000


def test_free_shipping_constant():
    assert FREE_SHIPPING_FROM == 500_000
