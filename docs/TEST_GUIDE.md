# Playwright Enterprise‑Grade Framework (TypeScript)
---

## 1) Sơ đồ thư mục

```
playwright-enterprise/
├─ .github/
│  └─ workflows/
│     ├─ ci.yml
│     └─ nightly.yml
├─ .husky/                      # pre-commit hooks (lint, type-check)
├─ .vscode/
│  └─ settings.json             # formatOnSave, test explorer
├─ config/
│  ├─ environments/
│  │  ├─ dev.ts
│  │  ├─ qa.ts
│  │  ├─ staging.ts
│  │  └─ prod.ts
│  ├─ projects.ts               # định nghĩa project/matrix (chromium, webkit, mobile...)
│  ├─ test-tags.ts              # quy ước tag chuẩn (smoke,e2e,regression,accessibility,...)
│  └─ visual.config.ts          # cấu hình ảnh baseline
├─ src/
│  ├─ tests/
│  │  ├─ smoke/
│  │  │  └─ login.smoke.spec.ts
│  │  ├─ e2e/
│  │  │  └─ checkout.e2e.spec.ts
│  │  ├─ api/
│  │  │  └─ orders.api.spec.ts
│  │  ├─ accessibility/
│  │  │  └─ home.a11y.spec.ts
│  │  └─ visual/
│  │     └─ product.visual.spec.ts
│  ├─ fixtures/
│  │  ├─ test-fixtures.ts       # fixtures tổng hợp (auth, data, apiClients)
│  │  └─ auth.fixture.ts        # session, storageState
│  ├─ pages/
│  │  ├─ base.page.ts
│  │  ├─ home.page.ts
│  │  ├─ login.page.ts
│  │  └─ product.page.ts
│  ├─ utils/
│  │  ├─ api-client.ts          # REST/GraphQL client
│  │  ├─ data-factory.ts        # test data builders (faker)
│  │  ├─ env.ts                 # load biến môi trường (dotenv + zod)
│  │  ├─ logger.ts              # pino logger wrapper
│  │  └─ test-ids.ts            # quy ước data-testid
│  ├─ data/
│  │  ├─ users.json             # dữ liệu mẫu (không chứa secrets)
│  │  └─ products.csv
│  └─ reporters/
│     ├─ allure.config.ts
│     └─ slack-reporter.ts      # post kết quả lên Slack/Teams
├─ storage-states/
│  └─ auth.json                 # cache đăng nhập (không commit vào prod)
├─ visual-baseline/
│  └─ ...                       # ảnh baseline theo môi trường & viewport
├─ .env.example                 # mẫu biến môi trường (không secrets)
├─ package.json
├─ playwright.config.ts
├─ tsconfig.json
├─ lint-staged.config.js
├─ .eslintrc.cjs
├─ .prettierrc
└─ README.md
```

> Ghi chú: Nên thiết lập **conventional commits**, **lint-staged + husky**, và **branch protection** để duy trì chất lượng ở quy mô lớn.

---

## 2) Nguyên tắc kiến trúc/chuẩn “enterprise”

1. **Tách lớp rõ ràng**: `tests` (kịch bản) ↔ `pages` (Page Objects) ↔ `fixtures` (context/data/auth) ↔ `utils` (hạ tầng).
2. **Deterministic & idempotent**: dữ liệu test được tạo/thu dọn qua `data-factory` & API, tránh phụ thuộc trạng thái tồn đọng.
3. **Config theo môi trường**: `config/environments/*.ts` + `.env` → tránh hard-code URL, credentials.
4. **Quản lý secrets**: không commit secrets; dùng GitHub Actions Secrets/Azure KeyVault/1Password Connect.
5. **Flakiness control**: retry hợp lý, `expect.poll`, chờ điều kiện rõ, tránh `waitForTimeout`.
6. **Observability**: bật trace, video, screenshot, Allure/HTML reporter, upload artifacts trong CI.
7. **Phân loại test**: tag `@smoke @e2e @regression @a11y @api @visual`; chạy theo ma trận trình duyệt/thiết bị.
8. **Khả mở rộng**: chuẩn hóa `data-testid`, Page Object ngắn gọn (SRP), chia nhỏ spec, code‑owner cho thư mục.
9. **Song song & sharding**: tận dụng `--shard`/`--parallel`, phân mảnh theo đường dẫn/tag.
10. **Chất lượng code**: TypeScript + ESLint + Prettier + strict types + pre-commit hooks.

