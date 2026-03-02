import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';
import { resolver } from '../../utils/replace.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Session & Navigation Management
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Session & Navigation', () => {

  /**
   * Scenario 31 – Logout redirects to login page.
   */
  test('Scenario 31 – Logout redirects user to login page', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.verifyInventoryPage();
    await saucedemo.logout();

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator(resolver('generic_data_test', 'login-button'))).toBeVisible();
  });

  /**
   * Scenario 32 – After logout, directly accessing inventory redirects to login.
   */
  test('Scenario 32 – Accessing inventory directly after logout redirects to login page', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.logout();

    await page.goto('https://www.saucedemo.com/inventory.html');

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    await expect(page.locator(resolver('generic_data_test', 'login-button'))).toBeVisible();
  });

  /**
   * Scenario 33 – Reset App State clears all items from cart.
   */
  test('Scenario 33 – Reset App State clears cart and removes badge', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.addToCart('sauce-labs-onesie');
    expect(await saucedemo.getCartBadgeCount()).toBe('2');

    await saucedemo.resetAppState();

    const badgeVisible = await saucedemo.isCartBadgeVisible();
    expect(badgeVisible).toBe(false);
  });

  /**
   * Scenario 34 – Cart persists items after navigating between inventory and product detail.
   */
  test('Scenario 34 – Cart items persist after navigating between pages', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-backpack');

    await saucedemo.clickProductByName('Sauce Labs Bike Light');
    await saucedemo.goBackToProducts();

    const badgeCount = await saucedemo.getCartBadgeCount();
    expect(badgeCount).toBe('1');
  });

  /**
   * Scenario 35 – Cart persists after sorting the inventory.
   */
  test('Scenario 35 – Cart items persist after changing inventory sort order', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.sortInventory('Price (low to high)');
    await saucedemo.sortInventory('Name (Z to A)');

    const badgeCount = await saucedemo.getCartBadgeCount();
    expect(badgeCount).toBe('1');
  });

});
