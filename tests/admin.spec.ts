import { test, expect } from 'playwright/test';
test('admin records and resumes require login', async ({request,page})=>{
 expect((await request.get('/api/admin/data')).status()).toBe(401);
 expect((await request.get('/api/admin/resume/not-a-real-id')).status()).toBe(401);
 await page.goto('/admin'); await expect(page.getByRole('heading',{name:'Admin Login'})).toBeVisible({timeout: 20000});
});

