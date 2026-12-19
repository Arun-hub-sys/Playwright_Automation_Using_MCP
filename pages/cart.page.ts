import { Locator, Page } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/cart');
  }

  itemRow(productName: string): Locator {
    return this.page.getByRole('row').filter({
      has: this.page.getByRole('link', { name: productName, exact: true }),
    });
  }

  async quantity(productName: string): Promise<string> {
    return this.itemRow(productName).getByRole('textbox').inputValue();
  }

  async updateQuantity(productName: string, quantity: number): Promise<void> {
    await this.itemRow(productName).getByRole('textbox').fill(String(quantity));
    await this.page.getByRole('button', { name: 'Update shopping cart' }).click();
  }

  async removeItem(productName: string): Promise<void> {
    await this.itemRow(productName).locator('input[type="checkbox"]').check();
    await this.page.getByRole('button', { name: 'Update shopping cart' }).click();
  }

  async proceedToCheckout(): Promise<void> {
    const terms = this.page.locator('#termsofservice');
    if (await terms.isVisible()) {
      await terms.check();
    }
    await this.page.getByRole('button', { name: 'Checkout', exact: true }).click();
  }
}
