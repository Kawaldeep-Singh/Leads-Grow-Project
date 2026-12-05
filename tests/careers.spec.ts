import { test, expect } from 'playwright/test';
import { careersPage } from '../data/careers';
test('careers content and required fields', async ({page}) => {
 await page.goto('/careers'); await expect(page.locator('h1')).toHaveText(careersPage.hero.title);
 for(const p of careersPage.hero.paragraphs) await expect(page.getByText(p)).toBeVisible();
 for(const label of Object.values(careersPage.form.fields)) await expect(page.getByText(label,{exact:true})).toBeVisible();
 await page.getByRole('button',{name:careersPage.form.button}).click(); await expect(page.getByText(careersPage.states.required).first()).toBeVisible(); await expect(page.locator('#career-name')).toBeFocused();
});

