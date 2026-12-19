import { expect, Page } from '@playwright/test';

export class ProductPage {
  constructor(private readonly page: Page) {}

  async open(slug: string): Promise<void> {
    await this.page.goto(`/${slug}`);
  }

  async setQuantity(quantity: number): Promise<void> {
    await this.page.getByLabel('Qty:').fill(String(quantity));
  }

  async addToCart(): Promise<void> {
    await this.page.getByRole('button', { name: 'Add to cart', exact: true }).first().click();
    await expect(
      this.page.getByText(/the product has been added to your shopping cart/i),
    ).toBeVisible();
  }
}
