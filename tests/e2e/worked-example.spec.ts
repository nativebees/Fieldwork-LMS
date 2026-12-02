import { expect, test } from '@playwright/test';

test('a reviewer can inspect a worked example and return to their own unchanged practice', async ({ page }) => {
  await page.goto('/#/account');
  await page
    .getByTestId('profile-switch')
    .getByRole('radio', { name: /Experienced CSM/ })
    .click();
  await page.getByTestId('nav-home').click();
  await page.getByRole('link', { name: 'View worked example' }).click();
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toBeVisible();
  await expect(page.getByTestId('review-changes')).toContainText('Check claims before handoff');
  await expect(page.getByTestId('review-initial')).toContainText('piloted with one campaign team');
  await page.getByTestId('nav-studio').click();
  await expect(page.getByTestId('constraint-banner')).toBeVisible();
  await page.getByRole('link', { name: 'Return to my workspace' }).click();
  await page.getByTestId('nav-account').click();
  await expect(page.getByTestId('profile-switch').getByRole('radio', { name: /Experienced CSM/ })).toBeChecked();
  await page.getByTestId('nav-review').click();
  await expect(page.getByTestId('review-initial')).not.toContainText('piloted with one campaign team');
});
