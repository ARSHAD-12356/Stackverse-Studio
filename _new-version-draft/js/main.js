// Motion and behaviour shared by every page. Content is in the HTML, so a page still
// reads correctly if this file never loads.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

let lenis = null;
if (!calm && finePointer) {
  lenis = new Lenis({ duration: 1.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* Header: solid once you scroll, hides on the way down, returns on the way up. */
const header = $('[data-header]');
let last = scrollY;
const onScroll = () => {
  const y = Math.max(0, scrollY);
  header.classList.toggle('is-solid', y > 40);
  if (Math.abs(y - last) > 6) {
    header.classList.toggle('is-away', y > last && y > 300);
    last = y;
  }
};
addEventListener('scroll', onScroll, { passive: true });
onScroll();

const toggle = $('[data-menu-toggle]');
const menuIsOpen = () => toggle.getAttribute('aria-expanded') === 'true';
const setMenu = (open) => {
  document.documentElement.classList.toggle('menu-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.firstElementChild.textContent = open ? 'Close' : 'Menu';
  if (open) lenis?.stop();
  else lenis?.start();
};
toggle.addEventListener('click', () => setMenu(!menuIsOpen()));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menuIsOpen()) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia('(max-width: 860px)').addEventListener('change', () => setMenu(false));
addEventListener('pageshow', (e) => { if (e.persisted) setMenu(false); });

/* Split into words; spaces stay as text so it reads and wraps normally. */
const split = (el) => {
  const words = el.textContent.trim().split(/\s+/).map((w) => Object.assign(document.createElement('span'), { className: 'word', textContent: w }));
  el.replaceChildren(...words.flatMap((w, i) => (i ? [' ', w] : [w])));
  return words;
};

if (!calm) {
  $$('[data-words]').forEach((el) => {
    gsap.fromTo(split(el), { yPercent: 70, skewY: 6, clipPath: 'polygon(-10% -20%, 110% -20%, 110% -20%, -10% -5%)' }, {
      yPercent: 0, skewY: 0, clipPath: 'polygon(-10% -20%, 110% -20%, 110% 130%, -10% 130%)',
      duration: 0.9, ease: 'power3.out', stagger: 0.06, clearProps: 'all',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });
  $$('[data-scrub]').forEach((el) => {
    gsap.fromTo(split(el), { opacity: 0.22 }, {
      opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true },
    });
  });
  $$('[data-fold]').forEach((el) => {
    gsap.fromTo(el, { rotateY: -75, transformPerspective: 900 }, {
      rotateY: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 35%', scrub: true },
    });
  });
  $$('[data-flow]').forEach((el) => {
    gsap.fromTo($$('.flow__path', el), { strokeDashoffset: 1 }, {
      strokeDashoffset: 0, stagger: 0.25, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 75%', scrub: true },
    });
  });
}

/* Home: the stack opens as the hero leaves, then each panel pulls out its own layer. */
const layers = $('[data-layers]');
if (layers) {
  const stack = $('[data-stack]', layers);
  const planes = $$('.plane', stack);
  const panels = $$('[data-panel]', layers);
  const size = () => Math.min(stack.clientWidth, stack.clientHeight);
  const activate = (i) => {
    if (i < 0) delete stack.dataset.active;
    else stack.dataset.active = i;
    planes.forEach((p, n) => {
      p.classList.toggle('is-active', n === i);
      gsap.to(p, { '--out': n === i ? '16%' : '0%', duration: calm ? 0 : 0.6, ease: 'power3.out', overwrite: 'auto' });
    });
  };
  if (!calm) gsap.from(planes, { opacity: 0, y: -90, duration: 0.8, ease: 'power3.out', stagger: 0.09, clearProps: 'opacity,transform,translate,rotate,scale' });
  gsap.fromTo(stack, { '--gap': () => `${size() * 0.05}px` }, {
    '--gap': () => `${size() * 0.14}px`, ease: 'none',
    scrollTrigger: { trigger: panels[0], start: 'top top', end: 'bottom 45%', scrub: true, invalidateOnRefresh: true },
  });
  panels.forEach((p, i) => ScrollTrigger.create({
    trigger: p, start: 'top 65%', end: 'bottom 65%',
    onToggle: (s) => { if (s.isActive) activate(i - 1); },
  }));
  if (!calm && finePointer) {
    const tilt = { v: 0 };
    const to = gsap.quickTo(tilt, 'v', { duration: 0.8, ease: 'power2', onUpdate: () => stack.style.setProperty('--tilt', `${tilt.v}deg`) });
    addEventListener('pointermove', (e) => to((e.clientX / innerWidth - 0.5) * 14), { passive: true });
  }
}

const cmp = $('[data-compare]');
if (cmp) {
  const range = $('input', cmp);
  const draw = () => cmp.style.setProperty('--cut', `${range.value}%`);
  range.addEventListener('input', draw);
  draw();
}

/* Contact form: checks the fields only. Sending needs a backend. */
const form = $('[data-form]');
if (form) {
  const messages = {
    name: 'Enter your name.',
    email: 'Enter an email address like name@example.com.',
    message: 'Write a line or two about the project.',
  };
  const check = (f) => {
    const bad = !f.value.trim() || !f.checkValidity();
    f.setAttribute('aria-invalid', String(bad));
    const err = document.getElementById(`${f.id}-error`);
    err.hidden = !bad;
    err.textContent = bad ? messages[f.id] : '';
    return !bad;
  };
  const fields = $$('input[required], textarea[required]', form);
  fields.forEach((f) => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid') === 'true') check(f); }));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const bad = fields.filter((f) => !check(f));
    $('[data-status]', form).textContent = bad.length ? '' : 'Your details look right, but this form is not connected yet, so nothing was sent.';
    bad[0]?.focus();
  });
}

document.fonts?.ready.then(() => ScrollTrigger.refresh());
