// "We're a good fit if…": three cards fly up from a 90° tilt into a stack behind the
// shrinking headline, then all exit upward. Port of initScrollCardAnimation().
import { gsap } from './gsap-setup.js';

export const CARDS_REFRESH_PRIORITY = 1;

export function initScrollCards() {
  const cardWrap = document.querySelector('.tl-scroll-card-animation');
  const cards = gsap.utils.toArray('.tl-single-scroll-card');
  const headline = document.querySelector('.tl-scroll-card-animation .tl-section-headline-one');
  const total = cards.length;
  if (!cardWrap || !total) return;

  cards.forEach((card, index) => {
    gsap.set(card, { transformPerspective: 1000, x: 0, y: 1000, z: 750, rotateX: 90, scale: 1, zIndex: index + 1 });
  });

  const cardDuration = 1.5;
  const cardStagger = 2;
  const enterPhaseEnd = (total - 1) * cardStagger + cardDuration;
  const exitStart = enterPhaseEnd + 0.3;
  const exitStagger = 0.15;
  const exitDuration = 1.2;
  // As on the live site, the scroll length uses this nominal duration (7.45s); the
  // timeline itself runs to 7.9s, so its last 0.45s is never reached.
  const totalDuration = exitStart + total * exitStagger + exitDuration;
  const SCROLL_VH_PER_SECOND = 30;

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: cardWrap,
      start: 'top top',
      end: `+=${Math.round(totalDuration * SCROLL_VH_PER_SECOND)}%`,
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      refreshPriority: CARDS_REFRESH_PRIORITY,
      invalidateOnRefresh: true,
    },
  });

  if (headline) {
    // Clear the type as the first photo arrives so no stray letters flank the stack.
    tl.to(headline, { scale: 0.85, opacity: 0, duration: 0.68, ease: 'power1.inOut' }, 0);
  }

  cards.forEach((card, index) => {
    const at = index * cardStagger;
    tl.to(card, { x: 0, y: 0, z: 0, rotateX: 0, scale: 1, duration: cardDuration, ease: 'power2.out' }, at);
    for (let i = 0; i < index; i++) {
      tl.to(cards[i], { y: () => -Math.min(50, window.innerHeight * 0.055) * (index - i), duration: cardDuration, ease: 'power2.out' }, at);
    }
  });

  const fadeOut = exitDuration * 1.5;
  tl.to(cards, { y: '-50vh', duration: fadeOut, ease: 'power2.inOut', stagger: exitStagger }, exitStart);
  tl.to(cardWrap, { opacity: 0, duration: fadeOut, ease: 'power2.inOut' }, exitStart);
}
