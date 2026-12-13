// Loader: the Stackverse Studio logo pieces assemble via CSS keyframes (css/loader.css); JS fades the logo in, holds 3s, then fades the loader out.
import { gsap, prefersReducedMotion } from './gsap-setup.js';
import { brand } from './theme.js';

const HOLD_MS = 3000;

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
    gsap.to('.logoanimation', {
      duration: 0.1,
      autoAlpha: 1,
      ease: 'expo.inOut',
      onComplete() {
        setTimeout(() => {
          primeTrailVeil();
          gsap.to(loader, { duration: 0.5, autoAlpha: 0, ease: 'expo.inOut' });
          document.body.classList.add('peloader-done', 'loaded');
          loader.style.willChange = 'auto';
          resolve();
        }, prefersReducedMotion ? 300 : HOLD_MS);
      },
    });
  });
}
