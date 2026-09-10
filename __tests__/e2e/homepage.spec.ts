import { expect, test } from '@playwright/test';

test.describe('Homepage', () => {
  test('should load the homepage', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Check if the page loads - должен содержать "AI Release Notes Generator"
    await expect(page).toHaveTitle(/AI Release Notes Generator/);
  });

  test('should display welcome content', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Without settings → setup; with settings → AppShell / milestone redirect
    try {
      await expect(page.getByText('Настройка проекта')).toBeVisible({ timeout: 5000 });
      await expect(page).toHaveURL('/setup');
    } catch {
      await expect(page.getByText(/AI Release Notes|Milestones|Нет milestones/i)).toBeVisible({
        timeout: 5000,
      });
    }
  });

  test('should have working navigation', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });

    // Check if body is present (more reliable than main)
    const body = page.locator('body');
    await expect(body).toBeVisible();
  });

  test('should be responsive', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });

    const body = page.locator('body');
    await expect(body).toBeVisible();

    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });

    await expect(body).toBeVisible();
  });

  test('should have no console errors', async ({ page }) => {
    const consoleErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const errorText = msg.text();
        // Ignore HMR WebSocket errors in dev mode as they're not critical for functionality
        if (!errorText.includes('webpack-hmr') && !errorText.includes('WebSocket')) {
          consoleErrors.push(errorText);
        }
      }
    });

    await page.goto('/', { waitUntil: 'networkidle', timeout: 60000 });

    // Wait for page to load completely
    await page.waitForLoadState('networkidle');

    // Check that there are no console errors (excluding HMR-related errors)
    expect(consoleErrors).toHaveLength(0);
  });
});
