import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env'; // <-- lấy BASE_URL & các biến đã validate bằng zod

export default defineConfig({
  testDir: './tests',
  testMatch: ['**/*.spec.ts'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // CI dùng 50% CPU cho ổn định; local để Playwright tự chọn
  workers: process.env.CI ? '50%' : undefined,

  timeout: 30_000,
  expect: { timeout: 5_000 },

  // Nơi lưu report/trace/video (CI sẽ upload artifacts từ đây)
  outputDir: 'test-results',

  // Reporter: HTML + console line + Allure
  reporter: [
    ['html', { open: 'never' }],
    ['line'],
    ['allure-playwright'] // cần devDependency: allure-playwright + allure-commandline
  ],

  use: {
    baseURL: env.BASE_URL,                 // từ env.ts
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 800 },
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    // Cho visual testing ổn định hơn
    // locale: 'en-US',
    // colorScheme: 'light',
  },

  // Ma trận trình duyệt/thiết bị
  projects: [
    { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
    //{ name: 'Firefox',  use: { ...devices['Desktop Firefox'] } },
   // { name: 'WebKit',   use: { ...devices['Desktop Safari'] } },
    // Thêm mobile nếu cần:
    // { name: 'Mobile Chrome', use: { ...devices['Pixel 7'] } },
  ],

  // Cho phép shard trong CI khi cần:
  // shard: { total: Number(process.env.SHARD_TOTAL ?? 1), current: Number(process.env.SHARD_INDEX ?? 1) },
});
