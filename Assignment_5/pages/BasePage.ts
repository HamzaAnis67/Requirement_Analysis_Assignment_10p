import { Page, Locator } from '@playwright/test';

/**
 * BasePage encapsulates shared browser navigation, readiness checks,
 * popup dismissal, and anti-bot detection helpers inherited by all POM classes.
 */
export class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await this.dismissPopupsIfPresent();
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  getCurrentUrl(): string {
    return this.page.url();
  }

  async waitForResultsToSettle(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {
      // Dynamic ad/analytics scripts on e-commerce sites can keep connections open.
    });
  }

  /**
   * Dismisses common promotional/location popups if they appear.
   */
  async dismissPopupsIfPresent(): Promise<void> {
    const closeSelectors = [
      'button[aria-label="Close"]',
      '.next-dialog-close',
      '.ant-modal-close',
      'button:has-text("Close")',
      'button:has-text("Maybe later")',
      'button:has-text("Don\'t Allow")',
    ];

    for (const selector of closeSelectors) {
      const btn = this.page.locator(selector).first();
      if (await btn.isVisible({ timeout: 500 }).catch(() => false)) {
        await btn.click({ timeout: 2_000 }).catch(() => {});
      }
    }
  }

  /**
   * Detects whether Daraz.pk presented an anti-bot / CAPTCHA verification gate.
   * This method only detects the gate — it never attempts to solve or bypass it.
   */
  async isBotChallengePresent(): Promise<boolean> {
    const url = this.page.url();
    if (/punish|captcha|verify|baxia|sec\.daraz/i.test(url)) {
      return true;
    }

    const challengeIndicators: Locator[] = [
      this.page.locator('#nc_1_n1z, .nc_wrapper, .baxia-dialog, iframe[src*="captcha"]'),
      this.page.getByText(/verify (that )?you are (human|a real person)|slide to verify|security verification/i),
    ];

    for (const locator of challengeIndicators) {
      if (await locator.first().isVisible({ timeout: 800 }).catch(() => false)) {
        return true;
      }
    }
    return false;
  }

  async safeClick(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await locator.click();
  }
}
