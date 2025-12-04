import { test, expect } from '@playwright/test';
import { resolver } from '../../utils/replace.js';
import HomePage from '../../pages/homepage.js';




test.describe.parallel('Verify the Login and Register Functions work', () => {

  let page;
  let context;
  let homePage;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    homePage = new HomePage(page);
    
    await homePage.navigate('loginPage');
    await homePage.page.waitForTimeout(2000);
  });

  test('Verify login page loaded', async () => {
    let adminPanelText= resolver("generic_h1_text", "Admin Panel");
    await expect(homePage.page.locator(adminPanelText)).toBeVisible({timeout: 10000});
    let loginButton= resolver("generic_button_type", "submit");
    await expect(homePage.page.locator(loginButton)).toBeVisible({timeout: 10000});
  });

  test('Perform Login and validate success login', async () => {
    let usernamefield= resolver("generic_input_id", ":r3:");
    await homePage.page.locator(usernamefield).fill('admin');
    let passwordfield= resolver("generic_input_id", ":r5:");
    await homePage.page.locator(passwordfield).fill('admin123');
    let loginButton= resolver("generic_button_type", "submit");
    await homePage.page.locator(loginButton).click();
    let blogManagementText= resolver("generic_h1_text", "Blog Management");
    await expect(homePage.page.locator(blogManagementText)).toBeVisible({timeout: 10000});

  });

  test('Perform Register and validate success Register', async () => {
     const dateTimeString = new Date().toISOString().replace(/[:.]/g, "-");
     const uniqueUsername = `Testuser1_${dateTimeString}`;     
      let register= resolver("generic_button_text", "Register");
    await homePage.page.locator(register).click();
    await homePage.page.waitForTimeout(100);
    let usernamefield= resolver("generic_input_id", ":r7:");
    await homePage.page.locator(usernamefield).fill(uniqueUsername);
    let passwordfield= resolver("generic_input_id", ":r9:");
    await homePage.page.locator(passwordfield).fill('admin123');
    let loginButton= resolver("generic_button_type", "submit");
    await homePage.page.locator(loginButton).click();
    let blogManagementText= resolver("generic_h1_text", "Blog Management");
    await expect(homePage.page.locator(blogManagementText)).toBeVisible({timeout: 10000});
  });


  test.afterAll(async () => {
    await page.close();
    await context.close();
  });
});