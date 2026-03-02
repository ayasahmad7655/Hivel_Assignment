import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';
import { resolver } from '../../utils/replace.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Checkout Form Validation (Negative Scenarios)
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Checkout Form Validation', () => {

  test.beforeEach(async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);
    await saucedemo.login(VALID_USER, VALID_PASS);
    await saucedemo.addToCart('sauce-labs-backpack');
    await saucedemo.openCart();
    await saucedemo.proceedToCheckout();
  });

  /**
   * Scenario 22 – Submit empty form shows first name required error.
   */
  test('Scenario 22 – Submitting empty checkout form shows First Name required error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.submitCheckoutInfoForm();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    const errorText = await saucedemo.getCheckoutFormError();
    expect(errorText).toContain('Error: First Name is required');
    await expect(page.locator(resolver('generic_data_test', 'error'))).toBeVisible();
  });

  /**
   * Scenario 23 – First name filled but last name missing shows last name error.
   */
  test('Scenario 23 – Checkout with missing Last Name shows Last Name required error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await page.locator(resolver('generic_data_test', 'firstName')).fill('John');
    await saucedemo.submitCheckoutInfoForm();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    const errorText = await saucedemo.getCheckoutFormError();
    expect(errorText).toContain('Error: Last Name is required');
  });

  /**
   * Scenario 24 – First and last name filled but postal code missing shows postal error.
   */
  test('Scenario 24 – Checkout with missing Postal Code shows Postal Code required error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await page.locator(resolver('generic_data_test', 'firstName')).fill('John');
    await page.locator(resolver('generic_data_test', 'lastName')).fill('Doe');
    await saucedemo.submitCheckoutInfoForm();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    const errorText = await saucedemo.getCheckoutFormError();
    expect(errorText).toContain('Error: Postal Code is required');
  });

  /**
   * Scenario 25 – Cancel on checkout step 1 returns user to cart.
   */
  test('Scenario 25 – Cancelling checkout step 1 returns user to cart with items intact', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.cancelCheckout();

    await expect(page).toHaveURL(/cart\.html/);
    await saucedemo.verifyCartContainsItem('Sauce Labs Backpack');
  });

});
