import { Locator, Page } from '@playwright/test';
import { th } from 'zod/v4/locales/index.cjs';
import { BasePage } from '../../base/BasePage';
export class HomeVendorNonSales  extends BasePage{
    constructor(page: Page) {
    super(page);
  }

        get newButton() : Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='ic_add']");}
        get exportButton(): Locator{ return this.page.locator("//mat-icon[@data-mat-icon-name='ic_export']");}
        get refreshButton(): Locator {return this.page.locator("//mat-icon[@data-mat-icon-name='ic_refresh']");}
        get searchTextbox(): Locator{return this.page.locator("//mat-icon[@data-mat-icon-name='ic_search']");}
        get newTitle(): Locator {return this.page.locator("//input[@formcontrolname='title']");}
        get newPayeeType(): Locator {return this.page.locator("//mat-select[@formcontrolname='payeeType']");}
        get newRequestor(): Locator {return this.page.locator("//");}
        get newRequestorpicker(): Locator {return this.page.locator("//");}
        get newRequestorCancelIcon(): Locator {return this.page.locator("//");}
        get newDepartmentofRequestor(): Locator {return this.page.locator("//");}
        get newDepartmentCode(): Locator {return this.page.locator("//");}
        get newLocation(): Locator {return this.page.locator("//");}
        get newMyPaymentHas(): Locator {return this.page.locator("//");}
        get newFundType(): Locator {return this.page.locator("//");}
        get newBudget(): Locator {return this.page.locator("//");}
        get newFlow(): Locator {return this.page.locator("//");}
        get newFormName(): Locator {return this.page.locator("//");}
        get newCancelButton(): Locator {return this.page.locator("//");}
        get newCreateButton(): Locator {return this.page.locator("//");}

    async clickNewButton(){
        
    }

}

