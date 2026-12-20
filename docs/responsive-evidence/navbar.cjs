const assert = require('node:assert/strict');
const { chromium } = require(process.env.PW_MODULE || 'playwright');

const base = 'http://127.0.0.1:4173';
const labels = ['Home', 'Services', 'Founder', 'Reviews', 'FAQ', 'Contact'];
const idleClass = '.site-header.is-idle-hidden';
const swapSelector = '.nav-swap-visual[data-letters]';

async function prepare(page, route) {
  page.setDefaultTimeout(8000);
  await page.route('https://www.google.com/maps/embed?**', map => map.fulfill({ body: '' }));
  await page.goto(`${base}/${route}.html`);
  await page.evaluate(() => document.fonts.ready);
}

async function center(locator) {
  const { x, y, width, height } = await locator.boundingBox();
  return [x + width / 2, y + height / 2];
}

async function desktop(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await prepare(page, route);
    const nav = page.getByRole('navigation', { name: 'Primary' });
    const links = nav.locator('.nav-link');
    const heroPosition = () => page.locator('.hero').evaluate(hero => scrollY + hero.getBoundingClientRect().top);
    const positions = () => links.evaluateAll(items => items.map(item => {
      const { x, width, height } = item.getBoundingClientRect();
      return [x, width, height];
    }));
    const stablePositions = await positions();
    const originalHeroPosition = await heroPosition();
    assert.deepEqual(await links.allTextContents(), labels);

    for (const label of ['Home', 'Services', 'Founder', 'Founder']) {
      await page.mouse.move(2, 2);
      const link = nav.getByRole('link', { name: label, exact: true });
      await link.hover();
      const visual = link.locator(swapSelector);
      await visual.waitFor({ state: 'attached' });
      assert.notEqual(await visual.getAttribute('data-letters'), label);
      assert.match(await link.ariaSnapshot(), new RegExp(`link "${label}"`));
      assert.deepEqual(await positions(), stablePositions);
      assert.equal(await page.locator(swapSelector).count(), 1);
    }
    await page.locator(swapSelector).waitFor({ state: 'detached' });
    assert.deepEqual(await links.allTextContents(), labels);

    await page.mouse.move(720, 650);
    for (const distance of [120, 440, -90]) {
      await page.mouse.wheel(0, distance);
      await page.waitForTimeout(240);
      assert.equal(await page.locator(idleClass).count(), 0);
    }
    await page.waitForTimeout(1750);
    assert.equal(await page.locator(idleClass).count(), 0);
    await page.locator(idleClass).waitFor();
    assert.equal(await page.locator(idleClass).evaluate(header => getComputedStyle(header).pointerEvents), 'none');
    assert.equal(await heroPosition(), originalHeroPosition);

    await page.mouse.wheel(0, -180);
    await page.locator(idleClass).waitFor({ state: 'detached' });
    await page.waitForFunction(() => {
      const header = document.querySelector('.site-header');
      return scrollY > 80 && header.getBoundingClientRect().top >= -1;
    });
    await page.mouse.move(...await center(nav.getByRole('link', { name: 'Contact', exact: true })));
    await page.waitForTimeout(2700);
    assert.equal(await page.locator(idleClass).count(), 0);
    assert.ok(await page.evaluate(() => scrollY > 80));
    await page.mouse.move(720, 650);
    await page.locator(idleClass).waitFor();

    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => document.activeElement.closest('.site-header'));
    await page.locator(idleClass).waitFor({ state: 'detached' });
    await page.keyboard.press('Tab');
    await page.locator(swapSelector).waitFor({ state: 'attached' });
    await page.waitForTimeout(2700);
    assert.equal(await page.locator(idleClass).count(), 0);

    const contact = nav.getByRole('link', { name: 'Contact', exact: true });
    await page.evaluate(() => {
      window.anchorScrollPositions = new Set();
      window.addEventListener('scroll', () => window.anchorScrollPositions.add(scrollY), { passive: true });
    });
    await page.mouse.click(...await center(contact));
    await page.waitForURL(url => url.hash === '#contact');
    await page.waitForFunction(() => {
      const top = document.querySelector('#contact').getBoundingClientRect().top;
      const header = document.querySelector('.site-header').offsetHeight;
      return top >= header - 1 && top <= header + 25;
    });
    assert.ok(await page.evaluate(() => window.anchorScrollPositions.size > 3));
    await page.goBack();
    assert.equal(new URL(page.url()).hash, '');
    await page.goForward();
    assert.equal(new URL(page.url()).hash, '#contact');
    await page.evaluate(() => window.scrollTo({ top: 40, behavior: 'instant' }));
    await page.mouse.move(720, 650);
    await page.waitForTimeout(2700);
    assert.equal(await page.locator(idleClass).count(), 0);
    console.log(`${route} desktop: stable letter swaps, accessible names, slow/fast scroll, idle, hover, keyboard recovery and focus, anchors and history`);
  } finally {
    await page.close();
  }
}

