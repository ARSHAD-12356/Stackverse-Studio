// About page glue. new-about.js is the reference script, copied verbatim and loaded as a
// classic deferred script right after this module (it relies on sloppy-mode globals, so it
// must not be imported as a module). It expects jQuery, imagesLoaded, gsap, SplitText,
// ScrollTrigger and Splitting as globals: expose them here, using the page's single GSAP
// instance (the one Lenis drives from js/page.js).
import jQuery from 'jquery';
import imagesLoaded from 'imagesloaded';
import Splitting from 'splitting';
import { gsap, ScrollTrigger } from '../gsap-setup.js';
import { SplitText } from 'gsap/SplitText';
import { stopScroll, startScroll } from '../lenis-setup.js';
import { initFounder } from './founder.js';

gsap.registerPlugin(SplitText);
Object.assign(window, { jQuery, $: jQuery, imagesLoaded, Splitting, gsap, ScrollTrigger, SplitText, initFounder });

// body.no-scroll holds the page still during the hero intro. The reference notes say the
// script removes it after the intro, but new-about.js has no such line, and our shared
// base.css makes .no-scroll a hard lock, so release it here when the intro finishes.
// On mobile phones or reduced motion, never lock scrolling behind the hero intro.
const isMobileOrCalm = window.matchMedia('(max-width: 767px), (prefers-reduced-motion: reduce)').matches;
let released = false;
function release() {
  if (released) return;
  released = true;
  document.body.classList.remove('no-scroll');
  startScroll();
  ScrollTrigger.refresh();
}
if (isMobileOrCalm) {
  release();
} else {
  stopScroll();
  window.addEventListener('about-hero:ready', () => {
    const done = window.__aboutHero && window.__aboutHero.introDonePromise;
    if (done) done.then(release);
    else release();
  }, { once: true });
  // Safety net: never leave the page locked if intro stalls.
  setTimeout(release, 2800);
}
