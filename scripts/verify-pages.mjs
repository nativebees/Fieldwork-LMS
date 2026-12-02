// Run from the project root after npm ci, npm run build and npx playwright install chromium.
// node scripts/verify-pages.mjs                       # Temporary local preview
// node scripts/verify-pages.mjs <full Pages URL>      # Existing deployment
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';

const prefix = '/Fieldwork-LMS/';
const loopbackHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
let server;
let browser;

try {
  let target = process.argv[2];
  if (!target) {
    assert.ok(existsSync('dist/index.html'), 'Run npm run build from the project root first.');
    server = await preview({
      configFile: false,
      base: prefix,
      appType: 'mpa',
      preview: { host: '127.0.0.1', port: 0 },
    });
    target = new URL(prefix, `http://127.0.0.1:${server.httpServer.address().port}`).href;
  }
  const base = new URL(target);
  const allowedProtocol = base.protocol === 'https:' || (base.protocol === 'http:' && loopbackHosts.has(base.hostname));
  assert.ok(allowedProtocol, 'Pass the HTTPS deployment URL or an HTTP loopback URL.');
  assert.equal(base.pathname, prefix, 'Use the deployed prefix including the trailing slash.');
  assert.ok(!base.search && !base.hash, 'Start with the site URL before any query or hash.');

  browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  // A release check should not be counted as a reviewer visiting the application.
  await page.addInitScript(() => Object.defineProperty(navigator, 'doNotTrack', { value: '1' }));
  const failures = [];
  const assets = new Set();
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('requestfailed', (request) => failures.push(`${request.url()} — ${request.failure()?.errorText}`));
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.origin !== base.origin) return;
    if (response.status() >= 400) failures.push(`${response.status()} ${url.pathname}`);
    if (['script', 'stylesheet', 'font', 'image'].includes(response.request().resourceType())) assets.add(url.pathname);
  });

  const home = await page.goto(base.href);
  assert.ok(home?.ok(), `Home page returned ${home?.status()}`);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Field overview');
  const cover = page.locator('.field-cover-art');
  await cover.evaluate((img) => img.decode());
  assert.ok(await cover.evaluate((img) => img.naturalWidth > 0), 'Cover illustration should decode.');
  for (const family of ['Newsreader Variable', 'Instrument Sans Variable', 'IBM Plex Mono']) {
    const faces = await page.evaluate(async (family) => (await document.fonts.load(`16px "${family}"`)).length, family);
    assert.ok(faces > 0, `Expected the bundled font ${family} to load.`);
  }

  await page.getByTestId('start-guide').click();
  const csm = page.getByTestId('profile-switch').getByRole('radio', { name: /Experienced CSM/ });
  await csm.check();
  await page.getByTestId('nav-home').click();
  await page.getByRole('link', { name: 'View worked example' }).click();
  await expect(page).toHaveURL(new URL('?example=worked#/review', base).href);
  await expect(page.getByTestId('review-changes')).toContainText('Check claims before handoff');
  await page.reload();
  await expect(page.getByRole('complementary', { name: 'Worked example' })).toBeVisible();
  await expect(page.getByTestId('review-initial')).toContainText('piloted with one campaign team');

  await page.getByRole('link', { name: 'Return to my workspace' }).click();
  await expect(page).toHaveURL(new URL('#/', base).href);
  await page.getByTestId('nav-account').click();
  await expect(csm).toBeChecked();
  await page.getByTestId('nav-review').click();
  await expect(page.getByTestId('review-initial')).not.toContainText('piloted with one campaign team');

  const deepLink = new URL('#/preview/lesson-2', base);
  await page.goto(deepLink.href);
  await expect(page.getByTestId('preview-lesson-title')).toHaveText('Map a reviewable workflow');
  await page.reload();
  await expect(page).toHaveURL(deepLink.href);
  await expect(page.getByTestId('preview-lesson-title')).toHaveText('Map a reviewable workflow');

  for (const path of assets) assert.ok(path.startsWith(base.pathname), `Unexpected root-relative asset: ${path}`);
  for (const extension of ['.js', '.css', '.woff2', 'field-atlas.webp']) {
    assert.ok(
      [...assets].some((path) => path.endsWith(extension)),
      `Missing network response for ${extension}`,
    );
  }
  assert.deepEqual(failures, [], 'Browser errors or failed requests');
  console.log(`Passed ${base.href} — ${assets.size} scoped assets, worked example, restored workspace and deep-link reload.`);
} finally {
  await Promise.all([browser?.close(), server?.close()]);
}
