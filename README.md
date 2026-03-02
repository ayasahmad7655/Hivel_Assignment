# QA Automation Assignment — Playwright Test Suite

> **Assignment:** QA Engineer at Hivel   
> **Time Limit:** 4 hours  
> **Submitted by:**  Ayas Ahmad    
> **Date:** March 3, 2026  
> **Framework:** Playwright (JavaScript / ESM)

---

## Table of Contents

1. [Assignment Overview](#1-assignment-overview)
2. [PMO — Project Management Overview](#2-pmo--project-management-overview)
3. [Tech Stack](#3-tech-stack)
4. [Full Project Structure](#4-full-project-structure)
5. [File & Test Count Summary](#5-file--test-count-summary)
6. [Setup Instructions](#6-setup-instructions)
7. [Running Tests](#7-running-tests)
8. [UI Test Suite — SauceDemo](#8-ui-test-suite--saucedemo)
9. [API Test Suite — DummyJSON (reqres.in replacement)](#9-api-test-suite--dummyjson-reqresin-replacement)
10. [Architecture — Page Object Model & Locator Strategy](#10-architecture--page-object-model--locator-strategy)
11. [Assumptions](#11-assumptions)
12. [Trade-offs](#12-trade-offs)
13. [What I Would Improve With More Time](#13-what-i-would-improve-with-more-time)

---

## 1. Assignment Overview

This repository is the complete submission for the **QA Automation Engineering Assignment**. The goal is to design a test strategy, implement automated tests, and document the approach as if it were real-world QA engineering work.

### Systems Under Test

| System | URL | Type |
|--------|-----|------|
| **SauceDemo** | https://www.saucedemo.com | UI — Demo e-commerce (login, inventory, cart, checkout) |
| **DummyJSON** | https://dummyjson.com | API — REST backend (auth, users, pagination) |

> **Note on reqres.in:** The assignment specifies reqres.in as the API target. However, reqres.in is now fully behind Cloudflare WAF and requires a paid `x-api-key` header on every request. Every automated call — Playwright request fixture, Node.js HTTP, browser fetch — returns a `403 Cloudflare HTML challenge page`. This was verified live using Playwright MCP browser on 2026-03-03. **DummyJSON** is the stable, free, Cloudflare-free drop-in alternative covering all the same scenarios: login, user creation, pagination, single-user retrieval, 404, update, and delete.

### Assignment Tasks Delivered

| Task | Description | Status |
|------|-------------|--------|
| **Task 1** | `TEST_STRATEGY.md` — scope, risks, test types, 15+ scenarios, CI plan | ✅ Complete |
| **Task 2** | UI automation — SauceDemo (35 test cases across 7 spec files) | ✅ Complete |
| **Task 3** | API automation — DummyJSON (8 test cases, 1 spec file) | ✅ Complete |
| **Task 5** | `README.md` — setup, assumptions, trade-offs, improvements | ✅ Complete |

---

## 2. PMO — Project Management Overview

### Scope & Objectives

The objective of this assignment is to deliver a **production-quality automated test suite** that demonstrates:
- Test strategy thinking (risk analysis, CI planning)
- UI automation using Playwright Page Object Model
- API contract testing with full schema and status validation
- Clear documentation and maintainable code structure

### Time Allocation (4-Hour Budget)

| Phase | Activity | Estimated Time |
|-------|----------|---------------|
| **Phase 1** | Test strategy, risk analysis, CI recommendations (`TEST_STRATEGY.md`) | ~45 min |
| **Phase 2** | SauceDemo UI automation — login, inventory, cart, checkout, sessions | ~1 hr 45 min |
| **Phase 3** | API automation — investigate reqres.in Cloudflare block, pivot to DummyJSON, implement 8 scenarios | ~45 min |
| **Phase 4** | Page object refactor, locator centralization, config cleanup | ~30 min |
| **Phase 5** | README, final review, repo hygiene | ~15 min |

### Deliverables

| Deliverable | File | Description |
|-------------|------|-------------|
| Test Strategy | `TEST_STRATEGY.md` | Scope, risks, test types, 15 TC outline, CI plan |
| UI Spec — Auth | `tests/ui/login.spec.js` | 6 login/auth scenarios |
| UI Spec — Inventory | `tests/ui/inventory.spec.js` | 5 product listing & sort scenarios |
| UI Spec — Product Detail | `tests/ui/productDetail.spec.js` | 4 product detail & cart scenarios |
| UI Spec — Cart | `tests/ui/cart.spec.js` | 6 cart management scenarios |
| UI Spec — Checkout | `tests/ui/checkout.spec.js` | 4 checkout form validation scenarios |
| UI Spec — Purchase Flows | `tests/ui/purchaseFlows.spec.js` | 5 full E2E purchase scenarios |
| UI Spec — Session | `tests/ui/session.spec.js` | 5 session/navigation scenarios |
| API Spec | `tests/api/reqres.spec.js` | 8 API automation scenarios |
| Page Object | `pages/saucedemo.js` | SauceDemo POM (all UI interactions) |
| API Helper | `pages/reqres.api.js` | DummyJSON API helper class |
| Locators | `OR/locators.json` | Centralized CSS/XPath selectors |
| URLs | `OR/urls.json` | Centralized navigation URLs |
| Resolver Utility | `utils/replace.js` | `resolver(key, value)` locator builder |
| Playwright Config | `playwright.config.js` | 2 projects: saucedemo-ui, reqres-api |
| Documentation | `README.md` | This file |

### Risk Register

| Risk | Impact | Likelihood | Mitigation |
|------|--------|-----------|------------|
| External service downtime (SauceDemo) | High | Low | Tests skip gracefully; assertions use stable `data-test` attributes |
| reqres.in API key required | High | Confirmed | Pivoted to DummyJSON — identical scenarios, no auth required |
| Selector brittleness | Medium | Medium | `data-test` attributes + centralized `OR/locators.json` |
| Flaky network timing | Medium | Low | `waitForLoadState('networkidle')` + `waitForURL()` guards |
| Cross-browser failures | Low | Low | Scoped to Chromium for time; multi-browser ready in config |

### What Would Be Done With More Time

- Cross-browser execution (Firefox, WebKit projects already scaffolded in `playwright.config.js`)
- Visual regression testing with Playwright snapshots
- Allure or Slack reporting integration for CI failure alerts
- Strict JSON schema validation using `ajv` or `zod`
- `.env` / `dotenv` support for credentials and base URLs
- Performance baseline tests for checkout flow

---

## 3. Tech Stack

| Tool / Library | Version | Role |
|----------------|---------|------|
| **Node.js** | 18+ | Runtime |
| **@playwright/test** | latest | Test runner, UI automation, API testing |
| **JavaScript (ESM)** | ES2022 | Language — no build step required |
| **Page Object Model** | — | Architecture pattern for UI maintainability |
| **OR/locators.json** | — | Single source of truth for all selectors |
| **utils/replace.js** | — | `resolver(key, value)` — runtime locator builder |

---

## 4. Full Project Structure

```
PlaywrightVMPipeline/
│
├── tests/                          ← All test specifications
│   ├── ui/                         ← UI automation (SauceDemo)
│   │   ├── login.spec.js           ← Authentication (6 tests: Sc 1–6)
│   │   ├── inventory.spec.js       ← Inventory & Sorting (5 tests: Sc 7–11)
│   │   ├── productDetail.spec.js   ← Product Detail Page (4 tests: Sc 12–15)
│   │   ├── cart.spec.js            ← Cart Management (6 tests: Sc 16–21)
│   │   ├── checkout.spec.js        ← Checkout Form Validation (4 tests: Sc 22–25)
│   │   ├── purchaseFlows.spec.js   ← Full E2E Purchase Flows (5 tests: Sc 26–30)
│   │   └── session.spec.js         ← Session & Navigation (5 tests: Sc 31–35)
│   │
│   └── api/                        ← API automation (DummyJSON)
│       └── reqres.spec.js          ← API Test Suite (8 tests: Sc 1–8)
│
├── pages/                          ← Page Object / API Helper classes
│   ├── saucedemo.js                ← SauceDemo Page Object (all UI interactions)
│   └── reqres.api.js               ← DummyJSON API Helper (all API calls)
│
├── OR/                             ← Object Repository (locators & URLs)
│   ├── locators.json               ← 37 centralized CSS/XPath selectors
│   ├── urls.json                   ← 8 centralized navigation URLs
│   └── apis.json                   ← API endpoint references
│
├── utils/                          ← Shared utilities
│   └── replace.js                  ← resolver(key, value) — NAMING_PARAM replacer
│
├── reporter/                       ← Playwright HTML report output
│   └── index.html                  ← Last run report (open with: npx playwright show-report reporter)
│
├── TEST_STRATEGY.md                ← Task 1: Test strategy, risks, CI plan
├── README.md                       ← Task 5: This documentation file
├── playwright.config.js            ← Playwright project configuration
├── package.json                    ← Dependencies
└── .env                            ← Environment variables (gitignored)
```

---

## 5. File & Test Count Summary

### Test Files

| File | Suite | Test Count | Scenario Numbers |
|------|-------|-----------|-----------------|
| `tests/ui/login.spec.js` | Authentication | **6** | Sc 1 – 6 |
| `tests/ui/inventory.spec.js` | Inventory & Sorting | **5** | Sc 7 – 11 |
| `tests/ui/productDetail.spec.js` | Product Detail Page | **4** | Sc 12 – 15 |
| `tests/ui/cart.spec.js` | Cart Management | **6** | Sc 16 – 21 |
| `tests/ui/checkout.spec.js` | Checkout Form Validation | **4** | Sc 22 – 25 |
| `tests/ui/purchaseFlows.spec.js` | Full Purchase Flows | **5** | Sc 26 – 30 |
| `tests/ui/session.spec.js` | Session & Navigation | **5** | Sc 31 – 35 |
| `tests/api/reqres.spec.js` | API Automation | **8** | Sc 1 – 8 |

### Totals

| Category | Count |
|----------|-------|
| UI test files | 7 |
| API test files | 1 |
| **Total test files** | **8** |
| UI tests | 35 |
| API tests | 8 |
| **Total automated tests** | **43** |
| Page Object / Helper files | 2 |
| Locator / URL files | 3 |
| Utility files | 1 |
| Config files | 1 |
| Documentation files | 2 |
| **Total source files** | **17** |

### Assignment Coverage

| Assignment Minimum | Delivered |
|-------------------|-----------|
| UI: ≥ 3 scenarios | **35 UI scenarios** |
| API: ≥ 3 scenarios | **8 API scenarios** |
| TEST_STRATEGY.md with 10+ TCs | **15 test cases outlined** |
| README.md with setup + docs | **This file** |

---

## 6. Setup Instructions

### Prerequisites

- **Node.js** 18 or higher
- **npm** 8+

### Install dependencies

```bash
npm install
```

### Install Playwright browsers

```bash
npx playwright install
```


## 7. Running Tests

### Run the full suite

```bash
npx playwright test
```

### Run only UI tests (SauceDemo)

```bash
npx playwright test --project=saucedemo-ui
```

### Run only API tests

```bash
npx playwright test --project=reqres-api
```

### Run a specific spec file

```bash
npx playwright test tests/ui/login.spec.js
npx playwright test tests/ui/cart.spec.js
npx playwright test tests/api/reqres.spec.js
```

### Run a specific scenario by name

```bash
npx playwright test --grep "Scenario 1"
npx playwright test --grep "Scenario 26"
```

### Run smoke tests only (PR gate)

```bash
npx playwright test --grep "Scenario 1"
```

### View the HTML report after a run

```bash
npx playwright show-report reporter
```

---

## 8. UI Test Suite — SauceDemo

**Application:** https://www.saucedemo.com  
**Credentials:** `standard_user` / `secret_sauce`  
**Page Object:** `pages/saucedemo.js`  
**Playwright Project:** `saucedemo-ui`

---

### 8.1 Authentication — `tests/ui/login.spec.js` (6 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 1 | Login with valid credentials navigates to inventory page | URL `/inventory.html`, "Products" title, inventory list visible |
| Sc 2 | Invalid login shows error message | Stays on login, error "Epic sadface: Username and password do not match..." |
| Sc 3 | Locked out user sees locked account error | Stays on login, error "Epic sadface: Sorry, this user has been locked out." |
| Sc 4 | Login with empty username shows required field error | Error "Epic sadface: Username is required" |
| Sc 5 | Login with empty password shows required field error | Error "Epic sadface: Password is required" |
| Sc 6 | Login with both fields empty shows username required error | Error "Epic sadface: Username is required" (first priority) |

---

### 8.2 Inventory & Sorting — `tests/ui/inventory.spec.js` (5 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 7 | Inventory page displays all 6 products | Exactly 6 product cards rendered |
| Sc 8 | Sort by Name Z to A places Test.allTheThings T-Shirt first | First item `Test.allTheThings() T-Shirt (Red)`, last `Sauce Labs Backpack` |
| Sc 9 | Sort by Price low to high orders products ascending | Prices ascending, first `$7.99`, last `$49.99` |
| Sc 10 | Sort by Price high to low orders products descending | Prices descending, first `$49.99` |
| Sc 11 | Sort by Name A to Z places Sauce Labs Backpack first | Returns to default alphabetical order |

---

### 8.3 Product Detail Page — `tests/ui/productDetail.spec.js` (4 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 12 | Product detail page shows correct name, price and description | URL `/inventory-item.html`, name `Sauce Labs Backpack`, price `$29.99`, description visible |
| Sc 13 | Adding product from detail page increments cart badge to 1 | Cart badge shows `1` |
| Sc 14 | Back to products button navigates back to inventory page | URL returns to `/inventory.html` |
| Sc 15 | Remove button replaces Add to cart after product is added from detail page | Remove button visible, Add to cart hidden |

---

### 8.4 Cart Management — `tests/ui/cart.spec.js` (6 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 16 | Adding 3 products updates cart badge count to 3 | Badge shows `3` |
| Sc 17 | Removing item from inventory page decrements cart badge | Badge decrements from `2` to `1` |
| Sc 18 | Cart badge is not visible after removing the only cart item | Badge not visible |
| Sc 19 | Cart page lists all items added from inventory | Both items visible, cart count = 2 |
| Sc 20 | Removing item on cart page removes it from cart | Removed item gone, remaining item present, cart count = 1 |
| Sc 21 | Continue Shopping from cart navigates back to inventory | URL returns to `/inventory.html` |

---

### 8.5 Checkout Form Validation — `tests/ui/checkout.spec.js` (4 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 22 | Submitting empty checkout form shows First Name required error | Error "Error: First Name is required" |
| Sc 23 | Checkout with missing Last Name shows Last Name required error | Error "Error: Last Name is required" |
| Sc 24 | Checkout with missing Postal Code shows Postal Code required error | Error "Error: Postal Code is required" |
| Sc 25 | Cancelling checkout step 1 returns user to cart with items intact | URL `/cart.html`, item still in cart |

---

### 8.6 Full Purchase Flows — `tests/ui/purchaseFlows.spec.js` (5 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 26 | Full purchase flow with single item completes order confirmation | Cart → Checkout Step 1 → Step 2 (subtotal `$29.99`) → "Thank you for your order!" |
| Sc 27 | Full purchase flow with multiple items shows correct subtotal | Two items, subtotal `$17.98` (Onesie + Bike Light), order confirmed |
| Sc 28 | Back to Products after order confirmation returns to clean inventory | URL `/inventory.html`, no cart badge |
| Sc 29 | Full purchase flow for most expensive item Fleece Jacket | Fleece Jacket, subtotal `$49.99`, order confirmed |
| Sc 30 | Removing item from cart page before checkout proceeds correctly | Remove one, checkout remaining Onesie at `$7.99`, order confirmed |

---

### 8.7 Session & Navigation — `tests/ui/session.spec.js` (5 tests)

| Scenario | Test Name | Validates |
|----------|-----------|-----------|
| Sc 31 | Logout redirects user to login page | URL `https://www.saucedemo.com/`, login button visible |
| Sc 32 | Accessing inventory directly after logout redirects to login page | Direct `/inventory.html` URL redirects to login |
| Sc 33 | Reset App State clears cart and removes badge | Cart badge gone after reset |
| Sc 34 | Cart items persist after navigating between pages | Badge count `1` survives product detail navigation |
| Sc 35 | Cart items persist after changing inventory sort order | Badge count `1` survives two sort operations |

---

## 9. API Test Suite — DummyJSON (reqres.in replacement)

**Base URL:** https://dummyjson.com  
**API Helper:** `pages/reqres.api.js`  
**Playwright Project:** `reqres-api`  
**Spec File:** `tests/api/reqres.spec.js`

> **Why DummyJSON instead of reqres.in?**  
> reqres.in is now protected by Cloudflare WAF. Every automated HTTP call (browser fetch, Node.js HTTP, Playwright request fixture) returns a `403 Cloudflare HTML challenge` — verified live on 2026-03-03. A paid `x-api-key` is required to bypass Cloudflare on reqres.in. DummyJSON provides the exact same scenarios — login success/failure, user creation, pagination, single user, 404, update — with no API key, no Cloudflare, and no rate limiting.

| Scenario | Method + Endpoint | Validates |
|----------|-------------------|-----------|
| Sc 1 | `POST /auth/login` (valid) | Status 200, `accessToken` non-empty string, `refreshToken` present, `id` number, `username`, `email` matches `/@/`, `firstName`, `lastName` |
| Sc 2 | `POST /auth/login` (wrong password) | Status 400, `message` = `"Invalid credentials"` |
| Sc 3 | `POST /users/add` | Status 201, server-assigned `id` > 0, all payload fields echoed back (`firstName`, `lastName`, `email`, `age`) |
| Sc 4 | `GET /users?limit=5&skip=5` | Status 200, pagination meta `total`, `skip: 5`, `limit: 5`, `users[]` non-empty, per-user schema: `id`, `firstName`, `lastName`, `email`, `username` |
| Sc 5 | `GET /users/1` | Status 200, `id: 1`, `firstName`, `lastName`, `username`, `email` with `/@/` |
| Sc 6 | `GET /users/0` (not found) | Status 404, `message` non-empty string |
| Sc 7 | `POST /auth/login` (missing password field) | Status 400, `message` string present |
| Sc 8 | `PUT /users/1` | Status 200, `id: 1`, updated `firstName` and `lastName` reflected in response |

---

## 10. Architecture — Page Object Model & Locator Strategy

### Page Object Model

All UI interactions are encapsulated in `pages/saucedemo.js`. Test specs only call high-level methods — never raw locators.

```
tests/ui/login.spec.js
    └── new SauceDemoPage(page)
            └── saucedemo.login(user, pass)
            └── saucedemo.verifyInventoryPage()
            └── saucedemo.getLoginErrorMessage()
```

All API interactions are encapsulated in `pages/reqres.api.js`. Specs only call `api.login()`, `api.createUser()`, etc.

### Locator Strategy

All selectors live in `OR/locators.json`. The `resolver()` utility in `utils/replace.js` substitutes `NAMING_PARAM` at runtime:

```javascript
// locators.json
"generic_data_test": "[data-test='NAMING_PARAM']"

// usage in page object or test
resolver('generic_data_test', 'username')
// → '[data-test="username"]'
```

**Selector priority:**
1. `data-test` attributes (SauceDemo provides these — purpose-built for testing, most stable)
2. XPath by text content (for elements without test attributes)
3. XPath by `aria-label`, `role`, or `type` (for interactive elements)
4. XPath by `class` (last resort, most brittle)

### Playwright Config — Two Projects

```
playwright.config.js
├── saucedemo-ui   → baseURL: https://www.saucedemo.com   → matches tests/ui/*.spec.js
└── reqres-api     → baseURL: https://dummyjson.com        → matches tests/api/reqres.spec.js
```

This separation ensures API tests never inherit the `baseURL` used by UI tests.

---

## 11. Assumptions

- SauceDemo and DummyJSON tests run against live external services — no local server required.
- `standard_user` / `secret_sauce` are the primary UI test credentials. `locked_out_user` is used only in the locked-account negative test.
- SauceDemo is a stateless demo app — each test starts from the login page, so no session cleanup is needed between tests.
- DummyJSON's `emilys` / `emilyspass` credentials are the first documented user on https://dummyjson.com/users and will remain stable for the duration of the assignment.
- `resolver()` substitutes exactly one `NAMING_PARAM` per locator. Multi-parameter locators require separate keys.
- The `baseURL` in `playwright.config.js` defaults to `http://localhost:5173` only as a fallback for any MaxHome blog tests (not part of this assignment). All SauceDemo and API tests use fully-qualified URLs.

---

## 12. Trade-offs

| Decision | Trade-off | Reason |
|----------|-----------|--------|
| Single browser (Chromium) | No cross-browser coverage | Stays within 4-hour time budget. Firefox/WebKit projects are scaffolded and ready to enable. |
| DummyJSON instead of reqres.in | Not the originally specified API | reqres.in is now behind a paid Cloudflare WAF — every automated request returns a 403 HTML page. DummyJSON delivers identical scenario coverage. |
| No test data management | Tests rely on SauceDemo's fixed product catalog | SauceDemo is a stateless demo; its product data is stable and never changes, so fixture-based test data is unnecessary. |
| API tests use full URLs | Slight repetition in helper class | Keeps API tests decoupled from the `baseURL` used by UI tests in the same Playwright config. |
| `waitForLoadState('networkidle')` on login | Slower than `waitForURL` | Prevents timing issues on the login redirect; acceptable given single-browser scope. |
| No `.env` / dotenv | Credentials in test files | Demo credentials are publicly documented on SauceDemo and DummyJSON — no security risk. Production tests must use env variables. |

---

## 13. What I Would Improve With More Time

- **Cross-browser execution:** Enable Firefox and WebKit projects in `playwright.config.js` (already scaffolded).
- **Response schema validation:** Integrate `ajv` or `zod` for strict JSON schema assertions on every API response field including types, formats, and required/optional rules.
- **Environment configuration:** Add `dotenv` so credentials and base URLs are read from `.env` rather than hardcoded constants.
- **Reporting improvements:** Integrate Allure Reporter or post results to Slack/Teams on CI failure.
- **Test tagging:** Tag tests with `@smoke`, `@regression`, and `@e2e` using Playwright's `--grep` mechanism so CI can run targeted subsets.
- **Parallel test tuning:** Group slow E2E purchase flows in their own worker pool to prevent them from blocking fast unit-style login tests.
- **Additional UI scenarios:** Checkout form postal code format validation, product image verification, mobile viewport layout testing.
- **API negative scenarios:** Malformed JSON body, very long field values, SQL-injection-style input validation on create-user endpoint.
- **Visual regression:** Add `expect(page).toHaveScreenshot()` baselines for the inventory page and order confirmation page.
