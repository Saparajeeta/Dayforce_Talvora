import { test, expect } from '@playwright/test';

test('backend evidence, human approval and calendar draft end-to-end', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open recruiting lab →' }).click();
  await expect(
    page.getByRole('heading', { name: 'One workflow. Inspectable at every step.' }),
  ).toBeVisible();
  await page.getByLabel('Test scenario').selectOption('1');
  await page.getByLabel('Fictitious candidate name').fill('Jordan Browser Synthetic');
  await page
    .getByRole('checkbox', {
      name: "I confirm this is fictitious test data, not a real person's resume.",
    })
    .check();
  await page.getByRole('button', { name: 'Capture & screen evidence' }).click();
  await expect(page.getByRole('heading', { name: 'Jordan Browser Synthetic' })).toBeVisible();
  await expect(page.getByText('FAIL', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Find shared 45-minute slot' })).toBeDisabled();
  await page
    .getByLabel('Recruiter reasoning')
    .fill('Below minimum experience noted; human chooses an interview to clarify relevant work.');
  await page
    .getByRole('checkbox', {
      name: 'I explicitly approve this synthetic application for interview planning.',
    })
    .check();
  await page.getByRole('button', { name: 'Record human decision' }).click();
  await expect(page.getByText('Interview planning approved by local demo recruiter')).toBeVisible();
  await expect(page.getByText('FAIL', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Find shared 45-minute slot' }).click();
  await expect(page.getByText('PROPOSED — NOT BOOKED', { exact: true })).toBeVisible();
  await page
    .getByLabel('Calendar approval note')
    .fill('I reviewed this date and timezone and approve a tentative local draft only.');
  await page.getByRole('button', { name: 'Approve exact calendar draft' }).click();
  await expect(page.getByText('APPROVED DRAFT — NOT BOOKED', { exact: true })).toBeVisible();
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: 'Download tentative calendar (.ics)' }).click(),
  ]);
  expect(download.suggestedFilename()).toBe('talvora-interview-draft.ics');
  await expect(
    page.locator('.lab-trace summary').filter({ hasText: 'CALENDAR_DRAFT_APPROVED' }),
  ).toBeVisible();
});

test('model configuration failure does not become fabricated AI output', async ({
  page,
  request,
}) => {
  const config = await (await request.get('/api/v1/challenge/config')).json();
  test.skip(
    config.model.configured,
    'This offline contract test must not spend real provider credits.',
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Open recruiting lab →' }).click();
  await page
    .getByRole('checkbox', {
      name: "I confirm this is fictitious test data, not a real person's resume.",
    })
    .check();
  await page.getByRole('button', { name: 'Capture & screen evidence' }).click();
  await expect(page.getByRole('heading', { name: 'Alex Morgan', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Generate evidence summary' }).click();
  await expect(page.getByRole('alert')).toContainText('MODEL_NOT_CONFIGURED');
  await expect(page.getByRole('button', { name: 'Generate evidence summary' })).toBeVisible();
  await expect(page.getByText('FAILED', { exact: true })).toBeVisible();
});
