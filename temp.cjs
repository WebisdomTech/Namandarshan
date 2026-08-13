const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:8081/');
  await page.waitForTimeout(2000);
  const html = await page.content();
  console.log(html.includes('<link rel="canonical"') ? html.match(/<link[^>]*rel="canonical"[^>]*>/)[0] : 'No canonical');
  await browser.close();
})();
