# Demo Web Shop: End-to-End Test Plan

## Scope and exploration notes

Target: [Demo Web Shop login](https://demowebshop.tricentis.com/login)

The login page exposes registration, email/password login, a remember-me option, and password recovery. The shop navigation includes category links and search; the Books category exposes grid/list view, sorting, page size, and price filters. Product details show stock availability, price, quantity, and an Add to cart action. The cart has a multi-stage checkout indicator: Cart, Address, Shipping, Payment, Confirm, Complete.

This plan covers five connected customer journeys:

1. Register and authenticate.
2. Search/browse and inspect a product.
3. Add, update, and remove items in the cart.
4. Complete checkout.
5. Verify the resulting order in the customer account.

## Test environment and data

- Run against `https://demowebshop.tricentis.com` only with authorized test accounts and synthetic data.
- Create a unique email address per registration run; do not use personal or production credentials.
- Use an in-stock, low-cost item such as **Computing and Internet** only if it remains available. Its explored page showed a price of 10.00 and in-stock status; catalog data may change.
- Use synthetic shipping/billing details and the least consequential available payment option. Do not enter real payment data. The automated suite supplies a synthetic address from `test-data/checkout-address.json` unless overridden in `env/.env`.
- Start each independent run with an empty cart, or explicitly clear it as part of setup. Record currency, item price, and displayed totals because live catalog/pricing may change.
- Registration and checkout create server-side data. Run them only when the demo environment is approved for test transactions.

## E2E-01 — Register and authenticate

**Preconditions:** A unique, unused test email address.

1. Open `/register`.
2. Submit the form with required fields empty.
3. Verify required-field validation is shown and no account is created.
4. Enter a gender selection, first name, last name, valid unique email, password, and matching confirmation; submit.
5. Verify successful registration feedback and the resulting account/login state.
6. If registration did not sign the user in automatically, open `/login` and sign in with the new account.
7. Verify the signed-in identity is displayed; log out and verify the signed-out navigation returns.
8. Attempt login with an incorrect password and verify authentication is rejected with a visible error.

**Expected:** Required fields and password confirmation are validated; a valid account can authenticate; invalid credentials do not authenticate; logout ends the session.

## E2E-02 — Search, browse, and inspect a product

**Preconditions:** Shop is available; no account is required.

1. Use the site-wide search for a known catalog item (for example, `Computing and Internet`).
2. Verify matching results are shown and open the product detail.
3. Separately open `/books`; change sort order (for example, price low-to-high) and apply a price filter.
4. Verify the result list reflects the selected sort/filter and that a product can be opened.
5. On product details, verify product name, availability, and price are visible; change quantity to `2`.
6. Search for a deliberately unmatched term and verify an informative empty-results state.

**Expected:** Search returns relevant products, category controls update the listing, product details expose purchase information, and unmatched searches do not show unrelated products.

## E2E-03 — Manage the shopping cart

**Preconditions:** Cart is empty; select an in-stock, non-configurable test item.

1. Open the selected product and add quantity `2` to the cart.
2. Open `/cart` and verify the item, quantity, unit price, and line total.
3. Change the quantity to `3` and update the cart.
4. Verify the cart count and line total update consistently.
5. Remove the item and verify the empty-cart message and cart count of zero.

**Expected:** Add/update/remove actions persist correctly, quantities and totals recalculate, and the cart count returns to zero after removal.

## E2E-04 — Complete checkout

**Preconditions:** An authorized signed-in test account configured with `SHOP_TEST_EMAIL` and `SHOP_TEST_PASSWORD`; cart contains the selected item; approved synthetic address data is ready.

1. Add the selected item to the cart and start checkout.
2. Complete or select a billing address and continue.
3. Select an available shipping method and continue.
4. Select an available payment method and continue through any displayed payment-information step.
5. Review the order summary, item quantities, address, shipping, and total; confirm the order.
6. Verify the completion page shows a success/confirmation message and an order reference.

**Expected:** Required checkout fields are validated at each stage; the user can progress Address → Shipping → Payment → Confirm → Complete; the final summary matches the selected cart and the confirmation is visible.

## E2E-05 — Verify order in account

**Preconditions:** E2E-04 completed successfully for the same signed-in test account.

1. Open the customer account's Orders page (`/customer/orders`).
2. Locate the newly placed order using its confirmation reference or most recent order details.
3. Open the order and compare its products, quantities, total, and status with the checkout confirmation.
4. Reload the page and verify the order remains available.

**Expected:** The completed order is associated with the signed-in account, persists after reload, and its displayed details agree with checkout.

## Execution and reporting

- Run the five journeys in sequence for a full purchase lifecycle; E2E-01 through E2E-03 can also be run independently with the stated setup.
- In the generated suite, registration, cart mutation, and order placement are skipped unless `RUN_DESTRUCTIVE_E2E=true`; checkout and order-history tests use the configured test account.
- Prefer role/label-based Playwright locators and user-visible outcomes over implementation-specific selectors.
- For each run, record browser, date, test account identifier (not password), product, observed price, order reference, result, and any failure screenshot/trace.
- Avoid hard-coding live prices, result counts, or order status text unless the environment provides stable test fixtures.
