import { test, expect } from '@playwright/test';

test('the smoke page presents Vivarium as the product', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Personal AI assistants that run on your own computer.');
  await expect(page.getByRole('link', { name: 'Read the pinned product source' })).toBeVisible();
  // The page explains the product before it shows any build data: the five
  // autonomy levels and the seven parts are both on it.
  await expect(page.getByRole('list', { name: 'The five autonomy levels' }).getByRole('listitem')).toHaveCount(5);
  await expect(page.locator('.lattice-story-part')).toHaveCount(7);
  await expect(page.locator('[data-videsign="layout-public-site"]')).toBeVisible();
});

test('theme persists and navigation and motion controls expose state', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const root = page.locator('html');
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('button', { name: 'Switch to dark theme' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause background motion' }).click();
  await expect(root).toHaveAttribute('data-motion', 'paused');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Site navigation' })).toBeHidden();
});
