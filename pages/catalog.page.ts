import { Page } from '@playwright/test';

export class CatalogPage {
  constructor(private readonly page: Page) {}

  async search(term: string): Promise<void> {
    await this.page.getByRole('textbox').first().fill(term);
    await this.page.getByRole('button', { name: 'Search', exact: true }).click();
  }

  async openBooks(): Promise<void> {
    await this.page.goto('/books');
  }

  async sortBooksByPriceAscending(): Promise<void> {
    await this.page.locator('select').nth(1).selectOption({ label: 'Price: Low to High' });
  }

  async filterBooksUnder25(): Promise<void> {
    await this.page.getByRole('link', { name: 'Under 25.00' }).click();
  }

  async openProduct(name: string): Promise<void> {
    await this.page.getByRole('link', { name, exact: true }).click();
  }
}
