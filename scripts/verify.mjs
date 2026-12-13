// Phase-3 checks for the local build (dev server on :3000 must be running).
// Usage: node scripts/verify.mjs   -> prints a JSON report, writes compare/verify.json
import { chromium } from 'playwright';
import fs from 'node:fs/promises';

const LOCAL = 'http://127.0.0.1:3000/';
const LIVE = 'https://71three.com/';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = {};

const browser = await chromium.launch({ channel: 'chrome' });

async function open(url, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...opts });
  const page = await ctx.newPage();
  const errors = [];
  const failed = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`); });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  return { ctx, page, errors, failed };
}

const linkList = () => [...document.querySelectorAll('a[href]')].map((a) => `${a.getAttribute('href')} | ${a.textContent.trim().replace(/\s+/g, ' ').slice(0, 40)}`).sort();

// ---- 1. Desktop local: errors, sync, fps, interactions ----
{
  const { ctx, page, errors, failed } = await open(LOCAL);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 30000 });
  await sleep(1000);

  report.links = { local: await page.evaluate(linkList) };

  // Wheel-scroll through the whole page with Lenis, sampling frame times and the
  // Lenis vs ScrollTrigger scroll positions every frame.
  await page.mouse.move(720, 450);
  await page.evaluate(() => {
    window.__frames = [];
    window.__sync = [];
    let last = performance.now();
    const tick = (t) => {
      window.__frames.push(t - last);
      last = t;
      const st = window.ScrollTrigger.getAll()[0];
      window.__sync.push(Math.abs(window.scrollY - st.scroll()));
      window.__raf = requestAnimationFrame(tick);
    };
    window.__raf = requestAnimationFrame(tick);
  });
  const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    await page.mouse.wheel(0, 120);
    await sleep(16);
    const done = await page.evaluate(() => window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2);
    if (done) break;
  }
  await sleep(1500);
  report.scrollPerf = await page.evaluate(() => {
    cancelAnimationFrame(window.__raf);
    const f = window.__frames.slice(5).sort((a, b) => a - b);
    const pct = (p) => +f[Math.floor(f.length * p)].toFixed(1);
    return {
      frames: f.length,
      medianMs: pct(0.5),
      p95Ms: pct(0.95),
      over33ms: f.filter((x) => x > 33.4).length,
      maxSyncDeltaPx: Math.max(...window.__sync),
      reachedBottom: window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
      lenisActive: document.documentElement.classList.contains('lenis'),
    };
  });

  // FAQ
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.tl-home-faq-ask').getBoundingClientRect().top + scrollY));
  await sleep(800);
  const q = page.locator('.tl-faq-question').nth(1);
  await q.click();
  await sleep(500);
  report.faq = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.tl-single-faq')];
    return { open: items.map((i) => i.classList.contains('active')), answerHeight: items[1].querySelector('.tl-faq-answer').getBoundingClientRect().height };
  });
  await q.press('Enter');
  await sleep(500);
  report.faq.closedByKeyboard = await page.evaluate(() => !document.querySelectorAll('.tl-single-faq')[1].classList.contains('active'));

  report.desktopConsoleErrors = errors;
  report.desktopFailedRequests = failed;
  await ctx.close();
}

// ---- 2. Live links for comparison ----
{
  const { ctx, page } = await open(LIVE);
  await sleep(3000);
  report.links.live = await page.evaluate(linkList);
  await ctx.close();
}
const norm = (l) => l.replace(/^https:\/\/71three\.com(?=\/)/, '');
const liveSet = new Set(report.links.live.map(norm));
const localSet = new Set(report.links.local.map(norm));
report.links = {
  liveCount: report.links.live.length,
  localCount: report.links.local.length,
  missingLocally: [...liveSet].filter((l) => !localSet.has(l)),
  extraLocally: [...localSet].filter((l) => !liveSet.has(l)),
};

// ---- 3. Mobile local: menu ----
{
  const { ctx, page, errors, failed } = await open(LOCAL, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 30000 });
  await page.locator('.mobile-hamburger').click();
  await sleep(2000); // last link finishes at ~1.24s
  report.mobileMenu = await page.evaluate(() => ({
    open: document.querySelector('.mobile-site-menu').classList.contains('active'),
    bodyLocked: document.body.classList.contains('menu-open'),
    linksVisible: [...document.querySelectorAll('.m-site-menu__link')].every((a) => getComputedStyle(a).opacity === '1'),
    lenis: document.documentElement.classList.contains('lenis'),
  }));
  await page.keyboard.press('Escape');
  await sleep(700);
  report.mobileMenu.closedByEscape = await page.evaluate(() => !document.querySelector('.mobile-site-menu').classList.contains('active'));
  report.mobileConsoleErrors = errors;
  report.mobileFailedRequests = failed;
  await ctx.close();
}

// ---- 4. Reduced motion ----
{
  const { ctx, page, errors } = await open(LOCAL, { reducedMotion: 'reduce' });
  const t = Date.now();
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 30000 });
  report.reducedMotion = await page.evaluate(() => ({
    canvasHidden: getComputedStyle(document.getElementById('motion-trail-overlay')).display === 'none',
    footerCanvasHidden: getComputedStyle(document.getElementById('tl-footer-canvas')).display === 'none',
    lenis: document.documentElement.classList.contains('lenis'),
    headlineVisible: getComputedStyle(document.querySelector('.tl-banner-headline')).opacity === '1',
    scrollUnlocked: !document.body.classList.contains('home-no-scroll'),
    triggers: window.ScrollTrigger.getAll().length,
  }));
  report.reducedMotion.readyAfterMs = Date.now() - t;
  report.reducedMotion.errors = errors;
  await ctx.close();
}

await browser.close();
await fs.writeFile('compare/verify.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
