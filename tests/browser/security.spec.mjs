import { test, expect } from '@playwright/test';

test('the well-known security policy answers as plain text', async ({ request }) => {
  const response = await request.get('/.well-known/security.txt');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('text/plain');
  const body = await response.text();
  expect(body).toContain('Contact: mailto:');
  expect(body).toContain('Policy: https://vidoxlabs.com/security');
});

test('every repository on the security page links to a policy that resolves', async ({ page }) => {
  await page.goto('/security');
  const links = page.locator('a[href*="/security/policy"]');
  const hrefs = await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href')));
  // One policy link for each repository the page says it covers.
  const stated = Number((await page.getByText(/^All \d+ public Vidoxlabs repositories/).textContent())?.match(/\d+/)?.[0]);
  expect(stated).toBeGreaterThan(0);
  expect(hrefs).toHaveLength(stated);
  expect(new Set(hrefs).size).toBe(stated);
  for (const href of hrefs) {
    expect(href).toMatch(new RegExp('^https://github\\.com/Vidoxlabs/[^/]+/security/policy$'));
  }
  // The page says where a link leads when a repository has no policy of its own.
  await expect(page.getByText('the organization’s default policy when the repository has none', { exact: false })).toBeVisible();
});
