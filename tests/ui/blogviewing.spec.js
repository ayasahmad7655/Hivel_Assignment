import { test, expect } from '@playwright/test';
import { resolver } from '../../utils/replace.js';
import API from '../../pages/helper.api.js';

import HomePage from '../../pages/homepage.js';





test.describe.parallel('Full Blog Management', () => {

  let page;
  let context;
  let homePage;
  let Post_data;

test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    homePage = new HomePage(page);
    
    Post_data = {
  "title": `Test Blog Title1${Date.now()}`,
  "excerpt": "This is summary...",
  "content": "<p>html content</p>",
  "category": "Technology",
  "tags": [],
  "status": "published"
}


  });

test.beforeEach(async ({request}) => {
     
     const api = new API(request);

    let response = await api.login_Api('admin', 'admin123');
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    const token = data.token;

    response = await api.createBlog(token, Post_data);
    expect(response.ok()).toBeTruthy();

   await homePage.login('admin','admin123');
    await homePage.navigate("homePage");
    await homePage.page.waitForLoadState('networkidle');

       
  });

test('Validate newly Published Blog Post Title,Category,summary  on homePage', async () => {
   
   const postHeader= resolver( "generic_h2_text", Post_data.title);
   await expect(homePage.page.locator(postHeader).first()).toBeVisible({timeout: 10000});
   
   const postCategoryLocator = resolver("Particular_PostView_Category", Post_data.title);
   const categoryText = await homePage.page.locator(postCategoryLocator).textContent();
   expect(categoryText.trim()).toBe(Post_data.category);


    const postSummaryLocator = resolver("Particular_PostView_Summary", Post_data.title);
   const summaryText = await homePage.page.locator( postSummaryLocator).textContent();
   expect(summaryText.trim()).toBe(Post_data.excerpt);
 });

 test('Search for Blog by keywords', async () => {
    await homePage.page.reload()
    await homePage.page.locator(resolver("generic_input_placeholder", "Search blogs...")).fill(Post_data.title);
    await homePage.page.waitForTimeout(500); //wait for search to filter results
   const grid_count=await homePage.page.locator(resolver("generic_div_class", "MuiGrid-item")).count();
    // expect(grid_count).toEqual(1);

   const postHeader= resolver( "generic_h2_text", Post_data.title);
   await expect(homePage.page.locator(postHeader).first()).toBeVisible({timeout: 10000});
   
   const postCategoryLocator = resolver("Particular_PostView_Category", Post_data.title);
   const categoryText = await homePage.page.locator(postCategoryLocator).first().textContent();
   expect(categoryText.trim()).toBe(Post_data.category);


    const postSummaryLocator = resolver("Particular_PostView_Summary", Post_data.title);
   const summaryText = await homePage.page.locator( postSummaryLocator).first().textContent();
   expect(summaryText.trim()).toBe(Post_data.excerpt);
 });

  test('View a blog', async () => {
    await homePage.page.reload()
    await homePage.page.locator(resolver("generic_input_placeholder", "Search blogs...")).fill(Post_data.title);
    await homePage.page.waitForTimeout(500); //wait for search to filter results
     await homePage.page.locator(resolver("Particular_PostView_Readmore", Post_data.title)).nth(0).click();

      // view the blog post via UI

    await homePage.navigate('adminPage');
    await homePage.page.waitForLoadState('networkidle');
     
    await homePage.page.locator(await resolver("post_viewbutton", Post_data.title)).first().click();
    let Blog_Heading= resolver("generic_h1_text", Post_data.title);
    await expect(homePage.page.locator(Blog_Heading)).toBeVisible({timeout: 10000});
    const cleanContent = Post_data.content.replace(/<[^>]+>/g, '');
    let content_post= resolver("generic_p_text", cleanContent);
    await expect(homePage.page.locator(Blog_Heading)).toBeVisible({timeout: 10000});
    
 });


  test('Validates Read Tag on Viewed blog', async () => {
    await homePage.page.reload()
    await homePage.page.locator(resolver("generic_input_placeholder", "Search blogs...")).fill(Post_data.title);
    await homePage.page.waitForTimeout(500); //wait for search to filter results
     await homePage.page.locator(resolver("Particular_PostView_Readmore", Post_data.title)).nth(0).click();

      // view the blog post via UI
    let Blog_Heading= resolver("generic_h1_text", Post_data.title);
    await expect(homePage.page.locator(Blog_Heading)).toBeVisible({timeout: 10000});
    const cleanContent = Post_data.content.replace(/<[^>]+>/g, '');
    let content_post= resolver("generic_p_text", cleanContent);
    await expect(homePage.page.locator(Blog_Heading)).toBeVisible({timeout: 10000});

    // validate Tag
    await homePage.navigate("homePage");
    await homePage.page.waitForLoadState('networkidle');
    await homePage.page.locator(resolver("generic_input_placeholder", "Search blogs...")).fill(Post_data.title);
    await homePage.page.waitForTimeout(500);

    let ReadTag= resolver( "read_tag");
    await expect(homePage.page.locator(ReadTag).first()).toBeVisible({timeout: 10000});

    
 });

   test('Validates Category Filtering Workds', async () => {
     const categoryFilters = ['Business', 'Technology'];

     for (const category of categoryFilters) {
       const categoryDropdown = resolver("generic_label_text", "Category") 
         + "/following-sibling::div";

       await homePage.page.locator(categoryDropdown).click();
       await homePage.page.waitForTimeout(500);
       await homePage.page.locator(resolver("generic_li_text", category)).click();
       await homePage.page.waitForTimeout(1000);

        const postCategoryLocator = resolver("all_blog_category");
       const categoryElements = await homePage.page.locator(postCategoryLocator).allTextContents();


       for (const postCategoryText of categoryElements) {
          expect(postCategoryText.trim()).toBe(category);
       }

     }
    
 });








  test.afterAll(async () => {
     await homePage.page.waitForTimeout(200);
     await homePage.navigate('adminPage');

    await homePage.page.locator( await resolver("post_deletebutton", Post_data.title)).first().click();
    let confirmDeleteButton = resolver("generic_button_text", "Delete");
    await homePage.page.locator(confirmDeleteButton).click();

    await page.close();
    await context.close();
  });
});