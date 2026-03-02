import { expect } from '@playwright/test';
import urls from '../OR/urls.json' with { type: 'json' };
import { resolver } from '../utils/replace.js';

class SauceDemoPage {
  constructor(page) {
    this.page = page;
  }

  // ── Navigation ────────────────────────────────────────────────────────────

  async navigate(urlKey) {
    await this.page.goto(urls[urlKey]);
  }

  // ── Authentication ────────────────────────────────────────────────────────

  async login(username, password) {
    await this.navigate('saucedemo_login');
    await this.page.locator(resolver('generic_data_test', 'username')).fill(username);
    await this.page.locator(resolver('generic_data_test', 'password')).fill(password);
    await this.page.locator(resolver('generic_data_test', 'login-button')).click();
    await this.page.waitForLoadState('networkidle');
  }

  async logout() {
    await this.page.locator(resolver("generic_button_text", 'Open Menu')).click();
    await this.page.locator(resolver('generic_data_test', 'logout-sidebar-link')).click();
    await this.page.waitForURL(/saucedemo\.com\/?$/);
  }

  async getLoginErrorMessage() {
    return this.page.locator(resolver('generic_data_test', 'error')).innerText();
  }

  // ── Inventory ─────────────────────────────────────────────────────────────

  async verifyInventoryPage() {
    await expect(this.page).toHaveURL(/inventory\.html/);
    await expect(this.page.locator(resolver('generic_data_test', 'title'))).toHaveText('Products');
    await expect(this.page.locator(resolver('generic_data_test', 'inventory-list'))).toBeVisible();
  }

  async sortInventory(sortOptionText) {
    await this.page.locator(resolver('generic_data_test', 'product-sort-container')).selectOption(sortOptionText);
  }

  async getInventoryItemNames() {
    return this.page.locator(resolver('generic_data_test', 'inventory-item-name')).allInnerTexts();
  }

  async getInventoryItemPrices() {
    const priceTexts = await this.page.locator(resolver('generic_data_test', 'inventory-item-price')).allInnerTexts();
    return priceTexts.map(p => parseFloat(p.replace('$', '')));
  }

  async getInventoryItemCount() {
    return this.page.locator(resolver('generic_data_test', 'inventory-item')).count();
  }

  // ── Product Detail ────────────────────────────────────────────────────────

  async clickProductByName(productName) {
    await this.page.locator(resolver('generic_data_test', 'inventory-item-name')).filter({ hasText: productName }).click();
    await this.page.waitForURL(/inventory-item\.html/);
  }

  async verifyProductDetailPage(productName, productPrice) {
    await expect(this.page).toHaveURL(/inventory-item\.html/);
    await expect(this.page.locator(resolver('generic_data_test', 'inventory-item-name'))).toHaveText(productName);
    if (productPrice) {
      await expect(this.page.locator(resolver('generic_data_test', 'inventory-item-price'))).toHaveText(productPrice);
    }
    await expect(this.page.locator(resolver('generic_data_test', 'inventory-item-desc'))).toBeVisible();
  }

  async addToCartFromDetail() {
    await this.page.locator(resolver('generic_data_test', 'add-to-cart')).click();
  }

  async removeFromCartOnDetail() {
    await this.page.locator(resolver('generic_data_test', 'remove')).click();
  }

  async goBackToProducts() {
    await this.page.locator(resolver('generic_data_test', 'back-to-products')).click();
    await this.page.waitForURL(/inventory\.html/);
  }

  // ── Cart ──────────────────────────────────────────────────────────────────

  async addToCart(productSlug) {
    await this.page.locator(resolver('sauce_add_to_cart', productSlug)).click();
  }

  async removeFromCart(productSlug) {
    await this.page.locator(resolver('sauce_remove_from_cart', productSlug)).click();
  }

  async openCart() {
    await this.page.locator(resolver('generic_data_test', 'shopping-cart-link')).click();
    await this.page.waitForURL(/cart\.html/);
  }

  async getCartBadgeCount() {
    return this.page.locator(resolver('generic_data_test', 'shopping-cart-badge')).innerText();
  }

