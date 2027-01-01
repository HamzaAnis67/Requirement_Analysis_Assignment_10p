import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { TEST_DATA } from '../utils/testData';

/**
 * Helper to gracefully skip live tests only when Daraz.pk displays an anti-bot/CAPTCHA gate.
 * Tests never attempt to solve or bypass anti-bot verification challenges.
 */
async function ensureNotBlockedByBotCheck(page: HomePage | SearchResultsPage | ProductDetailsPage): Promise<void> {
  const blocked = await page.isBotChallengePresent();
  test.skip(
    blocked,
    'Daraz.pk presented an anti-bot/CAPTCHA verification gate. Run locally in headed mode (npm run test:headed) to verify interactively.'
  );
}

test.describe('Daraz.pk E-Commerce Automation Suite (POM)', () => {
  test('TC-01: Navigate to Daraz.pk and verify homepage loads successfully', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.verifyLoaded();
  });

  test('TC-02: Search for "electronics" and verify search results page is displayed', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);

    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.searchForProduct(TEST_DATA.searchKeyword);
    await ensureNotBlockedByBotCheck(resultsPage);
    await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);
  });

  test('TC-03: Validate displayed product count is greater than zero', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);

    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.searchForProduct(TEST_DATA.searchKeyword);
    await ensureNotBlockedByBotCheck(resultsPage);
    await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);

    const count = await resultsPage.verifyProductCountGreaterThanZero();
    console.log(`[TC-03] Displayed product cards: ${count}`);
  });

  test('TC-04: Apply a Brand filter and verify results update', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);

    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.searchForProduct(TEST_DATA.searchKeyword);
    await ensureNotBlockedByBotCheck(resultsPage);
    await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);

    const selectedBrand = await resultsPage.applyBrandFilter(TEST_DATA.preferredBrands);
    const count = await resultsPage.verifyProductCountGreaterThanZero();
    console.log(`[TC-04] Applied brand filter: "${selectedBrand}" | Products shown: ${count}`);
  });

  test('TC-05: Apply Price filter (500-5000 PKR) and verify results update within range', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);
    const { min, max } = TEST_DATA.priceFilter;

    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.searchForProduct(TEST_DATA.searchKeyword);
    await ensureNotBlockedByBotCheck(resultsPage);
    await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);

    await resultsPage.applyPriceFilter(min, max);
    await resultsPage.verifyProductCountGreaterThanZero();
    const sampledPrices = await resultsPage.verifySamplePricesInRange(min, max);
    console.log(`[TC-05] Sampled prices within PKR ${min}-${max}:`, sampledPrices);
  });

  test('TC-06: Open Product Details Page and verify it loads successfully', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);

    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.searchForProduct(TEST_DATA.searchKeyword);
    await ensureNotBlockedByBotCheck(resultsPage);
    await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);

    const pdpTab = await resultsPage.openProductByIndex(0);
    const pdp = new ProductDetailsPage(pdpTab);
    await ensureNotBlockedByBotCheck(pdp);
    await pdp.verifyLoaded();

    const title = await pdp.getProductTitle();
    const price = await pdp.getProductPrice();
    expect(title.length).toBeGreaterThan(0);
    expect(price).toMatch(/Rs\.?\s*[\d,]+/i);
    console.log(`[TC-06] Opened PDP: "${title}" | Price: ${price}`);
  });

  test('TC-07: Verify Free Shipping availability indicator on Product Details Page', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);

    await homePage.goto();
    await ensureNotBlockedByBotCheck(homePage);
    await homePage.searchForProduct(TEST_DATA.searchKeyword);
    await ensureNotBlockedByBotCheck(resultsPage);
    await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);

    const pdpTab = await resultsPage.openProductByIndex(0);
    const pdp = new ProductDetailsPage(pdpTab);
    await ensureNotBlockedByBotCheck(pdp);
    await pdp.verifyLoaded();

    const shippingStatus = await pdp.verifyFreeShippingIfAvailable();
    console.log(
      shippingStatus.available
        ? `[TC-07] Free Shipping indicator visible: "${shippingStatus.label}"`
        : '[TC-07] Selected product does not display a Free Shipping indicator.'
    );
  });

  test('TC-08: End-to-End flow (Search -> Brand -> Price 500-5000 -> Count -> PDP -> Free Shipping)', async ({ page }) => {
    const homePage = new HomePage(page);
    const resultsPage = new SearchResultsPage(page);
    const { min, max } = TEST_DATA.priceFilter;

    // 1. Navigate to Daraz.pk homepage
    await test.step('Navigate to Daraz.pk homepage', async () => {
      await homePage.goto();
      await ensureNotBlockedByBotCheck(homePage);
      await homePage.verifyLoaded();
    });

    // 2. Search for "electronics"
    await test.step('Search for "electronics"', async () => {
      await homePage.searchForProduct(TEST_DATA.searchKeyword);
      await ensureNotBlockedByBotCheck(resultsPage);
      await resultsPage.verifyResultsLoaded(TEST_DATA.searchKeyword);
    });

    // 3. Apply Brand filter
    await test.step('Apply Brand filter', async () => {
      const selectedBrand = await resultsPage.applyBrandFilter(TEST_DATA.preferredBrands);
      console.log(`[TC-08] Brand selected: ${selectedBrand}`);
    });

    // 4. Apply Price filter (500-5000 PKR)
    await test.step('Apply Price filter (500-5000 PKR)', async () => {
      await resultsPage.applyPriceFilter(min, max);
    });

    // 5. Validate product count > 0
    await test.step('Validate product count is greater than 0', async () => {
      const count = await resultsPage.verifyProductCountGreaterThanZero();
      console.log(`[TC-08] Filtered product count: ${count}`);
    });

    // 6. Open first product details page & verify Free Shipping indicator
    await test.step('Open Product Details Page and check Free Shipping', async () => {
      const pdpTab = await resultsPage.openProductByIndex(0);
      const pdp = new ProductDetailsPage(pdpTab);
      await ensureNotBlockedByBotCheck(pdp);
      await pdp.verifyLoaded();

      const title = await pdp.getProductTitle();
      const shippingStatus = await pdp.verifyFreeShippingIfAvailable();
      console.log(
        `[TC-08] PDP: "${title}" | Free Shipping: ${shippingStatus.available ? shippingStatus.label : 'Not available on this item'}`
      );
    });
  });
});
