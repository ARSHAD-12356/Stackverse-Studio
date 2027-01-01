import { gsap, prefersReducedMotion } from './gsap-setup.js';

function entrance(section, columns, motions) {
  const scroll = (trigger, start, end) => ({
    trigger, start, end, scrub: 1.2, invalidateOnRefresh: true,
  });
  gsap.from(section, {
    y: () => Math.min(80, innerHeight * .08), ease: 'power1.out',
    scrollTrigger: scroll(section.parentElement, 'top bottom', 'top 22%'),
  });
  const head = section.querySelector('.svc-head');
  const lines = head.querySelectorAll('.svc-line');
  const tl = gsap.timeline({
    defaults: { ease: 'power2.out' },
    scrollTrigger: scroll(head, 'top bottom', 'top 29%'),
  });
  tl.from(head.querySelectorAll('.svc-label span'),
    { opacity: 0, yPercent: 65, stagger: .04, duration: .38 }, 0)
    .from(head.querySelector('.svc-label i'), { scaleX: 0, duration: .56 }, .16);
  lines.forEach((line, i) => {
    tl.from(line.querySelectorAll('.svc-word, em'),
      { yPercent: 119, opacity: 0, duration: .85, stagger: .055 }, .24 + .23*i);
  });
  tl.fromTo(head.querySelector('em'), { clipPath: 'inset(0 100% 0 0)', '--ink': '0%' },
    { clipPath: 'inset(-15% -10% -15% -10%)', '--ink': '100%', duration: .82,
      ease: 'power2.inOut' }, .64)
    .from(head.querySelector('.svc-action'), { y: 26, opacity: 0, scale: .9, duration: .66 }, .89)
    .from(head.querySelector('.svc-action span'), { x: -12, y: 12, opacity: 0, duration: .47 }, 1.09);

  const light = section.querySelector('.svc-light');
  gsap.fromTo(light, { yPercent: -14 }, { yPercent: 14, ease: 'none',
    scrollTrigger: scroll(section.parentElement, 'top bottom', 'bottom top') });
  gsap.from(light, { opacity: 0, scrollTrigger: scroll(section.parentElement, 'top bottom', 'top 14%') });
  for (const rule of section.querySelectorAll('.svc-rule')) {
    gsap.from(rule, { scaleX: 0, ease: 'power2.out', scrollTrigger: scroll(rule, 'top bottom', 'top 88%') });
  }

  // Each row has its own travel distance on touch layouts. Only this timeline
  // writes reveal/exit. The render loop composes them with hover and idle time.
  columns.forEach((col, i) => {
    const m = motions[i];
    const row = gsap.timeline({
      defaults: { ease: 'power2.out' },
      scrollTrigger: scroll(col, 'top bottom', 'top 45%'),
    });
    const t = .085*i;
    row.from(col.querySelector('.svc-divider'), { scaleY: 0, duration: 1.2 }, t)
      .from(col.querySelector('.svc-num'), { y: 24, opacity: 0, duration: .63 }, t+.04)
      .from(col.querySelector('.svc-open, .svc-status'), { y: 18, scale: .7, opacity: 0, duration: .62 }, t+.14)
      .to(m, { reveal: 1, duration: 1.52, ease: 'power1.inOut' }, t+.19)
      .from(col.querySelector('h3'), { y: 45, opacity: 0, duration: .86 }, t+.71)
      .from(col.querySelectorAll('li'), { opacity: 0, y: 19, stagger: .09, duration: .7 }, t+1.04)
      .set(m, { reveal: 1 }, 2.29);
    gsap.to(m, { exit: 1, ease: 'none', scrollTrigger: scroll(col, 'top 16%', 'bottom top') });
  });
}

