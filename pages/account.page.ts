import { Page } from '@playwright/test';

export class AccountPage {
  constructor(private readonly page: Page) {}

  async openOrders(): Promise<void> {
    await this.page.goto('/customer/orders');
  }

  async openOrder(orderNumber: string): Promise<void> {
    const orderLabel = this.page.getByText(new RegExp(`Order Number:\\s*${orderNumber}`));
    const orderCard = orderLabel.locator('xpath=../..');
    await orderCard.getByRole('button', { name: /details/i }).click();
  }
}
