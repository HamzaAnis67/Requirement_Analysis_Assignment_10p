import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { TEST_DATA } from '../utils/testData';

export interface FreeShippingStatus {
  available: boolean;
  label: string | null;
}

/**
 * Page Object for the Daraz.pk Product Details Page (PDP).
 */
export class ProductDetailsPage extends BasePage {
  readonly productTitle: Locator;
  readonly productPrice: Locator;
  readonly deliverySection: Locator;
  readonly freeShippingIndicator: Locator;

  constructor(page: Page) {
    super(page);
    this.productTitle = page
      .locator('h1.pdp-mod-product-badge-title, h1[class*="title"], h1')
      .first();
    this.productPrice = page
      .locator('.pdp-price_type_normal, .pdp-product-price span, span:has-text("Rs.")')
      .first();
    this.deliverySection = page
      .locator('.delivery, .pdp-mod-delivery-info, [class*="delivery"]')
      .first();
    this.freeShippingIndicator = page.getByText(TEST_DATA.freeShippingPattern).first();
  }

  async verifyLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/daraz\.pk\/products\//i);
    await expect(this.productTitle).toBeVisible({ timeout: 20_000 });
    await expect(this.productPrice).toBeVisible({ timeout: 15_000 });
  }

  async getProductTitle(): Promise<string> {
    return (await this.productTitle.innerText()).trim();
  }

  async getProductPrice(): Promise<string> {
    return (await this.productPrice.innerText()).trim();
  }

  /**
   * Checks whether a "Free Shipping" or "Free Delivery" label/indicator is visible on the PDP.
   */
  async checkFreeShippingAvailability(): Promise<FreeShippingStatus> {
    const isVisible = await this.freeShippingIndicator
      .isVisible({ timeout: 5_000 })
      .catch(() => false);

    if (isVisible) {
      const label = (await this.freeShippingIndicator.innerText()).trim();
      return { available: true, label };
    }
    return { available: false, label: null };
  }

  /**
   * Asserts visibility of the Free Shipping indicator when available.
   */
  async verifyFreeShippingIfAvailable(): Promise<FreeShippingStatus> {
    const status = await this.checkFreeShippingAvailability();
    if (status.available) {
      await expect(this.freeShippingIndicator).toBeVisible();
    }
    return status;
  }
}
