# Test Strategy

## Systems Under Test

| System | URL | Purpose |
|--------|-----|---------|
| SauceDemo (UI) | https://www.saucedemo.com | Demo e-commerce app — login, inventory, cart, checkout |
| ReqRes (API) | https://reqres.in | Public REST API — auth, user management, pagination |

---

## Scope

Within the time limit, the following areas are covered:

**UI (SauceDemo)**
- Authentication (valid login, invalid login, locked account)
- Product inventory display verification
- Add-to-cart and cart badge count
- Full end-to-end checkout flow (Step 1 → Step 2 → Order Confirmation)

**API (ReqRes)**
- POST /api/login – successful auth (token returned)
- POST /api/login – failed auth (missing password, 400 error)
- POST /api/users – user creation (id + timestamp validation)
- GET /api/users?page=2 – pagination structure and per-user schema
- GET /api/users/:id – single user retrieval (positive + 404 negative)

**Out of scope for this iteration**
- Cross-browser testing (only Chromium)
- Mobile viewport testing
- Performance / load testing
- Visual regression testing
- Accessibility testing

---

## Risk Analysis

| Risk | Why It Matters | Mitigation |
|------|---------------|------------|
| **Authentication reliability** | All downstream flows depend on login succeeding. A broken login blocks every other test. | Login is tested first (Scenario 1). Auth state errors surface immediately via explicit URL assertions. |
| **Checkout correctness** | Financial transactions demand accuracy. Wrong totals or skipped steps mean lost revenue or incorrect orders. | Scenario 2 asserts item total (`$29.99`), tax display, and verifies the `complete-header` text on the confirmation page. |
| **Cart state persistence** | Cart badge must reflect the correct count between page navigations. | Badge count is asserted immediately after `addToCart` before navigating to cart. |
| **API contract stability** | Consumer applications break silently if field names or types change. | Every API test validates field presence, types, and value constraints (e.g. `id` is a non-empty string, `createdAt` parses as a valid date). |
| **Error handling (negative paths)** | Missing error messages or wrong status codes mask real bugs from end users. | Scenario 3 (UI) and Scenarios 2 & 6 (API) cover negative paths with exact message and status assertions. |
| **Selector brittleness** | CSS/XPath changes cause false failures. | SauceDemo uses `data-test` attributes (purpose-built for testing), stored centrally in `OR/locators.json` via the `resolver()` helper. |

---

## Test Types

### Smoke Tests
Fast, high-confidence checks run on every PR to gate deployments.
- Login with valid credentials → lands on inventory
- At least one product visible on inventory page
- POST /api/login returns 200 with token

### Regression Tests
Full suite run nightly and before releases to catch regressions across all covered flows.
- All UI scenarios (login, purchase flow, negative login, locked user)
- All API scenarios (login success/fail, create user, pagination, single user, 404)

### API Tests
Isolated contract tests for the ReqRes backend.
- HTTP status code assertions
- Response body schema validation (field presence, types)
- Negative/error path coverage

### UI Tests
Browser-driven end-to-end tests using Playwright.
- Page Object Model with centralized locators
- Data-test attribute selectors for stability
- Assertions on URL, text content, and element visibility

### Integration Tests
Tests that validate the boundary between UI and backend (cross-layer).
- In the existing blog suite: create via API → validate in UI
- Future: SauceDemo checkout could be verified against an order API if one existed

---

## Test Case Outline (10+ Scenarios)

### Login
| # | Scenario | Expected |
|---|----------|----------|
| TC-01 | Login with `standard_user` / `secret_sauce` | Redirected to `/inventory.html`, page title "Products" visible |
| TC-02 | Login with invalid username/password | Stays on login, error "Epic sadface: Username and password do not match..." |
| TC-03 | Login with `locked_out_user` | Stays on login, error "Epic sadface: Sorry, this user has been locked out." |

### Product / Cart
| # | Scenario | Expected |
|---|----------|----------|
| TC-04 | Inventory page loads 6 products | 6 product cards rendered after login |
| TC-05 | Add product to cart | Cart badge increments to `1` |
| TC-06 | Cart shows correct item name and price | `Sauce Labs Backpack` at `$29.99` visible in cart |

### Checkout
| # | Scenario | Expected |
|---|----------|----------|
| TC-07 | Checkout Step 1 – fill valid info and continue | Navigates to `/checkout-step-two.html` |
| TC-08 | Checkout Step 2 – overview shows item total | Subtotal `$29.99`, tax visible, total visible |
| TC-09 | Complete order | URL `/checkout-complete.html`, "Thank you for your order!" header visible |

### API Workflows
| # | Scenario | Expected |
|---|----------|----------|
| TC-10 | POST /api/login with valid credentials | Status 200, `token` string returned |
| TC-11 | POST /api/login without password | Status 400, `{ "error": "Missing password" }` |
| TC-12 | POST /api/users with name + job | Status 201, `id` string created, `createdAt` valid ISO timestamp |
| TC-13 | GET /api/users?page=2 | Status 200, `page: 2`, `data[]` each has `id, email, first_name, last_name, avatar` |
| TC-14 | GET /api/users/2 | Status 200, user `id: 2`, `support` block present |
| TC-15 | GET /api/users/9999 | Status 404, empty body `{}` |

---

## CI Recommendation

### On Every Pull Request
```
npx playwright test tests/ui/saucedemo.spec.js --grep "Scenario 1"
npx playwright test tests/api/reqres.spec.js --grep "Scenario 1"
```
Run smoke tests only (TC-01, TC-10) to gate PR merges quickly without full suite overhead.

### Nightly
```
npx playwright test
```
Full suite — all UI and API tests — to catch regressions introduced during the day.

### Before Releases
```
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```
Full suite across all browsers with retries disabled so failures are immediately visible, plus HTML report artifact published for sign-off.