async function mobile(browser, route) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  try {
    const page = await context.newPage();
    await prepare(page, route);
    const client = await context.newCDPSession(page);
    const touch = (type, y) => client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: y === undefined ? [] : [{ x: 180, y }]
    });
    await touch('touchStart', 640);
    for (const y of [580, 500, 430, 360, 290]) {
      await touch('touchMove', y);
      await page.waitForTimeout(35);
    }
    await touch('touchEnd');
    await page.waitForFunction(() => scrollY > 80);
    await page.locator(idleClass).waitFor();
    await page.evaluate(() => window.scrollBy({ top: 75, behavior: 'instant' }));
    await page.locator(idleClass).waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.querySelector('.site-header').getBoundingClientRect().top >= -1);
    const toggle = page.getByRole('button', { name: 'Open menu' });
    await page.touchscreen.tap(...await center(toggle));
    await page.waitForTimeout(2700);
    assert.equal(await page.locator(idleClass).count(), 0);
    assert.equal(await page.locator(swapSelector).count(), 0);
    const nav = page.getByRole('navigation', { name: 'Primary' });
    await nav.getByRole('link', { name: 'Contact', exact: true }).tap();
    await page.waitForURL(url => url.hash === '#contact');
    assert.equal(await page.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded'), 'false');
    await page.getByRole('button', { name: 'Open menu' }).tap();
    await page.setViewportSize({ width: 1024, height: 844 });
    assert.equal(await page.locator('.menu-toggle').getAttribute('aria-expanded'), 'false');
    console.log(`${route} mobile: touch scroll, idle and reveal, menu hold, one-tap navigation and resize`);
  } finally {
    await context.close();
  }
}

async function reducedMotion(browser, route) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  try {
    await prepare(page, route);
    const header = page.getByRole('banner');
    const founder = header.getByRole('link', { name: 'Founder', exact: true });
    await founder.hover();
    assert.equal(await page.locator(swapSelector).count(), 0);
    assert.equal(await header.evaluate(el => getComputedStyle(el).transitionProperty), 'none');
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
    await founder.click();
    await page.waitForURL(url => url.hash === '#about');
    await page.waitForFunction(() => {
      const target = document.querySelector('#about').getBoundingClientRect().top;
      return target >= 68 && target < 100;
    });
    await page.mouse.move(700, 700);
    await page.locator(idleClass).waitFor();
    assert.equal(await header.evaluate(el => getComputedStyle(el).transform), 'none');
    console.log(`${route} reduced motion: stable text, instant anchor and visibility changes`);
  } finally {
    await page.close();
  }
}

async function run() {
  const browser = await chromium.launch();
  try {
    for (const route of ['index', 'services']) {
      await desktop(browser, route);
      await mobile(browser, route);
      await reducedMotion(browser, route);
    }
  } finally {
    await browser.close();
  }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
