import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Cart Management
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Cart Management', () => {

  test.beforeEach(async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);
    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.verifyInventoryPage();
  });

  /**
   * Scenario 16 – Adding multiple items shows correct cart badge count.
   */
  test('Scenario 16 – Adding 3 products updates cart badge count to 3', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.addToCart('sauce-labs-bike-light');
    await saucedemo.addToCart('sauce-labs-bolt-t-shirt');

    const badgeCount = await saucedemo.getCartBadgeCount();
    expect(badgeCount).toBe('3');
  });

  /**
   * Scenario 17 – Removing an item from inventory page updates cart badge.
   */
  test('Scenario 17 – Removing item from inventory page decrements cart badge', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.addToCart('sauce-labs-onesie');
    let badgeCount = await saucedemo.getCartBadgeCount();
    expect(badgeCount).toBe('2');

    await saucedemo.removeFromCart('sauce-labs-onesie');
    badgeCount = await saucedemo.getCartBadgeCount();
    expect(badgeCount).toBe('1');
  });

  /**
   * Scenario 18 – Cart badge disappears when last item is removed from inventory.
   */
  test('Scenario 18 – Cart badge is not visible after removing the only cart item', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.removeFromCart('sauce-labs-backpack');

    const badgeVisible = await saucedemo.isCartBadgeVisible();
    expect(badgeVisible).toBe(false);
  });

  /**
   * Scenario 19 – Cart page shows all added items.
   */
  test('Scenario 19 – Cart page lists all items added from inventory', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.addToCart('sauce-labs-fleece-jacket');
    await saucedemo.openCart();

    await saucedemo.verifyCartContainsItem('Sauce Labs Backpack');
    await saucedemo.verifyCartContainsItem('Sauce Labs Fleece Jacket');
    const cartCount = await saucedemo.getCartItemCount();
    expect(cartCount).toBe(2);
  });

  /**
   * Scenario 20 – Removing item from cart page removes it from the list.
   */
  test('Scenario 20 – Removing item on cart page removes it from cart', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.addToCart('sauce-labs-bike-light');
    await saucedemo.openCart();

    await saucedemo.removeItemFromCartPage('sauce-labs-backpack');

    await saucedemo.verifyCartDoesNotContainItem('Sauce Labs Backpack');
    await saucedemo.verifyCartContainsItem('Sauce Labs Bike Light');
    const cartCount = await saucedemo.getCartItemCount();
    expect(cartCount).toBe(1);
  });

  /**
   * Scenario 21 – Continue Shopping returns user to inventory page.
   */
  test('Scenario 21 – Continue Shopping from cart navigates back to inventory', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.openCart();
    await saucedemo.continueShopping();

    await saucedemo.verifyInventoryPage();
  });

});
