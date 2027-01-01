// About page founder scene. "Who's behind the work?": four photos rise in a curved row, fold
// into one another, and the answer is one person. new-about.js calls window.initFounder() between the
// image grid and the "Selective by design" scene, so the pins are created in page order.
import { gsap } from '../gsap-setup.js';

let started = false;

export function initFounder() {
  const section = document.querySelector('.founder');
  if (!section || started) return;
  started = true;

  const $ = (s) => section.querySelector(s);
  const stage = $('.founder-stage');
  const lead = $('.founder-card--lead');
  // Order on screen, left to right. The lead card is drawn on top (last in the DOM).
  const cards = [$('.founder-card--profile'), lead, $('.founder-card--blazer'), $('.founder-card--shirt')];
  const prints = cards.filter((card) => card !== lead);
  const words = section.querySelectorAll('.founder-reveal span');
  const info = section.querySelectorAll('.founder-name, .founder-role, .founder-text, .founder-credits div, .founder-links');
  const lean = [-7, 0, 6, -5]; // how far each print sticks out of the stack, in degrees
  const turn = [26, 9, -9, -26]; // the row curves around the viewer

  // Distance from a card's own (finished) position to a point of the stage, in px.
  const toX = (px) => px - (lead.offsetLeft + lead.offsetWidth / 2);
  const toY = (px) => px - (lead.offsetTop + lead.offsetHeight / 2);
  const W = () => stage.clientWidth;
  const H = () => stage.clientHeight;

  const mm = gsap.matchMedia();
  mm.add({
    wide: '(min-width: 901px) and (min-height: 560px)',
    small: '(max-width: 900px), (max-height: 559px)', // gsap needs one condition to match
    calm: '(prefers-reduced-motion: reduce)',
  }, (ctx) => {
    const { wide, calm } = ctx.conditions;
    if (calm) {
      gsap.set('.founder-title, .founder-card--lead', { autoAlpha: 1 });
      gsap.set(info, { autoAlpha: 1, y: 0, '--line': 1 });
      return;
    }

    // Card slots: a row of four on wide screens, two by two on small ones.
    const slot = wide
      ? { s: () => (W() * 0.205) / lead.offsetWidth, x: (i) => toX(W() * (0.5 + (i - 1.5) * 0.222)), y: (i) => toY(H() * 0.635) }
      : {
        s: () => Math.min((W() * 0.40) / lead.offsetWidth, (H() * 0.285) / lead.offsetHeight),
        x: (i) => toX(W() / 2 + (i % 2 ? 1 : -1) * lead.offsetWidth * slot.s() * 0.54),
        y: (i) => toY(H() * 0.62 + (i < 2 ? -1 : 1) * lead.offsetHeight * slot.s() * 0.54),
      };

    gsap.set(cards, { autoAlpha: 1 });
    gsap.set('.founder-title', { autoAlpha: 1 });
    gsap.set('.founder-reveal', { autoAlpha: 1 });
    gsap.set(words, { autoAlpha: 0 });

    const tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: wide ? section : stage,
        start: 'top top',
        end: () => '+=' + H() * (wide ? 3.4 : 2.4),
        pin: true,
        anticipatePin: 1,
        scrub: 0.6,
        invalidateOnRefresh: true,
      },
    });

    // 1. The question, then the photos rise into a curved row.
    gsap.fromTo('.founder-line > span', { yPercent: 125 }, {
      yPercent: 0, duration: 1.1, stagger: 0.14, ease: 'power4.out',
      scrollTrigger: { trigger: stage, start: 'top 45%', toggleActions: 'play none none reverse' },
    });
    cards.forEach((card, i) => {
      tl.fromTo(card,
        { x: () => slot.x(i), y: () => toY(H() * 1.6), scale: slot.s, rotationY: turn[i] * (wide ? 2.4 : 0), rotation: 0 },
        { y: () => slot.y(i), rotationY: wide ? turn[i] : 0, duration: 1.1, ease: 'power3.out' }, i * 0.14);
    });
    // The photos keep drifting inside their frames, so the row never stands still.
    tl.fromTo(prints.map((card) => card.querySelector('img')), { scale: 1.16 }, { scale: 1, duration: 3, ease: 'none', transformOrigin: '50% 40%' }, 0);
    tl.fromTo('.founder-cut img', { xPercent: -50, x: 0, scale: 0.9 }, { scale: 1.02, duration: 1.1 }, 2.5);

    // 2. They fold into one card, and the room goes dark.
    tl.to('.founder-title', { autoAlpha: 0, y: -40, duration: 0.45 }, 2.1);
    tl.to(cards, {
      x: () => toX(W() / 2),
      y: () => (wide ? toY(H() * 0.55) : 0),
      scale: wide ? 0.86 : 1,
      rotationY: 0,
      rotation: (i) => lean[i],
      duration: 1.1,
    }, 2.1);
    tl.fromTo('.founder-dark',
      { clipPath: 'circle(0% at 50% 60%)' },
      { clipPath: 'circle(120% at 50% 60%)', duration: 1.2 }, 2.4);
    tl.fromTo(words, { autoAlpha: 0, x: (i) => (i ? 80 : -80) }, { autoAlpha: 1, x: 0, duration: 0.6, ease: 'power2.out' }, 2.9);
    tl.to(prints, { autoAlpha: 0, duration: 0.3 }, wide ? 4 : 3.6);

    if (wide) {
      // 3. The one person left steps aside and introduces himself.
      tl.to(words, { autoAlpha: 0, duration: 0.35 }, 4);
      tl.to(lead, { x: 0, y: 0, scale: 1, duration: 1 }, 4.1);
      tl.fromTo('.founder-snap', { autoAlpha: 0, y: 160, rotation: 22 }, { autoAlpha: 1, y: 0, rotation: 6, duration: 0.7, ease: 'power3.out' }, 4.9);
      tl.fromTo(info, { autoAlpha: 0, y: 44, '--line': 0 }, { autoAlpha: 1, y: 0, '--line': 1, duration: 0.5, stagger: 0.12, ease: 'power2.out' }, 4.35);
      tl.to({}, { duration: 0.7 });
    } else {
      tl.fromTo('.founder-snap', { autoAlpha: 0, y: 120, rotation: 22 }, { autoAlpha: 1, y: 0, rotation: 6, duration: 0.6, ease: 'power3.out' }, 3.7);
      tl.to({}, { duration: 0.4 });
      info.forEach((el) => gsap.fromTo(el, { autoAlpha: 0, y: 30, '--line': 0 }, {
        autoAlpha: 1, y: 0, '--line': 1, duration: 0.7, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%' },
      }));
    }
  }, section);
}
