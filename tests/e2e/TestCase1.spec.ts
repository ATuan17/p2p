import { test, expect } from '../../src/fixtures/auth.fixture';
import { LoginPage } from '../../src/pages/object/login';
import { env } from '../../src/utils/env';
import { eHomePage } from '../../src/pages/eHome/eHomePage';
import { Header } from '../../src/pages/object/header';
test('LG-001', async ({ page, authenticated }) => {

  const ehomePage = new eHomePage(page);
  await page.goto(env.BASE_URL + '/app/eHome/home');
  await expect(page.locator('h1')).toContainText('Welcome Trần Văn Hoàng (02) to');
  await expect(page).toHaveURL(env.BASE_URL + '/app/eHome/home');
  await ehomePage.clickHomeeAP();
  await expect(page).toHaveURL(env.BASE_URL + '/app/portal/home');
  console.log('✅ Đã login thành công vào eAP');

  const header = new Header(page);
  await header.clickLogo();
  await expect(page).toHaveURL(env.BASE_URL + '/app/eHome/home');

  await ehomePage.clickHomeeBankTransfer();
  await expect(page).toHaveURL(env.BASE_URL + '/app/eBankTransfer/home');
  console.log('✅ Đã login thành công vào eBankTranfer');
  await header.clickLogo();
  await expect(page).toHaveURL(env.BASE_URL + '/app/eHome/home');

  

});