import { test, expect } from '@playwright/test';

// The chat control lives in the sticky site header, so nothing floats over a
// page's content. On every page but /chat it opens the assistant dialog; with
// the dialog and the menu closed, no fixed-position element may be visible at
// any scroll position, at phone or desktop width.
const pages = ['/', '/about', '/vivarium', '/repositories', '/repositories/seed', '/docs', '/docs/seed/architecture', '/security', '/this-page-does-not-exist'];
const widths = [
  { width: 375, height: 667 },
  { width: 1440, height: 900 }
];

for (const viewport of widths) {
  for (const path of pages) {
    test(`the chat control sits in the header and nothing floats over ${path} at ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto(path);
      const launcher = page.locator('[data-videsign="site-header-island"] [data-chat-launcher]');
      await expect(launcher).toBeVisible();
      await expect(launcher).toHaveAttribute('aria-controls', 'chat-dock');
      const floating = await page.evaluate(async () => {
        await document.fonts.ready;
        const found = new Set();
        const max = document.documentElement.scrollHeight - window.innerHeight;
        for (let step = 0; step <= 6; step += 1) {
          // Jump instantly, then let two frames settle the layout.
          window.scrollTo({ top: (max * step) / 6, behavior: 'instant' });
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
          for (const element of document.body.querySelectorAll('*')) {
            if (getComputedStyle(element).position !== 'fixed') continue;
            const box = element.getBoundingClientRect();
            if (box.width === 0 || box.height === 0) continue;
            found.add(element.id || element.getAttribute('data-videsign') || element.className || element.tagName);
          }
        }
        return [...found];
      });
      expect(floating, `fixed elements over the page: ${floating.join(', ')}`).toEqual([]);
    });
  }
}

test('the chat page links to itself from the header instead of opening a dialog', async ({ page }) => {
  await page.goto('/chat');
  const link = page.locator('[data-videsign="site-header-island"] a[href="/chat"]');
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('[data-chat-launcher]')).toHaveCount(0);
});
