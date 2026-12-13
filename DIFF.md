# DIFF: local build vs https://71three.com/

How it was checked: `node scripts/capture-reference.mjs http://127.0.0.1:5173/ compare/local`
(the same script and 300px steps used for `reference/shots`), then
`node scripts/compare.mjs reference/shots compare/local/shots compare/report`.
Side-by-side images: `compare/report/side/*.png` (live | local | red = pixels that differ).

## Deliberate deviations (agreed defaults / fixes)

| # | Area | Live site | This build | Why |
|---|---|---|---|---|
| D1 | Hero video | `7d.mp4` desktop, `7m.mp4` ≤768px | `assets/video/hero.mp4` (= `7m.mp4`) at every width | `7d.mp4` isn't downloaded. Drop it in as `assets/video/hero-desktop.mp4` and change `hero.videoLocal.desktop` in content.json. |
| D2 | Lenis ↔ ScrollTrigger | Lenis on its own rAF, not wired to ScrollTrigger | Lenis driven by `gsap.ticker`, `lenis.on('scroll', ScrollTrigger.update)`, `lagSmoothing(0)` | One clock for smooth scroll and scrubbed timelines |
| D3 | Scroll unlock | `window.load` + 100ms (can hang while the video streams) | headline done + 300ms **and** imagesLoaded (6s cap) | Avoids the stuck-page bug |
| D4 | Footer WebGL | runtime `import()` from jsDelivr | same `threejs-components@0.0.19`, bundled from npm as a lazy chunk | No third-party runtime fetch |
| D5 | refreshPriority | carousel 2, others 0, then `sort()` | carousel 3 > combined 2 > cards 1 (page order), then `sort()` | Per the brief |
| D6 | Pinch/double-tap zoom | blocked in JS (gesture/touch handlers) | not blocked in JS (viewport meta copied as-is) | Accessibility. The viewport meta still has `user-scalable=no`, as on live. |
| D7 | Accessibility extras | none | `role="button"`, `tabindex`, Enter/Space and `aria-expanded` on the FAQ rows and hamburger; `aria-label` on split headings; `rel="noopener"` on `target=_blank` links | No visual change |
| D8 | Reduced motion | only hides the hero/footer canvases | also: no Lenis, 300ms loader hold, no headline/char animation, no image trail, no char flicker, counters jump to their value | Fallback requested in the brief. Scroll-scrubbed sections still work, because they only move while the user scrolls. |
| D9 | Analytics | GA4 + UA tags | none | Frontend clone; tracking is out of scope |
| D10 | Unused libs | SplitText vendor file and imagesLoaded loaded, never used | SplitText not loaded; imagesLoaded used for the unlock (D3) | — |

## Structural checks: all identical

- **ScrollTriggers:** all 8 on desktop (1440×900) and all 8 on mobile (390×844) have the **same start, end and pin,
  to the pixel**, and the same tween counts, as live (`compare/local/scrolltriggers-*.json` vs `reference/…`).
- **Total scroll height:** 15,390px desktop and 14,201px mobile, identical to live.
- **Links:** 31 live and 31 local, with none missing and none extra (`scripts/verify.mjs`). All contact details are unchanged.
- **Fonts:** all 5 faces load and render, with no fallback (FONTS.md).

## Pixel comparison (96 frames, 300px steps)

Mean difference: **0.74% desktop, 2.85% mobile** (before fixing the glitched reference frame below).
Every frame at 0–1.1% differs only by video frame timing, anti-aliasing, or columns still mid-scrub.

| Frames | Diff | Cause | Action |
|---|---|---|---|
| mobile-01500 | 97% → **0%** | The **reference** shot was a blank white frame (a live-site capture glitch). Re-shot live, it matches the local build exactly. | Reference frame replaced with the re-shoot (`compare/live-recheck-mobile-1500.png`) |
| desktop-14100…bottom, mobile-12900…bottom | 2.5–15% | Footer WebGL tubes: on live the jsDelivr import hadn't rendered yet when the shot was taken (gradient placeholder only); locally the bundled module had. Text, layout and button are identical. | None; this is timing, and the tubes are random by design |
| desktop-07200…08400 | 2–3% | Combined-scroll columns caught mid-scrub (`scrub: 0.5`); the edges of moving images are off by a pixel or two | None; it settles to the same frame |
| hero frames | <0.4% | Different video frame under the white veil; the auto-trail puffs are random | None |

## Phase-3 checks (`node scripts/verify.mjs`, results in `compare/verify.json`)

| Check | Result |
|---|---|
| Console errors (desktop + mobile) | **0** (the favicon 404 was fixed by linking the live favicon URL, as the live page does) |
| Lenis ↔ ScrollTrigger sync | max drift **0px** over a full wheel-scroll to the bottom |
| Frame times, full wheel scroll, headless Chrome (software GPU) | median 16.7ms. p95 varies by run from 17.7 to 33ms; **live under the same test: p95 33.6ms with 33 long frames, local 17 long frames**. The remaining long frames cluster at the footer (WebGL shader compile on first view). |
| FAQ | opens one at a time, closes by click and by Enter |
| Mobile menu (390px) | opens, locks body scroll, links animate in, Escape closes |
| Reduced motion | ready in about 1.2s; hero and footer canvases hidden; no Lenis; headline static; no errors |
| Production build (`npm run build`) | OK. Font preloads are rewritten to the hashed files; TubesCursor is a separate lazy 760kB chunk |

## Not verified here

- Real-GPU frame rates and Safari/Firefox. All runs used headless Chrome on Windows.
- Touch scrolling on a physical phone (mobile was emulated).
- The desktop hero with `7d.mp4` (see D1).
