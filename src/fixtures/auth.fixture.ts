import { test as base } from '@playwright/test';
import { LoginPage } from '../pages/object/login';
import { env } from '../utils/env'; // <-- quan trọng

export const test = base.extend<{ loginPage: LoginPage; authenticated: void }>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  authenticated: async ({ loginPage }, use) => {
    // chặn thiếu biến để fail sớm, không vào .fill(undefined)
    if (!env.ADMIN_USER || !env.ADMIN_PASS) {
      throw new Error('Missing ADMIN_USER/ADMIN_PASS (check env.ts / presets / .env)');
    }

    await loginPage.open('/login');
    await loginPage.enterUserName(env.ADMIN_USER);
    if (await loginPage.nextButton.isVisible().catch(() => false)) {
      await loginPage.clickNextButton();
    }
    await loginPage.enterPassWord(env.ADMIN_PASS);
    await loginPage.clickSignButton();
    await loginPage.clickYesButton();
    await use();
  },
});

export const expect = test.expect;