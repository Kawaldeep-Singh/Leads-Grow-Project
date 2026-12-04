import { test, expect } from 'playwright/test';
import { contactPage, emptyContactValues } from '../data/contact';
import { validateContact } from '../lib/contact/validation';
import { servicesData } from '../data/services';

const uiErrors = contactPage.states.fieldErrors;

test('contact validation covers exact required and format rules', () => {
  const empty = validateContact(emptyContactValues, contactPage.required, uiErrors);
  expect(empty.name).toBe(uiErrors.required);
  expect(empty.phone).toBe(uiErrors.required);
  expect(empty.email).toBe(uiErrors.required);
  expect(empty.message).toBe(uiErrors.required);
  expect(empty.company).toBeUndefined();
  expect(empty.service).toBeUndefined();

  const invalid = validateContact({ ...emptyContactValues, name: 'A', phone: '12-abc', email: 'bad@', message: 'short' }, contactPage.required, uiErrors);
  expect(invalid.name).toBe(uiErrors.required);
  expect(invalid.phone).toBe(uiErrors.phone);
  expect(invalid.email).toBe(uiErrors.email);
  expect(invalid.message).toBe(uiErrors.required);
});

test('contact content, service preselection, and responsive widths', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => sessionStorage.setItem('lg-preloaded', 'true'));
  const runtimeErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on('pageerror', (error) => runtimeErrors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  await page.goto('/contact?service=website-development', { waitUntil: 'networkidle' });

  await expect(page).toHaveTitle('Contact Us | LeadsGrow');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://leadsgrow.com/contact');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
  const structuredDataScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  const structuredData = structuredDataScripts.map((content) => JSON.parse(content)).find((item: { '@type'?: string }) => item['@type'] === 'ContactPage');
  expect(structuredData).toEqual({ '@context': 'https://schema.org', '@type': 'ContactPage', name: 'Contact Us | LeadsGrow', url: 'https://leadsgrow.com/contact' });
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('h1')).toHaveText(contactPage.hero.title);
  expect(await page.locator('h1').evaluate((element) => element.textContent)).toBe(contactPage.hero.title);
  await expect(page.locator('.contact-subtitle')).toHaveText(contactPage.hero.subtitle);
  await expect(page.locator('.contact-intro')).toHaveText(contactPage.hero.text);
  await expect(page.locator('.contact-submit')).toContainText(contactPage.form.button);
  await expect(page.locator('#contact-cta-title')).toHaveText(contactPage.cta.title);
  await expect(page.locator('.contact-cta-inner > p')).toHaveText(contactPage.cta.text);
  await expect(page.locator('#contact-service')).toHaveValue('Website Development');

  const expectedLabels = Object.values(contactPage.form.fields);
  await expect(page.locator('main label')).toHaveCount(6);
  for (const label of expectedLabels) await expect(page.locator('main label').filter({ hasText: label, visible: true })).toHaveCount(1);
  const serviceOptions = await page.locator('#contact-service option').allTextContents();
  expect(serviceOptions).toEqual([contactPage.form.fields.service, ...servicesData.map(({ title }) => title)]);

  const mainText = (await page.locator('main').innerText()).replace(/\s+/g, ' ').trim();
  for (const note of ['Contact Form', 'Button:', 'Google Map - big', 'Closing CTA']) expect(mainText).not.toContain(note);
  for (const text of [contactPage.hero.title, contactPage.hero.subtitle, contactPage.hero.text, ...expectedLabels, contactPage.form.button, contactPage.cta.title, contactPage.cta.text]) expect(mainText).toContain(text.replace(/\s+/g, ' '));
  const exactMainText = [contactPage.hero.title, contactPage.hero.subtitle, contactPage.hero.text, contactPage.form.fields.name, contactPage.form.fields.company, contactPage.form.fields.phone, contactPage.form.fields.email, contactPage.form.fields.service, ...servicesData.map(({ title }) => title), contactPage.form.fields.service, contactPage.form.fields.message, contactPage.form.button, contactPage.cta.title, contactPage.cta.text].join(' ').replace(/\s+/g, ' ').trim();
  expect(mainText).toBe(exactMainText);

  const sizes = [320, 390, 768, 1440];
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 844 });
    const pageWidth = await page.evaluate(() => ({ body: document.body.scrollWidth, viewport: innerWidth }));
    expect(pageWidth.body, `horizontal overflow at ${width}px`).toBeLessThanOrEqual(pageWidth.viewport);
  }
  expect(runtimeErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.screenshot({ path: 'test-results/contact-desktop-hero-1440x900.png' });
  await page.locator('.contact-map-card').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/contact-desktop-map-1440x900.png' });
  await page.locator('.contact-closing-cta').scrollIntoViewIfNeeded();
  await page.screenshot({ path: 'test-results/contact-desktop-cta-1440x900.png' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: 'test-results/contact-mobile-hero-390x844.png' });
});

