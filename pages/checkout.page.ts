import { expect, Page } from '@playwright/test';

export type CheckoutAddress = {
  firstName: string;
  lastName: string;
  country: string;
  state: string;
  city: string;
  address: string;
  address2: string;
  postalCode: string;
  phone: string;
  fax: string;
};

export class CheckoutPage {
  constructor(private readonly page: Page) {}

  async complete(address: CheckoutAddress): Promise<string> {
    await this.completeAddressStep('BillingNewAddress', address, 'Shipping address');
    await this.completeAddressStep('ShippingNewAddress', address, 'Shipping method');

    await expect(this.activeStepHeading()).toHaveText('Shipping method');
    const shippingOption = this.page.getByRole('radio').first();
    await expect(shippingOption).toBeVisible();
    await shippingOption.check();
    await this.continueActiveStep('.shipping-method-next-step-button', 'Payment method');

    await expect(this.activeStepHeading()).toHaveText('Payment method');
    const checkMoneyOrder = this.page.getByRole('radio', { name: /check\s*\/?\s*money order/i });
    const cashOnDelivery = this.page.getByRole('radio', { name: /cash on delivery/i });
    const safePayment = (await checkMoneyOrder.count() ? checkMoneyOrder : cashOnDelivery).first();
    if (!(await safePayment.count())) {
      throw new Error('Checkout has no supported non-card payment method.');
    }
    await safePayment.check();
    await this.continueActiveStep('.payment-method-next-step-button', 'Payment information');

    const paymentInfoContinue = this.page.locator('.payment-info-next-step-button:visible');
    if (await paymentInfoContinue.isVisible()) {
      await this.continueActiveStep('.payment-info-next-step-button', 'Confirm order');
    } else {
      await expect(this.activeStepHeading()).toHaveText('Confirm order');
    }

    const confirmOrder = this.page.locator('.confirm-order-next-step-button:visible');
    await expect(confirmOrder).toBeVisible();
    await confirmOrder.click();
    await expect(this.page.getByText(/your order has been successfully processed/i)).toBeVisible();
    return this.readOrderNumber();
  }

  async readOrderNumber(): Promise<string> {
    const confirmation = await this.page.getByText(/order number:/i).innerText();
    const orderNumber = confirmation.match(/order number:\s*(\d+)/i)?.[1];
    if (!orderNumber) {
      throw new Error('The order confirmation did not contain an order number.');
    }
    return orderNumber;
  }

  private activeStepHeading() {
    return this.page.locator('.tab-section.active h2');
  }

  private async continueActiveStep(selector: string, nextStep: string): Promise<void> {
    const continueButton = this.page.locator(`${selector}:visible`);
    await expect(continueButton).toBeVisible();
    await continueButton.click();
    await expect(this.activeStepHeading()).toHaveText(nextStep);
  }

  private async completeAddressStep(
    prefix: 'BillingNewAddress' | 'ShippingNewAddress',
    address: CheckoutAddress,
    nextStep: string,
  ): Promise<void> {
    const firstName = this.page.locator(`#${prefix}_FirstName`);
    const continueButton = this.page.locator('.new-address-next-step-button:visible');
    if (!(await continueButton.isVisible())) {
      return;
    }

    if (await firstName.isVisible()) {
      await firstName.fill(address.firstName);
      await this.page.locator(`#${prefix}_LastName`).fill(address.lastName);
      await this.page.locator(`#${prefix}_City`).fill(address.city);
      await this.page.locator(`#${prefix}_Address1`).fill(address.address);
      await this.page.locator(`#${prefix}_Address2`).fill(address.address2);
      await this.page.locator(`#${prefix}_ZipPostalCode`).fill(address.postalCode);
      await this.page.locator(`#${prefix}_PhoneNumber`).fill(address.phone);
      await this.page.locator(`#${prefix}_FaxNumber`).fill(address.fax);

      const country = this.page.locator(`#${prefix}_CountryId`);
      if (await country.isVisible()) {
        await country.selectOption({ label: address.country });
      }
      const state = this.page.locator(`#${prefix}_StateProvinceId`);
      if (await state.isVisible()) {
        await state.selectOption({ label: address.state });
      }
    }

    const sameAddress = this.page.locator('#ShipToSameAddress');
    if (prefix === 'ShippingNewAddress' && (await sameAddress.isVisible())) {
      await sameAddress.check();
    }
    await this.continueActiveStep('.new-address-next-step-button', nextStep);
  }
}
