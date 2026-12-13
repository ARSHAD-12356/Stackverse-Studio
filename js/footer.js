// Footer WebGL "tubes" that follow the pointer (threejs-components TubesCursor, bundled
// from npm instead of the live site's runtime jsDelivr import). Loaded lazily once the
// footer is within one viewport; clicking the footer reshuffles the brand purples.
import { prefersReducedMotion } from './gsap-setup.js';
import { brand } from './theme.js';

export function initFooter() {
  const canvas = document.getElementById('tl-footer-canvas');
  const footer = document.querySelector('.tl-site-footer');
  const loadingEl = document.getElementById('tl-footer-loading');
  if (!canvas || !footer || prefersReducedMotion) return;

  let app = null;

  let resizeQueued = false;
  function sizeCanvasToFooter() {
    resizeQueued = false;
    const rect = footer.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    canvas.width = rect.width;
    canvas.height = rect.height;
  }
  const queueResize = () => {
    if (resizeQueued) return;
    resizeQueued = true;
    requestAnimationFrame(sizeCanvasToFooter);
  };

  // The canvas has pointer-events:none, so forward footer pointer moves to it (once per frame).
  let pointerX = 0, pointerY = 0, pointerQueued = false;
  const flushPointer = () => {
    pointerQueued = false;
    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: pointerX, clientY: pointerY, bubbles: true }));
  };
  const onPointerMove = (e) => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (pointerQueued) return;
    pointerQueued = true;
    requestAnimationFrame(flushPointer);
  };

  // Brand palette only (tokens from css/base.css); a click reshuffles which purple goes where.
  const palette = () => [brand.primaryLight, brand.primary, brand.primaryDark];
  const shuffled = (list) => list.map((c) => [Math.random(), c]).sort((a, b) => a[0] - b[0]).map(([, c]) => c);
  const lightColors = () => [...palette(), brand.white];

  const onFooterClick = () => {
    if (!app) return;
    app.tubes.setColors(shuffled(palette()));
    app.tubes.setLightsColors(shuffled(lightColors()));
  };

  async function initTubes() {
    if (app) return;
    let TubesCursor;
    try {
      ({ default: TubesCursor } = await import('threejs-components/build/cursors/tubes1.min.js'));
    } catch (err) {
      console.warn('[footer] tubes effect unavailable', err);
      return; // the gradient placeholder stays
    }
    sizeCanvasToFooter();
    await new Promise((resolve) => {
      if ('requestIdleCallback' in window) requestIdleCallback(resolve, { timeout: 1000 });
      else requestAnimationFrame(resolve);
    });
    try {
      app = TubesCursor(canvas, {
        tubes: {
          colors: palette(),
          lights: { intensity: 200, colors: lightColors() },
        },
      });
    } catch (err) {
      console.warn('[footer] WebGL init failed', err);
      return;
    }
    window.addEventListener('resize', queueResize, { passive: true });
    footer.addEventListener('pointermove', onPointerMove, { passive: true });
    footer.addEventListener('click', onFooterClick);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      canvas.classList.add('is-ready');
      loadingEl?.classList.add('is-hidden');
    }));
  }

  const observer = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      observer.disconnect();
      initTubes();
    }
  }, { rootMargin: '100% 0px' });
  observer.observe(footer);
}
