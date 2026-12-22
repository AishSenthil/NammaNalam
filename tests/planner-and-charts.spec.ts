import { test, expect } from './fixtures';

test.describe('Planner, Profiles, 7-Day Digest, Charts & Recipe Modal', () => {
  test('renders branding, hides AI Expert, toggles phone frame, and checks all 5 profiles', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'நம்ம நலம்' })).toBeVisible();
    // AI Expert controls must stay hidden
    await expect(page.getByRole('button', { name: /AI Expert/i })).toHaveCount(0);

    // Toggle iPhone frame simulator on desktop viewport; verify mobile fits cleanly without horizontal overflow
    const viewportWidth = page.viewportSize()?.width ?? 1280;
    const phoneBtn = page.getByTitle('Simulate iPhone View');
    if (viewportWidth >= 768) {
      await phoneBtn.click();
      await expect(page.getByTitle('Switch to Full View')).toBeVisible();
      await page.getByTitle('Switch to Full View').click();
      await expect(phoneBtn).toBeVisible();
    } else {
      await expect(phoneBtn).toBeHidden();
      const fitsWidth = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(fitsWidth).toBe(true);
    }

    // Switch through all 5 therapeutic profiles
    const profiles = [
      { button: 'Cholesterol & Heart Care', badge: 'Cardio-Friendly' },
      { button: 'Thyroid Balance Plan', badge: 'Endocrine Support' },
      { button: 'Liver & Kidney Friendly', badge: 'Renal & Hepatic Gentle' },
      { button: 'Gut Health & Microbiome', badge: 'Microbiome Friendly' },
      { button: 'Kids & Teens Growth Plan', badge: 'Child Nutritionist Approved' },
    ];

    for (const p of profiles) {
      await page.getByRole('button', { name: p.button }).click();
      await expect(page.getByRole('heading', { name: p.button })).toBeVisible();
      await expect(page.getByText(p.badge)).toBeVisible();
    }
  });

  test('switches all 7 days with unique tips, morning/evening digest, and updates NutritionChart', async ({ page }) => {
    // Test morning digest (< 14:00)
    await page.clock.install({ time: new Date('2026-12-21T09:00:00') });
    await page.goto('/');
    await expect(page.getByText('Morning Wellness Digest')).toBeVisible();

    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const tipsSeen = new Set<string>();

    for (const day of days) {
      await page.getByRole('button', { name: day }).click();
      await expect(page.getByRole('heading', { name: `Today's Focus: ${day} Care` })).toBeVisible();
      await expect(page.getByRole('heading', { name: `${day}'s Therapeutic Meal Schedule` })).toBeVisible();

      const tipText = await page.locator(`text=${day}'s Unique Tip:`).locator('..').innerText();
      tipsSeen.add(tipText);
    }

    expect(tipsSeen.size).toBe(7);

    // NutritionChart shows total daily energy and Recharts SVG bars
    await expect(page.getByRole('heading', { name: 'Nutritional Breakdown & Macros' })).toBeVisible();
    await expect(page.getByText(/Total Daily Energy: \d+ kcal/)).toBeVisible();
    await expect(page.locator('.recharts-responsive-container')).toHaveCount(2);

    // Test evening digest (>= 14:00)
    await page.clock.install({ time: new Date('2026-12-21T19:00:00') });
    await page.reload();
    await expect(page.getByText('Evening Recovery Digest')).toBeVisible();
  });

  test('opens RecipeModal from MealCard and verifies details without AI button', async ({ page }) => {
    await page.goto('/');

    // Click first meal card (Breakfast)
    await page.locator('h3:has-text("Ragi")').first().click();

    await expect(page.getByText('Health & Therapeutic Benefit')).toBeVisible();
    await expect(page.getByText('Ingredients Needed')).toBeVisible();
    await expect(page.getByText('Step-by-Step Preparation')).toBeVisible();
    await expect(page.getByRole('button', { name: /Ask AI Nutritionist/i })).toHaveCount(0);

    // Close RecipeModal
    await page.locator('div.fixed button').first().click();
    await expect(page.getByText('Step-by-Step Preparation')).toHaveCount(0);
  });
});
