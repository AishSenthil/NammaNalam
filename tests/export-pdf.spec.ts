import fs from 'fs';
import { test, expect, withTrackedContext } from './fixtures';

test.describe('PDF Export (7-Day Therapeutic Plan & Optional Grocery List)', () => {
  test('exports 7-day meal plan PDF without grocery list by default, then includes grocery list when confirmed', async ({
    page,
  }) => {
    await page.goto('/');

    // Open Export modal from daily schedule button
    await page.getByRole('button', { name: 'Export 7-Day PDF' }).click();
    const modal = page.locator('div.fixed');
    await expect(modal.getByRole('heading', { name: 'Export Plan as PDF' })).toBeVisible();
    await expect(modal.getByText('Kids & Teens Growth Plan')).toBeVisible();

    // Default state: Grocery List optional and unchecked until user confirms
    const groceryToggle = modal.getByRole('checkbox');
    await expect(groceryToggle).toHaveAttribute('aria-checked', 'false');
    await expect(modal.getByText(/grocery list excluded/i)).toBeVisible();

    // 1) Download PDF WITHOUT grocery list
    const [downloadPlanOnly] = await Promise.all([
      page.waitForEvent('download'),
      modal.getByRole('button', { name: 'Download PDF' }).click(),
    ]);
    expect(downloadPlanOnly.suggestedFilename()).toBe('namma-nalam-kids-meal-plan.pdf');
    const planOnlyPath = await downloadPlanOnly.path();
    expect(planOnlyPath).toBeTruthy();
    const planOnlyBytes = fs.readFileSync(planOnlyPath!);
    expect(planOnlyBytes.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    await expect(modal.getByText(/Saved namma-nalam-kids-meal-plan\.pdf/i)).toBeVisible();

    // 2) Confirm optional Weekly Grocery List inclusion
    await groceryToggle.click();
    await expect(groceryToggle).toHaveAttribute('aria-checked', 'true');
    await expect(modal.getByText(/PDF will include: 7-Day Meal Plan \+ Nutrition Guide \+ Weekly Grocery List/i)).toBeVisible();

    const [downloadWithGrocery] = await Promise.all([
      page.waitForEvent('download'),
      modal.getByRole('button', { name: 'Download PDF' }).click(),
    ]);
    expect(downloadWithGrocery.suggestedFilename()).toBe('namma-nalam-kids-with-grocery-list.pdf');
    const withGroceryPath = await downloadWithGrocery.path();
    expect(withGroceryPath).toBeTruthy();
    const withGroceryBytes = fs.readFileSync(withGroceryPath!);
    expect(withGroceryBytes.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    expect(withGroceryBytes.length).toBeGreaterThan(planOnlyBytes.length);
    await expect(modal.getByText(/Saved namma-nalam-kids-with-grocery-list\.pdf/i)).toBeVisible();

    // Close modal
    await modal.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Export Plan as PDF' })).toHaveCount(0);
  });

  test('exports after switching therapeutic profile, from Grocery List modal, and via Web Share', async ({
    browser,
    page,
  }, testInfo) => {
    await page.goto('/');

    // Switch to Heart & Cholesterol profile and open from Header button
    await page.getByRole('button', { name: 'Cholesterol & Heart Care' }).click();
    await page.getByTitle('Export 7-Day Plan to PDF').click();

    const modal = page.locator('div.fixed');
    await expect(modal.getByText('Cholesterol & Heart Care')).toBeVisible();

    const [downloadCholesterol] = await Promise.all([
      page.waitForEvent('download'),
      modal.getByRole('button', { name: 'Download PDF' }).click(),
    ]);
    expect(downloadCholesterol.suggestedFilename()).toBe('namma-nalam-cholesterol-meal-plan.pdf');
    await modal.getByLabel('Close export modal').click();

    // Also verify shortcut inside Weekly Grocery List modal & mobile viewport overflow
    await page.getByTitle('Weekly Grocery List').click();
    await modal.getByRole('button', { name: /Export Weekly Plan & Grocery List as PDF/i }).click();
    await expect(modal.getByRole('heading', { name: 'Export Plan as PDF' })).toBeVisible();
    await modal.getByLabel('Close export modal').click();

    const fitsViewport = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth
    );
    expect(fitsViewport).toBe(true);

    // Test Web Share PDF flow when navigator.canShare supports files
    await withTrackedContext(
      browser,
      testInfo,
      'share-pdf-flow',
      { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
      async (sharePage) => {
        await sharePage.goto('/');
        await sharePage.getByTitle('Export 7-Day Plan to PDF').click();
        const shareBtn = sharePage.getByRole('button', { name: 'Share PDF' });
        await expect(shareBtn).toBeVisible();
        await shareBtn.click();
        await expect(sharePage.getByText(/Shared namma-nalam-kids-meal-plan\.pdf/i)).toBeVisible();
      },
      () => {
        Object.defineProperty(window.navigator, 'canShare', {
          value: (data?: ShareData) => !!(data && data.files && data.files.length > 0),
          configurable: true,
        });
        Object.defineProperty(window.navigator, 'share', {
          value: async () => {},
          configurable: true,
        });
      }
    );
  });
});
