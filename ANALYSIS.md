# 71three.com homepage: Phase 1 analysis

Sources (fetched 2026-12-01, all HTTP 200): `reference/index.html`, `common-header.css` (v1.88),
`new-home.css` (v1.68), `common-header.js` (v8.95), `new-home.js` (v4.57), `site-logo.svg`,
`site-logo-white.svg`. Live capture: `scripts/capture-reference.mjs` with Playwright driving the
installed Chrome (Playwright's own Chromium/ffmpeg download stalled on this machine).

Outputs:
- `reference/scrolltriggers-{desktop,mobile}.json`: every ScrollTrigger (raw dump)
- `reference/shots/{desktop,mobile}-NNNNN.png`: one screenshot every 300px, plus `-bottom.png`
- `reference/loader-trail-frames/{desktop,mobile}/`: loader and hero-trail recording as a JPEG frame
  sequence (CDP screencast; file names carry ms since navigation). I couldn't make an mp4 because
  ffmpeg couldn't be downloaded.
- `content.json`: all copy verbatim, plus colours, type scale, spacing and radii
- `FONTS.md`, `css/fonts.css`, `reference/font-check.png`: fonts (done)

---

## 0. Corrections to the "known findings"

| Known finding | Verified? | What the code actually does |
|---|---|---|
| Stack: jQuery 3.7.1, imagesLoaded 4.1.4, GSAP 3.15 + ScrollTrigger + SplitText, Splitting 1.1.0, Lenis 1.0.42 desktop-only | ✅ | Live `gsap.version` = 3.15.0. SplitText is loaded from `/assets/js/vendor/SplitText.min.js`, and `runSplitText()` is **never called**: every split is done by Splitting.js or hand-rolled spans. **imagesLoaded is loaded but never used.** |
| Fonts: Maison Neue + "Apparel Italic" | ⚠️ | The family is **`Apparel It`**, declared `font-style: normal`. I have the real files (see FONTS.md), so no fallback fonts are needed. |
| Loader: masks draw via strokeDashoffset, ~2.5s, fade 0.5s expo.inOut | ✅ with detail | JS only *sets* `strokeDasharray`/`strokeDashoffset` to each path's length. The **drawing is CSS keyframes** (`strokeOffset`) with staggered delays (table in §1). `.logoanimation` fades in with `autoAlpha 1` over 0.1s; its onComplete starts a **2500ms setTimeout**, after which the loader fades out. |
| Scroll locked until loader done (`.home-no-scroll`) | ⚠️ three locks | (1) `body.home-no-scroll`, removed 300ms after the hero headline reveal. (2) `body.no-scroll` and (3) `html.is-loading`, both removed only on **`window.load` + 100ms** in common-header.js, which also calls `lenis.start()`. **Fragile:** while the hero video is still streaming, the document stays "interactive" and the page stays scroll-locked. In my runs the desktop load fired once (and failed once), and the mobile load never fired within 20s, so the capture dispatched `load` itself. Real users on slow connections wait for the video too. |
| Hero trail constants | ✅ all exact | Also: `HOLE_RADIUS = HOLE_DIAMETER / 1.5` (≈146.7, not 110), `IDLE_TIMEOUT 120ms`, puff texture DPR 1.5, auto-trail every **10s** (desktop only, never on `(max-width:767px),(pointer:coarse)`). |
| Headline chars scaleY 0→1, 50% 100%, 0.6s, stagger 0.03 | ✅ | ease `power4`; each word's timeline is offset by `wordIndex * 0.03`. |
| 3D carousel formulas | ✅ | The exact durations and pin lengths are derived at runtime (§3). |
| Combined scroll breakpoints/scales | ✅ | Plus a middle-column end y, a last-image y, and a separate mobile branch (§4). |
| `.charismatic-effect` = desktop hover image trail with clip-path grid | ❌ | `.charismatic-effect` ("stand out") is a **letter flicker**: each char flashes to `#fff` with a red `text-shadow` glow (0.1s, yoyo, stagger amount 0.3 from random) **when it scrolls into view** (`top 80%`), on enter and enter-back. The **clip-path image trail** (`initMotionTrail`, 3×3 clip grid) is a different element, `.trail-img-content`, inside the combined-scroll pin. It switches on at stage 5 of that timeline, auto-sweeps once, then follows the mouse. No hover is involved and it's disabled below 768px. |
| `.tl-reveal-text-section` = separate scrubbed word-by-word reveal | ❌ | It is an absolutely positioned overlay **inside** `.combind-scroll-animation`, driven by the same timeline (stage 5). It has no ScrollTrigger of its own. |
| Scroll cards values | ✅ | Total length is `+=224%` (7.45 × 30). |
| Footer "own canvas effect" | ⚠️ | It is the third-party **`threejs-components@0.0.19` TubesCursor** (WebGL), imported from jsDelivr when the footer comes within 100% of the viewport. Clicking the footer randomises its colours. |
| Resize: width-only refresh, 200ms debounce, ignoreMobileResize | ✅ | Registered hooks (the carousel `recalcGeometry`) run before `ScrollTrigger.refresh()`. |
| Lenis + ScrollTrigger in sync | ❌ | `body` lacks `.marketing`, so the **non-marketing branch** runs: Lenis has its *own* rAF loop, is **not** driven by `gsap.ticker`, and `lenis.on('scroll', ScrollTrigger.update)` is **not** registered. ScrollTrigger only sees the native window scroll that Lenis produces. Lenis options: `duration 1.2`, `easing t => min(1, 1.001 - 2^(-10t))`, `smoothWheel true`, `smoothTouch false`, `wheelMultiplier 1`, `touchMultiplier 2`. |
| Asset mapping: `video/hero.mp4` = hero video | ⚠️ | The site serves **two** videos: `7d.mp4` for desktop and `7m.mp4` when `(max-width: 768px)`. The download script fetched only **`7m.mp4` (mobile)**. `7d.mp4` is 7.8MB at the same CDN and isn't downloaded. |
| Logo from the inline SVG | ⚠️ | Only the **loader** logo is inline. The header and footer use `/assets/images/site-logo.svg` and `site-logo-white.svg`, which are now saved in `reference/`. |

---

## 1. Loader `.ta-loader`

**DOM:** `div.ta-loader > svg.logoanimation#Layer_1[viewBox="0 0 250.1 65.9"]`. `<defs>` holds 6 `<mask>`s,
each with one stroke path (`#seven-m` path, `#seven-line-m`, `#one-m`, `#t-m`, `#t-line-m` polylines, `#last-m` path),
`stroke-width 7`, `stroke #fff`, `fill none`. Six filled logo paths reference those masks.

**CSS (inline in head):** fixed full-screen, `#fff`, `z-index 9999999`. `.logoanimation` is `max-width 400px`, `opacity 0`.

| Mask | Keyframe `strokeOffset` (→ dashoffset 0) |
|---|---|
| #seven-m | .3s linear, delay .3s |
| #seven-line-m | .3s, delay .6s |
| #one-m | .2s, delay .8s |
| #t-m | .2s, delay 1s |
| #t-line-m | .3s, delay 1.2s |
| #last-m | 1s, delay 1.3s (drawing finishes at 2.3s) |

**JS sequence:** set each mask's dasharray/offset to `ceil(getTotalLength())` → `gsap.to('.logoanimation', {duration:.1, autoAlpha:1, ease:Expo.easeInOut})`
→ onComplete `setTimeout(2500)` → `primeTrailVeil()` (paints the hero canvas white, DPR ≤1.25) →
`gsap.to('.ta-loader', {duration:.5, autoAlpha:0, ease:Expo.easeInOut})` → `body.peloader-done.loaded` →
`startBannerExperience()`.

**Header (common-header.css):** `header` is absolute (`body.absolute-header`). `.header-wrapper` has `padding 40px 0` (20px ≤768),
`.dd-container` has `padding 0 3.125rem` (20px ≤1024). The logo is `246.68px` wide (200 ≤768, 170 ≤360, 260 ≥2200, 280 ≥3000).
Nav gap is `3.125rem`, links are `1rem/500`, and the underline `::after` is 2px, scaleX 0→1, `.6s cubic-bezier(.22,1,.36,1)`.
The Contact arrow is a 1.5625rem black circle whose svg rotates 45° on hover. The Services submenu opens on hover
(opacity/translateY −4px→0, .25s). Mobile (≤768): nav hidden, hamburger 48×48 with 3 svg bars → X, and a full-screen
black wipe menu (`scaleY` 0→1, `.6s cubic-bezier(.8,0,.15,1)`) with links staggered `.3s + i×.06s`. Opening it calls `lenis.stop()`.

---

## 2. Hero `#motion-trail-hero.motion-trail-hero`

**DOM:** `video#home-hero-video.tl-home-hero-video[autoplay muted loop playsinline]` (src set inline by media query)
→ `canvas#motion-trail-overlay` → `.tl-base-container > .relative > .motion-trail-hero-content` holding
`h1.tl-banner-headline.anime-text-transition[data-splitting]` ("…look <article>average.</article>"), `p.tl-banner-description`,
and `.tl-banner-bottom` with `-left` (`a.tl-simple-btn` + `.tl-section-btn` pill) and `-right` (stat line).

**Layout:** 100vh, white. Video z1, canvas z2, content absolute `left 0; bottom 7rem` (mobile `bottom 10%`), z10.
The headline uses `clamp(2.5rem, 6.6vw, 6.18rem)` / 1.2 with `mix-blend-mode: difference`. `article` is `#C7C7C7`. Words get
`margin-right .25em` (flex-wrap; centred ≤767). The description is 1.5rem/1.3 with `margin-top 1.875rem`. The bottom row has
`margin-top 3.75rem; gap 50px` (mobile 50px/30px, centred) and the stat is .875rem.

**Animations:**
- Headline: Splitting → per-word `fromTo(chars, {scaleY:0, transformOrigin:'50% 100%'}, {scaleY:1, duration:.6, ease:'power4', stagger:.03})`, each word at `wordIndex*0.03`. `.is-current` sets opacity 1.
- `.tl-banner-description`, `-bottom-left`, `-bottom-right` get `.visible` after 300 / 800 / 1200ms (CSS: opacity .7s ease, `translateY(40px)→0` 1.2s `cubic-bezier(.22,1,.36,1)`).
- Headline done → +300ms: remove `home-no-scroll`, refresh → +400ms: refresh, resolve → `initAllScrollAnimations()` (carousel, then cards, then combined; then `ScrollTrigger.sort(); refresh()`) → `triggerAutoTrail()` + 10s interval.
- **Trail canvas** (`destination-out` over a white fill every frame): pointer → smoothed position (0.30) → a point is pushed when it moves >4px. Each point carries 5 blobs (angle random, dist random×0.55, scale .40–.95, drift ±0.00075 rad/ms, phase). Life is 800ms, fade-in 100ms, alpha `fadeOut×fadeIn×(0.7+0.3·scale)`, disperse `1+life×0.7` × oscillation `1+sin(age·.005+phase)·.1`. The puff texture is a radial gradient (black 1 → .5 → 0) plus 6 random `rgba(0,0,0,.8)` circles at 0.4R (`source-atop`). The auto-trail sweeps 1000ms from (25%, 45%) to (75%, 55%), easeInOutCubic, with a `sin(πp)·40px` arc. An IntersectionObserver at threshold 0.1 pauses everything off-screen. `prefers-reduced-motion` hides the canvas.

**Assets:** `video/hero.mp4` (= `7m.mp4`, mobile only). The desktop `7d.mp4` is missing.

---

## 3. 3D ring carousel `.carousle-3d-outer > .carousle-3d`

**DOM:** `.tl-base-container > .carousle-3d-wrapper.relative` contains:
- `.carousel-text-stack` (CSS grid, single area) → 3× `.inner-content-3d.project-content-N[data-count]`, each with `.carousle-content-top` (`.carousle-intro h2 + p`, `.carousle-static-info .count-num (+ %) + p`), `.carousle-content-middle h3` (quote, Apparel It), and `.carousle-content-bottom` (`a.tl-simple-btn` "Visit Live Site" + `.tl-project-category span×4`).
- `.carousel-images-stack` (absolute, z1) → 3× `.carousle-3d-images-wrapper.ring-N` (perspective 950px, origin 50% 55%, preserve-3d) → 6× `.image-anchor > .single-3d-image > .card-face.card-front img + .card-face.card-back img` (back is rotateY 180 + scaleX −1, `backface-visibility hidden`, shadow `0 30px 60px -20px rgba(0,0,0,.7)`).

**Order:** ring-1 = mrreward 1–6 ↔ text 1 Mr Reward (count 620); ring-2 = jfvegan ↔ Just Falafel (400%); ring-3 = aquila ↔ Aquila Engineering (54%).

**Layout:** 100vh, black, white text. The `::before` vignette is `radial-gradient(ellipse, transparent 35%, rgba(0,0,0,.55))`, z3. Text is z5, `max-width 70rem`.
h2/count are 3.75rem, intro p 1.125rem (max 32rem), stat p 1.25rem, quote h3 3rem/1.3 with letter-spacing −1%, middle margin `3.75rem 0`.
Categories are .875rem with 2px dot separators. ≤1280: text padding 0 16px. ≤768: h3 1.25rem/1.4, h2 1.8rem, p .9rem, bottom row stacked.

**Geometry (`recalcGeometry`, re-run on width resize):**
- Mobile (<768): radius 150, verticalArc 28, card `22vw` square.
- Desktop: radiusFactor 350 (400 if >1921, 450 if ≥2500) × `clamp(.55, 1, vw/1200)`, verticalArc 85×same scale, card `10vw`. The anchor height is `--img-h × 1.25` and its margin is centred.
- Per card: `angle = i·60 + rot`, signed to (−180, 180]; `x = sin·r`, `z = cos·r`, `y = cos·arc`, `rotateY = −signed·0.15`, `scale = .6 + ((cos+1)/2)·.52`, `zIndex = round((z+r)·10)`. The ring wrapper `rotation = sin(2·rotRad)·−3°`.

**ScrollTriggers** (live values at 1440×900, with mobile 390×844 in brackets):

| # | Role | start → end | pin | scrub | other |
|---|---|---|---|---|---|
| 0 | pin | `top top` → `+=377.69%` (900→4299) [`+=330.28%`] | `.carousle-3d` | – | anticipatePin 1, refreshPriority 2 |
| 1 | master timeline | `top top` → `+=427.69%` (900→4749) [`+=380.28%`] | – | **0.8** | 6 tweens, duration 7.698 [6.845], refreshPriority 2 |
| 2 | text enter | `top 65%` | – | – | onEnter shows block 0; onLeaveBack hides all (0.3s) |

The durations are derived from where ring 1's cards sit: `RING_DURATION 3`, `RING_OVERLAP .15`,
`ringTravel = 1.7·sectionH`, `hiddenAtStart/End` = the time a ring is off-screen, `RING_STEP = 3 − hiddenStart − hiddenEnd − .15`,
`CAROUSEL_DURATION = 2·RING_STEP + 3`, `scrubEnd = +=(500·D/9)%`, `pinEnd = scrubEnd − 50%`. Each ring
starts at `y:70vh` and tweens to `y:-100vh` (3s, linear) while its rotation goes 0→−360. The rings start at 0, RING_STEP and 2·RING_STEP.
The text switches to block 2 at `BLOCK_2_AT = (3 − hiddenEnd)/D` and to block 3 at `(RING_STEP + 3 − hiddenEnd)/D`.

**Text switch (`showBlock`):** the previous block goes to autoAlpha 0 and its h2 chars to `blur(5px) brightness(30%)`, opacity .3 (.25s power2.inOut).
The next block goes to autoAlpha 1 (.25s, at +.08). Then the rows fade from `opacity 0, y 25` → in (.6s power2.out, stagger .08). The h2 chars (Splitting)
go from `blur(5px) brightness(50%)`, opacity .3 → clear (.5s, stagger .05, power2.out). Their initial state is `blur(10px)`. The quote chars go `scaleY 0→1` (.35s power3.out, stagger .012),
and the counter counts 0→`data-count` (1.2s power2.out, rounded).

---

## 4. Combined scroll `section.combind-scroll-animation`

**DOM:**
- `.services-section-outer` (absolute, top 0, z20, white) → `.services-section` (min-height 100vh, `padding 8.75rem 0 6.25rem`; gets `.off-white-bg` `#f7f7f7` from an IntersectionObserver at the viewport midpoint, .8s transition) → `.tl-services-top` (`h2.tl-section-headline-two` max 60rem with `span.charismatic-effect` "stand out" in Apparel It, plus an `h3` "SERVICES" label 1rem/500 uppercase) → `.tl-services-wrapper` (gap 12vw) → 2× `.tl-service-col` (`h3.tl-service-title` 1.5rem, `.service-col-list ul li` 1.5rem `#818181`, margin-top 3.75rem).
- `.scroll-card-moving#stickyGrid > .scroll-img-animation` (100vh, overflow hidden) → `.img-scroll-middle-text` (centred: `h2.tl-section-headline-one` "Average is expensive" in Apparel It, `p.tl-banner-description` with chars starting at opacity 0, scale .85) → `.scroll-images-wrapper` (flex, max 68rem, gap 3vw) → three `.moving-col` columns (flex column, gap 20vh), each `.moving-img` 17.2vw square:
  - `.tl-scroll-img-left`: img 1, 2, 3 (`.left-beforelast`), 4
  - `.tl-scroll-img-middle` (z30): img 8, 12, 9, 11 (`.tl-zoom-full-img` + `.img-dark-overlay` black, opacity 0)
  - `.tl-scroll-img-right`: img 5, 6, 7 (`.right-beforelast`), 10
- `.tl-reveal-text-section` (absolute 100vh, z10000) → `.tl-reveal-text-animation` holding `.reveal-wrapper-one` (h2 6.18rem Maison), `.reveal-wrapper-two` (h2 3.125rem left-aligned, max 63rem), and `.reveal-wrapper-three` (3× h2, first word in Apparel It, lines 2/3 indented 15rem/2rem). Next to it, `.trail-img-content` has 8× `.content__img` (220px square) `> .content__img-inner` (background-image: trail 1–6, 1, 2).

All chars in the reveal wrappers and middle description are hand-split into `span.word > span.char`, starting at `opacity 0, blur(8px) brightness(30%), scale .85`.

**Initial set:** wrappers are centred (`xPercent/yPercent −50`), opacity 0, scale 1.15. The left and right columns start at `y = −(colH − lastImgH)`.
The middle column starts at `y = vh − firstImgH`.

**Timeline** (one `tl`, `VH_PER_TL_SECOND = 115`):

| Stage | t (s) | What |
|---|---|---|
| 0 | separate tween | `.services-section-outer` `yPercent 0→−100`, scrub **true**, `top top → +=round(STAGE_0·115)%`. STAGE_0 = `max(100, servicesH/vh·100)/115`. Live: `+=101%` desktop, `+=133%` mobile. |
| 1 | STAGE_0, dur .6 | `.moving-col` gap → 40vh; left/right y → `vh/(2·1.6) − (img1H + gap/2)`; middle y → `vh/2 − (firstH + gap/2)` (all linear) |
| 2 | +.6, dur .6 | gap → 10vh; `.scroll-images-wrapper` scale 1.6; left/right as stage 1; middle y → 5% / −38% / −35% / −40% (<768 / <1024 / <1280 / else) |
| 3 | +.6, dur .3 | Desktop: left x −35%, right x +35%, before-last middle images y −35%, last middle image y +35%. **Mobile:** `.left-beforelast` xPercent −100, `.right-beforelast` +100, before-last images yPercent −220. Then the middle headline goes y −40 (.15s power3.out) and the description y −40 with its chars to opacity 1, scale 1 (.25s, stagger amount .15). |
| 4 | +.3, dur 1 | middle col gap 10vh, z 999; last image z 9999, y → −35% / 10% / 25% / 30%, **scale → 12 / 7 / 6 / 4.5** (power2.inOut); overlay opacity 1. Middle text set to z −10, then fades (opacity 0, y −20, .3s power2.in at +.3). All `.moving-img img` fade to 0 (2s, power1.out, at +.7). |
| 5 | stage4 + .52 | Reveal sub-timeline at `timeScale(1/0.6)`: one in (opacity 1, scale 1, 1s power2.out) + chars clear (.3s, each .02) → out at .9 (opacity 0, scale .9, .6s power2.in); two at 1.43, **word**-level blur reveal (.4s, amount .5) → out at 2.2; three at 2.72 (.5s) with chars (.35s, each .012) and **stays**. The image trail runs from here to the end. |

**ScrollTriggers:**

| # | Role | start → end | pin | scrub |
|---|---|---|---|---|
| 3 | services slide | `top top` → `+=101%` (5199→6108) [`+=133%`] | – | true |
| 4 | pin | `top top` → `+=586%` (5199→10473) [`+=618%`] | section | – (anticipatePin 1) |
| 5 | main timeline | `top top` → `+=600%` (5199→10599) [`+=631%`] | – | **0.5**, 29 tweens [28 mobile], duration 5.216 [5.491] |

The pin releases `0.12 × 115vh` early (`PIN_RELEASE_LEAD = 0.2 × 0.6`).

**Image trail (`initMotionTrail`, ≥768 only):** each `.content__img` clones its inner 8× (3×3 polygon clip grid, `.content__img--clip`).
On `start()` the pointer is placed at (20%, 50%) and tweened to (80%, 50%) over 1.3s power2.inOut after 300ms; after that window `mousemove` drives it.
Every >80px of movement, the next image appears centred on the pointer with z++. Its 9 tiles scatter (x/y ±15, scale .8–1, opacity → 0, .25s power2.out, stagger .005, from +.02).

**`.charismatic-effect`** ("stand out"): its own ScrollTrigger (#6, `top 80%`) restarts a paused flicker: chars go to `color #fff`, `textShadow 0 0 25px rgba(255,0,0,1)`, .1s, repeat 1 yoyo, power1.inOut, stagger amount .3 from random.

---

## 5. Good-fit cards `section.good-fit-cards > .tl-base-container > .tl-scroll-card-animation`

**DOM:** `h2.tl-section-headline-one` "We’re a good fit if…" (absolute, centred, z1, `mix-blend-mode: difference` from the base class) + `.tl-scroll-card-inner`
(max 33.87rem, height 520px, z10) → 3× `.tl-single-scroll-card` (absolute, black, radius 3.125rem, padding 1rem, shadow `0 15px 35px rgba(0,0,0,.06)`,
origin top center) with `.scroll-card-img img` (radius 2.81rem) and `.scroll-card-content h3` (2.31rem/1.3, white, centred, padding `4rem 1.25rem`; mobile 1.3rem / 2rem).
The section background is `#f7f7f7`, `padding 0 0 3rem`, overflow hidden. The animation box is 100vh flex-centred with `perspective 1200px`.

**Initial:** each card `transformPerspective 1000, y 1000, z 750, rotateX 90, zIndex i+1`.

**ScrollTrigger #7:** `top top` → `+=224%` (11373→13389 desktop) | pin `.tl-scroll-card-animation` | **scrub 1** | anticipatePin 1 | 10 tweens, duration 7.9.

| t | Tween |
|---|---|
| 0 → 5.8 | headline scale → .7 (linear) |
| 0 / 2 / 4 | card i → `y0 z0 rotateX0` (1.5s power2.out); earlier cards → `y −50·(i−j)` at the same time |
| 5.8 | all cards `y −50vh` (1.8s power2.inOut, stagger .15); `.tl-scroll-card-animation` opacity 0 (1.8s); headline y −50vh (1.8s) |

The scroll length uses `totalTimelineDuration = 5.8 + 3·.15 + 1.2 = 7.45` → `round(7.45 × 30) = 224%`. The real timeline runs to 7.9, so the last 0.45s of the exit is never scrubbed to.

---

## 6. FAQ `section.tl-home-faq-ask`

`margin-top: −60vh` (−70vh ≤767) pulls it up over the end of the cards pin. White, z20, `padding 5rem 0 7rem` (3rem mobile), wrapper max 48rem.
`h2.tl-section-headline-two` "Before you ask." → `.faq-content-inner` (margin-top 3.25rem, padding 0 1.25rem ≥1280) → 5× `.tl-single-faq`
(margin-bottom 2.25rem) → `.tl-faq-question` (flex, baseline, gap 1.5rem; h3 1.5rem/1.1 `#101828`, 18px mobile) + `.faq-expand-icon`
(1.25rem circle, 1.5px `#1D1D1B` border, opacity .6, plus sign whose vertical bar rotates 90° when active) + `.tl-faq-answer`
(max-height 0 → `scrollHeight` px, .4s ease, margin-top .6rem; p 1rem/1.3 `#1D1D1B`, max 38rem, 15px mobile).
jQuery click handler: toggle `.active`, close the others. There's no GSAP and no ScrollTrigger.

---

## 7. Footer `footer.tl-site-footer`

100vh black, `padding 2.5rem` (25px 20px mobile). `#tl-footer-loading` is a radial gradient placeholder that hides once the WebGL scene renders.
`canvas#tl-footer-canvas` fades in over 1.1s (TubesCursor, tube colours `#f967fb #53bc28 #6958d5`, light colours
`#83f36e #fe8a2e #ff008a #60aed5`, intensity 200; footer pointermove is forwarded to the canvas through rAF; click randomises colours; hidden under reduced motion).
`.tl-footer-wrapper` is a flex column, space-between:
- top: nav (5 links) | contact (`(713) 489-6979`, `hello@71three.com`) with 1px underline-grow on hover
- middle: `h2` "Bring us the ambition." + description + `.tl-section-btn` (all hidden ≤767 except the button)
- bottom: copyright | logo (4.05rem high) + "A Houston web design company" (Apparel It, **black** ≥769, so effectively invisible on black, as on the live site) | Instagram icon (2.5rem, scale 1.1 on hover).

Mobile stacks everything centred and shows `.mobile-visible-social`. Under `max-height: 650px` the footer is 105vh and headlines are 2.2rem.

---

## 8. Global

- Root type: `html` 100%, 120% ≥1921px, 130% ≥2500px, 140% ≥3500px. Containers: `.tl-base-container` 2.5rem (20px ≤768).
- Breakpoints used: 360, 400, 600, 767/768, 1024, 1280, 1420, 1921, 2200, 2500, 3000, 3500, plus `max-height: 650px`.
- `* { touch-action: pan-x pan-y !important }`. Gesture/pinch/double-tap zoom is blocked in JS. Scrollbar is 6px black.
- Buttons: `.tl-section-btn` pill `#F1F1F1`, radius 8rem, text 1rem/500 padded `1.25rem 2.125rem`. A 3.125rem black circle `::before` scales ×12 on hover (.4s `cubic-bezier(.4,0,.2,1)`) and fills the pill, the arrow rotates 45° and the text turns white. `.tl-simple-btn` has a 1px underline that scales to 0 on hover.
- Order of ScrollTrigger creation: carousel (refreshPriority 2) → cards → combined. Then `ScrollTrigger.sort()` puts them back in page order.
- Total scroll height (live): **15,390px** desktop (1440×900), **14,201px** mobile (390×844).

## 9. Open questions before Phase 2

1. **Desktop hero video** (`7d.mp4`, 7.8MB) isn't in `assets/`. Should I add it to `download-assets.sh`, or use `7m.mp4` everywhere?
2. **Lenis sync:** should I copy the live behaviour exactly (Lenis on its own rAF, not wired to ScrollTrigger), or wire it through `gsap.ticker` + `lenis.on('scroll', ScrollTrigger.update)` as Phase 2 asks? The second is smoother and won't visibly change the result.
3. **The `window.load` scroll lock:** should I copy it, or unlock on loader-done + `imagesLoaded` instead? Copying it reproduces the stuck-page bug on slow video loads.
4. **Footer TubesCursor** is third-party code loaded from jsDelivr at runtime (`threejs-components@0.0.19`). Should I use it the same way, or vendor it into the Vite build?
5. Should the header/footer logo be built from `site-logo.svg` / `site-logo-white.svg` (the exact live files) rather than redrawn from the loader masks?
