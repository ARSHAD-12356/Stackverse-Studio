import { gsap, prefersReducedMotion } from './gsap-setup.js';

async function runLoader() {
  const root = document.documentElement;
  const loader = document.querySelector('.ta-loader');
  if (!loader || !root.hasAttribute('data-loading')) return;

  // The last STUDIO letter finishes at 2.85s. Follow its actual CSS clock,
  // since first paint can be much later than the HTML being parsed.
  const lastLetter = loader.querySelector('.ld-sub:last-child')?.getAnimations()[0];
  if (lastLetter && !prefersReducedMotion) {
    await lastLetter.finished.catch(() => {});
    if (!loader.isConnected) return;
  }
  const exitAt = performance.now() + (prefersReducedMotion ? 300 : 550);
  return new Promise((resolve) => {
    const timeline = gsap.timeline({ paused: true });
    if (!prefersReducedMotion) {
      timeline.to(loader.querySelector('.ld-lockup'), { duration: .6, scale: 1.2, ease: 'power2.in' }, 0);
    }
    timeline.to(loader, { duration: prefersReducedMotion ? .15 : .6, opacity: 0, ease: 'power2.inOut' }, 0);

    // Lenis disables GSAP's lag smoothing. A long WebGL startup frame should
    // never consume the zoom and fade before the browser can paint them.
    function advance(_, deltaMs) {
      if (document.hidden || performance.now() < exitAt) return;
      timeline.time(timeline.time() + Math.min(deltaMs, 50) / 1000);
      if (timeline.progress() < 1) return;
      gsap.ticker.remove(advance);
      loader.remove();
      root.removeAttribute('data-loading');
      document.body.classList.add('loaded');
      resolve();
    }
    gsap.ticker.add(advance);
    root.dataset.loading = 'active';
  });
}

// Both home entry points share a single hand-off. Inner pages skip this module.
export const loaderDone = runLoader();
