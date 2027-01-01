// /design-development, section 1: "Everything required to build the right website."
// (DD-ANIMATIONS.md, section 2.)
// a) rows slide in from x:-40 once the list reaches 75% of the viewport;
// b) a violet highlight follows the row whose centre is nearest the viewport centre.
import { gsap, prefersReducedMotion } from '../gsap-setup.js';
import { registerRefreshHook } from '../lenis-setup.js';

export function initServicesList({ refreshPriority = 0 } = {}) {
  const wrapper = document.querySelector('.right-website-list-wrapper');
  if (!wrapper) return;
  const items = [...wrapper.querySelectorAll('.single-website-build-content')];
  const layers = wrapper.querySelectorAll('.moving-building-bg');

  // a) Entrance
  if (!prefersReducedMotion) {
    gsap.fromTo(items,
      { opacity: 0, x: -40 },
      {
        opacity: 1, x: 0, duration: 0.75, ease: 'power2.out', stagger: 0.15,
        scrollTrigger: { trigger: wrapper, start: 'top 75%', once: true, refreshPriority },
      });
  }

  if (!layers.length || !items.length) return;

  // b) Highlight band
  let boxes = [];
  const measure = () => { boxes = items.map((el) => ({ top: el.offsetTop, height: el.offsetHeight })); };

  let active = -1;
  const moveTo = (i, instant) => {
    active = i;
    const { top, height } = boxes[i];
    if (instant) gsap.set(layers, { y: top, height });
    else gsap.to(layers, { y: top, height, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });
  };

  const nearest = () => {
    const mid = innerHeight / 2 - wrapper.getBoundingClientRect().top;
    let best = 0;
    let bestDist = Infinity;
    boxes.forEach(({ top, height }, i) => {
      const d = Math.abs(top + height / 2 - mid);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  };

  const remeasure = () => {
    measure();
    if (active >= 0) moveTo(active, true);
  };

  measure();
  moveTo(nearest(), true);

  // rAF loop, running only while the list is on screen.
  let raf = 0;
  const tick = () => {
    const i = nearest();
    if (i !== active) moveTo(i, false);
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !raf) raf = requestAnimationFrame(tick);
    else if (!entry.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(wrapper);

  // Rows change height whenever text re-wraps (resize, fonts, CSS updates); re-measure then,
  // so the band always lands exactly on its row instead of an old position.
  const ro = new ResizeObserver(remeasure);
  ro.observe(wrapper);
  items.forEach((el) => ro.observe(el));

  registerRefreshHook(remeasure);
  window.addEventListener('load', remeasure);
  document.fonts?.ready.then(remeasure);
}
