
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'node:path';

// Read environment from Jenkins or local execution.
const ENV = (process.env.ENV || 'qa').toLowerCase();

// Load environment-specific configuration.
const envFile = path.resolve(
  process.cwd(),
  `config/.env.${ENV}`
);

dotenv.config({ path: envFile });

console.log('Running tests on Environment:', ENV);

export default defineConfig({

  testDir: './tests',

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 2 : undefined,

  reporter: [
    ['list'],

    ['html', {
      outputFolder: 'reports/html-report',
      open: 'never',
    }],

    ['allure-playwright', {
      outputFolder: 'allure-results',
      suiteTitle: true,
    }],
  ],

  use: {
    baseURL: process.env.BASE_URL,

    screenshot: 'only-on-failure',

    video: 'retain-on-failure',

    trace: 'on-first-retry',

    headless: !!process.env.CI,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
