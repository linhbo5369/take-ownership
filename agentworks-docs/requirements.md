# Requirements (Lean)

## Intent check

- **Request**: Build the Take Ownership web shop (store + admin) following `docs/requirements.md`, `docs/TECH_STACK.md`, `docs/BRAND.md` and seed data in `seed/seed-products.json`. Mandatory parts first, AgentWorks Lean, all addons off, one unit of work, three runnable/committable milestones. Keep `docs/` and `seed/` untouched.
- **Who it is for**: Customers and one shop owner, on the same computer.
- **Value**: Customers see grade and battery before buying; the owner gets products and orders in one place.
- **In scope**: Store (home, product, cart, checkout, confirmation), admin (products table + add/edit, orders table), stock and shipping rules, tests.
- **Out of scope** (per docs): sign-in, online payment, discount codes, serial numbers, image upload, email, dark mode, phone layout, deployment.
- **Priority**: 1) store, cart, checkout, admin products, admin orders. 2) Extras only if time.

## Key requirements (from docs/requirements.md)

- **Home**: grid of products with photo, name, price, grade badge and battery as a number; search by name (case-insensitive); filter by category and grade; sold-out shows "Sold out" (Hết hàng).
- **Product page**: photo, description, price, grade with meaning, battery bar, stock, quantity picker, add to cart.
- **Cart**: header always shows total unit count; change quantities, remove lines, see subtotal, shipping, total.
- **Checkout**: name, phone, email, address, all required; empty field = error, no order. No online payment. Confirmation shows order code and total.
- **Admin products**: table with grade and battery; add and edit (photo optional or from `seed/images/`).
- **Admin orders**: table, newest first: order code, customer, total, status.
- **Rules**: grades A (Like new), B (Light wear), C (Visible wear), Parts, each with its badge color. Battery integer 0-100, required for laptop/phone/tablet, none for accessories. Money in VND as integer, format `190.000 ₫` in frontend. Shipping free at subtotal >= `500.000 ₫`, else `30.000 ₫`. Total = subtotal + shipping. Can't buy sold-out or above stock. Placing an order lowers stock. New order status: New; statuses New, Shipping, Completed, Cancelled.
- **Data survives restart**; `npm run seed` resets; first run auto-seeds the 10 devices from `seed/seed-products.json` (ids, names, categories, grades, battery, price, stock unchanged; names/descriptions Vietnamese).

## Defaults chosen (can be overridden in review)

- UI labels in Vietnamese (open question, see `requirements-questions.md`).
- Cart in `localStorage` (refresh survival is an extra anyway; count computed from quantities).
- Order code: `TO-` + 8 hex chars, generated server-side.
- SQLite file at `data/shop.db` (gitignored).
- Backend is the only place prices, shipping and stock are computed; frontend renders.

## Success criteria

The eight criteria in `docs/requirements.md` (npm run dev shows 10 devices; search/filters; full buy flow with stock drop and admin order; shipping/total rules; admin add/edit reflects in store; restart survival and seed reset; npm test green with shipping + stock tests, no console errors; brand look).
