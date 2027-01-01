import { gsap, ScrollTrigger, prefersReducedMotion } from './gsap-setup.js';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

export const CAROUSEL_REFRESH_PRIORITY = 3; // page order: carousel 3 > combined 2 > cards 1

// Measure the exit from Services; the mobile sticky frame extends underneath it.
function projectParallax(section, first, words) {
  const projects = section.closest('#projects');
  const hero = document.querySelector('.studio-hero');
  const services = document.querySelector('.services-section-outer');
  const enter = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: projects, start: 'top bottom', end: 'top top',
      scrub: true, invalidateOnRefresh: true,
    },
  });

  const radius = () => Math.min(64, Math.max(26, window.innerWidth * .0375));
  enter.to(hero, { borderBottomLeftRadius: radius, borderBottomRightRadius: radius, duration: .2 }, 0)
    .from(section.querySelector('.cs-grid'), { yPercent: -28, duration: 1 }, 0)
    .from(section.querySelector('.cs-stage'), {
      yPercent: -22, scale: .91, duration: 1,
    }, 0)
    .from(section.querySelector('.cs-stack'), { yPercent: 9, duration: .92 }, 0)
    // The reel owns slide opacity and vertical motion. Use separate masks
    // so a resize or scroll reversal never makes an inactive project visible.
    .fromTo(first.querySelector('.cs-eyebrow'),
      { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .19 }, .1)
    .fromTo(first.querySelector('.cs-title-mask'),
      { clipPath: 'inset(0 0 100% 0)', y: 32 },
      { clipPath: 'inset(0 0 0% 0)', y: 0, duration: .28, ease: 'power2.out' }, .2)
    .fromTo(first.querySelector('.cs-intro'),
      { clipPath: 'inset(0 0 100% 0)' },
      { clipPath: 'inset(0 0 0% 0)', duration: .18, ease: 'power1.out' }, .31)
    .to(words, { opacity: 1, duration: .075, stagger: { amount: .32 } }, .395)
    .from(section.querySelector('.cs-pager'), { y: 15, opacity: 0, duration: .17 }, .79);

  const exit = gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: {
      trigger: services, start: 'top bottom', end: 'top top',
      scrub: true, invalidateOnRefresh: true,
    },
  });
  // Only the desktop pin needs a compensating translation. On touch,
  // sticky already holds the frame through the entire overlap.
  if (!projects.classList.contains('cs-sticky')) {
    exit.to(section.querySelector('.cs-surface'), { y: () => window.innerHeight, duration: 1 }, 0);
  }
  exit.to(section.querySelector('.cs-container'), {
      scale: .89, transformOrigin: 'left top', duration: .9,
    }, 0)
    .to(section.querySelector('.cs-shade'), { opacity: 1, duration: .9 }, 0)
    .to(services, { borderTopLeftRadius: 0, borderTopRightRadius: 0, duration: .13 }, .87);
}

// A single playhead controls all panels, including a reversal mid-transition.
// The browser page slides over the previous one, the phone changes sideways.
function buildReel(section, slides, quotes, touchLayout) {
  // Keep the same masks on touch with a gentler peak speed mid-swipe.
  const ease = touchLayout ? 'sine.inOut' : 'power2.inOut';
  const reel = gsap.timeline({ paused: true, defaults: { ease } });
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
    if (quotes[i]) {
      reel.to(quotes[i].words, {
        opacity: 1, duration: .1, stagger: { amount: .46 }, ease: 'none',
      }, t + .42);
    }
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
  const quotes = prefersReducedMotion ? [] : slides.map(slide =>
    SplitText.create(slide.querySelector('.cs-quote'), { type: 'words', tag: 'span', wordsClass: 'cs-word' }));
  const touchLayout = matchMedia('(pointer: coarse)').matches;
  const reel = buildReel(section, slides, quotes, touchLayout);
  // Resolve the transform origins and initial values before the first swipe.
  if (touchLayout && !prefersReducedMotion) reel.time(last, true).time(0, true);
  section.classList.add('cs-ready');
  let active = 0;

  // One tick advances at most two 60 Hz frames. A missed mobile frame
  // should never jump over the middle of a title or device reveal.
  function advanceTouchReel(_, elapsed) {
    const current = reel.time();
    const distance = active - current;
    const step = Math.min(elapsed, 1000 / 30) / 740;
    if (Math.abs(distance) <= step) {
      reel.time(active);
      gsap.ticker.remove(advanceTouchReel);
    } else {
      reel.time(current + Math.sign(distance) * step);
    }
  }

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
    else if (touchLayout) gsap.ticker.add(advanceTouchReel);
    else {
      // Retarget from the exact current frame, never queue a second slide animation.
      reel.tweenTo(index, {
        duration: Math.min(.84, .74 * Math.abs(index - reel.time())),
        overwrite: true,
      });
    }
  }

  function goTo(i) {
    const y = pin.start + (pin.end - pin.start) * i / last;
    if (lenis) lenis.scrollTo(y, { duration: .65 });
    else window.scrollTo({ top: y, behavior: prefersReducedMotion ? 'instant' : 'smooth' });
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

  // Only deliberate horizontal swipes change slides directly. Leave a
  // vertical or diagonal swipe to the native scroll and the shared pin.
  let touch;
  stage.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      goTo(gsap.utils.clamp(0, last, active - Math.sign(dx)));
    }
  }, { passive: true });

  const setProgress = gsap.quickSetter(track, 'scaleX');
  function sync({ progress }) {
    setProgress(progress);
    const position = progress * last;
    // A small dead band prevents trackpad jitter from toggling two projects.
    if (Math.abs(position - active) > .52) select(Math.round(position));
  }

  // Native touch scrolling can run ahead of the JS scroll event. Let the
  // browser hold the frame and use ScrollTrigger only for the reel on touch.
  const projects = section.closest('#projects');
  const travel = () => Math.round(Math.max(540, window.innerHeight * .8) * last);
  if (touchLayout) {
    projects.classList.add('cs-sticky');
    const measure = () => {
      // Hold the measured size through changes in mobile browser chrome.
      section.style.removeProperty('--cs-height');
      const height = section.offsetHeight;
      section.style.setProperty('--cs-height', height + 'px');
      projects.style.setProperty('--cs-travel', travel() + 'px');
      projects.style.setProperty('--cs-top', Math.min(0, window.innerHeight - height) + 'px');
    };
    measure();
    ScrollTrigger.addEventListener('refreshInit', measure);
  }
  const pin = ScrollTrigger.create({
    id: 'projects',
    trigger: touchLayout ? projects : section,
    start: () => 'top ' + Math.min(0, window.innerHeight - section.offsetHeight),
    end: () => '+=' + travel(),
    pin: !touchLayout,
    anticipatePin: 0,
    refreshPriority: CAROUSEL_REFRESH_PRIORITY,
    onRefresh: sync,
    onUpdate: sync,
  });

  if (prefersReducedMotion) return;
  const visibility = new IntersectionObserver(([entry]) => {
    section.classList.toggle('in-view', entry.isIntersecting);
  }, { rootMargin: '120px 0px' });
  visibility.observe(section);

  projectParallax(section, slides[0], quotes[0].words);
  const layout = gsap.matchMedia();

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
