// Loader: the "S" mark (two halves sliding together) and the brand name are pure CSS
// (css/loader.css), so they play before this file loads. JS only holds the screen for 3.4s,
// then zooms the logo and fades out.
import { gsap, prefersReducedMotion } from './gsap-setup.js';
import { brand } from './theme.js';

const HOLD_MS = 3400;

// Paints the hero trail canvas solid white before the loader lifts, so the video
// never flashes through.
export function primeTrailVeil() {
  const canvas = document.getElementById('motion-trail-overlay');
  if (!canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  canvas.width = Math.max(1, Math.round((window.innerWidth || 1) * dpr));
  canvas.height = Math.max(1, Math.round((window.innerHeight || 1) * dpr));
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = brand.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/** Resolves when the loader starts fading out (the live site starts the banner then). */
export function runLoader() {
  const loader = document.querySelector('.ta-loader');
  if (!loader) return Promise.resolve();

  return new Promise((resolve) => {
    setTimeout(() => {
      primeTrailVeil();
      if (!prefersReducedMotion) {
        gsap.to('.ld-lockup', { duration: 0.6, scale: 1.2, ease: 'power2.in' });
      }
      gsap.to(loader, {
        duration: 0.6,
        autoAlpha: 0,
        ease: 'power2.inOut',
        onComplete: () => loader.remove(), // stops its looping animations
      });
      document.body.classList.add('peloader-done', 'loaded');
      resolve();
    }, prefersReducedMotion ? 300 : HOLD_MS);
  });
}