test('invalid fields show linked errors and focus the first invalid input', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact', { waitUntil: 'networkidle' });
  await page.locator('.contact-submit').click();
  await expect(page.locator('#contact-name-error')).toHaveText(uiErrors.required);
  await expect(page.locator('#contact-phone-error')).toHaveText(uiErrors.required);
  await expect(page.locator('#contact-email-error')).toHaveText(uiErrors.required);
  await expect(page.locator('#contact-message-error')).toHaveText(uiErrors.required);
  await expect(page.locator('#contact-name')).toBeFocused();
  await expect(page.locator('#contact-name')).toHaveAttribute('aria-describedby', 'contact-name-error');

  await page.locator('#contact-name').fill('Avery Example');
  await page.locator('#contact-phone').fill('12345abc');
  await page.locator('#contact-email').fill('not-an-email');
  await page.locator('#contact-message').fill('A valid length message.');
  await page.locator('.contact-submit').click();
  await expect(page.locator('#contact-phone-error')).toHaveText(uiErrors.phone);
  await expect(page.locator('#contact-email-error')).toHaveText(uiErrors.email);
});

test('success clears the draft, swaps the form and focuses its status', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => sessionStorage.setItem('lg-preloaded', 'true'));
  let requestCount = 0;
  let payload: Record<string, unknown> | undefined;
  await page.route('**/api/leads', async (route) => {
    requestCount += 1;
    payload = route.request().postDataJSON() as Record<string, unknown>;
    await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ success: true, data: { id: 'lead-test' } }) });
  });
  await page.goto('/contact', { waitUntil: 'networkidle' });
  await page.locator('#contact-name').fill('Avery Example');
  await page.locator('#contact-company').fill('Example Company');
  await page.locator('#contact-phone').fill('+1 (202) 555-0174');
  await page.locator('#contact-email').fill('avery@example.com');
  await page.locator('#contact-message').fill('I would like to discuss a project.');
  await page.locator('.contact-submit').evaluate((button: HTMLButtonElement) => { button.click(); button.click(); });
  await expect(page.locator('#contact-success')).toHaveText(contactPage.states.success);
  await expect(page.locator('#contact-form')).toHaveCount(0);
  await expect(page.locator('#contact-success')).toBeFocused();
  expect(await page.evaluate(() => sessionStorage.getItem('leadsgrow-contact-draft'))).toBeNull();
  expect(requestCount).toBe(1);
  expect(payload).toMatchObject({ name: 'Avery Example', email: 'avery@example.com', phone: '+1 (202) 555-0174', service: 'General Consultation' });
  expect(payload?.message).toContain('Company Name: Example Company');
  await page.screenshot({ path: 'test-results/contact-mobile-success-390x844.png' });
});

test('server errors preserve the draft and a filled honeypot does not submit', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let requestCount = 0;
  await page.route('**/api/leads', async (route) => {
    requestCount += 1;
    await route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ success: false }) });
  });
  await page.goto('/contact', { waitUntil: 'networkidle' });
  await page.locator('#contact-name').fill('Avery Example');
  await page.locator('#contact-phone').fill('2025550174');
  await page.locator('#contact-email').fill('avery@example.com');
  await page.locator('#contact-message').fill('I would like to discuss a project.');
  await page.locator('.contact-submit').click();
  await expect(page.locator('#contact-error-banner')).toHaveText(contactPage.states.error);
  await expect(page.locator('#contact-name')).toHaveValue('Avery Example');
  expect(requestCount).toBe(1);

  await page.locator('[name="company_website"]').fill('spam');
  await page.locator('.contact-submit').click();
  expect(requestCount).toBe(1);
});

test('CTA scrolls to and focuses the first form field', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/contact', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Go to the contact form' }).click();
  await expect(page.locator('#contact-name')).toBeFocused();
});
