// Hero headline: Splitting.js chars grow scaleY 0 -> 1 from the baseline, word by word;
// description / buttons / stat fade up on fixed delays.
import Splitting from 'splitting';
import { gsap, prefersReducedMotion } from './gsap-setup.js';

const ENTRANCES = [
  { selector: '.motion-trail-hero .tl-banner-description', delay: 300 },
  { selector: '.motion-trail-hero .tl-banner-bottom-left', delay: 800 },
  { selector: '.motion-trail-hero .tl-banner-bottom-right', delay: 1200 },
];

/** Resolves when the headline reveal has finished (the live site unlocks scroll then). */
export function revealHeroText() {
  const headline = document.querySelector('.anime-text-transition');

  ENTRANCES.forEach(({ selector, delay }) => {
    setTimeout(() => document.querySelector(selector)?.classList.add('visible'), prefersReducedMotion ? 0 : delay);
  });

  if (!headline) return Promise.resolve();

  const [result] = Splitting({ target: headline });
  headline.classList.add('is-current');

  if (prefersReducedMotion) return Promise.resolve();

  const tl = gsap.timeline();
  result.words.forEach((word, wordIndex) => {
    const chars = word.querySelectorAll('.char');
    tl.add(
      gsap.fromTo(
        chars,
        { transformOrigin: '50% 100%', scaleY: 0, force3D: true },
        { duration: 0.6, ease: 'power4', scaleY: 1, force3D: true, stagger: { each: 0.03, from: 'start' } }
      ),
      wordIndex * 0.03
    );
  });

  return tl.then(() => undefined);
}
