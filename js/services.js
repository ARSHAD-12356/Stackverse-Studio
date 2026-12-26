// Services cards: pointer-driven 3D tilt with parallax on the illustration layers.
// Idle floating is CSS (css/services.css); it runs only while the section is visible.
import { gsap, prefersReducedMotion } from './gsap-setup.js';

const MAX_TILT = 5; // degrees
const LIFT = -10; // px
const SCALE = 1.012;

function initTilt(card) {
  const tilt = card.querySelector('.svc-card__tilt');
  const smooth = { duration: 0.8, ease: 'power3.out' };
  gsap.set(tilt, { transformPerspective: 1400 });
  const rotateX = gsap.quickTo(tilt, 'rotationX', smooth);
  const rotateY = gsap.quickTo(tilt, 'rotationY', smooth);

  // Nearer layers (higher depth) travel further, in SVG units.
  const layers = [...card.querySelectorAll('.svc-layer')].map((el) => ({
    depth: Number(el.dataset.depth),
    x: gsap.quickTo(el, 'x', { duration: 1, ease: 'power3.out' }),
    y: gsap.quickTo(el, 'y', { duration: 1, ease: 'power3.out' }),
    rotate: gsap.quickTo(el, 'rotation', { duration: 1.2, ease: 'power3.out' }),
    el,
  }));
  layers.forEach(({ el }) => gsap.set(el, { transformOrigin: '50% 50%' }));

  const lift = (on) => gsap.to(tilt, { y: on ? LIFT : 0, scale: on ? SCALE : 1, duration: 0.7, ease: 'power3.out', overwrite: 'auto' });

  const follow = (px, py) => {
    rotateX(-py * MAX_TILT);
    rotateY(px * MAX_TILT);
    layers.forEach(({ depth, x, y, rotate }) => {
      x(px * depth);
      y(py * depth * 0.7);
      rotate(px * depth * 0.04);
    });
  };

  card.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') lift(true); });
  card.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = card.getBoundingClientRect();
    follow(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  });
  card.addEventListener('pointerleave', () => {
    lift(false);
    follow(0, 0);
  });
}

export function initServices() {
  const section = document.querySelector('.svc');
  if (!section || prefersReducedMotion) return;

  new IntersectionObserver(([entry]) => section.classList.toggle('is-live', entry.isIntersecting)).observe(section);
  section.querySelectorAll('.svc-card').forEach(initTilt);
}
