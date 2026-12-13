# /design-development: animation spec (top to bottom)

Use this on top of the static page that was built from screenshots.
Read from 71three.com/assets/js/new-design-development.js (v1.31).

## Libraries
GSAP 3.15 + ScrollTrigger + SplitText, Splitting.js 1.1.0, Lenis 1.0.42 (smooth scroll,
desktop only, synced to ScrollTrigger), jQuery 3.7.1 + imagesLoaded, Three.js r128.
Run every section in its own try/catch so one failure doesn't break the rest.
Initialise in page order, and await the particles setup before the sticky projects
(the sticky trigger measures its start after the pinned section above it).

---

## 0. Header (shared with the homepage)
Same as the homepage header (common-header.js): hide on scroll down, show on scroll up.

---

## 1. HERO: 48-tile 3D grid (`.tl-3d-dd-hero-content` > `.grid-wrap` > `.grid`)

**Markup:** `.grid` holds 48 `.grid__item`s, each with a `.grid__item-inner` whose
background is `assets/images/new-dd-banner/tile_01..48.webp`. The 48 tiles are slices
of ONE image: 6 columns × 8 rows. CSS variables: `--perspective: 1000px`,
`--grid-inner-scale: 0.5`, `--grid-columns: 6`. Add class `init-3d` after setup.

**Helper functions:**
```js
const COLS = 6;
const ROW_DRIFT = [1, 0.72, 0.9, 1, 0.78, 0.86, 0.62, 0.94];
const hash = i => { const x = Math.sin(i*127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const driftOf = i => ROW_DRIFT[Math.floor(i/COLS) % ROW_DRIFT.length];
const startFn = i => ({ x:  driftOf(i)*(450 + hash(i)*250)    + (hash(i+7)-0.5)*60,  z: -1300 + hash(i+13)*1400 });
const midFn   = i => ({ x:  driftOf(i)*1 + (hash(i+1)-0.5)*1, z: 0 });
const endFn   = i => ({ x: -driftOf(i)*(450 + hash(i+29)*250) + (hash(i+41)-0.5)*60, z: -1300 + hash(i+53)*1400 });
const mergeFit = () => Math.min(1.5, innerHeight / gridWrap.getBoundingClientRect().height);
```

**Timeline:** scrollTrigger = trigger `.grid-wrap`, start `top 100%`, end `bottom 5%`
(mobile: `bottom 0%`), scrub 0.5, invalidateOnRefresh. Defaults: ease none.
| time | target | from → to | ease |
|---|---|---|---|
| 0 | `.grid` | opacity 0 → 1 (dur .12) | none |
| 0 | `.grid-wrap` | rotationY -25, scale .65 → rotationY -22, scale mergeFit (dur 1) | sine.in |
| 1 | `.grid-wrap` | → rotationY -25, scale 1 (dur 1) | sine.out |
| 0 | `.grid__item` | xPercent startFn.x, z startFn.z → midFn.x, z 0 (dur 1) | sine.in |
| 1 | `.grid__item` | → xPercent endFn.x, z endFn.z (dur 1) | sine.out |
| 0 | `.grid__item-inner` | scale 2 → 0.5 (dur 1) | power1.out |

**Effect:** rows fly in from deep z, split apart sideways, and merge into ONE full
image at the midpoint (the "face" moment). They then split and drift out the opposite
way. Apply the triggers immediately and call `ScrollTrigger.refresh()` quietly after
imagesLoaded (don't block on 48 images).
Hero text (headline + subcopy + 2 CTAs): chars rise with scaleY 0 → 1
(transform-origin bottom), stagger ~0.03, as on the homepage.

---

## 2. "Everything required to build the right website." (`.build-right-website`)

**a) List entrance:** `.single-website-build-content` items
`opacity 0, x -40 → opacity 1, x 0`, duration .75, power2.out, stagger .15.
Trigger `.right-website-list-wrapper`, start `top 75%`, `once: true`.
If prefers-reduced-motion is on, just show them.

**b) Highlight band:** `.moving-building-bg` (an absolutely positioned band inside
`.right-website-list-wrapper`).
- Measure each item's offsetTop/offsetHeight (re-measure on resize, load and
  document.fonts.ready).
- In a requestAnimationFrame loop, the active item is the one whose vertical centre is
  closest to the middle of the viewport.
- When the active item changes:
  `gsap.to(band, { y: itemTop, height: itemHeight, duration: .7, ease: 'power3.out', overwrite: 'auto' })`.
- At start, snap instantly to the initial item (gsap.set).

---

## 3. HOW WE WORK: Three.js particle morph (`.tl-how-we-work`, pin `#pinned-stage`)

