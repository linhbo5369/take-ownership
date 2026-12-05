# Take Ownership - Submission

Contestant: Bùi Ngọc Linh

## Run locally

From the repository root, run npm install, then npm run dev.
Open http://localhost:5173 or the Local URL printed by Vite.
Product admin: /admin/san-pham

## Verified manually

- The storefront displayed all 10 sample products.
- A test order showed an order code and a total of 220,000 VND, including shipping.
- Adding and editing products worked in the admin interface.

## Known limitation

- One test product image URL did not render on the detail page.

## Automated verification

On Windows, `npm test` passed all 27 tests: 2 Vitest tests, 24 pytest tests, and 1 Playwright checkout test in Chrome. The checkout test verified the order code and a total of 220,000 VND.
