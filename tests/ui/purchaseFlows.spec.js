import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Full End-to-End Purchase Flows
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Full Purchase Flows', () => {

  /**
   * Scenario 26 – Full purchase flow: single item.
   */
  test('Scenario 26 – Full purchase flow with single item completes order confirmation', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.verifyInventoryPage();

    await saucedemo.addToCart('sauce-labs-backpack');
    expect(await saucedemo.getCartBadgeCount()).toBe('1');

    await saucedemo.openCart();
    await saucedemo.verifyCartContainsItem('Sauce Labs Backpack');

    await saucedemo.proceedToCheckout();
    await saucedemo.fillCheckoutInfo('John', 'Doe', '12345');
    await saucedemo.verifyCheckoutOverview('$29.99');

    await saucedemo.finishCheckout();
    await saucedemo.verifyOrderConfirmation();
  });

  /**
   * Scenario 27 – Full purchase flow with multiple items verifies combined total.
   * Onesie ($7.99) + Bike Light ($9.99) = $17.98 item total.
   */
  test('Scenario 27 – Full purchase flow with multiple items shows correct subtotal', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.verifyInventoryPage();

    await saucedemo.addToCart('sauce-labs-onesie');
    await saucedemo.addToCart('sauce-labs-bike-light');
    expect(await saucedemo.getCartBadgeCount()).toBe('2');

    await saucedemo.openCart();
    await saucedemo.verifyCartContainsItem('Sauce Labs Onesie');
    await saucedemo.verifyCartContainsItem('Sauce Labs Bike Light');

    await saucedemo.proceedToCheckout();
    await saucedemo.fillCheckoutInfo('Jane', 'Smith', '67890');
    await saucedemo.verifyCheckoutOverview('$17.98');

    await saucedemo.finishCheckout();
    await saucedemo.verifyOrderConfirmation();
  });

  /**
   * Scenario 28 – Completing order and clicking Back to Products returns to inventory.
   */
  test('Scenario 28 – Back to Products after order confirmation returns to clean inventory', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-bolt-t-shirt');
    await saucedemo.openCart();
    await saucedemo.proceedToCheckout();
    await saucedemo.fillCheckoutInfo('Alice', 'Brown', '11111');
    await saucedemo.finishCheckout();
    await saucedemo.verifyOrderConfirmation();

    await saucedemo.backToProductsFromConfirmation();

    await saucedemo.verifyInventoryPage();
    const badgeVisible = await saucedemo.isCartBadgeVisible();
    expect(badgeVisible).toBe(false);
  });

  /**
   * Scenario 29 – Purchase most expensive item (Fleece Jacket, $49.99).
   */
  test('Scenario 29 – Full purchase flow for most expensive item Fleece Jacket', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-fleece-jacket');
    await saucedemo.openCart();
    await saucedemo.verifyCartContainsItem('Sauce Labs Fleece Jacket');

    await saucedemo.proceedToCheckout();
    await saucedemo.fillCheckoutInfo('Bob', 'Jones', '99999');
    await saucedemo.verifyCheckoutOverview('$49.99');

    await saucedemo.finishCheckout();
    await saucedemo.verifyOrderConfirmation();
  });

  /**
   * Scenario 30 – Remove item during checkout: remove from cart before proceeding.
   */
  test('Scenario 30 – Removing item from cart page before checkout proceeds correctly', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.addToCart('sauce-labs-onesie');
    await saucedemo.openCart();

    await saucedemo.removeItemFromCartPage('sauce-labs-backpack');
    await saucedemo.verifyCartDoesNotContainItem('Sauce Labs Backpack');
    await saucedemo.verifyCartContainsItem('Sauce Labs Onesie');

    await saucedemo.proceedToCheckout();
    await saucedemo.fillCheckoutInfo('Carol', 'White', '22222');
    await saucedemo.verifyCheckoutOverview('$7.99');

    await saucedemo.finishCheckout();
    await saucedemo.verifyOrderConfirmation();
  });

});
