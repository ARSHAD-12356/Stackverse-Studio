import { stopScroll, startScroll } from './lenis-setup.js';
import { gsap, prefersReducedMotion } from './gsap-setup.js';

function themeButton(button) {
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  let manual = root.dataset.studioTheme;
  function apply() {
    const theme = manual || (system.matches ? 'dark' : 'light');
    root.dataset.studioTheme = theme;
    button.setAttribute('aria-pressed', String(theme === 'dark'));
    button.title = theme === 'dark' ? 'Use light mode' : 'Use night mode';
  }
  apply();
  system.addEventListener('change', apply);
  button.addEventListener('click', () => {
    manual = root.dataset.studioTheme === 'dark' ? 'light' : 'dark';
    apply();
    try { localStorage.setItem('studio-theme', manual); } catch { /* session only */ }
  });
}

function navigation(header) {
  const nav = header.querySelector('.studio-nav');
  const pill = nav?.querySelector('.studio-nav-pill');
  const services = header.querySelector('.studio-services');
  const trigger = services.querySelector('button');
  const links = [...(nav?.querySelectorAll('.studio-link') || [])];
  let pinned = false;
  let pillTarget = null;
  let hovered = null;

  for (const link of header.querySelectorAll('a[href^="/"]')) {
    if (link.pathname === location.pathname.replace(/\/$/, '')) link.setAttribute('aria-current', 'page');
  }

  const currentLink = nav?.querySelector('.studio-link[aria-current="page"]') || null;

  function placePill(target, instant = false) {
    if (!nav || !pill) return;
    if (!target) {
      pillTarget = null;
      pill.classList.remove('is-visible');
      return;
    }
    const nr = nav.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    if (!r.width || !nr.width) return;
    const wasHidden = !pill.classList.contains('is-visible');
    if (instant || wasHidden) pill.classList.add('is-instant');
    pill.style.setProperty('--px', `${r.left - nr.left}px`);
    pill.style.setProperty('--pw', `${r.width}px`);
    pill.style.setProperty('--ph', `${r.height}px`);
    if (instant || wasHidden) {
      void pill.offsetWidth;
      pill.classList.remove('is-instant');
    }
    pillTarget = target;
    pill.classList.add('is-visible');
  }

  const restingTarget = () => (trigger.getAttribute('aria-expanded') === 'true' ? trigger : currentLink);
  const syncPill = (instant = false) => placePill(hovered || restingTarget(), instant);

  const setOpen = (open) => {
    trigger.setAttribute('aria-expanded', String(open));
    syncPill();
  };
  const close = () => { pinned = false; setOpen(false); };

  services.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') setOpen(true); });
  services.addEventListener('pointerleave', () => { if (!services.contains(document.activeElement)) close(); });
  trigger.addEventListener('click', () => { pinned = !pinned; setOpen(pinned); });
  services.addEventListener('focusout', (e) => { if (!services.contains(e.relatedTarget)) close(); });
  document.addEventListener('pointerdown', (e) => { if (!services.contains(e.target)) close(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') {
      close();
      trigger.focus();
    }
  });

  if (nav && pill) {
    for (const el of links) {
      el.addEventListener('pointerenter', (e) => {
        if (e.pointerType !== 'mouse') return;
        hovered = el;
        placePill(el);
      });
      el.addEventListener('focus', () => {
        if (el.matches(':focus-visible')) {
          hovered = el;
          placePill(el);
        }
      });
      el.addEventListener('blur', () => {
        if (hovered === el) {
          hovered = null;
          syncPill();
        }
      });
    }
    nav.addEventListener('pointerleave', () => {
      hovered = null;
      syncPill();
    });
    if (currentLink) requestAnimationFrame(() => syncPill(true));
    if (typeof ResizeObserver === 'function') {
      new ResizeObserver(() => {
        if (pillTarget && pill.classList.contains('is-visible')) placePill(pillTarget, true);
      }).observe(nav);
    }
  }
}

function mobileMenu(header) {
  const toggle = header.querySelector('[data-menu-toggle]');
  const menu = header.querySelector('[data-menu]');
  const last = menu.querySelector('.m-site-menu__social');
  const theme = header.querySelector('.studio-theme');
  menu.style.setProperty('--n', menu.querySelectorAll('li').length);
  let open = false;
  function setOpen(next) {
    if (next === open) return;
    open = next;
    document.body.classList.toggle('menu-open', open);
    if (open) stopScroll();
    else startScroll();
    theme.inert = open;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    menu.inert = !open;
    toggle.classList.toggle('active', open);
    menu.classList.toggle('active', open);
    toggle.focus({ preventScroll: true });
  }
  toggle.addEventListener('click', () => setOpen(!open));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  matchMedia('(max-width: 768px)').addEventListener('change', () => setOpen(false));
  document.addEventListener('keydown', (event) => {
    if (!open) return;
    if (event.key === 'Escape') setOpen(false);
    if (event.key !== 'Tab') return;
    if (event.shiftKey && event.target === toggle) { event.preventDefault(); last.focus(); }
    if (!event.shiftKey && event.target === last) { event.preventDefault(); toggle.focus(); }
  });
}

export function initHeader(ready = Promise.resolve()) {
  const header = document.querySelector('.studio-header');
  if (!header) return;
  if (document.body.classList.contains('home')) themeButton(header.querySelector('.studio-theme'));
  mobileMenu(header);
  navigation(header);
  const compact = () => {
    if (scrollY > 36) header.classList.add('is-compact');
    if (scrollY < 8) header.classList.remove('is-compact');
  };
  compact();
  window.addEventListener('scroll', compact, { passive: true });
  if (prefersReducedMotion) return;
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: .75, clearProps: 'transform,opacity' } });
  tl.from(header.querySelector('.site-logo'), { opacity: 0, y: 12 }, 0)
    .from(header.querySelectorAll('.studio-link'), { opacity: 0, y: 12, stagger: .075 }, .08)
    .from(header.querySelector('.studio-actions'), { opacity: 0, scale: .9 }, .22)
    .from(header.querySelector('.studio-rule'), { scaleX: 0, duration: 1.1 }, .15);
  ready.then(() => tl.play());
  for (const button of document.querySelectorAll('[data-magnetic]')) {
    button.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const rect = button.getBoundingClientRect();
      const rx = (event.clientX - rect.left) / rect.width - .5;
      const ry = (event.clientY - rect.top) / rect.height - .5;
      button.style.setProperty('--mx', rx * 12 + 'px');
      button.style.setProperty('--my', ry * 9 + 'px');
    });
    button.addEventListener('pointerleave', () => {
      button.style.removeProperty('--mx');
      button.style.removeProperty('--my');
    });
  }
}

// Plays videos that are >= 25% visible, pauses the rest.
export function initVideoObserver() {
  const videos = document.querySelectorAll('video');
  if (!videos.length) return;

  const playPause = (video) => {
    const rect = video.getBoundingClientRect();
    const visible = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
    if (visible / rect.height >= 0.25) {
      video.muted = true;
      if (video.paused) video.play().catch(() => {});
    } else if (!video.paused) {
      video.pause();
    }
  };

  videos.forEach(playPause);
  const observer = new IntersectionObserver((entries) => entries.forEach((e) => playPause(e.target)), { threshold: 0.25 });
  videos.forEach((v) => observer.observe(v));
}
