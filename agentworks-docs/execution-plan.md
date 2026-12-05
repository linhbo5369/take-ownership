# Execution Plan (Lean)

One unit of work, three milestones. Each milestone ends runnable, tested as far as it goes, and ready to commit. Total budget: 90 minutes. Stack: FastAPI + SQLAlchemy Core + SQLite (backend), Vite + React + TypeScript (frontend), Vitest / pytest / Playwright.

## Workflow Visualization

```mermaid
flowchart TD
    Start(["User Request"])
    M1["Milestone 1<br/>Storefront boots, 10 products"]
    M2["Milestone 2<br/>Cart, checkout, orders, stock"]
    M3["Milestone 3<br/>Admin CRUD, search, filter, tests"]
    Commit1(["Commit 1"])
    Commit2(["Commit 2"])
    Commit3(["Commit 3"])
    Start --> M1
    M1 --> Commit1
    Commit1 --> M2
    M2 --> Commit2
    Commit2 --> M3
    M3 --> Commit3
    style Start fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style M1 fill:#4CAF50,stroke:#1B5E20,stroke-width:3px,color:#fff
    style M2 fill:#FFA726,stroke:#E65100,stroke-width:3px,color:#000
    style M3 fill:#FFA726,stroke:#E65100,stroke-width:3px,color:#000
    style Commit1 fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style Commit2 fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    style Commit3 fill:#CE93D8,stroke:#6A1B9A,stroke-width:3px,color:#000
    linkStyle default stroke:#333,stroke-width:2px
```

Text alternative: Start -> M1 -> Commit 1 -> M2 -> Commit 2 -> M3 -> Commit 3.

## Milestone 1: App boots, storefront shows the 10 seed products

Goal: `npm install` + `npm run dev` shows the home page with all 10 devices, correct photo, price, grade badge, battery number, sold-out label (d03, d08).

- [ ] Root `package.json` (npm workspaces; scripts: `dev`, `seed`, `test`; `postinstall` runs `uv sync`) and `pyproject.toml`/`uv.lock`.
- [ ] Backend skeleton: `app/main.py`, `app/db.py` (SQLAlchemy Core, tables `products` and `orders` + `order_lines`, auto-create, auto-seed from `seed/seed-products.json` when the DB is empty).
- [ ] Backend routes: `GET /api/products`, `GET /api/products/{id}`; static serving of `seed/images/`.
- [ ] `seed.py` reset script; `npm run seed` works.
- [ ] Frontend: Vite + React + TS; brand fonts and colors; header (cart count placeholder); Home page product grid.
- [ ] Verify: dev run shows 10 products, no console errors. Commit.

## Milestone 2: Cart, checkout, confirmation, stock, admin orders

Goal: a customer buys end to end; stock drops; the order shows in admin.

- [ ] Backend rules module: shipping (30.000 / free >= 500.000), stock validation, total, order code; `POST /api/orders`, `GET /api/orders` (newest first).
- [ ] Cart (localStorage): header count, add to cart, quantity change, remove, subtotal/shipping/total.
- [ ] Product page: grade with meaning, battery bar, stock, quantity picker, add to cart; sold-out blocked.
- [ ] Checkout form (name, phone, email, address; all required, inline errors) and confirmation page (order code, total).
- [ ] Admin orders table: code, customer, total, status, newest first.
- [ ] pytest: shipping rules, stock rules, order creation.
- [ ] Verify: buy flow in browser, stock down, order in admin. Commit.

## Milestone 3: Admin add/edit, search, filter, tests, audit

Goal: the owner manages products; search and filters work; `npm test` green.

- [ ] Admin products table (grade, battery, stock); add and edit product form; new product photo optional or from `seed/images/`; store reflects change immediately.
- [ ] Home search by name (case-insensitive) and filters by category and grade.
- [ ] Vitest tests (money formatting, cart logic, filters).
- [ ] Playwright e2e: place an order in `e2e/` (starts the app itself, Chrome channel).
- [ ] `npm test` passes; browser console clean.
- [ ] `SUBMISSION.md` written; audit wrapped. Commit.

Extras (only if time): sort by price/battery, checkout phone/email validation, delete product with confirm, order status change with restock on Cancelled, order lookup by phone, admin overview.

## Estimated timeline

90 minutes total: ~30 (M1), ~40 (M2), ~20 (M3 + tests). Risk: low (local single-user app, seed data fixed, stack prescribed).

## Quality gates

- Milestone gate: `npm run dev` boots and its feature works in the browser.
- Final gate: all 8 success criteria in `docs/requirements.md`.
