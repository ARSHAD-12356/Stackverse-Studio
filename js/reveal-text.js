// Text effects used around the combined-scroll section:
//  - splitTextForReveal(): wraps words/chars (span.word > span.char) for the middle
//    description and the three reveal wrappers, exactly as the live site does.
//  - initCharismaticFlicker(): "stand out" letters flash white with a brand-purple glow when the
//    services headline scrolls into view.
import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { brand, withAlpha } from './theme.js';

export function splitTextForReveal() {
  document.querySelectorAll('.img-scroll-middle-text .tl-banner-description, .tl-reveal-text-animation h2').forEach((el) => {
    // Keep inner <span> (accent word) semantics: the live site rebuilds from textContent,
    // and styles the first word of reveal-three via span.word:first-child.
    const text = el.textContent.trim();
    if (!text) return;
    el.setAttribute('aria-label', text);
    el.innerHTML = text
      .split(/\s+/)
      .map((word) => {
        const letters = [...word].map((ch) => `<span class="char" aria-hidden="true" style="display:inline-block;">${ch}</span>`).join('');
        return `<span class="word" aria-hidden="true" style="display:inline-block; white-space:nowrap;">${letters}</span>`;
      })
      .join(' ');
  });
}

export function initCharismaticFlicker() {
  document.querySelectorAll('.charismatic-effect').forEach((container) => {
    const text = container.textContent.trim();
    container.setAttribute('aria-label', text);
    container.innerHTML = [...text]
      .map((ch) => (ch === ' ' ? ' ' : `<span class="char-effect" aria-hidden="true">${ch}</span>`))
      .join('');

    if (prefersReducedMotion) return;

    const chars = container.querySelectorAll('.char-effect');
    const glow = brand.primaryLight;
    gsap.set(chars, { textShadow: `0px 0px 25px ${withAlpha(glow, 0)}` });
    const tl = gsap.timeline({ paused: true }).to(chars, {
      duration: 0.1,
      color: brand.white,
      textShadow: `0px 0px 25px ${withAlpha(glow, 1)}`,
      repeat: 1,
      yoyo: true,
      ease: 'power1.inOut',
      stagger: { amount: 0.3, from: 'random' },
    });

    ScrollTrigger.create({
      trigger: container,
      start: 'top 80%',
      onEnter: () => tl.restart(true),
      onEnterBack: () => tl.restart(true),
    });
  });
}
