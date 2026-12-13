// Font verification: local build vs live site.
// Usage: node scripts/font-check.mjs   (starts scripts/serve.mjs on :5173 itself)
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';

const LOCAL = 'http://127.0.0.1:5173/';
const LIVE = 'https://71three.com/';
const OUT = path.resolve('reference');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const server = spawn(process.execPath, ['scripts/serve.mjs', '5173'], { stdio: 'pipe' });
await new Promise((r) => server.stdout.once('data', r));

// For every face: status, plus a width test against each fallback stack (if the
// face really renders, its glyph widths differ from both fallbacks).
function fontReport() {
  const faces = [...document.fonts].map((f) => ({
    family: f.family.replace(/"/g, ''), weight: f.weight, style: f.style, status: f.status,
  }));
  const probe = (font) => {
    const c = document.createElement('canvas').getContext('2d');
    c.font = font;
    return c.measureText('A weak website makes a strong company look average. 0123456789').width;
  };
  const rendering = faces.map((f) => {
    const w = f.weight === 'bold' ? '700' : f.weight === 'normal' ? '400' : f.weight;
    const own = probe(`${w} 40px "${f.family}", monospace`);
    const fbA = probe(`${w} 40px monospace`);
    const fbB = probe(`${w} 40px serif`);
    const own2 = probe(`${w} 40px "${f.family}", serif`);
    return { ...f, check: document.fonts.check(`${w} 40px "${f.family}"`), usesFace: own !== fbA && own2 !== fbB && Math.abs(own - own2) < 0.01 };
  });
  return rendering;
}

const browser = await chromium.launch({ channel: 'chrome' });
const results = {};
const shots = {};

for (const [name, url] of [['local', LOCAL], ['live', LIVE]]) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  // Local: wait for "load" so fonts.css has registered its faces. Live: "load" never
  // fires headless (streaming hero video), so wait for the loader instead.
  await page.goto(url, { waitUntil: name === 'local' ? 'load' : 'domcontentloaded', timeout: 60000 });
  if (name === 'live') {
    await page.waitForFunction(() => document.body.classList.contains('loaded'), null, { timeout: 30000 });
    await sleep(4000); // headline char reveal
  }
  // Force every declared face to load (the live page only loads faces it uses).
  await page.evaluate(async () => { await Promise.all([...document.fonts].map((f) => f.load().catch(() => {}))); await document.fonts.ready; });
  results[name] = await page.evaluate(fontReport);

  shots[name] = {
    hero: await page.locator('.tl-banner-headline').first().screenshot({ path: path.join(OUT, `font-${name}-hero.png`) }) && `font-${name}-hero.png`,
  };
  // Accent + heading: the services headline. On live it sits inside a pinned section,
  // so read it in place without scrolling the page; Playwright scrolls it into view.
  const h2 = page.locator('.tl-section-headline-two').first();
  if (name === 'live') {
    const top = await page.evaluate(() => {
      const st = ScrollTrigger.getAll().find((s) => s.trigger?.classList?.contains('combind-scroll-animation'));
      return st ? st.start : 0;
    });
    await page.evaluate((y) => window.scrollTo(0, y), top);
    await sleep(1500);
    await h2.screenshot({ path: path.join(OUT, `font-${name}-heading.png`), animations: 'disabled' });
  } else {
    await h2.screenshot({ path: path.join(OUT, `font-${name}-heading.png`) });
  }
  shots[name].heading = `font-${name}-heading.png`;
  await page.close();
}

// Side-by-side composite -> reference/font-check.png
const img = async (f) => 'data:image/png;base64,' + (await fs.readFile(path.join(OUT, f))).toString('base64');
const html = `<!doctype html><body style="margin:0;font:14px system-ui;background:#fff">
<table style="border-collapse:collapse;width:2400px"><tr>
<th style="padding:8px;text-align:left">LOCAL build (assets/fonts)</th><th style="padding:8px;text-align:left">LIVE 71three.com</th></tr>
<tr><td style="vertical-align:top;padding:8px;border:1px solid #ddd"><img style="max-width:1180px" src="${await img(shots.local.hero)}"></td>
<td style="vertical-align:top;padding:8px;border:1px solid #ddd;background:#fff"><img style="max-width:1180px" src="${await img(shots.live.hero)}"></td></tr>
<tr><td style="vertical-align:top;padding:8px;border:1px solid #ddd"><img style="max-width:1180px" src="${await img(shots.local.heading)}"></td>
<td style="vertical-align:top;padding:8px;border:1px solid #ddd"><img style="max-width:1180px" src="${await img(shots.live.heading)}"></td></tr>
</table></body>`;
const cp = await browser.newPage({ viewport: { width: 2400, height: 400 } });
await cp.setContent(html);
await cp.screenshot({ path: path.join(OUT, 'font-check.png'), fullPage: true });

await fs.writeFile(path.join(OUT, 'font-check.json'), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, null, 2));
await browser.close();
server.kill();
