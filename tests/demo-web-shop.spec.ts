import { randomUUID } from 'node:crypto';
import { test, expect } from '../fixtures/shop.fixture';
import type { CheckoutAddress } from '../pages/checkout.page';
import checkoutAddressData from '../test-data/checkout-address.json';
import products from '../test-data/products.json';

let completedOrderNumber: string | undefined;
let registeredCredentials: { email: string; password: string } | undefined;

function checkoutAddressFromEnvironment(): CheckoutAddress {
  return {
    firstName: process.env.SHOP_FIRST_NAME?.trim() || checkoutAddressData.firstName,
    lastName: process.env.SHOP_LAST_NAME?.trim() || checkoutAddressData.lastName,
    country: process.env.SHOP_COUNTRY?.trim() || checkoutAddressData.country,
    state: process.env.SHOP_STATE?.trim() || checkoutAddressData.state,
    city: process.env.SHOP_CITY?.trim() || checkoutAddressData.city,
    address: process.env.SHOP_ADDRESS?.trim() || checkoutAddressData.address,
    address2: process.env.SHOP_ADDRESS2?.trim() || checkoutAddressData.address2,
    postalCode: process.env.SHOP_POSTAL_CODE?.trim() || checkoutAddressData.postalCode,
    phone: process.env.SHOP_PHONE?.trim() || checkoutAddressData.phone,
    fax: process.env.SHOP_FAX?.trim() || checkoutAddressData.fax,
  };
}

function getTestCredentials(): { email: string; password: string } {
  const email = process.env.SHOP_TEST_EMAIL;
  const password = process.env.SHOP_TEST_PASSWORD;
  if (email && password) {
    return { email, password };
  }
  if (registeredCredentials) {
    return registeredCredentials;
  }
  throw new Error(
    'Set SHOP_TEST_EMAIL and SHOP_TEST_PASSWORD, or run the registration test before checkout.',
  );
}

test('E2E-01: register and authenticate a new customer', async ({
  page,
  registerPage,
  loginPage,
}) => {
  const email = `pw-${randomUUID()}@example.test`;
  const password = `Pw-${randomUUID()}!`;

  await registerPage.open();
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await expect(page.locator('.field-validation-error').first()).toBeVisible();
  await registerPage.selectGender('Female');
  await registerPage.submitRegistration({
    firstName: 'Playwright',
    lastName: 'Tester',
    email,
    password,
  });
  await expect(page.getByText(/your registration completed/i)).toBeVisible();
  registeredCredentials = { email, password };

  const logoutLink = page.getByRole('link', { name: 'Log out' });
  if (await logoutLink.isVisible()) {
    await logoutLink.click();
  }

  await loginPage.open();
  await loginPage.login(email, password);
  await expect(page.getByRole('link', { name: email })).toBeVisible();

  await page.getByRole('link', { name: 'Log out' }).click();
  await loginPage.open();
  await loginPage.login(email, 'incorrect-password');
  await expect(page.getByText(/unsuccessful login|incorrect|not valid/i)).toBeVisible();
});

test('E2E-02: search and browse the catalog', async ({ page, catalogPage, productPage }) => {
  await page.goto('/');
  await catalogPage.search(products.featuredProduct.searchTerm);
  await expect(
    page.getByRole('link', { name: products.featuredProduct.name, exact: true }).first(),
  ).toBeVisible();

  await catalogPage.openProduct(products.featuredProduct.name);
  await expect(
    page.getByRole('heading', { name: products.featuredProduct.name, exact: true }),
  ).toBeVisible();
  await expect(page.getByText(/availability:\s*in stock/i)).toBeVisible();
  await productPage.setQuantity(2);
  await expect(page.getByLabel('Qty:')).toHaveValue('2');

  await catalogPage.openBooks();
  await catalogPage.sortBooksByPriceAscending();
  await catalogPage.filterBooksUnder25();
  await expect(page.getByRole('heading', { name: 'Books', exact: true })).toBeVisible();

  await catalogPage.search(products.missingSearchTerm);
  await expect(page.locator('body')).toContainText(/no products (were )?found|no results/i);
});

test('E2E-03: add, update, and remove a cart item', async ({
  page,
  productPage,
  cartPage,
}) => {
  await productPage.open(products.featuredProduct.slug);
  await productPage.setQuantity(2);
  await productPage.addToCart();
  await cartPage.open();
  await expect(cartPage.itemRow(products.featuredProduct.name)).toBeVisible();
  await expect.poll(() => cartPage.quantity(products.featuredProduct.name)).toBe('2');

  await cartPage.updateQuantity(products.featuredProduct.name, 3);
  await expect.poll(() => cartPage.quantity(products.featuredProduct.name)).toBe('3');

  await cartPage.removeItem(products.featuredProduct.name);
  await expect(page.getByText('Your Shopping Cart is empty!')).toBeVisible();
});

test.describe.serial('order lifecycle', () => {
  test('E2E-04: complete checkout using a non-card payment method', async ({
    page,
    loginPage,
    productPage,
    cartPage,
    checkoutPage,
  }) => {
    const credentials = getTestCredentials();
    const address = checkoutAddressFromEnvironment();

    await loginPage.open();
    await loginPage.login(credentials.email, credentials.password);
    await expect(page.getByRole('link', { name: credentials.email })).toBeVisible();

    await productPage.open(products.featuredProduct.slug);
    await productPage.setQuantity(1);
    await productPage.addToCart();
    await cartPage.open();
    await cartPage.proceedToCheckout();
    await expect(page.getByRole('heading', { name: 'Checkout', exact: true })).toBeVisible();

    completedOrderNumber = await checkoutPage.complete(address);
    expect(completedOrderNumber).toMatch(/\d+/);
  });

  test('E2E-05: verify the completed order in account history', async ({
    page,
    loginPage,
    accountPage,
  }) => {
    if (!completedOrderNumber) {
      test.skip(true, 'Run E2E-04 before checking order history.');
      return;
    }
    const credentials = getTestCredentials();

    await loginPage.open();
    await loginPage.login(credentials.email, credentials.password);
    await accountPage.openOrders();
    await expect(page.getByRole('heading', { name: /orders/i })).toBeVisible();
    await expect(page.locator('body')).toContainText(completedOrderNumber);
    await accountPage.openOrder(completedOrderNumber);
    await expect(page.locator('body')).toContainText(products.featuredProduct.name);
  });
});
