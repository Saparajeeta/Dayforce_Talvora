import { test, expect } from '@playwright/test';
test('candidate review, persistence, and draft interview workflow', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await expect(page.getByRole('heading', { name: 'A clearer view of your hiring.' })).toBeVisible();
  await page.getByRole('button', { name: 'View candidates', exact: true }).click();
  await page.getByRole('button', { name: 'Add candidate', exact: true }).click();
  await page.getByLabel('Full name').fill('Alex Morgan');
  await page.getByRole('button', { name: 'Add to intake' }).click();
  await page.getByPlaceholder('Search candidates or roles...').fill('Alex Morgan');
  await page.getByRole('row').filter({ hasText: 'Alex Morgan' }).click();
  await expect(page.getByRole('button', { name: 'Mark human review complete' })).toBeDisabled();
  await page
    .getByLabel('Review note')
    .fill('Synthetic review completed; missing evidence acknowledged.');
  await page.getByRole('button', { name: 'Mark human review complete' }).click();
  await page.getByLabel('Human-controlled stage').selectOption('Interview');
  await page.getByRole('button', { name: 'Close profile' }).click();
  await page.reload();
  await page.getByRole('button', { name: 'View candidates', exact: true }).click();
  await page.getByPlaceholder('Search candidates or roles...').fill('Alex Morgan');
  await expect(page.getByRole('row').filter({ hasText: 'Alex Morgan' })).toContainText('Reviewed');
  await page.getByRole('button', { name: 'Interviews', exact: true }).click();
  await page.getByRole('button', { name: 'Plan interview' }).click();
  await page.getByLabel('Candidate', { exact: true }).selectOption({ label: 'Alex Morgan' });
  await page.getByRole('button', { name: 'Save interview draft' }).click();
  await expect(page.getByRole('heading', { name: 'Alex Morgan' })).toBeVisible();
  await expect(page.getByText('Draft · not booked').first()).toBeVisible();
});
test('vacancy creation and mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('http://localhost:5173');
  await page.getByRole('button', { name: 'Create job', exact: true }).click();
  await page.getByLabel('Job title').fill('Research Lead');
  await page.getByLabel('Location').fill('Remote');
  await page.getByRole('button', { name: 'Save draft vacancy' }).click();
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  await page.getByRole('button', { name: 'Jobs', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Research Lead' })).toBeVisible();
});

test('business case distinguishes capacity from profit and handles zero adoption', async ({
  page,
}) => {
  await page.goto('http://localhost:5173');
  await page.getByRole('button', { name: 'Business impact', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Not yet cash-profitable' })).toBeVisible();
  await expect(page.getByText('-₹96,000', { exact: true })).toBeVisible();
  await page.getByLabel('Effective adoption').fill('0');
  await expect(page.getByText('-₹4,20,000', { exact: true })).toBeVisible();
  await expect(page.getByText('N/A — no capacity value')).toBeVisible();
});

test('dialog traps focus, closes with Escape and restores trigger focus', async ({ page }) => {
  await page.goto('http://localhost:5173');
  const trigger = page.getByRole('button', { name: 'Create job', exact: true });
  await trigger.click();
  await expect(page.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('button', { name: 'Save draft vacancy' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('reset removes notes as well as workspace records', async ({ page }) => {
  await page.goto('http://localhost:5173');
  await page.evaluate(() => {
    localStorage.setItem('talvora-note-1', 'old note');
    localStorage.setItem('unrelated-app', 'keep');
  });
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByRole('button', { name: 'Reset data', exact: true }).click();
  await page
    .getByRole('button', { name: 'Restore demo data', exact: true })
    .click({ noWaitAfter: true });
  await expect(page.getByRole('heading', { name: 'A clearer view of your hiring.' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('talvora-note-1'))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem('unrelated-app'))).toBe('keep');
});
