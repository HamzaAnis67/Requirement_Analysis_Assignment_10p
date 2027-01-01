import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePricePkr, isPriceWithinRange } from '../utils/helpers';

/**
 * Page Object for the Daraz.pk Search Results / Catalog page.
 * Uses resilient multi-strategy selectors to tolerate dynamic CSS class hashes.
 */
export class SearchResultsPage extends BasePage {
  readonly productCards: Locator;
  readonly filterSidebar: Locator;
  readonly minPriceInput: Locator;
  readonly maxPriceInput: Locator;
  readonly priceApplyButton: Locator;
  readonly appliedFilterChips: Locator;

  constructor(page: Page) {
    super(page);

    this.productCards = page.locator(
      '[data-qa-locator="product-item"], [data-tracking="product-card"], .gridItem, div[class*="Bm3ON"]'
    );

    this.filterSidebar = page.locator(
      'aside, .filter-panel, div[data-qa-locator="general-filters"], div[class*="filter"]'
    ).first();

    this.minPriceInput = page
      .locator('input[placeholder*="Min" i], input[data-qa-locator*="price-min" i]')
      .first();

    this.maxPriceInput = page
      .locator('input[placeholder*="Max" i], input[data-qa-locator*="price-max" i]')
      .first();

    this.priceApplyButton = page
      .locator(
        '.price-button button, button:has(.next-icon-arrow-right), button[class*="price"], button:has-text("OK"), button:has-text("Apply")'
      )
      .first();

    this.appliedFilterChips = page.locator(
      '.ant-tag, [class*="filter-tag"], [class*="chip"], span:has-text("Clear All")'
    );
  }

