## MaxHome Blog Test Suite

This repository contains an automated test suite for the full‑stack blog application (React + Express + TypeScript + SQLite) described in the assignment. The suite focuses on realistic end‑to‑end flows, combines UI and API‑level tests, and is structured using Playwright and a Page Object Model to keep tests readable and maintainable.

---

## 1. Tech Stack & Rationale

- **Framework**: Playwright (`@playwright/test`)
  - **Why**:
    - First‑class support for modern web apps (React, SPA navigation, network idling).
    - Built‑in test runner, assertions, parallelization, trace/screenshot/video capture.
    - Great API for both **UI automation** and **API testing** in a single tool.
- **Language**: JavaScript (ESM) on Node.js
  - Simple to set up, no extra transpilation, good fit for UI‑centric automation.
- **Test Design**:
  - **Page Object Model (POM)** for UI flows (`HomePage` in `pages/homepage.js`).
  - **API helper** for backend flows (`pages/helper.api.js`).
  - Centralized **locators** and **URLs** in `OR/*.json` and `utils/replace.js`.

---

## 2. Project Structure

High‑level structure relevant to the tests:

- **`playwright.config.js`**  
  Global Playwright configuration (testDir, baseURL, reporter, retries, browser project).

- **`tests/`**
  - **`ui/login.spec.js`**
    - Auth flows (admin login, registration).
  - **`ui/blogManagement.spec.js`**
    - Admin blog management flows (create, publish, draft, view, edit, delete) with mixed UI + API coverage.
  - **`ui/blogviewing.spec.js`**
    - Public blog discovery and reading flows (listing, search, filters, read state).
  - **`api/`**
    - Reserved for pure API tests (you can extend here if needed).

- **`pages/`**
  - **`homepage.js`**
    - Page Object for main app/admin interactions:
      - `navigate(urlKey)` – navigates using friendly keys from `OR/urls.json`.
      - `login(username, password)` – logs into the admin panel.
      - `logout()` – logs out via the UI.
      - `fillNewPost(title, summary, content, category)` – fills blog creation form.
      - `validateNewBlog(title, category, status)` – validates new post row and actions.
      - `deletePost(title)` – deletes a given post from the admin table.
  - **`helper.api.js`**
    - API helper for:
      - `login_Api(username, password)` – obtains JWT auth token.
      - `createBlog(token, postData)` – creates blog posts directly via API.

- **`OR/`**
  - **`urls.json`** – central URL mapping (e.g. `homePage`, `loginPage`, `adminPage`).
  - **`locators.json`** – logical locator keys used by the resolver.
  - **`apis.json`** – API endpoints used by `helper.api.js`.

- **`utils/replace.js`**
  - `resolver(key, value?)` – builds actual selectors/XPaths from logical keys defined in `locators.json` (e.g. `generic_button_text`, `generic_h1_text`, `post_deletebutton`).

---

## 3. Test Coverage Summary

### 3.1 Blog Management (Admin)

Covered primarily in `tests/ui/blogManagement.spec.js`:

- **Create and publish/draft post via UI**
  - Scenario matrix:
    - **Publish flow**: create a new blog post and click **“Publish Now”**.
    - **Draft flow**: create a new blog post and click **“Save”**.
  - Validations:
    - The new row in the admin blog table matches:
      - **Title** (unique per run using `Date.now()`).
      - **Category**.
      - **Status** (`published` or `draft`).
    - Action buttons in the row:
      - For **published**: expect **View**, **Edit**, **Delete** to be visible.
      - For **draft**: **View** is not visible; **Edit** and **Delete** remain visible.

- **Create blog via API, validate via UI**
  - Use `API.login_Api` to authenticate and obtain JWT.
  - Use `API.createBlog` to create a blog post with status `published`.
  - Set `authToken` cookie in browser context.
  - Navigate to admin page and validate:
    - New blog is present with **correct title, category, and status**.
  - Cleanup by deleting the created blog via `HomePage.deletePost`.

