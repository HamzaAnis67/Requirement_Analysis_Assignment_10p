import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { TEST_DATA } from '../utils/testData';

/**
 * Page Object for the Daraz.pk Homepage (https://www.daraz.pk/).
 * Primary search selectors verified against live Daraz.pk DOM.
 */
export class HomePage extends BasePage {
  readonly searchInput: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    super(page);
    // Verified live selectors: input#q (placeholder "Search in Daraz") & a.search-box__button--1oH7 ("SEARCH")
    this.searchInput = page
      .locator('input#q, input[name="q"], input.search-box__input--O34g')
      .first();
    this.searchButton = page
      .locator('a.search-box__button--1oH7, button.search-box__button--1oH7')
      .or(page.getByRole('link', { name: /^SEARCH$/i }))
      .first();
  }

  async goto(): Promise<void> {
    await this.navigate(TEST_DATA.baseUrl);
  }

  async verifyLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/daraz\.pk/i);
    await expect(this.page).toHaveTitle(TEST_DATA.expectedHomeTitlePattern);
    await expect(this.searchInput).toBeVisible();
  }

  async searchForProduct(keyword: string): Promise<void> {
    await expect(this.searchInput).toBeVisible();
    await this.searchInput.fill(keyword);
    if (await this.searchButton.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await this.searchButton.click();
    } else {
      await this.searchInput.press('Enter');
    }
    await this.waitForResultsToSettle();
  }
}
