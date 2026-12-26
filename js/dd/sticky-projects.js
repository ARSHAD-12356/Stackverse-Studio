// /design-development, sticky projects (DD-ANIMATIONS.md, section 4).
// The stage pins while the projects play through. The media stack slides in from the left with
// the first project's copy. Then, for each next project, the current copy leaves upwards, the
// next media fades in on top and its copy comes in. Every tween is ease 'none' (1:1 with scroll).
import { gsap, prefersReducedMotion } from '../gsap-setup.js';

// Timeline units: one project every STEP, and the last copy has left at STEP * count + 2.
const STEP = 3;
// Scroll length per timeline unit, in % of the viewport.
const SCROLL_PER_UNIT = { desktop: 31.25, mobile: 25 };

export function initStickyProjects({ refreshPriority = 0 } = {}) {
  const section = document.querySelector('.tl-sticky-projects');
  if (!section) return;
  const stage = section.querySelector('.sticky-project-animation');
  const mediaStack = section.querySelector('.sticky-project-media-stack');
  const media = gsap.utils.toArray(section.querySelectorAll('.project-media'));
  const texts = gsap.utils.toArray(section.querySelectorAll('.sticky-project-right-scroll'));
  const last = texts.length - 1;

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
      gsap.set(media, { opacity: (i) => (i === 0 ? 1 : 0) });
      gsap.set(texts, { y: vh(textDistanceVh), opacity: 0 });

      const scrollLength = (STEP * texts.length + 2) * SCROLL_PER_UNIT[desktop ? 'desktop' : 'mobile'];
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: `+=${scrollLength}%`,
          pin: true,
          scrub: 0.5,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          refreshPriority,
        },
      });

      tl.to(mediaStack, { x: 0, opacity: 1, duration: 2 }, 0);
      texts.forEach((text, i) => {
        const at = i * STEP;
        tl.to(text, { y: 0, opacity: 1, duration: 2 }, at);
        if (i < last) {
          tl.to(text, { y: vh(-textDistanceVh), opacity: 0, duration: 2 }, at + 2.5);
          tl.to(media[i + 1], { opacity: 1, duration: 1.5 }, at + 2.5);
        } else {
          tl.to(text, {
            y: vh(-(textDistanceVh * exitPercent) / 100),
            opacity: desktop ? 0 : 1,
            duration: 2,
          }, at + STEP);
        }
      });

      // matchMedia reverts every tween/trigger made here when the breakpoint flips.
    },
  );
}
