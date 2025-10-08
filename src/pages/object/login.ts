import { Locator, Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';

export class LoginPage extends BasePage{

  constructor(page: Page) {
    super(page);
  }
    get userNameField() : Locator {return this.page.locator("//input[@type='email']"); }
    get passWordField() : Locator {return this.page.locator("//input[@type='password']"); }
    get nextButton() : Locator {return this.page.locator("//input[@value='Next']"); }
    get yesButton() : Locator {return this.page.locator("//input[@id='idSIButton9']");}
    get signButton() : Locator {return this.page.locator("//input[@id='idSIButton9']");}
    get footer() : Locator {return this.page.locator("//div[@class='text-white text-sm']");}


  async enterUserName(username: string) {
    await this.userNameField.fill(username);
  }
  async enterPassWord(password: string) {
    await this.page.waitForSelector('text=Enter password', { timeout: 7000 });
    const passwordInput = this.passWordField;
    await passwordInput.waitFor({ state: 'visible', timeout: 5000 });
    await passwordInput.fill(password);
  }
  async clickNextButton(){
    await this.nextButton.click();  

  }

  async clickYesButton(){
    await this.yesButton.click();  
  }

  async clickSignButton(){
    await this.signButton.click();
  }


  Footer(){
   return this.footer;
  }

  

}
