// Crawls every page at three widths: node scripts/check-site.mjs [baseUrl] [screenshotDir]
// Reports script errors, broken or external links, missing images and sideways scroll.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.argv[2] || 'http://127.0.0.1:5173';
const SHOTS = process.argv[3];
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
let problems = 0;
const report = (...m) => { problems += 1; console.log('PROBLEM', ...m); };
const seen = new Set(['/']);

for (const [name, width, height] of [['desktop', 1440, 900], ['tablet', 820, 1100], ['mobile', 375, 812]]) {
  const context = await browser.newContext({ viewport: { width, height }, hasTouch: name !== 'desktop' });
  const page = await context.newPage();
  let path = '';
  page.on('pageerror', (e) => report(name, path, e.message));
  page.on('console', (m) => { if (m.type() === 'error') report(name, path, m.text()); });
  for (path of seen) { // a Set keeps iterating over links added during the crawl
    const res = await page.goto(BASE + path, { waitUntil: 'load' });
    if (!res.ok()) report(name, path, 'status', res.status());
    if ((await page.title()).startsWith('Page not found')) report(name, path, 'shows the 404 page');
    await page.waitForTimeout(1300);
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${name}${path.replaceAll('/', '_')}-top.png`) });
    const total = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0, i = 0; y < total; y += height * 0.8, i += 1) {
      await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y);
      await page.waitForTimeout(SHOTS ? 700 : 120);
      if (SHOTS && i) await page.screenshot({ path: join(SHOTS, `${name}${path.replaceAll('/', '_')}-${String(i).padStart(2, '0')}.png`) });
    }
    const info = await page.evaluate(() => ({
      links: [...document.querySelectorAll('a')].map((a) => a.href),
      wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      cut: [...document.querySelectorAll('main *, footer *')].filter((e) => !e.closest('.stack, svg, .compare') && e.getBoundingClientRect().right > innerWidth + 2).length,
      images: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.src),
    }));
    if (info.wide > 0) report(name, path, `scrolls sideways by ${info.wide}px`);
    if (info.cut) report(name, path, `${info.cut} elements past the right edge`);
    info.images.forEach((i) => report(name, path, 'missing image', i));
    for (const href of info.links) {
      if (/^(mailto|tel):/.test(href)) continue;
      const url = new URL(href);
      if (url.origin !== new URL(BASE).origin) report(name, path, 'external link', href);
      else seen.add(url.pathname);
    }
  }
  await context.close();
}
await browser.close();
console.log(`${seen.size} pages checked:`, [...seen].join(' '));
console.log(problems ? `${problems} problems` : 'No problems found');
process.exitCode = problems ? 1 : 0;
