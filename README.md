# Demo Web Shop Playwright tests

The suite uses Playwright Test with page objects and custom fixtures. All five end-to-end tests run by default in Chromium.

## Setup

1. Install dependencies with `npm install`.
2. Copy `env/.env.example` to `env/.env` if you want to override the base URL or synthetic checkout address.
3. E2E-01 registers a new demo account; E2E-03 changes the cart; E2E-04 places a demo order; and E2E-05 verifies that order. Run the suite only when these test transactions are acceptable. E2E-04 reuses the account created by E2E-01; alternatively, set `SHOP_TEST_EMAIL` and `SHOP_TEST_PASSWORD` for an authorized demo-shop account. The default checkout address is synthetic; replace it with valid test data accepted by the selected country if needed.

The order journey uses the non-card Check / Money Order or Cash on Delivery option when available. It can submit a demo order, so only enable it when the site is approved for test transactions.

## Run

- `npm test` — run all five tests in the configured Chromium project.
- `npm test -- --project=chromium` — run Chromium only.
- `npm test -- --grep "E2E-02"` — run the non-mutating catalog test.
- `npm run test:types` — type-check the Playwright configuration, page objects, fixtures, and tests.
- `npm run test:report` — open the HTML report after a run.

HTML reports are written to `reports/`; traces, screenshots, and other run output are written to `test-results/`.