  async isCartBadgeVisible() {
    return this.page.locator(resolver('generic_data_test', 'shopping-cart-badge')).isVisible();
  }

  async verifyCartContainsItem(itemName) {
    const cartItem = this.page.locator(resolver('generic_data_test', 'inventory-item-name')).filter({ hasText: itemName });
    await expect(cartItem).toBeVisible();
  }

  async verifyCartDoesNotContainItem(itemName) {
    const cartItem = this.page.locator(resolver('generic_data_test', 'inventory-item-name')).filter({ hasText: itemName });
    await expect(cartItem).not.toBeVisible();
  }

  async getCartItemCount() {
    return this.page.locator(resolver("generic_div_class", 'cart_item_label')).count();
  }

  async removeItemFromCartPage(productSlug) {
    await this.page.locator(resolver('sauce_remove_from_cart', productSlug)).click();
  }

  async continueShopping() {
    await this.page.locator(resolver('generic_data_test', 'continue-shopping')).click();
    await this.page.waitForURL(/inventory\.html/);
  }

  // ── Checkout ──────────────────────────────────────────────────────────────

  async proceedToCheckout() {
    await this.page.locator(resolver('generic_data_test', 'checkout')).click();
    await this.page.waitForURL(/checkout-step-one\.html/);
  }

  async submitCheckoutInfoForm() {
    await this.page.locator(resolver('generic_data_test', 'continue')).click();
  }

  async fillCheckoutInfo(firstName, lastName, postalCode) {
    await this.page.locator(resolver('generic_data_test', 'firstName')).fill(firstName);
    await this.page.locator(resolver('generic_data_test', 'lastName')).fill(lastName);
    await this.page.locator(resolver('generic_data_test', 'postalCode')).fill(postalCode);
    await this.page.locator(resolver('generic_data_test', 'continue')).click();
    await this.page.waitForURL(/checkout-step-two\.html/);
  }

  async getCheckoutFormError() {
    return this.page.locator(resolver('generic_data_test', 'error')).innerText();
  }

  async cancelCheckout() {
    await this.page.locator(resolver('generic_data_test', 'cancel')).click();
    await this.page.waitForURL(/cart\.html/);
  }

  async verifyCheckoutOverview(expectedItemTotal) {
    await expect(this.page.locator(resolver('generic_data_test', 'checkout-summary-container'))).toBeVisible();
    if (expectedItemTotal) {
      await expect(this.page.locator(resolver('generic_data_test', 'subtotal-label'))).toContainText(expectedItemTotal);
    }
    await expect(this.page.locator(resolver('generic_data_test', 'total-label'))).toBeVisible();
  }

  async finishCheckout() {
    await this.page.locator(resolver('generic_data_test', 'finish')).click();
    await this.page.waitForURL(/checkout-complete\.html/);
  }

  async verifyOrderConfirmation() {
    await expect(this.page).toHaveURL(/checkout-complete\.html/);
    await expect(this.page.locator(resolver('generic_data_test', 'complete-header'))).toHaveText('Thank you for your order!');
    await expect(this.page.locator(resolver('generic_data_test', 'complete-text'))).toContainText('Your order has been dispatched');
    await expect(this.page.locator(resolver('generic_data_test', 'back-to-products'))).toBeVisible();
  }

  async backToProductsFromConfirmation() {
    await this.page.locator(resolver('generic_data_test', 'back-to-products')).click();
    await this.page.waitForURL(/inventory\.html/);
  }

  // ── Burger Menu ───────────────────────────────────────────────────────────

  async openMenu() {
    await this.page.locator(resolver("generic_button_text", 'Open Menu')).click();
  }

  async closeMenu() {
    await this.page.locator(resolver("generic_button_text", 'Close Menu')).click();
  }

  async resetAppState() {
    await this.openMenu();
    await this.page.locator(resolver('generic_data_test', 'reset-sidebar-link')).click();
    await this.closeMenu();
  }
}

export default SauceDemoPage;