- **View, edit, and delete blog created via API**
  - **View**:
    - Create blog via API.
    - From the admin page, click **View** and confirm:
      - Blog **heading** matches title.
      - Blog **content** (HTML stripped) is displayed.
  - **Edit**:
    - From admin table, click **Edit** for that post.
    - Update the title and save.
    - Validate updated title + original category/status still correct in table.
  - **Delete**:
    - From admin table, click **Delete**.
    - Confirm delete in modal.
    - Post is removed from the list.

### 3.2 Public Blog Viewing

Covered in `tests/ui/blogviewing.spec.js`:

- **View list of published blogs**
  - For each test, a published blog is created via API (`beforeEach`).
  - After login + navigation to home page:
    - Validate card on home page:
      - **H2 title** matches `Post_data.title`.
      - **Category chip** text matches `Post_data.category`.
      - **Summary/excerpt** text matches `Post_data.excerpt`.

- **Search for blogs by keyword**
  - Fill search input (`"Search blogs..."`) with the post title.
  - Wait briefly for filtered results.
  - Validate:
    - Searched post’s card is visible.
    - Category and summary match the created post.

- **View a blog**
  - From home page:
    - Filter by search with the post title.
    - Click **“Read more”** for that post.
  - Navigate to admin page and use **View** for cross‑validation:
    - H1 heading equals the post title.
    - Body content (stripped of HTML) is visible.

- **Theme preference & read status markers**
  - **Read marker**:
    - Open a post via **“Read more”**.
    - Confirm post content is visible.
    - Return to home page and search for the same post.
    - Validate **“Read”** tag is visible next to the previously opened post.
  - **Theme persistence**:
    - The app stores theme and read state in browser storage; tests interact with read state (as a proxy) and keep the structure ready for similar theme persistence checks (can be expanded by asserting on HTML/body attribute or toggle state across reloads).

- **Filter by category**
  - Iterate over category filters (e.g. `Business`, `Technology`).
  - For each category:
    - Open category dropdown.
    - Select target category.
    - Wait for results to refresh.
    - Assert **every** visible post category chip equals the selected category.

### 3.3 Pagination

Pagination behavior can be validated by:

- Creating enough posts via **API helper** to span multiple pages.
- Navigating using pagination controls and verifying:
  - **URL state** reflects the current page (e.g. `?page=2`).
  - Different sets of posts appear per page.

> Note: The current suite focuses primarily on end‑to‑end CRUD and discovery flows; pagination assertions can be added in a dedicated spec (e.g. `tests/ui/pagination.spec.js`) using the same POM & API helpers.

---

## 4. Test Design: Patterns & Functions

- **Page Object Model (`HomePage`)**
  - Encapsulates:
    - Navigation (`navigate`, `login`, `logout`).
    - Form interactions for new posts.
    - Admin table validations and deletions.
  - Benefits:
    - Tests express business intent (`homePage.validateNewBlog(...)`) instead of low‑level selectors.
    - Selector strategy is centralized and easier to update.

- **Locator Resolver (`utils/replace.js`)**
  - All UI locators are defined semantically, for example:
    - `generic_button_text`
    - `generic_h1_text`
    - `generic_input_placeholder`
    - `post_deletebutton`
  - This allows tests to remain readable and resilient even if raw selectors change, as long as locator definitions are updated in one place.

- **API Helper (`helper.api.js`)**
  - Separates network logic from test assertions.
  - Encourages fast and reliable setup/teardown by:
    - Using API calls for seeding/cleanup.
    - Relying on UI primarily for validation and end‑to‑end user journeys.

- **Parallelization and Isolation**
  - `test.describe.parallel` and `test.describe.serial` are used appropriately:
    - Serial for scenarios that share admin context and state across tests.
    - Parallel for independent public blog viewing tests that create their own data via API.

---

## 5. Installation & Setup

### 5.1 Prerequisites

- **Node.js** 18+ (recommended).
- The **blog application** running locally:
  - Frontend: `http://localhost:5173` (default; configurable via `BASE_URL`).
  - Backend: `http://localhost:3001`.

Follow the app’s own README for:

```bash
npm install           # in the app root
npm run seed          # generate test data
npm run dev           # start frontend + backend
```

Ensure the app is running and reachable before executing the test suite.

### 5.2 Install Test Dependencies

From the test suite root (`maxhome_testSuite`):

