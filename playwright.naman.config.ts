import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/new-tests',

  use: {
    baseURL: 'https://namandarshan.com',
    headless: true
  }
});