import { Locator, Page } from '@playwright/test';
import { BasePage } from '../base/BasePage';
export class eHomePage extends BasePage{

  constructor(page: Page) {
    super(page);
  }
    get homeeAPLink() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='quantrihethong']");}
    get homeePaymentLink() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='thanhtoan']");}
    get homeeLedgerBookingLink() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='ledger_booking']");}
    get homeeBankTransferLink() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='eBank_transfer']");}
    get homeeBudgetLink() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='ngansach']");}
    get homeeTravelLink() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='eTravel']");}
    get footer() : Locator {return this.page.locator("//div[@class='text-white text-sm']");}


  async clickHomeePayment(){
    await this.homeePaymentLink.click();
  }

  async clickHomeeAP(){
    await this.homeeAPLink.click();
  }

  async clickHomeeLedgerBooking(){
    await this.homeeBudgetLink.click();
  }
  
  async clickHomeeBankTransfer(){
    await this.homeeBankTransferLink.click();
  }

  async clickHomeeBudget(){
    await this.homeeBudgetLink.click();
  }

  async clickHomeeTravel(){
    await this.homeeTravelLink.click();
  }

  Footer(){
   return this.footer;
  }


}