---

## 3) Cấu hình cốt lõi

### 3.1 `package.json`
```json
{
  "name": "playwright-enterprise",
  "private": true,
  "scripts": {
    "test": "playwright test",
    "test:ui": "playwright test --ui",
    "test:smoke": "playwright test -g @smoke",
    "test:e2e": "playwright test -g @e2e",
    "test:a11y": "playwright test -g @a11y",
    "test:visual": "playwright test -g @visual",
    "codegen": "playwright codegen",
    "trace:view": "playwright show-trace ./test-results/**/trace.zip",
    "lint": "eslint . --ext .ts",
    "format": "prettier --write .",
    "typecheck": "tsc --noEmit"
  },
  "devDependencies": {
    "@playwright/test": "^1.47.0",
    "@types/node": "^20.0.0",
    "allure-commandline": "^2.29.0",
    "dotenv": "^16.4.0",
    "eslint": "^9.0.0",
    "eslint-config-prettier": "^9.1.0",
    "eslint-plugin-playwright": "^1.6.0",
    "faker": "^6.6.6",
    "pino": "^9.0.0",
    "prettier": "^3.2.0",
    "ts-node": "^10.9.2",
    "typescript": "^5.4.0",
    "zod": "^3.23.0"
  }
}
```

### 3.2 `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "types": ["node", "@playwright/test"],
    "strict": true,
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "outDir": "dist"
  },
  "include": ["playwright.config.ts", "src/**/*.ts", "config/**/*.ts"]
}
```

### 3.3 `playwright.config.ts`
```ts
import { defineConfig, devices } from '@playwright/test';
import { projects } from './config/projects';
import { env } from './src/utils/env';

export default defineConfig({
  testDir: './src/tests',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? '50%' : undefined,
  reporter: [
    ['html', { open: 'never' }],
    ['line'],
    ['allure-playwright']
  ],
  use: {
    baseURL: env.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 800 },
    actionTimeout: 10_000,
    navigationTimeout: 15_000
  },
  projects: projects(devices)
});
```

### 3.4 `config/projects.ts`
```ts
import type { Devices } from '@playwright/test';

export const projects = (devices: Devices) => [
  { name: 'Chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'Firefox', use: { ...devices['Desktop Firefox'] } },
  { name: 'WebKit', use: { ...devices['Desktop Safari'] } },
  { name: 'Mobile Chrome', use: { ...devices['Pixel 7'] } }
];
```

### 3.5 `src/utils/env.ts`
```ts
import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  BASE_URL: z.string().url(),
  ADMIN_USER: z.string().optional(),
  ADMIN_PASS: z.string().optional()
});

export const env = schema.parse(process.env);
```

### 3.6 `config/environments/dev.ts` (tương tự qa/staging/prod)
```ts
export default {
  BASE_URL: 'https://dev.example.com'
};
```

> Tuỳ chiến lược, có thể merge giá trị env runtime (CI) vào `process.env` trước khi load schema.

---

## 4) Fixtures & Auth

### 4.1 `src/fixtures/auth.fixture.ts`
```ts
import { test as base } from '@playwright/test';

export const test = base.extend<{ authenticated: void }>({
  authenticated: [async ({ page }, use) => {
    await page.goto('/login');
    await page.getByTestId('username').fill(process.env.ADMIN_USER!);
    await page.getByTestId('password').fill(process.env.ADMIN_PASS!);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await page.waitForURL('**/dashboard');
    await use();
  }, { auto: true }]
});
export const expect = test.expect;
```

### 4.2 `src/fixtures/test-fixtures.ts`
```ts
import { test as base } from '@playwright/test';
import { ApiClient } from '../utils/api-client';

