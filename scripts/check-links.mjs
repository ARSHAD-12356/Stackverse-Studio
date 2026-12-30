// Clicks every internal link in the header, mobile menu, hero and footer:
//   node scripts/check-links.mjs [baseUrl]
import { chromium } from 'playwright';

const BASE = process.argv[2] || 'http://localhost:3000';
const { origin } = new URL(BASE);
const browser = await chromium.launch({ channel: 'chrome' });
const rows = [];
const errors = new Set();

async function check(start, width, area, selector, open) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  page.on('pageerror', (e) => errors.add(`${start}: ${e.message}`));
  const load = async () => {
    await page.goto(BASE + start);
    await page.waitForFunction((home) => document.querySelector('.tl-site-footer') && (!home || document.documentElement.dataset.ready), start === '/', { timeout: 30000 });
  };
  await load();
  const count = await page.locator(selector).count();
  for (let i = 0; i < count; i += 1) {
    if (i) await load();
    const link = page.locator(selector).nth(i);
    const href = await link.getAttribute('href');
    if (/^(tel:|mailto:|#)|instagram/.test(href)) continue;
    if (open) await open(page, link);
    const label = (await link.innerText()).trim() || 'Logo / icon';
    await link.scrollIntoViewIfNeeded();
    await Promise.all([page.waitForNavigation({ timeout: 20000, waitUntil: 'domcontentloaded' }), link.click()]);
    const url = new URL(page.url());
    const h1 = (await page.title()).split('|')[0].trim();
    rows.push({ from: start, area, label, href, opened: url.pathname, title: h1, ok: url.origin === origin && url.pathname === href });
  }
  await page.close();
}

const submenu = async (page, link) => { if (!(await link.isVisible())) await page.hover('.studio-services'); await page.waitForTimeout(350); };
const menu = async (page) => { await page.click('[data-menu-toggle]'); await page.waitForTimeout(1300); };
await check('/', 1440, 'header', 'header .site-logo, header .studio-nav a, header .studio-contact', submenu);
await check('/', 1440, 'hero', '.studio-hero a');
await check('/', 1440, 'footer', '.tl-site-footer a');
await check('/', 375, 'mobile menu', '.mobile-site-menu a', menu);
for (const p of ['/design-development', '/digital-marketing-services', '/latest-work', '/about', '/contact']) {
  await check(p, 1440, 'header', 'header .site-logo, header .studio-nav a, header .studio-contact', submenu);
  await check(p, 1440, 'footer', '.tl-site-footer a');
}
await browser.close();
console.table(rows.filter((r) => r.from === '/').map(({ from: _from, ...r }) => r));
console.log(`${rows.length} clicks, ${rows.filter((r) => !r.ok).length} left localhost or opened the wrong URL`);
console.log(rows.filter((r) => !r.ok));
console.log('script errors:', [...errors]);
