import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { logoShown, loaderDone } from './loader.js';
import { renderSections } from './render.js';
import { initLenis, startScroll } from './lenis-setup.js';
import { initHeader, initVideoObserver } from './header.js';
import { initCarousel3d } from './carousel3d.js';
import { initCombinedScroll } from './combined-scroll.js';
import { initServices } from './services.js';
import { initScrollCards } from './scroll-cards.js';
import { initFaq } from './faq.js';
import { initFooter } from './footer.js';

const lenis = initLenis();
initHeader(loaderDone);
document.querySelector('.hero-info a').addEventListener('click', (event) => {
  event.preventDefault();
  const projects = document.getElementById('projects');
  if (lenis) lenis.scrollTo(projects);
  else projects.scrollIntoView({ behavior: prefersReducedMotion ? 'instant' : 'smooth' });
});
// Prepare the scroll layout while the completed logo covers the page.
// The first wheel or touch event should only advance existing timelines.
const sectionsReady = logoShown.then(() => {
  renderSections();
  initCarousel3d(lenis);
  initScrollCards();
  initCombinedScroll();
  initServices();
  initVideoObserver();
  initFaq();
  initFooter();
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  return document.documentElement.clientWidth;
});

Promise.all([loaderDone, sectionsReady]).then(([, layoutWidth]) => {
  // Only remeasure if unlocking the page actually added a scrollbar.
  if (layoutWidth !== document.documentElement.clientWidth) ScrollTrigger.refresh();
  lenis?.resize();
  startScroll();
  document.documentElement.dataset.ready = 'true';
});

// Exposed for debugging / the comparison scripts.
window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;
