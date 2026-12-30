import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';

export const CAROUSEL_REFRESH_PRIORITY = 3; // page order: carousel 3 > combined 2 > cards 1

// A single playhead controls all panels, including a reversal mid-transition.
// The browser page slides over the previous one, the phone changes sideways.
function buildReel(section, slides) {
  const reel = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut' } });
  const parts = slides.map((slide, i) => ({
    title: slide.querySelector('.cs-title'),
    text: slide.querySelectorAll('.cs-eyebrow, .cs-intro, .cs-quote, .cs-cta, .cs-tags'),
    info: section.querySelectorAll(`.cs-layer[data-layer="${i}"]`),
    page: section.querySelector(`.cs-browser-view [data-layer="${i}"]`),
    phone: section.querySelector(`.cs-phone-view [data-layer="${i}"]`),
  }));

  parts.forEach(({ title, text, info, page, phone }, i) => {
    if (!i) return;
    const t = i - 1;
    const prev = parts[t];
    // Move the mask and its image in opposite directions for a depth reveal.
    reel.fromTo(page, { yPercent: 100 }, { yPercent: 0, duration: .92 }, t)
      .fromTo(page.firstElementChild, { yPercent: -80 }, { yPercent: 0, duration: .92 }, t)
      .to(prev.page.firstElementChild, { yPercent: -15, duration: .92 }, t)
      .fromTo(phone, { xPercent: 100 }, { xPercent: 0, duration: .82 }, t + .12)
      .to(prev.phone.firstElementChild, { xPercent: -28, duration: .82 }, t + .12)
      .to(prev.title, { yPercent: -112, duration: .68 }, t)
      .fromTo(title, { yPercent: 112 }, { yPercent: 0, duration: .68 }, t + .06)
      .to(prev.text, { opacity: 0, y: -12, duration: .32, stagger: .026, ease: 'power1.in' }, t)
      .fromTo(text, { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: .56, stagger: .04, ease: 'power2.out' }, t + .28)
      .to(prev.info, { opacity: 0, y: -8, duration: .3 }, t + .08)
      .fromTo(info, { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: .54, stagger: .015 }, t + .4);
  });
  return reel;
}

export function initCarousel3d(lenis) {
  const section = document.querySelector('.carousle-3d');
  if (!section) return;
  const slides = Array.from(section.querySelectorAll('.cs-slide'));
  const dots = Array.from(section.querySelectorAll('.cs-dot'));
  const last = slides.length - 1;
  if (last < 1) return;

  const rig = section.querySelector('.cs-rig');
  const stage = section.querySelector('.cs-stage');
  const track = section.querySelector('.cs-track i');
  const reel = buildReel(section, slides);
  section.classList.add('cs-ready');
  let active = 0;
  let pin;

  function select(index) {
    if (index === active) return;
    active = index;
    slides.forEach((slide, i) => {
      const current = index === i;
      slide.inert = !current;
      slide.classList.toggle('is-active', current);
      dots[i].classList.toggle('is-active', current);
      dots[i].setAttribute('aria-selected', String(current));
      dots[i].tabIndex = current ? 0 : -1;
    });
    if (prefersReducedMotion) reel.time(index);
    else {
      // Retarget from the exact current frame, never queue a second slide animation.
      reel.tweenTo(index, {
        duration: Math.min(.84, .74 * Math.abs(index - reel.time())),
        overwrite: true,
      });
    }
  }

  function goTo(i) {
    if (pin) {
      const y = pin.start + (pin.end - pin.start) * i / last;
      if (lenis) lenis.scrollTo(y, { duration: .65 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    } else {
      select(i);
      gsap.set(track, { scaleX: i / last });
    }
  }

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
    dot.addEventListener('keydown', event => {
      const keys = { ArrowLeft: (i + last) % dots.length, ArrowRight: (i + 1) % dots.length, Home: 0, End: last };
      const target = keys[event.key];
      if (target === undefined) return;
      event.preventDefault();
      dots[target].focus({ preventScroll: true });
      goTo(target);
    });
  });

  let x;
  stage.addEventListener('touchstart', e => { x = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - x;
    if (Math.abs(dx) > 55) goTo(gsap.utils.clamp(0, last, active - Math.sign(dx)));
  }, { passive: true });

  if (prefersReducedMotion) return;
  const visibility = new IntersectionObserver(([entry]) => {
    section.classList.toggle('in-view', entry.isIntersecting);
  });
  visibility.observe(section);

  const setProgress = gsap.quickSetter(track, 'scaleX');
  function sync({ progress }) {
    setProgress(progress);
    const position = progress * last;
    // A small dead band prevents trackpad jitter from toggling two projects.
    if (Math.abs(position - active) > .52) select(Math.round(position));
  }

  // Leave the section in normal document flow when it cannot fit on screen.
  const layout = gsap.matchMedia();
  layout.add('(min-width: 900px) and (min-height: 600px), (max-width: 899px) and (min-height: 780px)', () => {
    pin = ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => '+=' + Math.round(window.innerHeight * .8 * last),
      pin: true,
      anticipatePin: 1,
      refreshPriority: CAROUSEL_REFRESH_PRIORITY,
      onRefresh: sync,
      onUpdate: sync,
    });
    return () => { pin = null; };
  });

  gsap.from([section.querySelector('.cs-stack'), stage], {
    opacity: 0, y: 32, duration: .78, stagger: .08, ease: 'power3.out',
    clearProps: 'opacity,transform',
    scrollTrigger: { trigger: section, start: 'top 85%', once: true },
  });

  // Only the shared rig responds to the pointer, never the scrolling surfaces.
  layout.add('(hover: hover) and (pointer: fine)', () => {
    const rx = gsap.quickTo(rig, 'rotationX', { duration: .55, ease: 'power3.out' });
    const ry = gsap.quickTo(rig, 'rotationY', { duration: .55, ease: 'power3.out' });
    const tilt = e => {
      const r = stage.getBoundingClientRect();
      rx(4 - 6 * ((e.clientY - r.top) / r.height - .5));
      ry(-8 + 8 * ((e.clientX - r.left) / r.width - .5));
    };
    const reset = () => { rx(4); ry(-8); };
    stage.addEventListener('pointermove', tilt, { passive: true });
    stage.addEventListener('pointerleave', reset);
    return () => {
      stage.removeEventListener('pointermove', tilt);
      stage.removeEventListener('pointerleave', reset);
    };
  });
}
