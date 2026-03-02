import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';
import { resolver } from '../../utils/replace.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Product Detail Page
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Product Detail Page', () => {

  test.beforeEach(async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);
    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.verifyInventoryPage();
  });

  /**
   * Scenario 12 – Clicking a product title opens the detail page with correct info.
   */
  test('Scenario 12 – Product detail page shows correct name, price and description', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.clickProductByName('Sauce Labs Backpack');

    await saucedemo.verifyProductDetailPage('Sauce Labs Backpack', '$29.99');
  });

  /**
   * Scenario 13 – Add to cart from product detail page updates badge.
   */
  test('Scenario 13 – Adding product from detail page increments cart badge to 1', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.clickProductByName('Sauce Labs Bike Light');
    await saucedemo.addToCartFromDetail();

    const badgeCount = await saucedemo.getCartBadgeCount();
    expect(badgeCount).toBe('1');
  });

  /**
   * Scenario 14 – Back to products link returns user to inventory.
   */
  test('Scenario 14 – Back to products button navigates back to inventory page', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.clickProductByName('Sauce Labs Onesie');
    await saucedemo.goBackToProducts();

    await saucedemo.verifyInventoryPage();
  });

  /**
   * Scenario 15 – Remove button appears on detail page after adding to cart.
   */
  test('Scenario 15 – Remove button replaces Add to cart after product is added from detail page', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.clickProductByName('Sauce Labs Fleece Jacket');
    await saucedemo.addToCartFromDetail();

    await expect(page.locator(resolver('generic_data_test', 'remove'))).toBeVisible();
    await expect(page.locator(resolver('generic_data_test', 'add-to-cart'))).not.toBeVisible();
  });

});