**Scene:** `<canvas>` inside the stage. `PerspectiveCamera(50, w/h, 0.1, 200)` at
`z = 34`. Particle count: 60,000 desktop / 50,000 mobile.

**Shapes:** sample particle positions from 4 PNGs, in order:
`dd-3d-particles/strategy.png → copy.png → design.png → development.png`.
Draw each PNG to an offscreen canvas, pick pixels with alpha > threshold, and map them
to x/y in world units, with small random z. One Float32Array (count × 3) per stage.
If an image fails, use a fallback shape (sphere/random cloud).

**Per-particle attributes:** `size`, `delay` (stagger the morph), `seed`, and `burst`
(vec3 random offset so particles scatter mid-morph). Use a `ShaderMaterial` with
additive-looking round points (discard outside the circle in the fragment shader) and
uniforms `uProgress`, `uTime` and `uPixelRatio`.

**Morph:** the scroll value goes 0 → 3 (STAGE_COUNT-1). For each particle,
`local = clamp((progress - stageIndex - delay) …)`, then lerp from the current shape
to the next with a burst bulge at the halfway point (sin(local·π)·burst).

**Camera parallax:** `camera.x = mouse.x*3.2`, `camera.y = -mouse.y*2.2`
(mouse normalised -1..1, lerped). Size the stage so the shape fits:
`visibleH = 2*tan(25°)*34`. Run the render loop only while the section is in view
(start/stop with an IntersectionObserver).

**Scroll timeline:** pin `#pinned-stage`, scrub 0.6, ~6000px of scroll.
1. tween `{value: 0 → 3}` (duration 3) drives the particle progress.
2. Stage titles "Strategy / Copy / Design / Development": the active title is set from
   the progress; the old one gets class `blur-out` (CSS: filter blur(8px) + opacity 0,
   transition ~.4s), the new one becomes clear.
3. At about PARTICLE_END + 0.8·FADE, the particles fade out and the centred text wraps
   take over:
   - all wraps: `xPercent -50, yPercent -50, left 50%, top 50%, opacity 0, scale 1.15`
   - wrap 2: in to opacity 1, scale 1; its words go from `blur(8px) brightness(30%)`
     opacity 0 to clear (dur .4, stagger amount .5, power2.out); then out to opacity 0,
     scale .9
   - wrap 3: in; chars `opacity 1, scale 1, blur(0) brightness(100%)` (dur .35,
     stagger each .012, power2.out). It stays.
   - When the timeline passes "particles done", stop the render loop.

---

## 4. STICKY PROJECTS (`.tl-sticky-projects` > `.sticky-project-animation`)

Headline: "Your website is either making you money or costing you money."
Elements: `.sticky-project-media-stack` holds `.sticky-falafel-project` (video
just-falafel.mp4 / ddtile15.mp4) and `.sticky-zaraled-project` (zara-video.mp4 /
ddzara.mp4 + zara-screen.png). The text blocks are `.scroll-falafel` and
`.scroll-zaraled`.

Use `gsap.matchMedia`: desktop `(min-width:769px)`, mobile `(max-width:768px)`.
| | desktop | mobile |
|---|---|---|
| textDistance | 100vh | 60vh |
| media entrance x | -100vw | 0vw |
| scroll length | +=250% | +=200% |
| Zara exit | 100% (fade out) | 14% (no fade) |

Initial: mediaStack `x: entranceX, opacity: desktop 0 / mobile 1`; falafel media
opacity 1; zara media opacity 0; both texts `y: textDistance, opacity 0`.

Timeline (pin, start `top top`, scrub .5, every tween ease `none` so movement is 1:1
with scroll):
| time | target | to | dur |
|---|---|---|---|
| 0 | mediaStack | x 0vw, opacity 1 | 2 |
| 0 | textFalafel | y 0vh, opacity 1 | 2 |
| 2.5 | textFalafel | y -textDistance, opacity 0 | 2 |
| 2.5 | mediaFalafel | opacity 0 | 1.5 |
| 2.5 | mediaZara | opacity 1 | 1.5 |
| 3.0 | textZara | y 0vh, opacity 1 | 2 |
| 6.0 | textZara | y -(textDistanceVh × exitPercent/100)vh, opacity (desktop 0 / mobile 1) | 2 |
Kill and rebuild on breakpoint change (the matchMedia cleanup).

---

## 5. FOOTER
Shared footer from the homepage, including its canvas effect.

---

## Global rules
- `ScrollTrigger.config({ ignoreMobileResize: true })`; refresh on resize only when the
  width changes (200ms debounce).
- refreshPriority in page order; anticipatePin: 1 on pinned sections.
- Videos: autoplay muted loop playsinline; desktop/mobile versions swap by breakpoint.
- prefers-reduced-motion: skip the scrubs and show the final states.