  async verifyResultsLoaded(keyword: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`(q=${encodeURIComponent(keyword)}|${keyword}|catalog)`, 'i'));
    await expect(this.productCards.first()).toBeVisible({ timeout: 20_000 });
  }

  /**
   * Returns the number of currently visible product cards on the results page.
   */
  async getProductCount(): Promise<number> {
    await this.productCards.first().waitFor({ state: 'visible', timeout: 15_000 }).catch(() => {});
    return this.productCards.count();
  }

  /**
   * Asserts that at least one product card is displayed on the results page.
   */
  async verifyProductCountGreaterThanZero(): Promise<number> {
    const count = await this.getProductCount();
    expect(count, 'Expected product card count to be greater than 0').toBeGreaterThan(0);
    return count;
  }

  /**
   * Applies a brand filter from the left filter panel.
   * Tries each preferred brand name first; if none are visible, selects the first available brand checkbox.
   * Returns the exact brand name selected.
   */
  async applyBrandFilter(preferredBrands: readonly string[] = []): Promise<string> {
    const brandSection = this.page
      .locator('div, section')
      .filter({ has: this.page.getByText(/^Brand$/i) })
      .filter({ has: this.page.locator('.ant-checkbox-wrapper, label, input[type="checkbox"]') })
      .last();

    const urlBefore = this.page.url();
    let selectedBrand = '';

    // Optionally use brand search box if present
    const brandSearchInput = brandSection.locator('input[placeholder*="Search" i]').first();

    for (const brand of preferredBrands) {
      if (await brandSearchInput.isVisible({ timeout: 800 }).catch(() => false)) {
        await brandSearchInput.fill(brand);
      }
      const option = brandSection
        .locator('.ant-checkbox-wrapper, label')
        .filter({ hasText: new RegExp(`^\\s*${brand}\\s*$`, 'i') })
        .first();

      if (await option.isVisible({ timeout: 1_200 }).catch(() => false)) {
        await this.safeClick(option);
        selectedBrand = brand;
        break;
      }
    }

    // Fallback: pick the first available brand option in the Brand section
    if (!selectedBrand) {
      if (await brandSearchInput.isVisible({ timeout: 500 }).catch(() => false)) {
        await brandSearchInput.clear();
      }
      const firstBrandOption = brandSection
        .locator('.ant-checkbox-wrapper, label')
        .filter({ hasText: /\S+/ })
        .first();
      await expect(firstBrandOption, 'Expected at least one brand filter option to be visible').toBeVisible();
      selectedBrand = (await firstBrandOption.innerText()).trim().split('\n')[0];
      await this.safeClick(firstBrandOption);
    }

    await this.waitForResultsToSettle();
    await expect
      .poll(
        async () =>
          this.page.url() !== urlBefore ||
          (await this.appliedFilterChips.filter({ hasText: new RegExp(selectedBrand, 'i') }).count()) > 0,
        { timeout: 15_000, message: `Expected brand filter "${selectedBrand}" to update URL or show active filter chip` }
      )
      .toBeTruthy();

    return selectedBrand;
  }

  /**
   * Applies a PKR price range filter (e.g., 500 to 5000).
   */
  async applyPriceFilter(min: number, max: number): Promise<void> {
    await expect(this.minPriceInput, 'Expected Min price input to be visible').toBeVisible();
    await expect(this.maxPriceInput, 'Expected Max price input to be visible').toBeVisible();

    await this.minPriceInput.scrollIntoViewIfNeeded();
    await this.minPriceInput.fill(String(min));
    await this.maxPriceInput.fill(String(max));

    const applyBtn = this.maxPriceInput
      .locator('xpath=following-sibling::button | ../button | ../../button')
      .or(this.priceApplyButton)
      .first();

    if (await applyBtn.isVisible({ timeout: 2_000 }).catch(() => false)) {
      await applyBtn.click();
    } else {
      await this.maxPriceInput.press('Enter');
    }

    await this.waitForResultsToSettle();
    const priceChip = this.page.getByText(new RegExp(`Price:\\s*${min}\\s*-\\s*${max}`, 'i')).first();
    await expect(this.page).toHaveURL(new RegExp(`price=${min}-${max}|price=${min}%2C${max}`, 'i'), {
      timeout: 15_000,
    }).catch(() => {});
    await expect(priceChip, `Expected filter chip "Price: ${min}-${max}" to be visible`).toBeVisible({
      timeout: 15_000,
    });
    await expect(this.productCards.first()).toBeVisible({ timeout: 15_000 });
  }

  /**
   * Extracts parsed PKR prices from visible product cards (up to `sampleLimit` cards).
   */
  async getSampleProductPrices(sampleLimit = 10): Promise<number[]> {
    const count = Math.min(await this.productCards.count(), sampleLimit);
    const prices: number[] = [];

    for (let i = 0; i < count; i++) {
      const card = this.productCards.nth(i);
      const priceLocator = card
        .locator('span:has-text("Rs."), [class*="price"], [class*="ooOxS"]')
        .first();
      if (await priceLocator.isVisible({ timeout: 1_000 }).catch(() => false)) {
        const raw = await priceLocator.innerText();
        const parsed = parsePricePkr(raw);
        if (parsed !== null) {
          prices.push(parsed);
        }
      }
    }
    return prices;
  }

  /**
   * Verifies that sampled product prices fall within the applied [min, max] PKR range.
   * Uses polling so newly filtered AJAX cards finish replacing stale DOM cards.
   */
  async verifySamplePricesInRange(min: number, max: number, sampleLimit = 10): Promise<number[]> {
    let lastPrices: number[] = [];

    await expect
      .poll(
        async () => {
          lastPrices = await this.getSampleProductPrices(sampleLimit);
          if (lastPrices.length === 0) return false;
          return lastPrices.every((p) => isPriceWithinRange(p, min, max));
        },
        {
          timeout: 15_000,
          intervals: [500, 1_000, 1_500],
          message: `Expected sampled product prices to be within PKR ${min}-${max}`,
        }
      )
      .toBeTruthy();

    return lastPrices;
  }

  /**
   * Clicks on a product card by index and returns the active Page object
   * (supports links opening either in the same tab or a new tab).
   */
  async openProductByIndex(index = 0): Promise<Page> {
    const card = this.productCards.nth(index);
    await expect(card).toBeVisible();
    const link = card.locator('a[href*="/products/"], a').first();
    await link.scrollIntoViewIfNeeded();

    const context = this.page.context();
    const pagePromise = context.waitForEvent('page', { timeout: 5_000 }).catch(() => null);
    await link.click();

    const newTab = await pagePromise;
    if (newTab) {
      await newTab.waitForLoadState('domcontentloaded');
      return newTab;
    }

    await this.page.waitForLoadState('domcontentloaded');
    return this.page;
  }
}
