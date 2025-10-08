import { Locator, Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';
export class Header extends BasePage {
    constructor(page: Page) {
    super(page);
  }
    get logo() : Locator {return this.page.locator("//a[@href='/app/eHome/home']");}
    get notificationIcon(): Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='notifications']");}
    get languageIcon(): Locator {return this.page.locator("//")};

    async clickLogo(){
        await this.logo.click();
    }
}