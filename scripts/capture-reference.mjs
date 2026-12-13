// Phase 1 reference capture against the live site.
// Usage: node scripts/capture-reference.mjs [url] [outDir]
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const URL = process.argv[2] || 'https://71three.com/';
const OUT = path.resolve(process.argv[3] || 'reference');
const STEP = 300;

const VIEWPORTS = {
  desktop: { width: 1440, height: 900, isMobile: false, hasTouch: false },
  mobile: { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
};

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForReady(page) {
  await page.waitForFunction(
    () => document.body.classList.contains('loaded') && !document.body.classList.contains('home-no-scroll'),
    null,
    { timeout: 30000 }
  ).catch(() => console.warn('  ! loader-done flags not seen within 30s'));
  // common-header.js only removes html.is-loading / body.no-scroll on window "load".
  // In headless Chrome the hero video keeps readyState at "interactive", so load never
  // fires; after 20s, dispatch it so the jQuery handler unlocks scrolling.
  const loaded = await page.waitForFunction(() => document.readyState === 'complete', null, { timeout: 20000 })
    .then(() => true).catch(() => false);
  if (!loaded) {
    console.warn('  ! window load did not fire in 20s; dispatching it manually');
    await page.evaluate(() => window.dispatchEvent(new Event('load')));
  }
  await page.waitForFunction(() => !document.documentElement.classList.contains('is-loading'), null, { timeout: 5000 })
    .catch(() => console.warn('  ! html.is-loading still present'));
  await sleep(2000);
}

function dumpTriggers() {
  if (typeof ScrollTrigger === 'undefined') return { error: 'no ScrollTrigger' };
  const desc = (el) => {
    if (!el || !el.tagName) return String(el);
    const cls = typeof el.className === 'string' ? el.className.trim().split(/\s+/).join('.') : '';
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + cls : '');
  };
  const countTweens = (anim) => {
    if (!anim) return 0;
    if (typeof anim.getChildren === 'function') return anim.getChildren(true, true, false).length;
    return 1;
  };
  return {
    scrollHeight: document.documentElement.scrollHeight,
    innerHeight: innerHeight,
    lenis: document.documentElement.classList.contains('lenis'),
    gsapVersion: gsap.version,
    triggers: ScrollTrigger.getAll().map((st, i) => ({
      i,
      trigger: desc(st.trigger),
      startVar: String(st.vars.start ?? ''),
      endVar: typeof st.vars.end === 'function' ? st.vars.end() : String(st.vars.end ?? ''),
      start: Math.round(st.start),
      end: Math.round(st.end),
      length: Math.round(st.end - st.start),
      pin: st.pin ? desc(st.pin) : false,
      pinSpacing: st.vars.pinSpacing ?? (st.pin ? true : undefined),
      scrub: st.vars.scrub ?? false,
      anticipatePin: st.vars.anticipatePin ?? 0,
      refreshPriority: st.vars.refreshPriority ?? 0,
      animation: st.animation ? (st.animation.getChildren ? 'timeline' : 'tween') : null,
      tweens: countTweens(st.animation),
      timelineDuration: st.animation ? +st.animation.duration().toFixed(3) : null,
      callbacks: ['onEnter', 'onLeave', 'onEnterBack', 'onLeaveBack', 'onUpdate', 'onToggle'].filter((k) => st.vars[k]),
    })),
    fonts: [...document.fonts].map((f) => ({ family: f.family, weight: f.weight, style: f.style, status: f.status })),
  };
}

async function run(name, vp) {
  console.log(`\n== ${name} ${vp.width}x${vp.height}`);
  // Uses the installed Google Chrome (Playwright's bundled Chromium download stalled).
  const browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: vp.deviceScaleFactor || 1,
    isMobile: vp.isMobile,
    hasTouch: vp.hasTouch,
  });
  const page = await context.newPage();
  const consoleMsgs = [];
  page.on('console', (m) => consoleMsgs.push(`[${m.type()}] ${m.text()}`));
  page.on('pageerror', (e) => consoleMsgs.push(`[pageerror] ${e.message}`));

  // "Video": CDP screencast frames (Playwright's ffmpeg could not be downloaded here).
  const frameDir = path.join(OUT, 'loader-trail-frames', name);
  await fs.mkdir(frameDir, { recursive: true });
  const cdp = await context.newCDPSession(page);
  let frameNo = 0, recording = true;
  const t0 = Date.now();
  cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
    if (recording) await fs.writeFile(path.join(frameDir, `f${String(frameNo++).padStart(4, '0')}-${Date.now() - t0}ms.jpg`), Buffer.from(data, 'base64'));
    cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 70, everyNthFrame: 2 });
  await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await waitForReady(page);

  // Hero pointer trail (recorded in the video): sweep the pointer around the hero.
  if (!vp.isMobile) {
    for (let t = 0; t <= 60; t++) {
      const a = (t / 60) * Math.PI * 2;
      await page.mouse.move(vp.width / 2 + Math.cos(a) * vp.width * 0.3, vp.height / 2 + Math.sin(a * 2) * vp.height * 0.2);
      await sleep(30);
    }
    await sleep(1000);
  }

  recording = false;
  await cdp.send('Page.stopScreencast').catch(() => {});
  console.log(`  recorded ${frameNo} frames`);
  const st = await page.evaluate(dumpTriggers);
  await fs.writeFile(path.join(OUT, `scrolltriggers-${name}.json`), JSON.stringify(st, null, 2));
  console.log(`  scrollHeight=${st.scrollHeight} triggers=${st.triggers?.length} lenis=${st.lenis}`);

  const shotDir = path.join(OUT, 'shots');
  await fs.mkdir(shotDir, { recursive: true });
  let y = 0;
  let max = st.scrollHeight - vp.height;
  while (y <= max) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await sleep(1100); // let scrub (max 1s) settle
    await page.screenshot({ path: path.join(shotDir, `${name}-${String(y).padStart(5, '0')}.png`) });
    y += STEP;
    max = (await page.evaluate(() => document.documentElement.scrollHeight)) - vp.height;
  }
  // final bottom shot
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await sleep(2500);
  await page.screenshot({ path: path.join(shotDir, `${name}-bottom.png`) });

  await fs.writeFile(path.join(OUT, `console-${name}.txt`), consoleMsgs.join('\n'));
  await context.close();
  await browser.close();
  console.log(`  shots up to y=${y - STEP}`);
}

await fs.mkdir(OUT, { recursive: true });
for (const [name, vp] of Object.entries(VIEWPORTS)) await run(name, vp);
