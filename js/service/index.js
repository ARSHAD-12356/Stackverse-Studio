import '../page.js';
import { gsap, ScrollTrigger, prefersReducedMotion as reduced } from '../gsap-setup.js';
import { animate } from 'framer-motion';
import { initServiceBg } from './bg.js';
import { initTechStack } from '../dd/tech-stack.js';

const service = document.body.dataset.service;
initServiceBg(service);
if (document.querySelector('.dd-tech-stack')) initTechStack();
const stage = document.querySelector('.sp-model');
const refresh = () => ScrollTrigger.refresh(true);
const footer = document.querySelector('.tl-site-footer');
const closing = {
  analytics: ['What would you like to measure?', 'Tell us the question your team keeps asking and where the data lives.'],
  apps: ['Have an app in mind?', 'Tell us about the first task your users need to complete.'],
  campaign: ['What are you launching?', 'Bring your audience, your offer and a goal for the first campaign.'],
  systems: ['Which task keeps coming back?', 'Walk us through the steps and the tools you already use.'],
};
const [headline, description] = closing[service];
footer.querySelector('h2').textContent = headline;
footer.querySelector('.tl-banner-description').textContent = description;
if (!reduced) {
  const light = footer.querySelector('.tl-footer-loading');
  const x = gsap.quickTo(light, 'xPercent', { duration: .9, ease: 'power3.out' });
  const y = gsap.quickTo(light, 'yPercent', { duration: .9, ease: 'power3.out' });
  footer.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = footer.getBoundingClientRect();
    x((event.clientX / rect.width - .5) * 44);
    y(((event.clientY - rect.top) / rect.height - .5) * 36);
  }, { passive: true });
}
const smooth = [.22, 1, .36, 1];

// Framer Motion owns short, interruptible UI transitions. GSAP handles the
// section entrances and scroll-linked photography independently of these.
for (const group of document.querySelectorAll('[data-switch]')) {
  const buttons = Array.from(group.querySelectorAll('button'));
  const panels = Array.from(group.querySelectorAll('[data-panel]'));
  let current = 0;
  let move;
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    if (i === current) return;
    move?.stop();
    const direction = Math.sign(i - current);
    buttons[current].setAttribute('aria-pressed', 'false');
    panels[current].hidden = true;
    button.setAttribute('aria-pressed', 'true');
    panels[i].hidden = false;
    current = i;
    if (!reduced) {
      move = animate(panels[i], { opacity: [0, 1], x: [24 * direction, 0] }, { duration: .48, ease: smooth });
    }
    refresh();
  }));
}

const run = document.querySelector('[data-run]');
if (run) {
  const rows = Array.from(document.querySelectorAll('.flow-board li'));
  const status = document.querySelector('.flow-head [role=status]');
  run.addEventListener('click', async () => {
    run.disabled = true;
    rows.forEach((row, i) => {
      row.classList.remove('done');
      row.lastElementChild.textContent = '0' + (i + 1);
    });
    for (const [i, row] of rows.entries()) {
      status.textContent = 'Running ' + (i + 1) + ' / ' + rows.length;
      if (!reduced) await animate(row.querySelector('i'), { scale: [1, 1.15, 1] }, { duration: .52 });
      row.classList.add('done');
      row.lastElementChild.textContent = '✓';
    }
    status.textContent = 'All steps complete';
    run.firstChild.nodeValue = 'Run again ';
    run.disabled = false;
  });
  const inputs = document.querySelectorAll('.flow-calc input');
  const total = document.querySelector('.flow-total strong');
  const update = () => {
    inputs.forEach(input => { input.previousElementSibling.value = input.value; });
    total.textContent = (inputs[0].valueAsNumber * inputs[1].valueAsNumber * 52 / 720).toLocaleString('en', { maximumFractionDigits: 1 });
  };
  inputs.forEach(input => input.addEventListener('input', update));
  update();
}

document.querySelectorAll('.sp-questions details').forEach(detail => {
  detail.addEventListener('toggle', () => {
    if (detail.open && !reduced) animate(detail.querySelector('p'), { opacity: [0, 1], y: [-6, 0] }, { duration: .4, ease: smooth });
    refresh();
  });
});

// Hero entrance runs purely on the CSS GPU compositor (css/service-pages.css)
// so it never flashes or jumps when JS/Three.js boots.
if (!reduced) {
  for (const section of document.querySelectorAll('[data-reveal]')) {
    const blocks = section.querySelectorAll('.sp-label, h2, .sp-lead, [data-photo], article:not([data-panel]), .sp-options, .app-device-stage, .campaign-list button, .campaign-preview, .flow-board, .flow-calc, li, details');
    gsap.from(blocks, {
      opacity: 0, y: service === 'systems' ? 24 : 42,
      duration: .86, ease: 'power3.out', stagger: { each: .065, from: 'start' },
      clearProps: 'transform,opacity',
      scrollTrigger: { trigger: section, start: 'top 83%', once: true },
    });
  }
  for (const photo of document.querySelectorAll('[data-photo]')) {
    gsap.fromTo(photo.querySelector('img'), { yPercent: -7 }, {
      yPercent: 7, ease: 'none',
      scrollTrigger: { trigger: photo, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  }
  gsap.from('.service-page .tl-footer-middle', {
    y: 40, opacity: 0, duration: .9, ease: 'power3.out',
    scrollTrigger: { trigger: '.tl-site-footer', start: 'top 70%', once: true },
  });
}
document.fonts.ready.then(refresh);

// Fetch art.js immediately in parallel, but wait two clean frames (and a short
// breath for the hero glide to start smoothly) before mounting WebGL.
const artModule = import('./art.js');
const settle = new Promise(resolve => {
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, reduced ? 0 : 180)));
});
Promise.all([artModule, settle]).then(([{ mount }]) => mount(stage, service, reduced)).catch(() => {
  stage.classList.add('sp-fallback');
});
