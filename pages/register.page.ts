import { Page } from '@playwright/test';

export class RegisterPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto('/register');
  }

  async selectGender(gender: 'Male' | 'Female'): Promise<void> {
    await this.page.getByRole('radio', { name: gender }).check();
  }

  async submitRegistration(details: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }): Promise<void> {
    await this.page.getByLabel('First name:').fill(details.firstName);
    await this.page.getByLabel('Last name:').fill(details.lastName);
    await this.page.getByLabel('Email:').fill(details.email);
    await this.page.getByLabel('Password:', { exact: true }).fill(details.password);
    await this.page.getByLabel('Confirm password:').fill(details.password);
    await this.page.getByRole('button', { name: 'Register', exact: true }).click();
  }
}
