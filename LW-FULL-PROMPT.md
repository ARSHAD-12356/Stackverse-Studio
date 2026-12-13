# TASK: build /latest-work as an exact clone, top to bottom, in ONE pass

Context: frontend clone of 71Three's own site, built for 71Three with their permission.
Live reference: https://71three.com/latest-work

This page runs on a DIFFERENT stack from the other pages: Bootstrap 5, AOS, Slick,
jQuery 3.6, GSAP + ScrollTrigger + ScrollToPlugin, and a Three.js ES-module 3D scroll
scene. Do NOT port it to the new-page system. Rebuild it 1:1 using the ORIGINAL files.

## STEP 1: FILES
1. Images/videos are already in assets/ (3DImages, 3DVideos, portfolio-image, new/).
   If anything is missing, run `bash download-all-pages-assets.sh`.
2. Run `bash download-latest-work-code.sh` (project root). It fetches this page's
   CSS, JS, the 3D scene modules (assets/js/Scene/** incl. Libs/three.js, FontLoader,
   SVGLoader, TextGeometry, helpers, customScrollTrigger), the 3D typeface JSONs
   (assets/fonts/p/*.json) and the webfonts. Report the counts; stop if anything FAILS.
3. Do NOT modify these downloaded files. Only fix absolute https://71three.com/... URLs
   inside them to local /assets/... if you find any.

## STEP 2: latest-work/index.html
- `<body class="project-page nsb no-lenis no-scroll css3-preload">`
  (no-lenis: this page must NOT use Lenis smooth scroll).
- Head CSS, in this exact order:
  /assets/css/portfolio/bootstrap.min.css
  Font Awesome 6 free from CDN (https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css), replacing fontawesome-6.css / all.min.css
  /assets/css/aos.css
  https://cdn.jsdelivr.net/npm/slick-carousel@1.8.1/slick/slick.css
  https://unpkg.com/swiper@6.5.8/swiper-bundle.min.css
  /assets/css/style-home.css
  /assets/css/responsive.css
  /assets/css/portfolio/style.css
  /assets/fonts/p/fonts.css
  /assets/css/portfolio/responsive.css
  /assets/css/portfolio/slick.css
  /assets/css/portfolio/aos.css
  (the shared header CSS you already have: common-header.css)
  /assets/css/content3d.css
- Body, in order:
  1. `#preloader-projects` (APPENDIX A1) + inline script 0 right after it.
  2. `<div class="project-page-content">` containing:
     the shared header (same as the other pages, kept dark over white),
     `.content-3d` (APPENDIX A2), and `.content` (APPENDIX A3).
  3. The shared footer.
- Scripts at the end of body, in this order:
  jQuery 3.7.1 (CDN) → imagesLoaded 4.1.4 → GSAP 3.15 + ScrollTrigger (CDN) →
  /assets/js/vendor/SplitText.min.js → shared header JS (common-header.js) →
  /assets/js/portfolio/jquery-3.6.3.min.js → bootstrap.bundle.min.js → slick.min.js →
  aos.js → /assets/js/portfolio/gsap.min.js → ScrollTrigger.min.js →
  ScrollToPlugin.min.js → ofi.min.js → /assets/js/portfolio/script.js →
  `<script type="module" src="/assets/js/Scene/script.js"></script>` (load it ONCE;
  the live site loads it twice by mistake) → /assets/js/sliced.js → inline scripts 1, 2,
  5, 6 (and 3 only if needed). Then `AOS.init()` if script.js doesn't already call it.
- The Scene module loads fonts with RELATIVE paths ("assets/fonts/p/....json"), so the
  page must be served from /latest-work/ with assets reachable. If that 404s, change
  ONLY those two loader paths in Scene/script.js to "/assets/fonts/p/...".

## WHAT THE PAGE DOES (check against this)
1. **Preloader**: a white screen with a big counter 0 → 100 that follows the real
   loading progress of the 3D scene (window.__preloader.setTarget, fed by the Three.js
   LoadingManager; 17 items), then hides.
2. **3D scroll experience** (`.content-3d`): a full-screen Three.js canvas on white.
   Every child of `.elements-3d` (spans → 3D text in Maison Neue typeface JSON; imgs →
   textured planes; videos → video planes; .svg-3d-logo → SVG shapes; #circleDot) is
   placed at its data-x / data-y / data-z (data-mobile-y on mobile). Scrolling flies the
   camera forward along z through: "WE WIN" → phones → "AND SO DO OUR CLIENTS" →
   rocket/space → cyberpunk video → people → logo background → chairs → car/girl/boys
   → colors video → plane → "WIN WITH US" + award. Objects fade in/out by distance;
   the mouse moves the camera slightly. "KEEP SCROLLING" hint and a "Skip Experience"
   button (jumps to the projects list).
3. **Recent Projects** (`#prap2.faq-wrp`): a big list of client names. Hovering a row
   shows that project's screenshot following the cursor, plus a round custom cursor
   with "LAUNCH" / "View Site". Each name links to the client's live site (new tab).
4. **Bottom text**: an AOS fade-up paragraph.
5. Shared footer.

## VERIFY (then stop and let me check)
- Served via the dev server (npm run dev), NOT file:// (ES modules + WebGL textures
  need http).
- Preloader counts up and disappears; the 3D fly-through works on scroll; Skip
  Experience jumps to Recent Projects.
- Hover images and custom cursor work on the projects list.
- No 404s in the Network tab (fonts JSON, Libs/*.js, images, videos); no console errors.
- Header/footer links are local.

---

## APPENDIX A1: Preloader
```html
<div id="preloader-projects">
 <div class="counter-stage">
 <div class="digits-wrap" id="preloader-count">0</div>
 </div>
 </div>
```

## APPENDIX A2: 3D experience markup (data-x/y/z must stay exact)
```html
<div class="content-3d">
 <div class="canvas-3d-container" id="canvasContainer">
 <canvas class="canvas-3d" id="canvas3D"></canvas>
 <div class="scroll-icon">KEEP SCROLLING</div>
 <div class="skip-intro" id="skipIntro">Skip Experience</div>
 <div class="work-skip-btn work-skip-scroll-btn">
 <a href="#">
 Skip Experience
 </a>
 </div>
 </div>
 <div class="scroll-dummy-div"></div>
<div class="elements-3d">
 <span class="heading-3d color-black" data-x="0" data-y="0" data-z="20">WE WIN</span>
 <img src="/assets/images/3DImages/mobile1.png" data-x="12" data-y="0" data-z="30" data-mobile-y="7" class="image-3d">
 <img src="/assets/images/3DImages/mobile2.png" data-x="-18" data-y="0" data-z="40" data-mobile-y="-6" class="image-3d">
 <span class="heading-3d color-black" data-x="0" data-y="2" data-z="80">AND SO<br>DO OUR CLIENTS</span>
 <img src="/assets/images/3DImages/space2.png" data-x="-8" data-y="2" data-z="100" class="rocket-image">
 <img src="/assets/images/3DImages/Space1.webp" data-x="-15" data-y="0" data-z="105" class="image-3d">
 <video src="/assets/images/3DVideos/cyberpunk.mp4" playsinline="" autoplay="" muted="" loop="" data-x="15" data-y="0" data-z="120" class="image-3d"></video>
 <img src="/assets/images/3DImages/man.webp" data-x="-15" data-y="2" data-z="160" data-mobile-y="0" class="image-3d">
 <span class="text-paragraph-3d color-black mobile-small" data-x="0" data-y="8" data-mobile-y="2" data-z="165">We join forces with visionary enterprises,<br>from cutting-edge startups to Fortune 500<br>corporations.</span>
 <span class="text-paragraph-3d color-black mobile-small" data-x="0" data-y="-2" data-mobile-y="0" data-z="165">With 100+ brand partners, 71Three has<br>achieved expert level experience in all<br>things digital.</span>
 <img src="/assets/images/3DImages/background.webp" class="background" id="background" data-x="0" data-y="0" data-z="360">
 <img src="/assets/images/3DImages/Background-logo.svg" class="svg-3d-logo" id="backgroundLogo" data-x="0" data-y="0" data-z="230">
 <span class="text-paragraph-3d color-white centered mobile-medium line-height-extra" data-x="0" data-y="3" data-z="290" data-mobile-y="2">Emotional experiences that engage the soul<br>and deliver results. Our digital marketing services<br>give brands an unfair competitive advantage.</span>
 <img src="/assets/images/3DImages/men-on-chair.png" data-x="15" data-y="0" data-z="350" class="image-3d">
 <img src="/assets/images/3DImages/woman-on-chair.png" data-x="-15" data-y="0" data-z="360" class="image-3d">
 <span class="heading-3d color-black big" data-centered="centered" data-x="0" data-y="7" data-z="370">DRIVEN <br>BY<br>AMBITION</span>
 <img src="/assets/images/3DImages/car.webp" data-x="0" data-y="-4" data-z="380" data-mobile-y="-2" class="image-3d">
 <img src="/assets/images/3DImages/girl.webp" data-x="10" data-y="-8" data-z="435" class="image-3d-big">
 <img src="/assets/images/3DImages/boy.webp" data-x="-20" data-y="-5" data-z="440" class="image-3d">
 <img src="/assets/images/3DImages/boy2.png" data-x="10" data-y="-5" data-z="450" class="image-3d">
 <img src="/assets/images/3DImages/girl2.png" data-x="-10" data-y="-5" data-z="460" class="image-3d">
 <video src="/assets/images/3DVideos/colors.mp4" autoplay="" muted="" loop="" playsinline="" data-x="0" data-y="0" data-z="465" class="image-3d"></video>
 <span class="heading-3d color-white big left-align less-line-height" data-x="-20" data-y="12" data-z="525" data-mobile-x="-13" data-centered="false">LOVED <br>BY ALL,<br>BIG AND SMALL.</span>
 <span class="text-paragraph-3d color-white" data-x="10" data-y="-12" data-mobile-x="-13" data-z="525">“71Three isn't an ordinary agency.<br>They're dreamers and transformed<br>our brand into a powerhouse.”</span>
 <span class="text-paragraph-3d small color-white" data-x="10" data-y="-19" data-mobile-x="-13" data-z="525">Sam K <br>CEO, Zara LED</span>
 <img src="/assets/images/3DImages/circle.svg" data-x="0" data-y="0" data-z="528.1" id="circleDot">
 <img src="/assets/images/3DImages/pattern.svg" class="svg-3d-logo" data-x="-144" data-y="102.5" data-mobile-x="-144" data-z="550" id="background2">
 <img src="/assets/images/3DImages/plane.png" data-x="-5" data-y="0" data-z="590" class="image-3d" data-mobile-x="-5">
 <span class="heading-3d color-black big left-align" data-centered="false" data-x="5" data-y="3" data-z="610" data-mobile-x="-3">PLAYING<br>IN THE<br>BIG LEAGUES</span>
 <span class="text-paragraph-3d small color-black" data-x="20" data-y="-15" data-z="610" data-mobile-x="-3">
 Bold ideas, executed with precision.<br>This is where creative grit meets<br>technical firepower.
 </span>
 <span class="heading-3d big bold mobile-medium color-black" data-centered="centered" data-x="0" data-y="0" data-z="660">WIN WITH US</span>
 <img src="/assets/images/3DImages/award.png" data-x="-5" data-y="0" data-z="680" class="image-3d-small">
 <span class="text-paragraph-3d mobile-medium color-black" data-x="5" data-y="-10" data-z="680" data-mobile-x="-10" data-mobile-y="-8">
 We collaborate with forward-thinking brands<br>to defy conventions, crafting polished,<br>memorable experiences that leave a lasting<br>impression.
 </span>
</div>
 </div>
```

## APPENDIX A3: Recent Projects + bottom text
```html
<div class="content">
 <section class="faq-wrp prap2" data-bg2="#fff" id="prap2" data-cursor-text="Launch">
 <div id="ball2"></div>
 <div id="cursor-text2"></div>
 <div class="section-title">
 <h2>Recent Projects</h2>
 </div>
 <div class="faq-section" data-cursor-text="Launch">
 <div class="custom-cursor2">LAUNCH</div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://jfvegancafe.com/">Just Falafel Vegan Cafe</a><a target="_blank" href="https://jfvegancafe.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/just falafel.png" alt="Just falafel" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://citysidehomes.com/">Cityside Homes</a><a target="_blank" href="https://citysidehomes.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/cityside.jpg" alt="CitySide" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://southlandspice.com/">Southland Spice</a><a target="_blank" href="https://southlandspice.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/Southland.webp" alt="Southland Spice" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://zaraled.com/">Zara LED</a><a target="_blank" href="https://zaraled.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/10 Zara LED.jpg" alt="faq-img-1" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://www.clearcapllc.com/">Clear Capital</a><a target="_blank" href="https://www.clearcapllc.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/13 Clear Capital.jpg" alt="faq-img-5" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://keenermanage.com/">Keener Management</a><a target="_blank" href="https://keenermanage.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/keener management.jpg" alt="Kenner-manage" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://houstonaestheticlab.com/">Aesthetic Lab</a><a target="_blank" href="https://houstonaestheticlab.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/12 Aesthetic Lab.jpg" alt="faq-img-3" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3> <a target="_blank" href="https://malachiteinnovations.com/">Range Impact</a><a target="_blank" href="https://malachiteinnovations.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/14 Malachite Innovations.jpg" alt="faq-img-6" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://starstuddednights.com/">Star Studded Nights</a><a target="_blank" href="https://starstuddednights.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/ssn.png" alt="ssn" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://blackacrebuilders.com/">Blackacre Builders</a><a target="_blank" href="https://blackacrebuilders.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/15 Blackacre Builders.jpg" alt="faq-img-7" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="http://parkspringmultifamily.com/">Parkspring</a><a target="_blank" href="http://parkspringmultifamily.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/2 Parkspring.png" alt="faq-img-8" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://booksbyberry.com/">Books by Berry</a><a target="_blank" href="https://booksbyberry.com/">Visit Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/11 Books by Berry.png" alt="faq-img-2" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://dmiplaw.com/">D'Ambrosio &amp; Menon PLLC</a><a target="_blank" href="https://dmiplaw.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/6 D'Ambrosio &amp; Menon PLLC.jpg" alt="faq-img-9" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://texasolive.com/">Texas Olive</a><a target="_blank" href="https://texasolive.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/16 Texas Olive.png" alt="faq-img-5" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://keenerinvest.com/">Keener Investment</a><a target="_blank" href="https://keenerinvest.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/1 Keener Investment.png" alt="faq-img-4" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://reospice.com/">REO Spice</a><a target="_blank" href="https://reospice.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/4 REO Spice.png" alt="faq-img-9" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://mrreward.com/">Mr Reward</a><a target="_blank" href="https://mrreward.com/">View Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/3 Mr Reward.png" alt="faq-img-9" class="img-fluid">
 </div>
 </div>
 <div class="faq-block">
 <div class="faq-text">
 <h3><a target="_blank" href="https://envirosep.com/">EnviroSep</a><a target="_blank" href="https://envirosep.com/">Visit Site</a>
 <div class="custom-cursor">View Site</div>
 </h3>
 </div>
 <div class="faq-img" id="faq-img">
 <img src="/assets/images/portfolio-image/7 EnviroSep.jpg" alt="faq-img-9" class="img-fluid">
 </div>
 </div>
 </div>
 </section>
 <section class="bottom-text" data-bg2="#fff">
 <div class="sub-title" data-aos="fade-up" data-aos-easing="linear">
 <h3>71Three's digital marketing services gives brands an unfair competitive advantage. We don't just
 make your vision come to life with pretty graphics and fancy whizzbangs. We also dive deep into
 your entire business, target market, and business goals to create something exceptional that
 packs a mighty ROI punch.
 </h3>
 </div>
 </section>
 </div>
```

## APPENDIX B: Inline scripts (verbatim)

### Inline script 0: Preloader counter (put right after #preloader-projects)
```html
<script>
(function() {
        var countEl = document.getElementById('preloader-count');
        var preloaderEl = document.getElementById('preloader-projects');
        var gooBlur = document.getElementById('goo-blur');
        var gooMatrix = document.getElementById('goo-matrix');

        var blobs = [
            document.getElementById('blob-1'),
            document.getElementById('blob-2'),
            document.getElementById('blob-3')
        ];

        // ─── Counter ───
        // Starts counting the moment this inline script runs — before the 3D
        // module and its assets are even fetched. The pace spreads across the
        // real load time: a fast (cached) load counts fast, a slow first load
        // keeps counting right through it — the curve always moves (never
        // flat), so no number ever "sticks". 100 only arrives from a real
        // "loaded" signal, then the last stretch eases in with every digit
        // visible and the preloader exits.
        var startTime = performance.now();
        var lastTick = startTime;
        var shown = 0;        // displayed value (float 0-100)
        var lastDisplayed = -1;
        var realTarget = 0;   // real progress pushed by the scene LoadingManager
        var done = false;     // real load finished → run to 100 and exit
        var finishStart = 0;
        var finishFrom = 0;
        var finishDur = 0;
        var MIN_TOTAL = 2000; // the whole 0→100 count never takes less than this
        var TAU = 2200;       // creep curve time constant (ms)
        var next;

        function updateCounter() {
            var rounded = Math.floor(shown);
            if (rounded !== lastDisplayed) {
                lastDisplayed = rounded;
                countEl.textContent = rounded;
            }
        }

        function tick(now) {
            var dt = (now - lastTick) / 1000;
            lastTick = now;
            // frame-gap guard (tab switch, resize jank, heavy relayout): one
            // long gap must never jump the count — it catches up smoothly
            // over the following frames instead
            if (dt > 0.25) dt = 0.05;
            else if (dt > 0.1) dt = 0.1;

            if (!done) {
                var rate = 1 - Math.pow(0.85, dt * 60);
                var maxStep = dt * 60;
                // creep: quick at first, slowing as it climbs, but always
                // moving — 100 is reserved for the real load signal.
                // Pacing follows ONLY the creep curve: scene item progress
                // arrives in bursts and plateaus between items, which made
                // the count visibly stick — the scene's 100 still triggers
                // the early finish below.
                var creep = Math.min(99, 100 * (1 - Math.exp(-(now - startTime) / TAU)));
                var target = creep;
                shown = Math.min(target, Math.min(shown + (target - shown) * rate, shown + maxStep));
                updateCounter();
                requestAnimationFrame(tick);
            } else {
                // final run to 100: linear and evenly paced — its duration
                // adapts so the full count takes at least MIN_TOTAL and no
                // digit is skipped (≤ ~1 digit per frame)
                if (!finishStart) {
                    finishStart = now;
                    finishFrom = shown;
                    // ~50 digits/sec pacing, min 2s total — so an early
                    // "loaded" signal (cached load) never triggers a burst
                    finishDur = Math.max(300, (100 - finishFrom) * 20, MIN_TOTAL - (now - startTime));
                    window.__preloader.dismissed = true;
                }
                var t = Math.min(1, (now - finishStart) / finishDur);
                // ease-in-out: speed ramps up from the creep's pace and
                // settles into 100 — no abrupt jump when the signal is early
                var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                var targetPos = finishFrom + (100 - finishFrom) * e;
                shown = Math.min(targetPos, shown + dt * 60); // ≤ ~1 digit/frame
                updateCounter();
                if (t >= 1) {
                    countEl.textContent = "100";
                    setTimeout(exitAnimation, 40);
                    return;
                }
                requestAnimationFrame(tick);
            }
        }

        // Expose API for Scene/script.js to push progress
        window.__preloader = {
            dismissed: false,
            setTarget: function(v) {
                v = Math.max(0, Math.min(100, v));
                if (v >= 100) {
                    if (!done) done = true; // triggers the final run to 100
                } else {
                    realTarget = Math.max(realTarget, v); // ratchet up only
                }
            },
            dismiss: function() { if (!done) done = true; }
        };

        requestAnimationFrame(tick);

        // Window load is the final say: finish immediately, no grace period —
        // the count lands on 100 right as the content is ready to show.
        window.addEventListener('load', function() {
            if (!done) done = true;
        });

        // Safety: if no loader ever reports (script error, blocked CDN),
        // finish anyway so the page never stays locked behind the preloader.
        setTimeout(function() { if (!done) done = true; }, 12000);

          function exitAnimation() {
            var tl = gsap.timeline();

            // "100" fades out with a blur(3px) filter
            tl.to(countEl, {
                opacity: .0,
                filter: 'blur(5px)',
                duration: 0.65,
                ease: "power2.inOut"
            }, 0);

            // whole preloader fades out
            tl.to(preloaderEl, {
                opacity: 0, duration: 0.85, ease: "power2.inOut",
                onStart: function() { preloaderEl.style.pointerEvents = 'none'; },
                onComplete: function() {
                    preloaderEl.remove();
                    document.documentElement.style.overflow = '';
                }
            }, "-=0.2");
        }

        // Lock scrolling initially
        document.documentElement.style.overflow = 'hidden';
    })();
</script>
```

### Inline script 1: Page mode flag (head)
```html
<script>
var page_mode="no_menu_blur";
</script>
```

### Inline script 2: Header dropdown "#" links guard
```html
<script>
document.addEventListener('click', function (e) {
            const link = e.target.closest('.header-drop-down a');

            if (link && link.getAttribute('href') === '#') {
                e.preventDefault();
            }
        });
</script>
```

### Inline script 3: Footer canvas (ONLY if your shared footer does not already include it)
```html
<script>
const canvas = document.getElementById('tl-footer-canvas');
        const footer = document.querySelector('.tl-site-footer');
        const loadingEl = document.getElementById('tl-footer-loading');

        if (canvas && footer) {
            let app = null;

            // keep the canvas's internal resolution in sync with the FOOTER's box,
            let resizeQueued = false;
            function sizeCanvasToFooter() {
                resizeQueued = false;
                const rect = footer.getBoundingClientRect();
                if (!rect.width || !rect.height) return;
                canvas.width = rect.width;
                canvas.height = rect.height;
            }
            function queueResize() {
                if (resizeQueued) return;
                resizeQueued = true;
                requestAnimationFrame(sizeCanvasToFooter);
            }

            let pointerX = 0, pointerY = 0, pointerQueued = false;
            function flushPointer() {
                pointerQueued = false;
                canvas.dispatchEvent(new MouseEvent('mousemove', {
                    clientX: pointerX,
                    clientY: pointerY,
                    bubbles: true
                }));
            }
            function onPointerMove(e) {
                pointerX = e.clientX;
                pointerY = e.clientY;
                if (pointerQueued) return;
                pointerQueued = true;
                requestAnimationFrame(flushPointer);
            }

            function randomColors(count) {
                return new Array(count)
                    .fill(0)
                    .map(() => "#" + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'));
            }

            function onFooterClick() {
                if (!app) return;
                app.tubes.setColors(randomColors(3));
                app.tubes.setLightsColors(randomColors(4));
            }

            async function initTubes() {
                if (app) return;
                const { default: TubesCursor } = await import(
                    "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js"
                );

                sizeCanvasToFooter();

                await new Promise((resolve) => {
                    if ('requestIdleCallback' in window) {
                        requestIdleCallback(resolve, { timeout: 1000 });
                    } else {
                        requestAnimationFrame(resolve);
                    }
                });

                app = TubesCursor(canvas, {
                    tubes: {
                        colors: ["#f967fb", "#53bc28", "#6958d5"],
                        lights: {
                            intensity: 200,
                            colors: ["#83f36e", "#fe8a2e", "#ff008a", "#60aed5"]
                        }
                    }
                });

                window.addEventListener('resize', queueResize, { passive: true });
                footer.addEventListener('pointermove', onPointerMove, { passive: true });
                footer.addEventListener('click', onFooterClick);

                // fade the scene in only once it's actually rendering, so the footer
                // never flashes an unstyled canvas
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        canvas.classList.add('is-ready');
                        loadingEl?.classList.add('is-hidden');
                    });
                });
            }

            // Warm up the effect (module import + WebGL context + shader compile) shortly
            const footerObserver = new IntersectionObserver((entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        footerObserver.disconnect();
                        initTubes();
                    }
                }
            }, { rootMargin: '100% 0px' });

            footerObserver.observe(footer);
        }
</script>
```

### Inline script 5: Custom cursor for the Recent Projects list (end of body, after jQuery)
```html
<script>
var distanceToTop = 0;
        var distanceToTop2 = 0;
        var ball = document.getElementById("ball");
        var cursorText = document.getElementById("cursor-text");
        var ball2 = document.getElementById("ball2");
        var cursorText2 = document.getElementById("cursor-text2");
        var someDiv = document.getElementById('prap');
        var someDiv2 = document.getElementById('prap2');
        var someDiv9 = document.getElementById('prap9');
        distanceToTop = someDiv ? someDiv.getBoundingClientRect().top : 0;
        distanceTobottom = someDiv9 ? someDiv9.getBoundingClientRect().top : 0;
        distanceToTop2 = someDiv2 ? someDiv2.getBoundingClientRect().top : 0;
        window.addEventListener('scroll', function (ev) {
            if (someDiv) distanceToTop = someDiv.getBoundingClientRect().top;
            if (someDiv2) distanceToTop2 = someDiv2.getBoundingClientRect().top;
            // if(distanceToTop < 0){
            distanceToTop = 0;
            if (ball) ball.style.position = "fixed";
            if (cursorText) cursorText.style.position = "fixed";
            // }else{
            //     ball.style.position = "absolute";
            //     cursorText.style.position = "absolute";
            // }
            // if(distanceToTop2 < 0){
            distanceToTop2 = 0;
            if (ball2) ball2.style.position = "fixed";
            if (cursorText2) cursorText2.style.position = "fixed";
            // }else{
            //     ball2.style.position = "absolute";
            //     cursorText2.style.position = "absolute";
            // }
        });


        var hoverAreas = document.querySelectorAll('.projects-item');
        var hoverAreas2 = document.querySelectorAll('.faq-section');

        var lastHoveredElement = null;

        var scrollTimer, lastScrollFireTime = 0;
        // var viewportOffset = hoverAreas[0].offsetTop;
        // document.addEventListener('onWheel', updateCursor);
        document.addEventListener('mousemove', updateCursor);
        document.addEventListener('wheel', updateCursor);


        var lastHoveredElement2 = null;
        document.addEventListener('mousemove', updateCursor2);
        document.addEventListener('wheel', updateCursor2);
        var el = document.getElementsByClassName('projects-wrp');
        function updateCursor(e) {
            if (!ball || !cursorText) return;
            var x = e.clientX;
            var y = e.clientY - distanceToTop;
            var scrollX = window.pageXOffset || document.documentElement.scrollLeft;
            var scrollY = window.pageYOffset || document.documentElement.scrollTop;
            ball.style.left = x + scrollX + "px";
            ball.style.top = y + "px";
            cursorText.style.left = x + scrollX + "px";
            cursorText.style.top = y + "px";

            if (lastHoveredElement === null) {
                ball.style.display = 'block';
                ball.style.height = "0px";
                ball.style.width = "0px";
                cursorText.style.opacity = '0';
            }
        }
        function updateCursor2(e) {
            var x = e.clientX;
            var y = e.clientY - distanceToTop2;
            var scrollX = window.pageXOffset || document.documentElement.scrollLeft;
            var scrollY = window.pageYOffset || document.documentElement.scrollTop;
            ball2.style.left = x + scrollX + "px";
            ball2.style.top = y + "px";
            cursorText2.style.left = x + scrollX + "px";
            cursorText2.style.top = y + "px";

            if (lastHoveredElement2 === null) {
                ball2.style.display = 'block';
                ball2.style.height = "0px";
                ball2.style.width = "0px";
                cursorText2.style.opacity = '0';
            }
        }

        function handleHoverEnter(e) {
            if (!ball || !cursorText) return;
            cursorText.innerHTML = e.target.getAttribute('data-cursor-text');
            cursorText.style.opacity = '1';
            ball.style.height = "100px";
            ball.style.width = "100px";
            ball.style.display = 'block';
            lastHoveredElement = e.target;
        }

        function handleHoverLeave(e) {
            if (!ball || !cursorText) return;
            cursorText.style.opacity = '0';
            ball.style.display = 'none';
            lastHoveredElement = null;
            cursorText.innerHTML = '';
        }

        hoverAreas.forEach((hoverArea) => {
            hoverArea.addEventListener('scroll', handleHoverEnter);
            hoverArea.addEventListener('mouseenter', handleHoverEnter);
            hoverArea.addEventListener('mouseleave', handleHoverLeave);
        });
        // hoverAreas[0].addEventListener('scroll', handleHoverEnter);
        // hoverAreas[0].addEventListener('mouseenter', handleHoverEnter);
        // hoverAreas[0].addEventListener('mouseleave', handleHoverLeave);

        function handleHoverEnter2(e) {
            cursorText2.innerHTML = e.target.getAttribute('data-cursor-text');
            cursorText2.style.opacity = '1';
            ball2.style.height = "100px";
            ball2.style.width = "100px";
            ball2.style.display = 'block';
            lastHoveredElement2 = e.target;
        }

        function handleHoverLeave2(e) {
            cursorText2.style.opacity = '0';
            ball2.style.display = 'none';
            lastHoveredElement2 = null;
            cursorText2.innerHTML = '';
        }



        // hoverAreas2[0].addEventListener('scroll', handleHoverEnter2);
        // hoverAreas2[0].addEventListener('scroll', handleHoverLeave2);
        hoverAreas2[0].addEventListener('mouseenter', handleHoverEnter2);
        hoverAreas2[0].addEventListener('mouseleave', handleHoverLeave2);
</script>
```

### Inline script 6: Video observer flag (head, before scripts)
```html
<script>
window.disableVideoObserver = true;
</script>
```

