// /latest-work: shared header + footer only. This page runs on the original 71Three
// stack (body.no-lenis), so unlike js/page.js it never starts Lenis.
import { footer } from '../render.js';
import { initHeader } from '../header.js';
import { initFooter } from '../footer.js';

document.getElementById('page-footer').innerHTML = footer();
initHeader();
initFooter();