```bash
cd /Users/ayasahmad63/Desktop/maxHome_Assignment/maxhome_testSuite
npm install
```

This installs:

- `@playwright/test` – core test runner/framework.
- `@types/node` – types for Node (useful in editors, even though tests are JS).

If Playwright browsers are not yet installed, run:

```bash
npx playwright install
```

---

## 6. Configuration

Key parts of `playwright.config.js`:

- **`testDir: './tests'`**
  - All tests live under `tests/`.

- **Retry & Parallelism**
  - `fullyParallel: true` – tests can run in parallel where safe.
  - `retries: 2` – flaky tests get two reattempts by default.
  - `workers: process.env.CI ? 6 : undefined` – higher parallelism on CI.

- **Base URL & Context**
  - `use.baseURL = process.env.BASE_URL || 'http://localhost:5173'`
  - Screenshots on failure and videos retained for failures:
    - `screenshot: 'only-on-failure'`
    - `video: 'retain-on-failure'`

- **Reporter**
  - HTML reporter:
    - Output folder: `./reporter`
    - `open: 'never'` – report is written to disk and can be opened manually.

- **Projects**
  - Currently runs on **Chromium** (Desktop Chrome profile).
  - Other browsers (Firefox, WebKit, Edge, Chrome) are scaffolded and can be enabled if needed.

---

## 7. How to Run Tests

From the test suite root:

1. **Ensure app is running and seeded**

   ```bash
   # In the app project
   npm run reset && npm run seed
   npm run dev
   ```

2. **Run the full Playwright suite**

   ```bash
   # In the test suite folder
   cd /Users/ayasahmad63/Desktop/maxHome_Assignment/maxhome_testSuite
   npx playwright test
   ```

3. **Run a specific group of tests**

   - Login & authentication:

     ```bash
     npx playwright test tests/ui/login.spec.js
     ```

   - Blog management:

     ```bash
     npx playwright test tests/ui/blogManagement.spec.js
     ```

   - Public blog viewing:

     ```bash
     npx playwright test tests/ui/blogviewing.spec.js
     ```

4. **Run with a different base URL (optional)**

   ```bash
   BASE_URL=http://localhost:5174 npx playwright test
   ```

---

## 8. Test Reports

- Playwright is configured to generate an **HTML report** in the `reporter/` directory.
- After a test run, open the report locally:

```bash
npx playwright show-report reporter
```

Existing reports are also stored under:

- `reporter/index.html` – last HTML report.
- `playwright-report/index.html` – additional Playwright default report (if generated).

You can attach these HTML files or screenshots of them as part of your assignment deliverable.

---

## 9. Extensibility & CI/CD

- **Adding new tests**
  - Create new spec files under:
    - `tests/ui/` for UI‑driven tests using `HomePage` and locator resolver.
    - `tests/api/` for fast API‑only verification (`request` fixture, `helper.api.js`).
  - Reuse:
    - `HomePage` methods for any flow that touches the main or admin UI.
    - `API` helper for setup/cleanup to keep UI flows focused on user behavior.

- **CI/CD Integration (example)**
  - A minimal GitHub Actions workflow could:
    - Install dependencies.
    - Start the app (`npm run dev`).
    - Wait for health‑check on `http://localhost:5173`.
    - Run `npx playwright test`.
    - Upload Playwright HTML reports as artifacts.

---

## 10. Assumptions & Notes

- **Environment**
  - Tests assume the app runs locally with seeded data and that admin credentials are:
    - Username: `admin`
    - Password: `admin123`
- **Selectors**
  - Some UI locators rely on internal IDs (e.g. `:r3:`, `:r5:`) coming from the front‑end framework.
  - These are abstracted behind `resolver` and can be updated centrally in `locators.json` if the DOM changes.
- **Pagination & Theme**
  - Read‑state persistence is explicitly validated; theme persistence can be validated similarly by asserting on DOM or storage state after toggling and reloading.
  - Pagination scenarios are straightforward to add by seeding multiple posts via API and asserting URL + visible items.

This README describes how the test suite is organized, what it covers, and how to install and run it so that the blog application’s critical user journeys and behaviors are validated end‑to‑end.


