// Contact page glue. new-contact.js is the reference script, copied verbatim and loaded as a
// classic deferred script right after this module. It only needs the DOM, but the page loads
// the same library set as the other pages, so expose the globals the same way (one GSAP
// instance, the one Lenis is driven by in js/page.js).
import jQuery from 'jquery';
import imagesLoaded from 'imagesloaded';
import Splitting from 'splitting';
import { gsap, ScrollTrigger } from '../gsap-setup.js';
import { SplitText } from 'gsap/SplitText';
import { stopScroll, startScroll } from '../lenis-setup.js';

gsap.registerPlugin(SplitText);
Object.assign(window, { jQuery, $: jQuery, imagesLoaded, Splitting, gsap, ScrollTrigger, SplitText });

// new-contact.js puts html.tl-is-intro on while the intro (and the scroll-back to the cockpit)
// plays, and the CSS locks overflow then. Lenis scrolls with scrollTo(), which ignores
// overflow:hidden, so hold Lenis for exactly as long as that class is on.
const root = document.documentElement;
const sync = () => (root.classList.contains('tl-is-intro') ? stopScroll() : startScroll());
sync();
new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['class'] });
