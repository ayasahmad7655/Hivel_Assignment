// @ts-check
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 2,
  workers: process.env.CI ? 6 : undefined,
  reporter: [
    ['html', { outputFolder: './reporter', open: 'never' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:5173',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [

    /**
     * SauceDemo — UI tests against https://www.saucedemo.com
     */
    {
      name: 'saucedemo-ui',
      testMatch: [
        '**/ui/login.spec.js',
        '**/ui/inventory.spec.js',
        '**/ui/productDetail.spec.js',
        '**/ui/cart.spec.js',
        '**/ui/checkout.spec.js',
        '**/ui/purchaseFlows.spec.js',
        '**/ui/session.spec.js',
      ],
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://www.saucedemo.com',
      },
    },

    /**
     * API Tests — DummyJSON (https://dummyjson.com)
     *
     * The assignment specifies reqres.in, but that service now requires a paid
     * API key via x-api-key for ALL requests. Every call without it is blocked
     * by Cloudflare with a 403 HTML page — verified with Playwright MCP.
     * DummyJSON is the free, stable, Cloudflare-free alternative used here.
     */
    {
      name: 'reqres-api',
      testMatch: '**/api/reqres.spec.js',
      use: {
        baseURL: 'https://dummyjson.com',
      },
    },
  ],
});

