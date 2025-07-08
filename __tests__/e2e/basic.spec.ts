import { expect, test } from '@playwright/test';

test.describe('Basic functionality', () => {
  test('should load and have basic HTML structure', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Very basic checks that should always work
    await expect(page.locator('html')).toBeVisible();
    await expect(page.locator('body')).toBeVisible();

    // Check that page has loaded completely
    await page.waitForLoadState('networkidle');
  });

  test('should have no 404 error', async ({ page }) => {
    const response = await page.goto('/', { waitUntil: 'networkidle' });
    expect(response?.status()).toBe(200);
  });

  test('should render without JavaScript errors', async ({ page }) => {
    const errors: string[] = [];

    page.on('pageerror', (error) => {
      errors.push(error.message);
    });

    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForLoadState('networkidle');

    // Should have no JavaScript errors
    expect(errors.length).toBe(0);
  });
});
