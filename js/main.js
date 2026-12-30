import imagesLoaded from 'imagesloaded';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { loaderDone } from './loader.js';
import { renderSections } from './render.js';
import { initLenis, startScroll } from './lenis-setup.js';
import { initHeader, initVideoObserver } from './header.js';
import { initCarousel3d } from './carousel3d.js';
import { initCombinedScroll, initServicesBackground } from './combined-scroll.js';
import { initCharismaticFlicker } from './reveal-text.js';
import { initServices } from './services.js';
import { initScrollCards } from './scroll-cards.js';
import { initFaq } from './faq.js';
import { initFooter } from './footer.js';

renderSections();
const lenis = initLenis();
initHeader(loaderDone);
document.querySelector('.hero-info a').addEventListener('click', (event) => {
  event.preventDefault();
  const projects = document.getElementById('projects');
  if (lenis) lenis.scrollTo(projects);
  else projects.scrollIntoView({ behavior: prefersReducedMotion ? 'instant' : 'smooth' });
});
loaderDone.then(startScroll);
initVideoObserver();
initCharismaticFlicker();
initServicesBackground();
initServices();
initFaq();
initFooter();

initCarousel3d();
initScrollCards();
initCombinedScroll();

requestAnimationFrame(() => {
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  loaderDone.then(() => { document.documentElement.dataset.ready = 'true'; });
});
document.fonts.ready.then(() => ScrollTrigger.refresh(true));
imagesLoaded(document.getElementById('page-sections'), () => ScrollTrigger.refresh(true));

// Exposed for debugging / the comparison scripts.
window.gsap = gsap;
window.ScrollTrigger = ScrollTrigger;
