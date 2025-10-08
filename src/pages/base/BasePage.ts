// src/pages/base/BasePage.ts
import { Page, Locator, expect, Response } from '@playwright/test';

type Target = string | Locator;
type WaitState = 'attached' | 'detached' | 'visible' | 'hidden';

export class BasePage {
  readonly page: Page;
  readonly defaultTimeout = 10_000;

  constructor(page: Page) {
    this.page = page;
  }

  // -----------------------------
  // Navigation
  // -----------------------------
  async open(path: string) {
    // path là relative: '/login' -> baseURL + '/login'
    await this.page.goto(path);
  }
  async refresh() { await this.page.reload(); }
  async back() { await this.page.goBack(); }
  async forward() { await this.page.goForward(); }

  // -----------------------------
  // Wait helpers
  // -----------------------------
  async waitFor(target: Target, state: WaitState = 'visible', timeout = this.defaultTimeout) {
    if (typeof target === 'string') {
      await this.page.waitForSelector(target, { state, timeout });
    } else {
      await target.waitFor({ state, timeout });
    }
  }
  async waitForURL(regexOrStr: RegExp | string, timeout = this.defaultTimeout) {
    await this.page.waitForURL(regexOrStr, { timeout });
  }
  async waitForResponse(urlOrPredicate: string | RegExp | ((res: Response) => boolean), timeout = this.defaultTimeout) {
    await this.page.waitForResponse(urlOrPredicate as any, { timeout });
  }

  // -----------------------------
  // Low level actions (string | Locator an toàn)
  // -----------------------------
  async click(target: Target, options?: Parameters<Page['click']>[1]) {
    if (typeof target === 'string') return this.page.click(target, options);
    return target.click(options as any);
  }
  async dblclick(target: Target) {
    if (typeof target === 'string') return this.page.dblclick(target);
    return target.dblclick();
  }
  async type(target: Target, text: string, options?: Parameters<Page['fill']>[2]) {
    if (typeof target === 'string') return this.page.fill(target, text, options);
    return target.fill(text, options as any);
  }
  async clear(target: Target) {
    if (typeof target === 'string') return this.page.fill(target, '');
    return target.fill('');
  }
  async hover(target: Target) {
    if (typeof target === 'string') return this.page.hover(target);
    return target.hover();
  }
  async press(target: Target, key: string) {
    if (typeof target === 'string') return this.page.press(target, key);
    return target.press(key);
  }

  // -----------------------------
  // Form helpers
  // -----------------------------
  async selectByValue(target: Target, value: string | string[]) {
    if (typeof target === 'string') return this.page.selectOption(target, { value } as any);
    return target.selectOption({ value } as any);
  }
  async selectByLabel(target: Target, label: string | string[]) {
    if (typeof target === 'string') return this.page.selectOption(target, { label } as any);
    return target.selectOption({ label } as any);
  }
  async check(target: Target, setTo = true) {
    const el = typeof target === 'string' ? this.page.locator(target) : target;
    if (setTo) await el.check(); else await el.uncheck();
  }
  async setInputFiles(target: Target, filePaths: string | string[]) {
    if (typeof target === 'string') return this.page.setInputFiles(target, filePaths);
    return target.setInputFiles(filePaths);
  }

  // -----------------------------
  // Read helpers
  // -----------------------------
  async getText(target: Target): Promise<string> {
    if (typeof target === 'string') return (await this.page.textContent(target)) ?? '';
    return (await target.textContent()) ?? '';
  }
  async getAttribute(target: Target, name: string): Promise<string | null> {
    if (typeof target === 'string') return this.page.getAttribute(target, name);
    return target.getAttribute(name);
  }
  async isVisible(target: Target): Promise<boolean> {
    if (typeof target === 'string') return this.page.isVisible(target);
    return target.isVisible();
  }
  async count(target: Target): Promise<number> {
    const loc = typeof target === 'string' ? this.page.locator(target) : target;
    return await loc.count();
  }

  // -----------------------------
  // Assertions (common)
  // -----------------------------
  async expectVisible(target: Target) {
    const loc = typeof target === 'string' ? this.page.locator(target) : target;
    await expect(loc).toBeVisible();
  }
  async expectHidden(target: Target) {
    const loc = typeof target === 'string' ? this.page.locator(target) : target;
    await expect(loc).toBeHidden();
  }
  async expectText(target: Target, text: string | RegExp) {
    const loc = typeof target === 'string' ? this.page.locator(target) : target;
    await expect(loc).toHaveText(text as any);
  }
  async expectContainText(target: Target, text: string | RegExp) {
    const loc = typeof target === 'string' ? this.page.locator(target) : target;
    await expect(loc).toContainText(text as any);
  }
  async expectURLContains(part: string | RegExp) {
    await expect(this.page).toHaveURL(part as any);
  }
  async expectTitleIs(title: string | RegExp) {
    await expect(this.page).toHaveTitle(title as any);
  }

  // -----------------------------
  // Screenshot / Trace helpers
  // -----------------------------
  async screenshot(name: string, fullPage = true) {
    await this.page.screenshot({ path: `reports/screenshots/${name}.png`, fullPage });
  }

  // -----------------------------
  // Retry helper (cho step hay flaky element)
  // -----------------------------
  async withRetry<T>(fn: () => Promise<T>, attempts = 3, delayMs = 500): Promise<T> {
    let lastErr: unknown;
    for (let i = 1; i <= attempts; i++) {
      try { return await fn(); }
      catch (err) {
        lastErr = err;
        if (i < attempts) await this.page.waitForTimeout(delayMs);
      }
    }
    throw lastErr;
  }
}