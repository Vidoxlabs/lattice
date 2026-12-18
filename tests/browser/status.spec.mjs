import { test, expect } from '@playwright/test';

test('live status responds and refreshes repository islands without layout changes', async ({ page }) => {
  // The refresh script fires its first request during page load, so the wait
  // is registered before navigation rather than after.
  const statusLoaded = page.waitForResponse((item) => item.url().endsWith('/api/status') && item.status() === 200);
  await page.goto('/repositories');
  const card = page.locator('[data-status-repository="seed"]').first();
  await expect(card).toBeVisible();
  const before = await card.boundingBox();
  const response = await statusLoaded;
  expect((await response.json()).repositories.seed).toBeTruthy();
  await expect(page.locator('html')).toHaveAttribute('data-live-status', /fresh|degraded/);
  const after = await card.boundingBox();
  expect(after).toEqual(before);
  // A table of repositories carries one source label for all of its rows.
  const table = page.locator('[data-status-group]', { has: card });
  await expect(table.locator(':scope > [data-status-source]')).toHaveText(/Build data from .+ ET|Live data, observed .+ ET|Live data unavailable/);
});

test('the status API labels every field with its source and keeps its cache honest', async ({ request }) => {
  const response = await request.get('/api/status');
  expect(response.status()).toBe(200);
  const cache = response.headers()['cache-control'] ?? '';
  expect(cache).toMatch(/^public, max-age=(60|300)$/);
  expect(cache).not.toContain('14400');
  const payload = await response.json();
  const seed = payload.live?.repositories?.seed;
  expect(seed?.sources?.head).toBeTruthy();
  expect(['build', 'live']).toContain(seed.sources.ciConclusion);
  expect(payload.buildAt === null || typeof payload.buildAt).toBe('string');
});

test('when every row is live, the source labels name when the live read was made', async ({ page }) => {
  // A status reply in which every field of every repository came from the
  // live read. The observation time sits once, on the read itself.
  const observedAt = '2026-12-18T15:30:00Z';
  await page.route('**/api/status', async (route) => {
    const real = await (await route.fetch()).json();
    const repositories = Object.fromEntries(Object.entries(real.live.repositories).map(([name, status]) => [
      name,
      { ...status, sources: Object.fromEntries(Object.keys(status.sources).map((field) => [field, 'live'])) }
    ]));
    await route.fulfill({ json: { ...real, live: { ...real.live, observedAt, complete: true, repositories } } });
  });
  await page.goto('/repositories');
  const label = page.locator('[data-status-group]').first().locator(':scope > [data-status-source]');
  await expect(label).toHaveText(/^Live data, observed .*\d.* ET$/);
  await page.goto('/repositories/seed');
  await expect(page.locator('[data-status-repository="seed"] [data-status-source]').first()).toHaveText(/^Live data, observed .*\d.* ET$/);
});
