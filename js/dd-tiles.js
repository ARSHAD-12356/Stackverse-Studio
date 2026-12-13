// /design-development, section after the hero: 48-tile 3D grid (DD-ANIMATIONS.md, "1. HERO").
// Rows fly in from deep z, merge into one full face at the scroll midpoint, then drift out
// the opposite way. Scrubbed against .grid-wrap's pass through the viewport.
import imagesLoaded from 'imagesloaded';
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';

const COLS = 6;
const ROW_DRIFT = [1, 0.72, 0.9, 1, 0.78, 0.86, 0.62, 0.94];
const hash = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const driftOf = (i) => ROW_DRIFT[Math.floor(i / COLS) % ROW_DRIFT.length];
const startFn = (i) => ({ x: driftOf(i) * (450 + hash(i) * 250) + (hash(i + 7) - 0.5) * 60, z: -1300 + hash(i + 13) * 1400 });
// Spec: x = driftOf(i) * 1 + (hash(i + 1) - 0.5) * 1. That leaves neighbours up to ~1% of a tile
// apart, which shows as dark seams in the merged face, so every tile lands exactly in place.
const midFn = () => ({ x: 0, z: 0 });
const endFn = (i) => ({ x: -driftOf(i) * (450 + hash(i + 29) * 250) + (hash(i + 41) - 0.5) * 60, z: -1300 + hash(i + 53) * 1400 });

const isMobile = () => window.matchMedia('(max-width: 767px)').matches;

function initGrid(section) {
  const gridWrap = section.querySelector('.grid-wrap');
  const grid = gridWrap.querySelector('.grid');
  const items = grid.querySelectorAll('.grid__item');
  const inners = grid.querySelectorAll('.grid__item-inner');

  // Scale at the merge so the face fills the viewport top to bottom with no empty corners.
  // At rotateY(-22deg) the far (left) edge projects shorter than the near (right) one, so the
  // far edge is sized to the full viewport height; the near edge runs slightly past it.
  // Uses layout size (not the transformed rect, so refreshes stay stable).
  // Solves s * H * P / (P + s * W/2 * sin22) = target height for s.
  const MERGE_ROT = 22 * Math.PI / 180;
  const MERGE_FILL = 0.965; // tuned so the far edge lands just past the viewport top and bottom (the centring shift below moves it a little further out)
  const mergeFit = () => {
    const P = parseFloat(getComputedStyle(section).getPropertyValue('--perspective')) || 1000;
    const W = gridWrap.offsetWidth;
    const H = gridWrap.offsetHeight;
    const T = innerHeight * MERGE_FILL;
    return Math.min(1.5, (T * P) / (H * P - T * (W / 2) * Math.sin(MERGE_ROT)));
  };
  // At the timeline midpoint the wrap's centre sits (end offset / 2) below the viewport centre:
  // 5% / 2 on desktop, 0 on mobile (end 'bottom 0%'). Lift it by that much at the merge.
  const mergeLift = () => (isMobile() ? 0 : -0.025 * innerHeight);
  // The rotation makes the near (right) edge project wider than the far one, so the face's
  // visual centre drifts right of the wrap's centre. Shift it back by that amount.
  const mergeShift = () => {
    const P = parseFloat(getComputedStyle(section).getPropertyValue('--perspective')) || 1000;
    const w = (mergeFit() * gridWrap.offsetWidth) / 2;
    const x = w * Math.cos(MERGE_ROT);
    const z = w * Math.sin(MERGE_ROT);
    return -((x * P) / (P - z) - (x * P) / (P + z)) / 2;
  };

  section.classList.add('init-3d');

  const tl = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: gridWrap,
      start: 'top 100%',
      end: () => (isMobile() ? 'bottom 0%' : 'bottom 5%'),
      scrub: 0.5,
      invalidateOnRefresh: true,
    },
  });

  tl.fromTo(grid, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0)
    .fromTo(gridWrap,
      { rotationY: -25, scale: 0.65, x: 0, y: 0 },
      { rotationY: -22, scale: mergeFit, x: mergeShift, y: mergeLift, duration: 1, ease: 'sine.in' }, 0)
    .to(gridWrap, { rotationY: -25, scale: 1, x: 0, y: 0, duration: 1, ease: 'sine.out' }, 1)
    .fromTo(items,
      { xPercent: (i) => startFn(i).x, z: (i) => startFn(i).z },
      { xPercent: (i) => midFn(i).x, z: 0, duration: 1, ease: 'sine.in' }, 0)
    .to(items, { xPercent: (i) => endFn(i).x, z: (i) => endFn(i).z, duration: 1, ease: 'sine.out' }, 1)
    .fromTo(inners, { scale: 2 }, { scale: 0.5, duration: 1, ease: 'power1.out' }, 0);

  // Triggers are live already; re-measure once the 48 backgrounds are in, without waiting on them.
  imagesLoaded(grid, { background: '.grid__item-inner' }, () => ScrollTrigger.refresh(true));
}

export function initDdTiles() {
  const section = document.querySelector('.tl-3d-dd-hero-content');
  if (!section) return;

  const video = section.querySelector('video');
  if (video) { video.muted = true; video.play?.().catch(() => {}); }

  if (prefersReducedMotion) return; // CSS shows the merged face, no scrubs.

  try { initGrid(section); } catch (e) { console.error(e); }
}
