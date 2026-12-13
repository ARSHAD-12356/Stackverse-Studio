// Digital Marketing page entry. marketing.js and campaign-bubble-effect.js are the
// reference scripts, copied verbatim; they expect jQuery, gsap and ScrollTrigger as
// globals, so expose the page's single GSAP instance (the one Lenis drives) first.
import jQuery from 'jquery';
import { gsap, ScrollTrigger } from '../gsap-setup.js';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);
Object.assign(window, { jQuery, $: jQuery, gsap, ScrollTrigger, SplitText });

// Order matters: marketing.js creates hero → stats → card-appear → build-around.
await import('./marketing.js');
await import('./campaign-bubble-effect.js');
