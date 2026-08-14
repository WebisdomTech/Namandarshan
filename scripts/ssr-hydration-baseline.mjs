// Loads already-deployed SSR pages in a real browser and reports React hydration
// errors, so new work can be compared against the existing verified baseline.

import { chromium } from '@playwright/test';

const URLS = process.argv.slice(2).length
  ? process.argv.slice(2)
  : [
      'https://namandarshan.com/darshan/mahanandi-temple-vipdarshan',
      'https://namandarshan.com/darshan/dwarkadhish-darshan-vipdarshan',
      'https://namandarshan.com/darshan/somnath-jyotirlinga-darshan-vipdarshan',
    ];

const browser = await chromium.launch();
for (const url of URLS) {
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    try {
      await page.waitForLoadState('networkidle', { timeout: 15000 });
    } catch {}
    await page.waitForTimeout(2500);
    const hydration = errors.filter((e) => /Minified React error #(418|423|425)|hydrat/i.test(e));
    const h1 = await page.$$eval('h1', (els) => els.map((e) => e.textContent.trim()));
    console.log(`${url}`);
    console.log(`  hydration errors: ${hydration.length}`);
    hydration.slice(0, 4).forEach((e) => console.log(`    ! ${e.slice(0, 120)}`));
    console.log(`  H1 after hydration: ${JSON.stringify(h1)}`);
  } catch (e) {
    console.log(`${url}\n  FAILED: ${e.message}`);
  }
  await page.close();
}
await browser.close();
