// Inner pages: shared header (injected from index.html by vite.config.js) and footer.
import { footer } from './render.js';
import { initLenis, startScroll } from './lenis-setup.js';
import { initHeader } from './header.js';
import { initFooter } from './footer.js';

document.getElementById('page-footer').innerHTML = footer();
initLenis();
initHeader();
initFooter();
startScroll();

if (document.querySelector('.tl-3d-dd-hero-content')) {
  import('./dd-tiles.js')
    .then(({ initDdTiles }) => initDdTiles())
    // Sections below the hero: their ScrollTriggers are created after the hero's.
    .then(() => import('./dd/sections.js'))
    .then(({ initDdSections }) => initDdSections())
    .catch((e) => console.error(e));
}

const ribbon =document.querySelector('[data-ribbon]');
if (ribbon) import('./ribbon.js').then(({ initRibbon }) => initRibbon(ribbon));