interface Fixtures { api: ApiClient }

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    const api = new ApiClient(request);
    await use(api);
  }
});
export const expect = base.expect;
```

---

## 5) Page Objects (POM)

### 5.1 `src/pages/base.page.ts`
```ts
import type { Page, Locator } from '@playwright/test';

export abstract class BasePage {
  protected readonly page: Page;
  constructor(page: Page) { this.page = page; }
  protected byTestId(id: string): Locator { return this.page.getByTestId(id); }
  async goto(path: string) { await this.page.goto(path); }
}
```

### 5.2 `src/pages/login.page.ts`
```ts
import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  async login(user: string, pass: string) {
    await this.byTestId('username').fill(user);
    await this.byTestId('password').fill(pass);
    await this.page.getByRole('button', { name: 'Sign in' }).click();
  }
}
```

### 5.3 `src/pages/product.page.ts`
```ts
import { BasePage } from './base.page';

export class ProductPage extends BasePage {
  async addToCartByName(name: string) {
    const card = this.page.getByRole('article', { name });
    await card.getByRole('button', { name: /add to cart/i }).click();
  }
}
```

---

## 6) Ví dụ test theo tag

### 6.1 `src/tests/smoke/login.smoke.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test.describe('@smoke Login', () => {
  test('user can login', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('username').fill('standard');
    await page.getByTestId('password').fill('secret');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/dashboard/);
  });
});
```

### 6.2 `src/tests/e2e/checkout.e2e.spec.ts`
```ts
import { test, expect } from '@playwright/test';
import { ProductPage } from '../../pages/product.page';

test.describe('@e2e Checkout', () => {
  test('complete checkout', async ({ page }) => {
    await page.goto('/products');
    const product = new ProductPage(page);
    await product.addToCartByName('Playwright T-shirt');
    await page.getByRole('button', { name: /cart/i }).click();
    await page.getByRole('button', { name: /checkout/i }).click();
    await expect(page.locator('[data-testid="order-success"]')).toBeVisible();
  });
});
```

### 6.3 API test `src/tests/api/orders.api.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test('@api can create order via API', async ({ request }) => {
  const res = await request.post('/api/orders', {
    data: { sku: 'TSHIRT-001', qty: 1 }
  });
  expect(res.ok()).toBeTruthy();
  const body = await res.json();
  expect(body.orderId).toBeDefined();
});
```

### 6.4 A11y test `src/tests/accessibility/home.a11y.spec.ts`
```ts
import { test, expect } from '@playwright/test';

// Dùng built-in accessibility snapshot làm smoke (hoặc axe-core nếu muốn sâu hơn)
test('@a11y home has no obvious role issues', async ({ page }) => {
  await page.goto('/');
  const snapshot = await page.accessibility.snapshot();
  expect(snapshot?.children?.length).toBeGreaterThan(0);
});
```

### 6.5 Visual test `src/tests/visual/product.visual.spec.ts`
```ts
import { test, expect } from '@playwright/test';

test.describe('@visual Product page', () => {
  test('product grid matches baseline', async ({ page }) => {
    await page.goto('/products');
    await expect(page).toHaveScreenshot('products-grid.png');
  });
});
```

> Lưu baseline dưới `visual-baseline/` và trỏ bằng `testInfo.snapshotDir()` nếu cần phân môi trường.

---

## 7) Utils chính

### 7.1 `src/utils/api-client.ts`
```ts
import type { APIRequestContext } from '@playwright/test';

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}
  async createUser(payload: unknown) {
    return this.request.post('/api/users', { data: payload });
  }
}
```

### 7.2 `src/utils/data-factory.ts`
```ts
import { faker } from '@faker-js/faker';

export const userFactory = () => ({
  email: faker.internet.email(),
  name: faker.person.fullName(),
  password: faker.internet.password({ length: 12 })
});
```

### 7.3 `src/utils/test-ids.ts`
```ts
// Quy ước data-testid để đồng nhất giữa FE/QA
enum TEST_IDS {
  USERNAME = 'username',
  PASSWORD = 'password',
  LOGIN_BUTTON = 'login-submit'
}
export default TEST_IDS;
```

---

## 8) Báo cáo & thông báo

### 8.1 Allure
```ts
// src/reporters/allure.config.ts
export default { resultsDir: 'allure-results' };
// CI có bước: npx allure generate ./allure-results --clean -o ./allure-report
```

### 8.2 Reporter Slack (mẫu đơn giản)
```ts
// src/reporters/slack-reporter.ts (giả lập)
import type { Reporter } from '@playwright/test';

