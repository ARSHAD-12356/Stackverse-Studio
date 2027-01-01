import { gsap } from 'gsap';

// Sample the existing power3.out curve for compositor-driven transforms.
const ease = gsap.parseEase('power3.out');
const easing = CSS.supports('animation-timing-function', 'linear(0, 1)')
  ? `linear(${Array.from({ length: 33 }, (_, i) => ease(i / 32).toFixed(5)).join(', ')})`
  : 'cubic-bezier(.165, .84, .44, 1)';

export function reveal(hero, onSettled) {
  const root = document.documentElement;
  if (!root.hasAttribute('data-hero-pending')) {
    onSettled?.();
    return () => {};
  }
  hero.classList.add('is-revealing');

  // All words share one document timeline, independent of WebGL frame times.
  const animations = [];
  function enter(selector, from, to, delay, duration = 1000, stagger = 0) {
    hero.querySelectorAll(selector).forEach((el, index) => {
      animations.push(el.animate([from, to], {
        duration, delay: delay + index * stagger, easing, fill: 'backwards',
      }));
    });
  }

  const settled = { opacity: 1, transform: 'none' };
  const rise = y => ({ opacity: 0, transform: `translate3d(0, ${y}px, 0)` });
  enter('.hero-word', {
    opacity: 0, transform: 'perspective(680px) translateY(118%) rotate(3deg) rotateX(-34deg)',
  }, settled, 0, 1120, 85);
  enter('.hero-line em', {
    opacity: 0, transform: 'translate3d(-16px, 20px, 0) scale(.84)',
    clipPath: 'inset(-50% 100% -50% 0%)', color: '#c490ff',
  }, { ...settled, clipPath: 'inset(-50% 0% -50% 0%)', color: 'var(--studio-accent)' }, 830);
  enter('.hero-copy p', rise(26), settled, 880);
  enter('.hero-actions a', rise(25), settled, 1030, 1000, 100);
  enter('.hero-info .studio-rule', { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }, 750, 1300);
  enter('.hero-mark i, .hero-info p, .hero-info a', rise(8), settled, 1140, 1000, 50);

  const count = gsap.from(hero.querySelector('.hero-info strong span'), {
    textContent: 0, snap: { textContent: 1 }, duration: 1.28, delay: 1.16, ease: 'power2.out',
  });
  let cancelled = false;
  root.removeAttribute('data-hero-pending');
  Promise.allSettled(animations.map(animation => animation.finished))
    .then(() => {
      if (cancelled) return;
      hero.classList.remove('is-revealing');
      onSettled?.();
    });
  return () => {
    cancelled = true;
    count.kill();
    animations.forEach(animation => animation.cancel());
  };
}
