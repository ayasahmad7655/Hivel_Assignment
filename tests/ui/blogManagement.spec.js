import { test, expect } from '@playwright/test';
import { resolver } from '../../utils/replace.js';
import API from '../../pages/helper.api.js';

import HomePage from '../../pages/homepage.js';





test.describe.serial('Full Blog Management', () => {

  let page;
  let context;
  let homePage;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();

    homePage = new HomePage(page);
    
     await homePage.login('admin','admin123');
    await homePage.page.waitForTimeout(2000);
  });

test('Validate New Blog Post creation for Publish and Save (draft) without Image', async () => {

  const scenarios = [
    {
      actionBtn: "Publish Now",
      expectedStatus: "published"
    },
    {
      actionBtn: "Save",
      expectedStatus: "draft"
    }
  ];

  for (const scenario of scenarios) {

    let content = {
      title: `Test Blog Title${Date.now()}`,
      summary: 'This is summary of test blog post',
      content: 'This is the content of the test blog post.',
      category: 'Technology'
    };

    let newpostButton = resolver("generic_button_text", "New Blog Post");
    await homePage.page.locator(newpostButton).click();

    let heading = resolver("generic_h1_text", "Create New Blog Post");
    await page.waitForSelector(heading, { timeout: 10000 });

    await homePage.fillNewPost(
      content.title,
      content.summary,
      content.content,
      content.category
    );
    
    let actionButton = resolver("generic_button_text", scenario.actionBtn);
    await homePage.page.locator(actionButton).click();
    await homePage.page.waitForLoadState('networkidle');
    await homePage.page.waitForTimeout(5000); 
  
    await homePage.validateNewBlog(
      content.title,
      content.category,
      scenario.expectedStatus
    );
   await homePage.deletePost(content.title);
   }

 });


test( 'Create login and create   using API-level testing for login and creation of blog post',async ({ request }) => {

    const api = new API(request);

    let response = await api.login_Api('admin', 'admin123');
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    const token = data.token; 
      await context.addCookies([
      {
        name: 'authToken',
        value: token,
        url: 'http://localhost:5173'
      }
    ]);

    const Post_data= {
        "title":`Test Blog Title${Date.now()}`,
        "content":"<p>This is content of test blog post</p>",
        "excerpt":"This is summary of test blog postThis is summary of test blog postThis is summary of test blog post",
        "category":"Technology",
        "tags":[],
        "status":"published"
    };
    response = await api.createBlog(token, Post_data);
    expect(response.ok()).toBeTruthy();
 

    await homePage.navigate('adminPage');
    await homePage.page.waitForLoadState('networkidle');


    await homePage.validateNewBlog(
      Post_data.title,
      Post_data.category,
      Post_data.status
    );
    await homePage.deletePost(Post_data.title);
  }
);


test('VIew,delete , edit blog , post created via API',async ({ request }) => {

    const api = new API(request);

    let response = await api.login_Api('admin', 'admin123');
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    const token = data.token; 

    const Post_data= {
        "title":`Test Blog Title${Date.now()}`,
        "content":"<p>This is content of test blog post</p>",
        "excerpt":"This is summary of test blog postThis is summary of test blog postThis is summary of test blog post",
        "category":"Technology",
        "tags":[],
        "status":"published"
    };
    response = await api.createBlog(token, Post_data);
    expect(response.ok()).toBeTruthy();
   

    // view the blog post via UI

    await homePage.navigate('adminPage');
    await homePage.page.waitForLoadState('networkidle');
     
    await homePage.page.locator(await resolver("post_viewbutton", Post_data.title)).click();
    let Blog_Heading= resolver("generic_h1_text", Post_data.title);
    await expect(homePage.page.locator(Blog_Heading)).toBeVisible({timeout: 10000});
    const cleanContent = Post_data.content.replace(/<[^>]+>/g, '');
    let content_post= resolver("generic_p_text", cleanContent);
    await expect(homePage.page.locator(Blog_Heading)).toBeVisible({timeout: 10000});
    

    // Edit the blog post via UI

    await homePage.navigate('adminPage');
    await homePage.page.waitForLoadState('networkidle');

    await homePage.page.locator( await resolver("post_editbutton", Post_data.title)).click();
    let updatedTitle = Post_data.title + " - Updated";
    let titlefield= resolver("generic_input_type", "text");
    await homePage.page.locator(titlefield).first().fill(updatedTitle);
    let SaveButton = resolver("generic_button_text", "Save");
    await homePage.page.locator(SaveButton).click();
    Post_data.title = updatedTitle;

    await homePage.validateNewBlog(
      Post_data.title,
      Post_data.category,
      Post_data.status
    );

    // Delete the blog post via UI

    await homePage.navigate('adminPage');
    await homePage.page.waitForLoadState('networkidle');

    await homePage.page.locator( await resolver("post_deletebutton", Post_data.title)).click();
    let confirmDeleteButton = resolver("generic_button_text", "Delete");
    await homePage.page.locator(confirmDeleteButton).click();

  }
);






  test.afterAll(async () => {
    await page.close();
    await context.close();
  });
});