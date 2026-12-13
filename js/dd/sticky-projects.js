// /design-development, sticky projects (DD-ANIMATIONS.md, section 4).
// The stage pins for 250% (desktop) / 200% (mobile) of the viewport. The media stack slides in
// from the left with the Falafel copy; the Falafel copy leaves upwards while its media fades to
// Zara LED; then the Zara copy comes in and leaves. Every tween is ease 'none' (1:1 with scroll).
import { gsap, prefersReducedMotion } from '../gsap-setup.js';

export function initStickyProjects({ refreshPriority = 0 } = {}) {
  const section = document.querySelector('.tl-sticky-projects');
  if (!section) return;
  const stage = section.querySelector('.sticky-project-animation');
  const mediaStack = section.querySelector('.sticky-project-media-stack');
  const mediaFalafel = section.querySelector('.sticky-falafel-project');
  const mediaZara = section.querySelector('.sticky-zaraled-project');
  const textFalafel = section.querySelector('.scroll-falafel');
  const textZara = section.querySelector('.scroll-zaraled');

  if (prefersReducedMotion) {
    section.classList.add('dd-static');
    return;
  }

  const mm = gsap.matchMedia();
  mm.add(
    { isDesktop: '(min-width: 769px)', isMobile: '(max-width: 768px)' },
    ({ conditions }) => {
      const desktop = conditions.isDesktop;
      const textDistanceVh = desktop ? 100 : 60;
      const exitPercent = desktop ? 100 : 14;
      const vh = (n) => () => (innerHeight * n) / 100;
      const vw = (n) => () => (innerWidth * n) / 100;

      gsap.set(mediaStack, { x: vw(desktop ? -100 : 0), opacity: desktop ? 0 : 1 });
      gsap.set(mediaFalafel, { opacity: 1 });
      gsap.set(mediaZara, { opacity: 0 });
      gsap.set([textFalafel, textZara], { y: vh(textDistanceVh), opacity: 0 });

      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: desktop ? '+=250%' : '+=200%',
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority,
        },
      })
        .to(mediaStack, { x: 0, opacity: 1, duration: 2 }, 0)
        .to(textFalafel, { y: 0, opacity: 1, duration: 2 }, 0)
        .to(textFalafel, { y: vh(-textDistanceVh), opacity: 0, duration: 2 }, 2.5)
        .to(mediaFalafel, { opacity: 0, duration: 1.5 }, 2.5)
        .to(mediaZara, { opacity: 1, duration: 1.5 }, 2.5)
        .to(textZara, { y: 0, opacity: 1, duration: 2 }, 3)
        .to(textZara, {
          y: vh(-(textDistanceVh * exitPercent) / 100),
          opacity: desktop ? 0 : 1,
          duration: 2,
        }, 6);

      // matchMedia reverts every tween/trigger made here when the breakpoint flips.
    },
  );
}
