// /design-development, 3rd section: 360° 3D Tech Stack controller.
// Drives scroll-reveal animations, interactive orbital readout, category filter
// tabs, and smooth pointer-tracking 3D tilt + spotlight glow on every card.
import { gsap, ScrollTrigger, prefersReducedMotion } from '../gsap-setup.js';

export function initTechStack() {
  const section = document.querySelector('.dd-tech-stack');
  if (!section) return;

  const cards = [...section.querySelectorAll('.ts-card')];
  const tabs = [...section.querySelectorAll('.ts-tab')];
  const countEl = section.querySelector('.ts-count');
  const readoutName = section.querySelector('.ts-readout strong');
  const readoutDesc = section.querySelector('.ts-readout small');
  const orbs = [...section.querySelectorAll('.ts-orb')];

  // Interactive orbital hover/click readout
  const updateReadout = (el) => {
    if (!readoutName || !readoutDesc) return;
    readoutName.textContent = el.dataset.name || 'Full-Stack Craft';
    readoutDesc.textContent = el.dataset.desc || 'Hover any orbiting tech icon to inspect';
  };
  orbs.forEach((orb) => {
    orb.addEventListener('pointerenter', () => updateReadout(orb));
    orb.addEventListener('focus', () => updateReadout(orb));
    orb.addEventListener('click', () => updateReadout(orb));
  });

  // Category filter switching with smooth transition
  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter || 'all';
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));

      let visibleCount = 0;
      const shown = [];
      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.group === filter;
        card.classList.toggle('is-hidden', !match);
        if (match) {
          visibleCount += 1;
          shown.push(card);
        }
      });

      if (countEl) {
        countEl.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? 'technology' : 'technologies'}`;
      }

      if (!prefersReducedMotion && shown.length) {
        gsap.fromTo(
          shown,
          { opacity: 0, y: 18, scale: .96 },
          { opacity: 1, y: 0, scale: 1, duration: .46, stagger: .03, ease: 'power3.out', clearProps: 'opacity,transform' },
        );
      }
      ScrollTrigger.refresh();
    });
  });

  // Mouse-driven 3D tilt + radial spotlight glow on every tech card
  if (!prefersReducedMotion) {
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse') return;
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        const nx = x / r.width - 0.5;
        const ny = y / r.height - 0.5;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
        card.style.setProperty('--ry', `${(nx * 12).toFixed(2)}deg`);
        card.style.setProperty('--rx', `${(-ny * 10).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });

    // Scroll-triggered mixed reveal animations (copy, 3D orbit, staggered bento cards)
    gsap.from(
      section.querySelectorAll('.ts-kicker, .ts-headline span, .ts-lead, .ts-readout'),
      {
        opacity: 0,
        y: 28,
        duration: .84,
        stagger: .08,
        ease: 'power3.out',
        clearProps: 'opacity,transform',
        scrollTrigger: { trigger: section, start: 'top 78%', once: true },
      },
    );

    gsap.from(section.querySelector('.ts-orbit-stage'), {
      opacity: 0,
      scale: .84,
      rotateZ: -12,
      duration: 1.05,
      ease: 'power3.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: section, start: 'top 76%', once: true },
    });

    gsap.from(cards, {
      opacity: 0,
      y: 34,
      rotateX: -14,
      duration: .76,
      stagger: { amount: .55, from: 'start' },
      ease: 'power3.out',
      clearProps: 'opacity,transform',
      scrollTrigger: { trigger: section.querySelector('.ts-grid'), start: 'top 84%', once: true },
    });
  }
}
