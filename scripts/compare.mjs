// Side-by-side + pixel-diff of two screenshot sets with identical file names.
// Usage: node scripts/compare.mjs reference/shots compare/local/shots compare/report [filter]
// Writes <out>/side/<name>.png (reference | local | diff) and <out>/report.json.
import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const [refDir, locDir, outDir, filter = ''] = process.argv.slice(2);
await fs.mkdir(path.join(outDir, 'side'), { recursive: true });

const names = (await fs.readdir(refDir)).filter((n) => n.endsWith('.png') && n.includes(filter)).sort();
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.setContent('<body style="margin:0;background:#888"></body>');

const report = [];
for (const name of names) {
  const locPath = path.join(locDir, name);
  try { await fs.access(locPath); } catch { report.push({ name, missing: true }); continue; }
  const [a, b] = await Promise.all([fs.readFile(path.join(refDir, name)), fs.readFile(locPath)]);
  const res = await page.evaluate(async ([a64, b64]) => {
    const load = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/png;base64,' + src; });
    const [ia, ib] = await Promise.all([load(a64), load(b64)]);
    const w = Math.min(ia.width, ib.width), h = Math.min(ia.height, ib.height);
    const get = (img) => { const c = new OffscreenCanvas(w, h); const x = c.getContext('2d'); x.drawImage(img, 0, 0); return x.getImageData(0, 0, w, h); };
    const da = get(ia), db = get(ib);
    const diff = new ImageData(w, h);
    let bad = 0;
    for (let i = 0; i < da.data.length; i += 4) {
      const d = Math.max(Math.abs(da.data[i] - db.data[i]), Math.abs(da.data[i + 1] - db.data[i + 1]), Math.abs(da.data[i + 2] - db.data[i + 2]));
      const hit = d > 40;
      if (hit) bad++;
      diff.data[i] = hit ? 255 : da.data[i] * 0.25;
      diff.data[i + 1] = hit ? 0 : da.data[i + 1] * 0.25;
      diff.data[i + 2] = hit ? 0 : da.data[i + 2] * 0.25;
      diff.data[i + 3] = 255;
    }
    const out = new OffscreenCanvas(w * 3 + 20, h);
    const o = out.getContext('2d');
    o.fillStyle = '#f0f'; o.fillRect(0, 0, out.width, out.height);
    o.drawImage(ia, 0, 0); o.drawImage(ib, w + 10, 0); o.putImageData(diff, 2 * w + 20, 0);
    const blob = await out.convertToBlob({ type: 'image/png' });
    const buf = new Uint8Array(await blob.arrayBuffer());
    let bin = ''; for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return { pct: +(100 * bad / (w * h)).toFixed(2), png: btoa(bin) };
  }, [a.toString('base64'), b.toString('base64')]);
  await fs.writeFile(path.join(outDir, 'side', name), Buffer.from(res.png, 'base64'));
  report.push({ name, diffPct: res.pct });
}
await fs.writeFile(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
for (const r of report) console.log(r.missing ? `${r.name}  MISSING` : `${r.name}  ${r.diffPct}%`);
await browser.close();
