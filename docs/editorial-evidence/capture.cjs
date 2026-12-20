const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PW_MODULE || 'playwright');
const base = 'http://127.0.0.1:4173';
const output = __dirname;

async function capture() {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const inventory = {};
    const stage = process.argv[2] || 'after';
    if (stage !== 'after') {
      await page.route('https://www.google.com/maps/embed?**', route => route.fulfill({ body: '' }));
    }
    for (const route of stage === 'type' ? [] : ['index', 'services']) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`${base}/${route}.html`);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].filter(image => image.getAttribute('src')).map(image => {
          image.loading = 'eager';
          return image.decode();
        }));
      });
      if (stage === 'after') {
        const map = page.locator('#footer-map iframe');
        await map.scrollIntoViewIfNeeded();
        await map.contentFrame().locator('body').waitFor({ timeout: 10000 });
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await page.screenshot({ path: path.join(output, `${stage}-${route}.png`), fullPage: true });
      inventory[route] = await page.evaluate(() => Object.fromEntries(
        ['h1,h2,h3', 'p,li,blockquote,label,option', 'a[href]', '[id]'].map(selector => [
          selector, [...document.querySelectorAll(selector)].map(element =>
            selector === '[id]' ? element.id : selector === 'a[href]' ?
              element.getAttribute('href') : element.textContent.trim().replace(/\s+/g, ' '))
        ])
      ));
      if (stage === 'after') {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.screenshot({ path: path.join(output, `mobile-${route}.png`), fullPage: true });
      }
    }
    if (stage !== 'type') {
      fs.writeFileSync(path.join(process.env.TEMP, `securify-${stage}-inventory.json`), JSON.stringify(inventory));
    }
    if (stage === 'type') {
      await page.goto(`${base}/index.html`);
      for (const [name, style] of [
        ['manrope', 'font-family:Manrope;font-weight:750;letter-spacing:-.04em'],
        ['sora', 'font-family:Sora;font-weight:650;letter-spacing:-.055em'],
        ['system', 'font-family:system-ui;font-weight:780;letter-spacing:-.05em']
      ]) {
        await page.locator('.hero h1').evaluate((heading, css) => { heading.style.cssText = css; }, style);
        await page.evaluate(() => document.fonts.ready);
        await page.locator('.hero').screenshot({ path: path.join(process.env.TEMP, `securify-${name}.png`) });
      }
      for (const [route, width, height] of [['index', 1440, 1050], ['services', 1440, 1050], ['index', 390, 1250]]) {
        await page.setViewportSize({ width, height });
        await page.goto(`${base}/${route}.html`);
        await page.screenshot({ path: path.join(process.env.TEMP, `securify-fold-${route}-${width}.png`) });
      }
    }
    if (stage === 'before') {
      const files = fs.readdirSync('assets/images').filter(file => /\.(jpg|webp|svg)$/.test(file));
      await page.setViewportSize({ width: 1000, height: 900 });
      await page.setContent('<style>body{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#eee;font:14px Arial}figure{margin:0}img{width:100%;height:138px;object-fit:contain}</style>' +
        files.map(file => `<figure><img src="${base}/assets/images/${file}"><figcaption>${file}</figcaption></figure>`).join(''));
      await page.screenshot({ path: path.join(process.env.TEMP, 'securify-assets.png'), fullPage: true });
    }
  } finally {
    await browser.close();
  }
}

capture().catch(error => { console.error(error); process.exitCode = 1; });