function interactions(section, columns, motions) {
  const events = new AbortController();
  const listen = (el, name, fn) => el.addEventListener(name, fn, { signal: events.signal });
  const spot = section.querySelector('.svc-spot');
  const action = section.querySelector('.svc-action');
  const follow = (el, prop) => gsap.quickTo(el, prop, { duration: .65, ease: 'power3.out' });
  const spotX = follow(spot, 'x'), spotY = follow(spot, 'y');
  const moveX = follow(action.firstElementChild, 'x'), moveY = follow(action.firstElementChild, 'y');
  const touch = matchMedia('(hover: none), (max-width: 680px)');
  const activate = (index, hovered = false) => {
    columns.forEach((col, i) => {
      col.classList.toggle('is-active', index === i);
      motions[i].target = i === index ? (hovered ? 1 : .45) : 0;
      if (index !== i || !hovered) motions[i].x = motions[i].y = 0;
    });
  };
  activate(touch.matches ? -1 : 1);
  const prominent = new IntersectionObserver(entries => {
    if (!touch.matches) return;
    for (const e of entries) if (e.isIntersecting) activate(columns.indexOf(e.target));
  }, { rootMargin: '-39% 0px -44% 0px' });
  columns.forEach((col, i) => {
    prominent.observe(col);
    const link = col.querySelector('a');
    listen(col, 'pointerenter', e => { if (e.pointerType !== 'touch') activate(i, true); });
    listen(col, 'pointermove', e => {
      if (prefersReducedMotion) return;
      const b = col.querySelector('.svc-art').getBoundingClientRect();
      const m = motions[i];
      m.x = gsap.utils.clamp(-1, 1, (e.clientX-b.left)*2/b.width-1);
      m.y = gsap.utils.clamp(-1, 1, 1-(e.clientY-b.top)*2/b.height);
    });
    listen(col, 'pointerleave', e => { if (e.pointerType !== 'touch') activate(-1); });
    if (!link) return;
    listen(link, 'focus', () => activate(i, true));
    listen(link, 'blur', () => activate(-1));
    listen(col, 'click', e => {
      if (!e.target.closest('a') && !window.getSelection()?.toString()) link.click();
    });
  });
  if (!prefersReducedMotion) {
    listen(section, 'pointerenter', e => {
      if (e.pointerType !== 'touch') gsap.to(spot, { opacity: .55, duration: .6, overwrite: 'auto' });
    });
    listen(section, 'pointermove', e => {
      if (e.pointerType === 'touch') return;
      const b = section.getBoundingClientRect();
      spotX(e.clientX-b.left); spotY(e.clientY-b.top);
    });
    listen(section, 'pointerleave', () => gsap.to(spot, { opacity: 0, duration: .48, overwrite: 'auto' }));
    listen(action, 'pointermove', e => {
      if (e.pointerType === 'touch') return;
      const b = action.getBoundingClientRect();
      moveX((e.clientX-b.left-b.width*.5)*.105);
      moveY((e.clientY-b.top-b.height*.5)*.24);
    });
    listen(action, 'pointerleave', () => { moveX(0); moveY(0); });
  }
  return () => { events.abort(); prominent.disconnect(); };
}

export function initServices() {
  const section = document.querySelector('.svc');
  if (!section) return;
  const columns = Array.from(section.querySelectorAll('.svc-column'));
  const motions = columns.map(() => ({ reveal: prefersReducedMotion ? 1 : 0, exit: 0, x: 0, y: 0, target: 0 }));
  const ctx = gsap.context(() => {
    if (!prefersReducedMotion) entrance(section, columns, motions);
    return interactions(section, columns, motions);
  }, section);

  let release, disposed = false;
  let observer;
  function prepareArt() {
    observer?.disconnect();
    import('./sculptures/index.ts').then(({ attach }) => {
      if (disposed) return;
      release = attach(section.querySelector('.svc-canvas'),
        columns.map(col => col.querySelector('.svc-art')), motions, prefersReducedMotion);
    });
  }

  // On phones this observer's preload boundary coincides with the first
  // project change. Open the WebGL context under the loader instead. The
  // gallery renders on demand until a sculpture is actually on screen.
  if (!prefersReducedMotion && matchMedia('(pointer: coarse)').matches) {
    prepareArt();
  } else {
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) prepareArt();
    }, { rootMargin: '125% 0px' });
    observer.observe(section);
  }
  function dispose() {
    disposed = true;
    observer?.disconnect();
    ctx.revert();
    release?.();
  }
  window.addEventListener('pagehide', e => { if (!e.persisted) dispose(); }, { once: true });
  if (import.meta.hot) import.meta.hot.dispose(dispose);
}
