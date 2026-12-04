import { test, expect } from 'playwright/test';
import { privacyPolicy } from '../data/legal/privacy-policy';

const normalize = (value: string) => value.replace(/\s+/g, ' ').trim();

test('privacy policy content is exact and the page is readable on desktop and mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => sessionStorage.setItem('lg-preloaded', 'true'));
  await page.goto('/privacy-policy', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('main');

  await expect(page).toHaveTitle('Privacy Policy | LeadsGrow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://leadsgrow.com/privacy-policy');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(privacyPolicy.title);
  expect(await page.locator('h1').evaluate((heading) => heading.textContent)).toBe(privacyPolicy.title);
  await expect(page.locator('[data-legal-updated]')).toHaveText(privacyPolicy.updated);
  await expect(page.locator('main section[data-legal-section]')).toHaveCount(privacyPolicy.sections.length);
  await expect(page.locator('nav[aria-label="Table of contents"] a')).toHaveCount(privacyPolicy.sections.length);

  for (const section of privacyPolicy.sections) {
    const tocLink = page.locator(`nav[aria-label="Table of contents"] a[href="#s-${section.n}"]`);
    const heading = page.locator(`#legal-heading-${section.n}`);
    const paragraph = page.locator(`#s-${section.n} p`);
    await expect(page.locator('main').getByText(section.title, { exact: true })).toHaveCount(2);
    await expect(tocLink).toHaveCount(1);
    await expect(tocLink).toHaveText(section.title);
    await expect(heading).toHaveCount(1);
    await expect(heading).toHaveText(section.title);
    await expect(paragraph).toHaveCount(1);
    expect(normalize(await paragraph.evaluate((node) => node.textContent ?? ''))).toBe(normalize(section.text));
    expect(normalize(await page.locator('main').innerText())).toContain(normalize(section.title));
  }

  const expectedMainText = normalize([
    privacyPolicy.title,
    privacyPolicy.updated,
    ...privacyPolicy.sections.map(({ title: sectionTitle }) => sectionTitle),
    ...privacyPolicy.sections.flatMap(({ title: sectionTitle, text }) => [sectionTitle, text]),
  ].join(' '));
  expect(normalize(await page.locator('main').innerText())).toBe(expectedMainText);
  await page.screenshot({ path: 'test-results/privacy-policy-desktop.png', fullPage: true });

  await page.setViewportSize({ width: 320, height: 760 });
  await page.reload({ waitUntil: 'networkidle' });
  await expect(page.locator('h1')).toHaveText(privacyPolicy.title);
  await expect(page.locator('body')).not.toHaveJSProperty('scrollWidth', 0);
  const widths = await page.evaluate(() => ({ body: document.body.scrollWidth, viewport: window.innerWidth }));
  expect(widths.body).toBeLessThanOrEqual(widths.viewport);
  await page.locator('.legal-toc-toggle').click();
  await expect(page.locator('.legal-toc-toggle')).toHaveAttribute('aria-expanded', 'true');
  await page.screenshot({ path: 'test-results/privacy-policy-mobile.png', fullPage: true });
});
