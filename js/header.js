import { stopScroll, startScroll, scrollToTop } from './lenis-setup.js';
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

  const currentPath = location.pathname.replace(/\/$/, '') || '/';
  for (const link of header.querySelectorAll('a[href^="/"]')) {
    if ((link.pathname.replace(/\/$/, '') || '/') === currentPath) link.setAttribute('aria-current', 'page');
  }

  // Clicking Home (or any internal "/" link) skips the loading screen.
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href="/"]');
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    if ((location.pathname.replace(/\/$/, '') || '/') === '/') {
      e.preventDefault();
      scrollToTop();
      return;
    }
    try { sessionStorage.setItem('studio-skip-loader', '1'); } catch { /* ignore */ }
  });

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

  let closeTimer = 0;
  const cancelClose = () => {
    if (closeTimer) {
      clearTimeout(closeTimer);
      closeTimer = 0;
    }
  };
  const setOpen = (open) => {
    cancelClose();
    if (trigger.getAttribute('aria-expanded') === String(open)) return;
    trigger.setAttribute('aria-expanded', String(open));
    syncPill();
  };
  const close = () => {
    cancelClose();
    pinned = false;
    setOpen(false);
  };
  const scheduleClose = () => {
    cancelClose();
    closeTimer = setTimeout(() => {
      if (!services.contains(document.activeElement) && !pinned) close();
    }, 95);
  };

  services.addEventListener('pointerenter', (e) => {
    if (e.pointerType !== 'mouse') return;
    cancelClose();
    setOpen(true);
  });
  services.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!services.contains(document.activeElement)) scheduleClose();
  });
  trigger.addEventListener('click', () => {
    cancelClose();
    pinned = !pinned;
    setOpen(pinned);
  });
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
        // Hovering any sibling link immediately shuts Services dropdown (prevents flicker).
        if (el !== trigger) close();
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
    if (currentLink) {
      syncPill(true);
      requestAnimationFrame(() => syncPill(true));
      document.fonts?.ready.then(() => syncPill(true));
    }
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
  const svcTrigger = menu.querySelector('.m-site-menu__trigger');
  const svcPanel = menu.querySelector('#mobile-services-list');
  const setServicesOpen = (expanded) => {
    if (!svcTrigger || !svcPanel) return;
    svcTrigger.setAttribute('aria-expanded', String(expanded));
    svcPanel.setAttribute('aria-hidden', String(!expanded));
    svcPanel.inert = !expanded;
  };
  if (svcTrigger && svcPanel) {
    svcPanel.inert = true;
    svcTrigger.addEventListener('click', () => {
      setServicesOpen(svcTrigger.getAttribute('aria-expanded') !== 'true');
    });
  }
  menu.style.setProperty('--n', menu.querySelectorAll('.m-site-menu__item').length);
  let open = false;
  function setOpen(next) {
    if (next === open) return;
    open = next;
    document.body.classList.toggle('menu-open', open);
    if (open) stopScroll();
    else {
      startScroll();
      setServicesOpen(false);
    }
    if (theme) theme.inert = open;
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
  if (header.querySelector('.studio-theme')) themeButton(header.querySelector('.studio-theme'));
  mobileMenu(header);
  navigation(header);
  const compact = () => {
    if (scrollY > 36) header.classList.add('is-compact');
    if (scrollY < 8) header.classList.remove('is-compact');
  };
  compact();
  window.addEventListener('scroll', compact, { passive: true });
  // Only run the header entrance reveal after the homepage loader lifts.
  // On every menu navigation / inner page (including direct Home), keep the
  // navbar completely steady from frame 0 with zero jump or flash.
  const shouldAnimateHeader =
    document.body.classList.contains('home') &&
    document.documentElement.hasAttribute('data-loading');

  if (!prefersReducedMotion && shouldAnimateHeader) {
    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out', duration: .72, clearProps: 'transform,opacity' } });
    tl.from(header.querySelector('.site-logo'), { opacity: 0, y: 10 }, 0)
      .from(header.querySelectorAll('.studio-link'), { opacity: 0, y: 10, stagger: .06 }, .06)
      .from(header.querySelector('.studio-actions'), { opacity: 0, scale: .94 }, .18)
      .from(header.querySelector('.studio-rule'), { scaleX: 0, duration: .95 }, .12);
    ready.then(() => {
      function advance(_, deltaMs) {
        if (document.hidden) return;
        tl.time(tl.time() + Math.min(deltaMs, 50) / 1000);
        if (tl.progress() === 1) gsap.ticker.remove(advance);
      }
      gsap.ticker.add(advance);
    });
  }
  if (prefersReducedMotion) return;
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
