import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Inventory & Sorting
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Inventory & Sorting', () => {

  test.beforeEach(async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);
    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.verifyInventoryPage();
  });

  /**
   * Scenario 7 – Inventory page lists all 6 products.
   */
  test('Scenario 7 – Inventory page displays all 6 products', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    const count = await saucedemo.getInventoryItemCount();
    expect(count).toBe(6);
  });

  /**
   * Scenario 8 – Sort products by Name (Z to A).
   * First product alphabetically last should appear first.
   */
  test('Scenario 8 – Sort by Name Z to A places Test.allTheThings T-Shirt first', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.sortInventory('Name (Z to A)');

    const names = await saucedemo.getInventoryItemNames();
    expect(names[0]).toBe('Test.allTheThings() T-Shirt (Red)');
    expect(names[names.length - 1]).toBe('Sauce Labs Backpack');
  });

  /**
   * Scenario 9 – Sort products by Price low to high.
   * Onesie ($7.99) should appear first, Fleece Jacket ($49.99) last.
   */
  test('Scenario 9 – Sort by Price low to high orders products ascending', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.sortInventory('Price (low to high)');

    const prices = await saucedemo.getInventoryItemPrices();
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeLessThanOrEqual(prices[i + 1]);
    }
    expect(prices[0]).toBe(7.99);
    expect(prices[prices.length - 1]).toBe(49.99);
  });

  /**
   * Scenario 10 – Sort products by Price high to low.
   * Fleece Jacket ($49.99) should appear first.
   */
  test('Scenario 10 – Sort by Price high to low orders products descending', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.sortInventory('Price (high to low)');

    const prices = await saucedemo.getInventoryItemPrices();
    for (let i = 0; i < prices.length - 1; i++) {
      expect(prices[i]).toBeGreaterThanOrEqual(prices[i + 1]);
    }
    expect(prices[0]).toBe(49.99);
  });

  /**
   * Scenario 11 – Sort products by Name A to Z returns to default order.
   */
  test('Scenario 11 – Sort by Name A to Z places Sauce Labs Backpack first', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.sortInventory('Name (Z to A)');
    await saucedemo.sortInventory('Name (A to Z)');

    const names = await saucedemo.getInventoryItemNames();
    expect(names[0]).toBe('Sauce Labs Backpack');
    expect(names[names.length - 1]).toBe('Test.allTheThings() T-Shirt (Red)');
  });

});
