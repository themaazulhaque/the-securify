const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW_MODULE || 'playwright');

const base = 'http://127.0.0.1:4173';
const key = 'thesecurify-reviews-v1';
const avatar = 'assets/images/review-alex.webp';
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920];
const recipe = { name: 'Browser QA', email: 'review.qa@gmail.com', description: '<img src=x onerror=alert(1)> is displayed as text in this review.' };

async function fill(page, values = recipe) {
  for (const [field, value] of Object.entries(values)) await page.locator(`#review-${field}`).fill(value);
}

async function run() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.route('https://www.google.com/maps/embed?**', route => route.fulfill({ body: '' }));
    await page.goto(`${base}/services.html`);
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Reviews' }).click();
    await page.waitForURL('**/index.html#reviews');
    const dialog = page.getByRole('dialog');
    const open = page.getByRole('button', { name: 'Write a Review' });
    const cards = page.locator('#review-list .review-card');
    assert.equal(await cards.count(), 3);
    assert.equal(await dialog.isVisible(), false);
    assert.deepEqual(await cards.locator('h3').allTextContents(), ['Alex Morgan', 'Sarah Mitchell', 'Daniel Reed']);
    await page.locator('#review-list img').evaluateAll(images => Promise.all(images.map(image => {
      image.loading = 'eager';
      return image.decode();
    })));

    for (const width of widths) {
      await page.setViewportSize({ width, height: width <= 430 ? 668 : 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      await open.click();
      const bounds = await page.locator('.review-modal-panel').boundingBox();
      assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width + 1);
      assert.ok(bounds.y + bounds.height <= page.viewportSize().height + 1);
      assert.equal(await page.locator('#review-name').evaluate(field => field === document.activeElement), true);
      assert.equal(await page.locator('.review-modal-panel').evaluate(panel => panel.scrollWidth <= panel.clientWidth), true);
      await page.getByRole('button', { name: 'Close review form' }).click();
      await dialog.waitFor({ state: 'hidden' });
    }

    await open.click();
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    await page.waitForFunction(() => document.activeElement.matches('[data-review-open]'));
    await open.click();
    await page.mouse.click(2, 2);
    await dialog.waitFor({ state: 'hidden' });

    await open.click();
    await page.getByRole('button', { name: 'Submit Review' }).click();
    assert.equal(await page.locator('#review-name').getAttribute('aria-invalid'), 'true');
    await fill(page, { ...recipe, email: 'invalid-email' });
    await page.getByRole('button', { name: 'Submit Review' }).click();
    assert.equal(await page.locator('#review-email').getAttribute('aria-invalid'), 'true');
    await fill(page);
    const photo = page.locator('#review-photo');
    await photo.setInputFiles({ name: 'large.jpg', mimeType: 'image/jpeg', buffer: Buffer.alloc(2 * 1024 * 1024 + 1) });
    await page.getByText('Choose an image that is 2 MB or smaller.').waitFor();
    await photo.setInputFiles({ name: 'text.txt', mimeType: 'text/plain', buffer: Buffer.from('invalid') });
    await page.getByText('Choose a JPG, PNG or WebP image.').waitFor();
    await photo.setInputFiles(avatar);
    await page.locator('#review-photo-image').waitFor();
    await page.getByRole('button', { name: 'Remove image' }).click();
    await page.locator('#review-photo-preview').waitFor({ state: 'hidden' });
    await page.locator('#review-email-public').check();
    await page.getByRole('button', { name: 'Submit Review' }).click();
    await page.getByText('Saved in this browser as pending. Your review is visible only here.').waitFor();
    const records = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(records.length, 1);
    assert.equal(records[0].status, 'pending');
    assert.equal(records[0].profileImage, null);
    assert.equal(records[0].showEmail, true);
    await fill(page);
    await page.getByRole('button', { name: 'Submit Review' }).click();
    await page.getByText('This review is already saved in this browser.').waitFor();
    await page.reload();
    await page.locator('#review-local summary').click();
    assert.equal(await page.locator('#review-local-list .review-text').textContent(), recipe.description);
    assert.equal(await page.locator('#review-local-list img').count(), 0);
    assert.equal(await page.locator('#review-local-list .review-email').textContent(), 'r•••@gmail.com');
    assert.equal(await cards.count(), 3);
    assert.deepEqual(errors, []);
    console.log('Passed nine viewport widths, photo preview and removal, file validation, three close paths, cross-page Reviews navigation, local persistence, duplicate detection, safe text, and email masking.');

    const connected = await browser.newPage({ reducedMotion: 'reduce' });
    await connected.addInitScript(() => { window.TS_REVIEW_ENDPOINT = '/review-test-endpoint'; });
    await connected.route('https://www.google.com/maps/embed?**', route => route.fulfill({ body: '' }));
    const received = [];
    await connected.route('**/review-test-endpoint', route => {
      received.push(route.request().postData());
      return route.fulfill({ status: 200 });
    });
    await connected.goto(`${base}/index.html#reviews`);
    await connected.getByRole('button', { name: 'Write a Review' }).click();
    await fill(connected);
    await connected.locator('#review-consent').check();
    await connected.locator('#review-submit').evaluate(button => { button.click(); button.click(); });
    await connected.getByText('Your review was sent for approval.').waitFor();
    assert.equal(received.length, 1);
    assert.match(received[0], /name="consent"\r\n\r\ntrue/);
    assert.match(received[0], /name="showEmail"\r\n\r\nfalse/);
    console.log('Passed the configured-endpoint contract against a local fixture, including double-submit suppression.');
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
