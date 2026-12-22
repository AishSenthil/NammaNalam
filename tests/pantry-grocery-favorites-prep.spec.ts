import { test, expect } from './fixtures';

test.describe('Pantry Search, Grocery List, Favorites, Batch Prep & Storage Resilience', () => {
  test('searches pantry by ingredient, Tamil name, tag, handles empty/no-match, and opens recipe', async ({ page }) => {
    await page.goto('/');

    await page.getByTitle('Search Ingredients in Pantry').click();
    await expect(page.getByRole('heading', { name: 'Pantry & Ingredient Search' })).toBeVisible();
    await expect(page.getByText(/100-recipe Master Bank/)).toBeVisible();

    const input = page.getByPlaceholder('Search ingredient or dish name...');
    await input.fill('nonexistentingredientxyz');
    await expect(page.getByText(/No matching recipes found/)).toBeVisible();

    // Search by tag
    await input.fill('Probiotic');
    const modal = page.locator('div.fixed');
    await expect(modal.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney', exact: true })).toBeVisible();

    // Search by Tamil name & open recipe
    await input.fill('குட்டி நெய் இட்லி');
    await modal.getByRole('button', { name: 'View', exact: true }).first().click();
    await expect(page.getByText('Step-by-Step Preparation')).toBeVisible();

    // Reopen and close via X
    await modal.locator('button').first().click();
    await page.getByTitle('Search Ingredients in Pantry').click();
    await modal.locator('button').first().click();
  });

  test('opens Grocery List, toggles items checked/unchecked, and closes', async ({ page }) => {
    await page.goto('/');

    await page.getByTitle('Weekly Grocery List').click();
    await expect(page.getByRole('heading', { name: 'Weekly Grocery List' })).toBeVisible();

    const firstItem = page.locator('div.fixed div.cursor-pointer').first();
    await firstItem.click();
    await expect(firstItem).toHaveClass(/line-through/);

    await firstItem.click();
    await expect(firstItem).not.toHaveClass(/line-through/);

    await page.locator('div.fixed button').first().click();
    await expect(page.getByRole('heading', { name: 'Weekly Grocery List' })).toHaveCount(0);
  });

  test('manages Favorites empty state, add/persist, view recipe, and remove', async ({ page }) => {
    await page.goto('/');
    const modal = page.locator('div.fixed');

    // Empty state
    await page.getByTitle('Saved Recipes').click();
    await expect(modal.getByText(/No saved recipes yet/)).toBeVisible();
    await modal.locator('button').first().click();

    // Save two meals (including a swapped Master Bank meal)
    await page.getByTitle('Save to favorites').first().click();
    await page.getByTitle('Swap this meal').nth(2).click();
    await modal.getByRole('heading', { name: 'Moong Dal Khichdi with Jeera', exact: true }).click();
    await page.getByTitle('Save to favorites').nth(2).click();

    // Reload to check localStorage persistence
    await page.reload();
    await expect(page.getByTitle('Saved Recipes').locator('span')).toHaveText('2');

    // Open Favorites, open saved Dinner recipe, then reopen and remove items
    await page.getByTitle('Saved Recipes').click();
    await expect(modal.getByText('2 recipes bookmarked')).toBeVisible();

    await modal.getByRole('heading', { name: 'Moong Dal Khichdi with Jeera', exact: true }).click();
    await expect(page.getByText('Step-by-Step Preparation')).toBeVisible();
    await modal.locator('button').first().click();

    await page.getByTitle('Saved Recipes').click();
    await modal.getByTitle('Remove from saved').first().click();
    await expect(modal.getByText('1 recipes bookmarked')).toBeVisible();
    await modal.getByTitle('Remove from saved').first().click();
    await expect(modal.getByText(/No saved recipes yet/)).toBeVisible();
  });

  test('opens and closes Batch Prep guide', async ({ page }) => {
    await page.goto('/');

    await page.getByTitle('Meal Prep & Batch Cooking Guide').click();
    await expect(page.getByRole('heading', { name: 'Meal Prep & Batch Cooking' })).toBeVisible();
    await expect(page.getByText('Weekend Lentil & Dal Pre-Soaking')).toBeVisible();
    await expect(page.getByText('Batch Spice Powders & Podi')).toBeVisible();

    await page.locator('div.fixed button').first().click();
    await expect(page.getByRole('heading', { name: 'Meal Prep & Batch Cooking' })).toHaveCount(0);
  });

  test('recovers gracefully when localStorage has invalid JSON or throws QuotaExceededError', async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.setItem('swasthya_meal_overrides', '{bad-json');
      window.localStorage.setItem('swasthya_favorites', '{bad-json');
      const origSetItem = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key: string, value: string) {
        if (key.startsWith('swasthya_')) {
          throw new Error('QuotaExceededError');
        }
        return origSetItem.call(this, key, value);
      };
    });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'நம்ம நலம்' })).toBeVisible();

    // Trigger both setItem catch blocks via favorite toggle and meal swap
    await page.getByTitle('Save to favorites').first().click();
    await page.getByTitle('Swap this meal').first().click();
    await page.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney' }).click();
    await expect(page.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney' })).toBeVisible();
  });
});