export default class SlackReporter implements Reporter {
  // implement onEnd để gửi summary qua webhook
}
```

---

## 9) CI/CD (GitHub Actions mẫu)

### `.github/workflows/ci.yml`
```yaml
name: CI
on:
  pull_request:
  push:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - name: Install deps
        run: npm ci
      - name: Install Playwright Browsers
        run: npx playwright install --with-deps
      - name: Run smoke on Chromium
        run: npx playwright test -g @smoke --project=Chromium
      - name: Upload artifacts (traces)
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: traces
          path: test-results/**/*.zip
```

### `.github/workflows/nightly.yml`
```yaml
name: Nightly Regression
on:
  schedule:
    - cron: '0 18 * * *'  # 01:00 +07:00
jobs:
  matrix:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        project: [Chromium, Firefox, WebKit]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npx playwright install --with-deps
      - run: npx playwright test -g @regression --project=${{ matrix.project }} --retries=2
      - name: Upload HTML report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: html-report-${{ matrix.project }}
          path: playwright-report
```

> Tương tự, có thể cung cấp pipeline cho **GitLab CI**, **Azure DevOps**, **Jenkins**.

---

## 10) Quy ước tag & đặt tên

- Thêm tag vào `test.describe()` hoặc tên spec: `@smoke`, `@e2e`, `@regression`, `@a11y`, `@visual`, `@api`, `@perf`.
- Tên file: `feature.type.spec.ts` (vd: `checkout.e2e.spec.ts`).
- Nhóm theo thư mục business domain (`/tests/{auth,orders,products,...}`).

---

## 11) Chiến lược dữ liệu & cô lập môi trường

- **Seed/teardown** qua API hoặc script trước/ sau suite.
- Dùng **storageState** để tái sử dụng session cho test cần đăng nhập → tăng tốc.
- Tách **test data** (JSON/CSV) khỏi logic.

---

## 12) Visual Regression “chuẩn lớn”

- Kho baseline riêng theo **browser + viewport + theme + locale**.
- Review diffs như artifact bắt buộc trong PR; chỉ cho phép update baseline qua nhánh protected.

---

## 13) Chống flaky ở quy mô lớn

- Ưu tiên **role-based selectors** hoặc `data-testid` ổn định.
- Tránh `waitForTimeout`; dùng `expect(locator).toBeVisible()`/ `toHaveURL`/ `toHaveScreenshot`.
- Bật `retries` trong CI; thu thập tỉ lệ flaky theo testID vào dashboard.

---

## 14) Bảo mật & tuân thủ

- Không log secrets/PII; mask trong reporter.
- Kiểm soát quyền truy cập artifact (trace/video/screenshot) theo môi trường.
- Dọn dữ liệu cá nhân sau test theo quy định GDPR/CCPA nếu áp dụng.

---

## 15) README (rút gọn)

```md
# Playwright Enterprise

## Khởi chạy
npm ci
npx playwright install --with-deps

## Thiết lập env
cp .env.example .env  # điền BASE_URL, accounts (không commit)

## Chạy test
npm run test:smoke
npm run test:e2e

## Mở báo cáo
npx playwright show-report
```

---

## 16) Mở rộng tiếp theo

- Tích hợp **axe-core** cho a11y sâu.
- Thêm **contract testing** (Pact) cho API.
- **Parallel shards** trên nhiều runners + `--shard`.
- **Monorepo**: tách packages `@qa/pages`, `@qa/utils` để tái sử dụng.

---

> Bạn có thể copy nguyên cấu trúc này để khởi tạo dự án. Nếu muốn, tôi có thể sinh sẵn repository khởi tạo (zip) và tùy biến theo domain của bạn (VD: tên trang, routes, roles, dữ liệu).

