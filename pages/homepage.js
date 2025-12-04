import urls from "../OR/urls.json" with { type: "json" };
import { resolver } from '../utils/replace.js';
import { expect } from '@playwright/test';
class HomePage {
  constructor(page) {
    this.page = page;


  }
   
  async navigate(url) {
    await this.page.goto(urls[url]);
  }

  async login(username, password) {
     this.navigate('loginPage');
     let usernamefield= resolver("generic_input_id", ":r3:");
     await this.page.locator(usernamefield).fill('admin');
     let passwordfield= resolver("generic_input_id", ":r5:");
     await this.page.locator(passwordfield).fill('admin123');
    let loginButton= resolver("generic_button_type", "submit");
      await this.page.locator(loginButton).click();
      await this.page.waitForLoadState('networkidle');
      await this.page.waitForTimeout(1000);
  }

  async logout(){
        let logoutButton = resolver("generic_button_text", "Logout");
    await this.page.locator(logoutButton).click();
    await this.page.waitForTimeout(200);
  }
  
  async fillNewPost(title, summary,content,category) { 
    let titlefield= resolver("generic_input_type", "text");
    await this.page.locator(titlefield).first().fill(title);
    await this.page.locator('textarea').first().fill(summary);
    let contentfield= resolver("generic_div_class", "ql-editor");
    await this.page.locator(contentfield).fill(content);
    let categoryfield= resolver("generic_dov_role", "combobox");
    await this.page.locator(categoryfield).first().click();
      let parcategoryfield= resolver("generic_li_text", category);
    await this.page.locator(parcategoryfield).first().click();
  }

  async validateNewBlog(title,category,status) {
     let firstBlog=this.page.locator('table tbody tr').first();
     await expect(firstBlog.locator('td').nth(0)).toHaveText(title);
     await expect(firstBlog.locator('td').nth(1)).toHaveText(category);
     await expect(firstBlog.locator('td').nth(2)).toHaveText(status);
    
     let actionCell = firstBlog.locator('td').nth(-1);

    // Three buttons using resolver
    const viewBtn   = actionCell.locator(resolver( "generic_button_title", "View"));
    const editBtn   = actionCell.locator(resolver( "generic_button_title", "Edit"));
    const deleteBtn = actionCell.locator(resolver( "generic_button_title", "Delete"));

  
    if(status==='published'){
       await expect(viewBtn).toBeVisible();
       await expect(editBtn).toBeVisible();
      await expect(deleteBtn).toBeVisible();
     }
     else if(status ==='draft'){
       await expect(viewBtn).not.toBeVisible();
      await expect(editBtn).toBeVisible();
       await expect(deleteBtn).toBeVisible();
     }
  }

  async deletePost(title){
    await this.navigate('adminPage');
    await this.page.waitForLoadState('networkidle');

    await this.page.locator( await resolver("post_deletebutton", title)).click();
    let confirmDeleteButton = resolver("generic_button_text", "Delete");
    await this.page.locator(confirmDeleteButton).click();
  }

}

export default HomePage;
