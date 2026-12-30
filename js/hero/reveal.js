import { gsap } from 'gsap';

export function reveal(hero) {
  const count = hero.querySelector('.hero-info strong span');
  const root = document.documentElement;
  if (!root.hasAttribute('data-hero-pending')) return;

  hero.classList.add('is-revealing');
  const timeline = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: 1 } })
    .from('.hero-word', {
      opacity: 0, yPercent: 118, rotation: 3, rotationX: -34, transformPerspective: 680,
      transformOrigin: 'left bottom', stagger: .085, duration: 1.12,
      clearProps: 'opacity,transform,transformOrigin',
    }, 0)
    .from('.hero-line em', {
      opacity: 0, clipPath: 'inset(-50% 100% -50% 0%)', scale: .84, x: -16, y: 20, color: '#c490ff',
      clearProps: 'opacity,color,clipPath,transform',
      onComplete: () => hero.classList.remove('is-revealing'),
    }, .83)
    .from('.hero-copy p', { opacity: 0, y: 26, clearProps: 'transform,opacity' }, .88)
    .from('.hero-actions a', { opacity: 0, y: 25, stagger: .1, clearProps: 'transform,opacity' }, 1.03)
    .from('.hero-info .studio-rule', { scaleX: 0, duration: 1.3 }, .75)
    .from('.hero-mark i, .hero-info p, .hero-info a', { opacity: 0, y: 8, stagger: .05, clearProps: 'opacity,transform' }, 1.14)
    .from(count, { innerText: 0, snap: { innerText: 1 }, duration: 1.28, ease: 'power2.out' }, 1.16);

  // Lenis disables GSAP lag smoothing globally. Don't let a slow first paint
  // or shader compilation skip the text animation on a cold reload.
  function advance(_, deltaMs) {
    if (document.hidden) return;
    timeline.time(timeline.time() + Math.min(deltaMs, 50) / 1000);
    if (timeline.progress() === 1) gsap.ticker.remove(advance);
  }
  root.removeAttribute('data-hero-pending');
  gsap.ticker.add(advance);
  return () => {
    gsap.ticker.remove(advance);
    timeline.kill();
  };
}

