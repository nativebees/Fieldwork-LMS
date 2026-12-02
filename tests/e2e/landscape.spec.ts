import { expect, test } from '@playwright/test';

test('a reviewer can pause the landscape with a keyboard and keep that choice after a reload', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const pause = page.getByRole('button', { name: 'Pause landscape motion' });
  const resume = page.getByRole('button', { name: 'Resume landscape motion' });
  const movingParts = [page.locator('.landscape-tram'), page.locator('.landscape-rotor').first()];

  for (const part of movingParts) await expect(part).toHaveCSS('animation-play-state', 'running');
  await pause.focus();
  await page.keyboard.press('Space');
  await expect(resume).toBeFocused();
  for (const part of movingParts) await expect(part).toHaveCSS('animation-play-state', 'paused');
  await page.reload();
  await expect(resume).toBeVisible();
  for (const part of movingParts) await expect(part).toHaveCSS('animation-play-state', 'paused');
  await resume.click();
  for (const part of movingParts) await expect(part).toHaveCSS('animation-play-state', 'running');
});

test('the landscape responds when a reviewer changes their system motion preference @narrow', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('img', { name: /Mount San Jacinto above Palm Springs/ })).toBeVisible();
  const tram = page.locator('.landscape-tram');
  const rotor = page.locator('.landscape-rotor').first();
  const control = page.getByRole('button', { name: /landscape motion/ });
  for (const part of [tram, rotor]) {
    await expect(part).toBeVisible();
    await expect(part).toHaveCSS('animation-name', 'none');
  }
  await expect(control).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const part of [tram, rotor]) await expect(part).not.toHaveCSS('animation-name', 'none');
  await expect(control).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const part of [tram, rotor]) {
    await expect(part).toBeVisible();
    await expect(part).toHaveCSS('animation-name', 'none');
  }
  await expect(control).toHaveCount(0);
});
