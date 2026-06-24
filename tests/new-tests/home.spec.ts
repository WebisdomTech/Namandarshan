import { test, expect } from '@playwright/test';

test('Open Home Page', async ({ page }) => {

    await page.goto('https://namandarshan.com/');

    await expect(page).toHaveURL('https://namandarshan.com/');
});

test('Verify Temples link is visible', async ({ page }) => {

    await page.goto('https://namandarshan.com/');

    const templesLink = page.getByRole('link', { name: 'Temples' });

    await expect(templesLink).toBeVisible();
});

test('Navigate to Temples page', async ({ page }) => {

    await page.goto('https://namandarshan.com/');

    await page.getByRole('link', { name: 'Temples' }).click();

    await expect(page).toHaveURL('https://namandarshan.com/temples');
});

test('Navigate to Darshan page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Darshan']").click();

    await expect(page).toHaveURL(/darshan/);
});

test('Navigate to Puja page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Puja']").click();

    await expect(page).toHaveURL(/puja/);
});

test('Navigate to Yatra Packages page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Yatra Packages']").click();

    await expect(page).toHaveURL(/yatra/);
});

test('Navigate to Prasadam page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Prasadam']").click();

    await expect(page).toHaveURL(/prasadam/);
});

test('Navigate to Chadhava page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Chadhava']").click();

    await expect(page).toHaveURL(/chadhava/);
});

test('Navigate to Astro page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Astro']").click();

    await expect(page).toHaveURL(/astro/);
});

test('Navigate to Sanatan Wall page', async ({ page }) => {
    await page.goto('https://namandarshan.com/');

    await page.locator("//a[normalize-space()='Sanatan Wall']").click();

    await expect(page).toHaveURL(/devotee-wall/);
});