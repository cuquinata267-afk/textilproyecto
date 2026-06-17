import { defineConfig, devices } from '@playwright/test';

process.env.E2E_SUPERADMIN_EMAIL = process.env.E2E_SUPERADMIN_EMAIL || 'romerocuquin@gmail.com';
process.env.E2E_SUPERADMIN_PASSWORD = process.env.E2E_SUPERADMIN_PASSWORD || 'NATA1234';
process.env.E2E_CLIENT_EMAIL = process.env.E2E_CLIENT_EMAIL || 'romerocuquin@gmail.com';
process.env.E2E_CLIENT_PASSWORD = process.env.E2E_CLIENT_PASSWORD || 'NATA1234';

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: process.env.E2E_BASE_URL || 'http://localhost:5174',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5174',
    reuseExistingServer: true,
  },
});
