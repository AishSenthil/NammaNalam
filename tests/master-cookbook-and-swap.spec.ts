import { test, expect } from './fixtures';

test.describe('Master Recipe Bank (100 Recipes) & Meal Swap', () => {
  test('browses all 5 categories (20 recipes each), searches, and opens a recipe', async ({ page }) => {
    await page.goto('/');

    await page.getByTitle('Master Recipe Bank (100 Recipes)').click();
    const modal = page.locator('div.fixed');
    await expect(modal.getByRole('heading', { name: 'Tamil Nadu Master Recipe Bank' })).toBeVisible();
    await expect(modal.getByText('100 authentic South Indian recipes across 5 categories')).toBeVisible();

    // Ensure category tabs and health filter tags bars are never collapsed behind the header
    const tabsBox = await modal.getByTestId('cookbook-tabs').boundingBox();
    expect(tabsBox).not.toBeNull();
    expect(tabsBox!.height).toBeGreaterThanOrEqual(36);

    const healthTagsBox = await modal.getByTestId('cookbook-health-tags').boundingBox();
    expect(healthTagsBox).not.toBeNull();
    expect(healthTagsBox!.height).toBeGreaterThanOrEqual(28);

    // Default tab shows all 100 recipes
    await expect(modal.getByText('Showing 100 of 100 recipes')).toBeVisible();
    await expect(modal.getByRole('button', { name: 'View Recipe', exact: true })).toHaveCount(100);

    // Filter by health category tags
    await modal.getByRole('button', { name: 'Heart & Cholesterol', exact: true }).click();
    await expect(modal.getByText('Showing 28 of 100 recipes')).toBeVisible();
    await modal.getByRole('button', { name: 'Thyroid Balance', exact: true }).click();
    await expect(modal.getByText('Showing 18 of 100 recipes')).toBeVisible();
    await modal.getByRole('button', { name: 'Liver & Kidney', exact: true }).click();
    await expect(modal.getByText('Showing 21 of 100 recipes')).toBeVisible();
    await modal.getByRole('button', { name: 'Gut & Probiotic', exact: true }).click();
    await expect(modal.getByText('Showing 29 of 100 recipes')).toBeVisible();
    await modal.getByRole('button', { name: 'All Health Goals', exact: true }).click();
    await expect(modal.getByText('Showing 100 of 100 recipes')).toBeVisible();

    const tabs = [
      { label: /All Recipes \(100\)/, sample: 'Mini Ghee Idli with Mild Chutney', count: 100 },
      { label: /Breakfast \(20\)/, sample: 'Mini Ghee Idli with Mild Chutney', count: 20 },
      { label: /Kuzhambu \(20\)/, sample: 'Manathakkali Vatha Kuzhambu', count: 20 },
      { label: /Poriyal & Kootu \(20\)/, sample: 'Carrot Poriyal with Fresh Coconut', count: 20 },
      { label: /Dinner \(20\)/, sample: 'Moong Dal Khichdi with Jeera', count: 20 },
      { label: /Snacks & Drinks \(20\)/, sample: 'Ragi Malt with Karupatti', count: 20 },
    ];

    for (const tab of tabs) {
      await modal.getByRole('button', { name: tab.label }).click();
      await expect(modal.getByRole('heading', { name: tab.sample, exact: true })).toBeVisible();
      await expect(modal.getByRole('button', { name: 'View Recipe', exact: true })).toHaveCount(tab.count);
    }

    // Search by ingredient, clear search, empty state, and Tamil name
    const searchInput = modal.getByPlaceholder('Search recipe, Tamil name, or ingredient...');
    await searchInput.fill('Karupatti');
    await expect(modal.getByRole('heading', { name: 'Ragi Malt with Karupatti', exact: true })).toBeVisible();
    await modal.getByLabel('Clear search').click();
    await expect(modal.getByText('Showing 20 of 20 recipes')).toBeVisible();

    await searchInput.fill('zzzznonexistent');
    await expect(modal.getByText('No recipes matched "zzzznonexistent" in this category.')).toBeVisible();
    await modal.getByRole('button', { name: 'Reset filters' }).first().click();

    // Combine dish category (Breakfast) + health category (Kids & Growth) + Tamil search, then open RecipeModal
    await modal.getByRole('button', { name: /Breakfast \(20\)/ }).click();
    await modal.getByRole('button', { name: 'Kids & Growth', exact: true }).click();
    await searchInput.fill('குட்டி நெய் இட்லி');
    await expect(modal.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney', exact: true })).toBeVisible();
    await modal.getByRole('button', { name: 'View Recipe', exact: true }).first().click();

    await expect(page.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney', exact: true })).toBeVisible();
    await expect(page.getByText('Step-by-Step Preparation')).toBeVisible();
  });

  test('swaps Breakfast, Lunch, Dinner, and Snack slots with search and localStorage persistence', async ({ page }) => {
    await page.goto('/');

    const swapButtons = page.getByTitle('Swap this meal');
    const modal = page.locator('div.fixed');

    // Swap Breakfast
    await swapButtons.nth(0).click();
    await expect(modal.getByRole('heading', { name: /Swap breakfast/i })).toBeVisible();
    const filterInput = modal.getByPlaceholder('Filter breakfast alternatives...');
    await filterInput.fill('zzzznoalternative');
    await expect(modal.getByText('No other alternatives found.')).toBeVisible();

    await filterInput.fill('Mini Ghee Idli');
    await modal.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney', exact: true })).toBeVisible();

    // Swap Lunch
    await swapButtons.nth(1).click();
    await expect(modal.getByRole('heading', { name: /Swap lunch/i })).toBeVisible();
    await modal.getByRole('heading', { name: 'Manathakkali Vatha Kuzhambu', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Manathakkali Vatha Kuzhambu', exact: true })).toBeVisible();

    // Swap Dinner
    await swapButtons.nth(2).click();
    await expect(modal.getByRole('heading', { name: /Swap dinner/i })).toBeVisible();
    await modal.getByRole('heading', { name: 'Moong Dal Khichdi with Jeera', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Moong Dal Khichdi with Jeera', exact: true })).toBeVisible();

    // Swap Snack
    await swapButtons.nth(3).click();
    await expect(modal.getByRole('heading', { name: /Swap snack/i })).toBeVisible();
    await modal.getByRole('heading', { name: 'Ragi Malt with Karupatti', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Ragi Malt with Karupatti', exact: true })).toBeVisible();

    // Close modal check & persistence across reload
    await swapButtons.nth(0).click();
    await modal.locator('button').first().click();

    await page.reload();
    await expect(page.getByRole('heading', { name: 'Mini Ghee Idli with Mild Chutney', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Manathakkali Vatha Kuzhambu', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Moong Dal Khichdi with Jeera', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Ragi Malt with Karupatti', exact: true })).toBeVisible();
  });
});
