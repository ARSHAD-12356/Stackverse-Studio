// Header: Services dropdown link guard, mobile full-screen menu, video play/pause by
// visibility. Ported from common-header.js and the inline header script.
import { stopScroll, startScroll } from './lenis-setup.js';

export function initHeader() {
  // "Services" has href="#": hover opens the submenu, a click must not jump to top.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('.header-drop-down > a');
    if (link && link.getAttribute('href') === '#') e.preventDefault();
  });

  const body = document.body;
  const toggle = document.querySelector('[data-menu-toggle]');
  const menu = document.querySelector('[data-menu]');
  if (!toggle || !menu) return;

  // The live toggle is a <div>; make it keyboard-operable without changing its look.
  toggle.setAttribute('role', 'button');
  toggle.setAttribute('tabindex', '0');

  const list = menu.querySelector('.m-site-menu__list');
  const content = menu.querySelector('.m-site-menu__content');
  if (list) menu.style.setProperty('--n', list.children.length);

  // Fallback sizing for browsers without container query units.
  const hasCq = !!(window.CSS && CSS.supports && CSS.supports('height', '1cqh'));
  const measure = () => {
    if (hasCq || !content) return;
    content.style.setProperty('--menu-w', menu.clientWidth + 'px');
    content.style.setProperty('--menu-h', menu.clientHeight + 'px');
  };
  measure();
  window.addEventListener('resize', measure);

  let open = false;
  function setMenuOpen(next) {
    if (next === open) return;
    open = next;
    body.classList.toggle('menu-open', open);
    if (open) stopScroll();
    else startScroll();
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    toggle.classList.toggle('active', open);
    menu.classList.toggle('active', open);
  }

  toggle.addEventListener('click', () => setMenuOpen(!open));
  toggle.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setMenuOpen(!open);
    }
  });
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenuOpen(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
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
