// Boot sequence (mirrors the live site):
//   render sections -> header/FAQ/flicker/footer listeners -> loader (2.6s) ->
//   hero headline reveal -> unlock scroll (also waits for images) -> scroll animations
//   (carousel, cards, combined; refreshPriority in page order) -> hero auto-trail.
import imagesLoaded from 'imagesloaded';
import { gsap, ScrollTrigger } from './gsap-setup.js';
import { renderSections } from './render.js';
import { initLenis, startScroll } from './lenis-setup.js';
import { initHeader, initVideoObserver } from './header.js';
import { runLoader } from './loader.js';
import { revealHeroText } from './hero-text.js';
import { initHeroTrail } from './hero-trail.js';
import { initCarousel3d } from './carousel3d.js';
import { initCombinedScroll, initServicesBackground } from './combined-scroll.js';
import { initCharismaticFlicker } from './reveal-text.js';
import { initServices } from './services.js';
import { initScrollCards } from './scroll-cards.js';
import { initFaq } from './faq.js';
import { initFooter } from './footer.js';

const IMAGES_TIMEOUT_MS = 6000;

renderSections();
initLenis();
initHeader();
initVideoObserver();
initCharismaticFlicker();
initServicesBackground();
initServices();
initFaq();
initFooter();

// Resolves once every <img> in the sections has loaded (or failed), with a timeout so a
// lazy image that never enters the viewport cannot block the page.
const imagesReady = new Promise((resolve) => {
  imagesLoaded(document.getElementById('page-sections'), resolve);
  setTimeout(resolve, IMAGES_TIMEOUT_MS);
});

async function boot() {
  await runLoader();
  await revealHeroText();

  // Unlock 300ms after the headline settles, as on the live site, but only once images
  // are in (instead of waiting for window "load", which the streaming video can delay).
  await new Promise((r) => setTimeout(r, 300));
  await imagesReady;
  document.body.classList.remove('home-no-scroll');
  startScroll();
  ScrollTrigger.refresh();

  await new Promise((r) => setTimeout(r, 100));
  initCarousel3d();
  initScrollCards();
  initCombinedScroll();

  requestAnimationFrame(() => {
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    document.documentElement.dataset.ready = 'true'; // hook for the Playwright checks
  });

  const trail = initHeroTrail();
  trail.triggerAutoTrail();
  trail.startIntervalTimer();
}

boot();

// Exposed for debugging / the comparison scripts.
window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;
