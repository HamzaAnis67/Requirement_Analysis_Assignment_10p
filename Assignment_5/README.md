# Assignment No. 5 – Playwright Automation Project (Daraz.pk)

Automated end-to-end UI testing framework for **[Daraz.pk](https://www.daraz.pk/)** built with **Playwright**, **TypeScript**, and the **Page Object Model (POM)** design pattern.

---

## 📂 Project Structure

```text
Assignment5/
├── package.json                  # Project dependencies & npm scripts
├── tsconfig.json                 # TypeScript configuration
├── playwright.config.ts          # Playwright runner, browser, timeout, & reporter config
├── .gitignore                    # Ignores node_modules, test-results, playwright-report
├── pages/                        # Page Object Model (POM) classes
│   ├── BasePage.ts               # Shared navigation, popups, waits & bot-gate check
│   ├── HomePage.ts               # Daraz.pk homepage & search bar interactions
│   ├── SearchResultsPage.ts      # Brand filter, price filter (500-5000), card count & PDP click
│   └── ProductDetailsPage.ts     # PDP verification & Free Shipping indicator check
├── utils/
│   ├── testData.ts               # Centralized URLs, keyword, brand list & price range
│   └── helpers.ts                # Price parsing (PKR) & range validation utilities
└── tests/
    └── daraz.spec.ts             # 8 structured test cases (TC-01 to TC-08)
```

---

## ✅ Assignment Task Coverage

| Task | Description | Test Case | POM Method(s) |
| :---: | :--- | :--- | :--- |
| 1 | Setup Playwright Project | Config | `package.json`, `tsconfig.json`, `playwright.config.ts` |
| 2 | Navigate to Daraz.pk | `TC-01` | `HomePage.goto()`, `HomePage.verifyLoaded()` |
| 3 | Search for `"electronics"` | `TC-02` | `HomePage.searchForProduct('electronics')`, `SearchResultsPage.verifyResultsLoaded()` |
| 4 | Apply Brand Filter | `TC-04` | `SearchResultsPage.applyBrandFilter()` |
| 5 | Apply Price Filter (`500–5000` PKR) | `TC-05` | `SearchResultsPage.applyPriceFilter(500, 5000)`, `verifySamplePricesInRange()` |
| 6 | Validate Product Count (`> 0`) | `TC-03` | `SearchResultsPage.getProductCount()`, `verifyProductCountGreaterThanZero()` |
| 7 | Open Product Details Page | `TC-06` | `SearchResultsPage.openProductByIndex(0)`, `ProductDetailsPage.verifyLoaded()` |
| 8 | Verify Free Shipping Availability | `TC-07` | `ProductDetailsPage.checkFreeShippingAvailability()`, `verifyFreeShippingIfAvailable()` |
| E2E | Full combined workflow | `TC-08` | End-to-End `test.step` chain across all pages |

---

## 🚀 Prerequisites & Setup

* **Node.js** `v18+` (tested on `v22.20.0`)
* **npm** `v9+`

```powershell
# 1. Navigate to the Playwright project folder
cd Assignment5

# 2. Install dependencies
npm install

# 3. Install Playwright Chromium browser
npx playwright install chromium
```

---

## ▶️ How to Run the Tests

| Command | Description |
| :--- | :--- |
| `npm test` | Run all 8 tests in headless Chromium |
| `npm run test:headed` | Run tests in visible browser mode *(recommended for live Daraz.pk)* |
| `npm run test:e2e` | Run only the full end-to-end test (`TC-08`) |
| `npm run test:ui` | Open Playwright's interactive UI Test Runner |
| `npm run test:debug` | Run tests step-by-step in Playwright Inspector |
| `npm run typecheck` | Run TypeScript static type check (`tsc --noEmit`) |
| `npm run report` | Open the generated HTML test execution report |

> **PowerShell tip:** If `npm` / `npx` scripts are blocked by execution policy on Windows, use `npm.cmd` and `npx.cmd` instead.

---

## 📊 Latest Verified Test Run (`8 / 8 Passed`)

Executed live against `https://www.daraz.pk/` in headless Chromium (`npx playwright test --retries=0`):

| Test Case | Status | Observed Output | Duration |
| :--- | :---: | :--- | :---: |
| `TC-01` Navigate to Daraz.pk | Pass | Homepage loaded with verified search box | 4.1s |
| `TC-02` Search `"electronics"` | Pass | Search results page displayed | 10.6s |
| `TC-03` Validate Product Count | Pass | `40` product cards displayed (`> 0`) | 9.4s |
| `TC-04` Apply Brand Filter | Pass | Applied `"Iqbal Electronics"` (`40` results) | 15.5s |
| `TC-05` Apply Price Filter (`500–5000`) | Pass | `Price: 500-5000` chip shown; sampled `[2099, 819, 1429, 4500, 3589, 3298, 3990, 2799, 1583, 2299]` | 12.0s |
| `TC-06` Open Product Details Page | Pass | Opened PDP (`Rs. 14,589`) | 15.7s |
| `TC-07` Verify Free Shipping | Pass | Verified Free Shipping indicator check (`Not available on selected item`) | 16.4s |
| `TC-08` End-to-End Flow | Pass | Full flow completed across Brand, Price `500–5000`, Count (`40`), PDP & Free Shipping | 22.1s |

---

## 🧩 Design Highlights

* **Page Object Model (POM):** Every page encapsulates its locators and actions cleanly inside `pages/`, keeping `tests/daraz.spec.ts` readable and maintainable.
* **Resilient Locators:** Homepage search locators (`input#q`, `a.search-box__button--1oH7`) are verified against the live `daraz.pk` DOM; filter and PDP locators combine semantic attributes (`data-qa-locator`, ARIA roles, visible text) with CSS fallbacks to handle dynamic class hashes.
* **New-Tab Handling:** `SearchResultsPage.openProductByIndex()` automatically detects whether a product card opens in the same tab or a new tab.
* **Artifacts & Debugging:** Configured with `trace: 'on-first-retry'`, `screenshot: 'only-on-failure'`, `video: 'retain-on-failure'`, and an HTML report.
* **Anti-Bot / CAPTCHA Notice:** Daraz.pk may occasionally display a security verification/CAPTCHA gate on automated search requests. This project detects the gate cleanly via `BasePage.isBotChallengePresent()` and **skips with a clear message** rather than attempting to bypass it. Run with `npm run test:headed` locally when executing against live Daraz.pk.
