import { test, expect } from '@playwright/test';
import SauceDemoPage from '../../pages/saucedemo.js';
import { resolver } from '../../utils/replace.js';

const VALID_USER = 'standard_user';
const VALID_PASS = 'secret_sauce';

// ══════════════════════════════════════════════════════════════════════════════
// Authentication
// ══════════════════════════════════════════════════════════════════════════════

test.describe('Authentication', () => {

  /**
   * Scenario 1 – Valid login navigates to inventory page.
   */
  test('Scenario 1 – Login with valid credentials navigates to inventory page', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, VALID_PASS);

    await saucedemo.verifyInventoryPage();
  });

  /**
   * Scenario 2 – Invalid credentials show error message.
   */
  test('Scenario 2 – Invalid login shows error message', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login('invalid_user', 'wrong_password');

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    const errorText = await saucedemo.getLoginErrorMessage();
    expect(errorText).toContain('Epic sadface: Username and password do not match any user in this service');
    await expect(page.locator(resolver('generic_data_test', 'error'))).toBeVisible();
  });

  /**
   * Scenario 3 – Locked out user sees locked account error.
   */
  test('Scenario 3 – Locked out user sees locked account error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login('locked_out_user', VALID_PASS);

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    const errorText = await saucedemo.getLoginErrorMessage();
    expect(errorText).toContain('Epic sadface: Sorry, this user has been locked out.');
  });

  /**
   * Scenario 4 – Empty username shows username required error.
   */
  test('Scenario 4 – Login with empty username shows required field error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login('', VALID_PASS);

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    const errorText = await saucedemo.getLoginErrorMessage();
    expect(errorText).toContain('Epic sadface: Username is required');
  });

  /**
   * Scenario 5 – Empty password shows password required error.
   */
  test('Scenario 5 – Login with empty password shows required field error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login(VALID_USER, '');

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    const errorText = await saucedemo.getLoginErrorMessage();
    expect(errorText).toContain('Epic sadface: Password is required');
  });

  /**
   * Scenario 6 – Both fields empty show username required error first.
   */
  test('Scenario 6 – Login with both fields empty shows username required error', async ({ page }) => {
    const saucedemo = new SauceDemoPage(page);

    await saucedemo.login('', '');

    await expect(page).toHaveURL('https://www.saucedemo.com/');
    const errorText = await saucedemo.getLoginErrorMessage();
    expect(errorText).toContain('Epic sadface: Username is required');
  });

});
