// Smooth scroll (desktop only) + width-gated ScrollTrigger refresh.
//
// Live-site difference (agreed default): there, Lenis runs on its own rAF and ScrollTrigger
// only sees the native scroll. Here Lenis is driven by gsap.ticker and pushes every scroll
// to ScrollTrigger.update, so scrubbed timelines and Lenis share one clock.
import Lenis from '@studio-freight/lenis';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';

let lenis = null;

export function initLenis() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  const isMobile = window.matchMedia('(max-width: 767px)').matches;
  if (isMobile || prefersReducedMotion) return null;

  lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    smoothTouch: false,
    wheelMultiplier: 1,
    touchMultiplier: 2,
    infinite: false,
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  lenis.stop(); // Each page starts scrolling after its own setup.
  return lenis;
}

export const stopScroll = () => lenis?.stop();
export const startScroll = () => lenis?.start();
export const scrollToTop = () => {
  if (lenis) lenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'instant' : 'smooth' });
};

// ---- Width-gated refresh (mobile URL-bar height changes do not refresh) ----
const refreshHooks = [];
export const registerRefreshHook = (fn) => refreshHooks.push(fn);

let lastWidth = window.innerWidth;
let resizeTimer = null;
window.addEventListener('resize', () => {
  if (window.innerWidth === lastWidth) return;
  lastWidth = window.innerWidth;
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    for (const fn of refreshHooks) {
      try { fn(); } catch (e) { console.error(e); }
    }
    ScrollTrigger.refresh();
  }, 200);
});
