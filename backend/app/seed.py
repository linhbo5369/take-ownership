"""Reset the database: deletes every order and restores the seed products.

Run with: npm run seed
"""
from __future__ import annotations

from .db import DB_PATH, reset_database


def main() -> None:
    reset_database()
    print(f"Đã đặt lại cơ sở dữ liệu tại {DB_PATH}: 10 sản phẩm mẫu, không còn đơn hàng.")


if __name__ == "__main__":
    main()
