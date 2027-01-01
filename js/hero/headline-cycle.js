// Controller for the homepage hero headline + subtitle transitions.
// Has NO internal timer — driven directly by hero-cycle.js with exact service
// kind matching so every headline/subtitle matches the active right-side 3D art:
//   studio -> apps -> campaign -> systems -> analytics -> studio ...
import { gsap } from 'gsap';

const EXIT_WORD_MS = 420;
const EXIT_ACCENT_MS = 440;
const EXIT_STAGGER_MS = 62;

const ENTER_WORD_MS = 780;
const ENTER_ACCENT_MS = 760;
const ENTER_STAGGER_MS = 78;

const enterEase = gsap.parseEase('power3.out');
const exitEase = gsap.parseEase('power3.in');
const toLinear = (fn) => CSS.supports('animation-timing-function', 'linear(0, 1)')
  ? `linear(${Array.from({ length: 33 }, (_, i) => fn(i / 32).toFixed(5)).join(', ')})`
  : null;

const EASE_ENTER = toLinear(enterEase) || 'cubic-bezier(.165, .84, .44, 1)';
const EASE_EXIT = toLinear(exitEase) || 'cubic-bezier(.55, .055, .675, .19)';

const WORD_HIDDEN = {
  opacity: 0,
  transform: 'perspective(680px) translateY(118%) rotate(3deg) rotateX(-34deg)',
};
const SETTLED = { opacity: 1, transform: 'none' };
const DESC_HIDDEN = { opacity: 0, transform: 'translate3d(0, 12px, 0)' };
const ACCENT_HIDDEN = {
  opacity: 0,
  transform: 'translate3d(-16px, 20px, 0) scale(.84)',
  clipPath: 'inset(-50% 100% -50% 0%)',
  color: '#c490ff',
};
const ACCENT_SETTLED = {
  opacity: 1,
  transform: 'none',
  clipPath: 'inset(-50% 0% -50% 0%)',
  color: 'var(--studio-accent)',
};

const fullText = ({ headline, headlineAccent }) =>
  `${headline.join(' ')} ${headlineAccent || ''}`.trim();

function fillLines(lineEls, { headline, headlineAccent }) {
  lineEls.forEach((lineEl, lineIdx) => {
    const text = headline[lineIdx] || '';
    const frag = document.createDocumentFragment();
    const words = text.split(' ').filter(Boolean);
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = 'hero-word';
      span.textContent = word;
      frag.appendChild(span);
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    if (lineIdx === headline.length - 1 && headlineAccent) {
      frag.appendChild(document.createTextNode(' '));
      const em = document.createElement('em');
      em.textContent = headlineAccent;
      frag.appendChild(em);
    }
    lineEl.replaceChildren(frag);
  });
}

export function createHeadlineController(hero, heroContent) {
  if (!hero || !heroContent?.headlineAlternates?.length) return null;
  const title = hero.querySelector('#hero-title');
  const desc = hero.querySelector('.hero-copy > p');
  if (!title) return null;
  const lineEls = [...title.querySelectorAll('.hero-line')];
  if (!lineEls.length) return null;

  const variants = [
    {
      kind: 'studio',
      headline: heroContent.headline,
      headlineAccent: heroContent.headlineAccent,
      description: heroContent.description,
    },
    ...heroContent.headlineAlternates.map((alt) => ({
      ...alt,
      description: alt.description || heroContent.description,
    })),
  ];
  if (variants.some((v) => v.headline.length !== lineEls.length)) return null;

  let disposed = false;
  let index = 0;
  const activeAnimations = new Set();

  function track(anim) {
    activeAnimations.add(anim);
    anim.finished.catch(() => {}).finally(() => activeAnimations.delete(anim));
    return anim;
  }

  async function exit() {
    if (disposed) return;
    title.style.minHeight = `${title.getBoundingClientRect().height}px`;
    if (desc) desc.style.minHeight = `${desc.getBoundingClientRect().height}px`;
    hero.classList.add('is-cycling');

    const wordsOut = [...title.querySelectorAll('.hero-word')];
    const accentOut = title.querySelector('.hero-line em');
    const exitPromises = [];

    // Reverse exit: italic accent retreats first, then words last -> first.
    let reverseStep = 0;
    if (accentOut) {
      const anim = track(accentOut.animate([ACCENT_SETTLED, ACCENT_HIDDEN], {
        duration: EXIT_ACCENT_MS,
        delay: 0,
        easing: EASE_EXIT,
        fill: 'forwards',
      }));
      exitPromises.push(anim.finished);
      reverseStep = 1;
    }

    wordsOut.slice().reverse().forEach((el, i) => {
      const anim = track(el.animate([SETTLED, WORD_HIDDEN], {
        duration: EXIT_WORD_MS,
        delay: (i + reverseStep) * EXIT_STAGGER_MS,
        easing: EASE_EXIT,
        fill: 'forwards',
      }));
      exitPromises.push(anim.finished);
    });

    if (desc) {
      const descAnim = track(desc.animate([SETTLED, DESC_HIDDEN], {
        duration: 420,
        delay: 60,
        easing: EASE_EXIT,
        fill: 'forwards',
      }));
      exitPromises.push(descAnim.finished);
    }

    await Promise.allSettled(exitPromises);
  }

  async function enterNext(targetKind) {
    if (disposed) return;
    const matched = targetKind ? variants.findIndex((v) => v.kind === targetKind) : -1;
    const nextIndex = matched >= 0 ? matched : (index + 1) % variants.length;
    const nextVariant = variants[nextIndex];

    fillLines(lineEls, nextVariant);
    title.setAttribute('aria-label', fullText(nextVariant));
    if (desc && nextVariant.description) desc.textContent = nextVariant.description;

    const wordsIn = [...title.querySelectorAll('.hero-word')];
    const accentIn = title.querySelector('.hero-line em');
    const enterPromises = [];

    // Forward entrance: word-by-word first -> last, then italic accent wipe.
    wordsIn.forEach((el, i) => {
      const anim = track(el.animate([WORD_HIDDEN, SETTLED], {
        duration: ENTER_WORD_MS,
        delay: i * ENTER_STAGGER_MS,
        easing: EASE_ENTER,
        fill: 'both',
      }));
      enterPromises.push(anim.finished);
    });

    if (accentIn) {
      const anim = track(accentIn.animate([ACCENT_HIDDEN, ACCENT_SETTLED], {
        duration: ENTER_ACCENT_MS,
        delay: Math.max(0, wordsIn.length - 1) * ENTER_STAGGER_MS + 140,
        easing: EASE_ENTER,
        fill: 'both',
      }));
      enterPromises.push(anim.finished);
    }

    if (desc) {
      const descAnim = track(desc.animate([DESC_HIDDEN, SETTLED], {
        duration: 720,
        delay: 240,
        easing: EASE_ENTER,
        fill: 'both',
      }));
      enterPromises.push(descAnim.finished);
    }

    await Promise.allSettled(enterPromises);
    if (disposed) return;

    activeAnimations.forEach((anim) => anim.cancel());
    activeAnimations.clear();
    hero.classList.remove('is-cycling');
    title.style.minHeight = '';
    if (desc) desc.style.minHeight = '';
    index = nextIndex;
  }

  function dispose() {
    disposed = true;
    activeAnimations.forEach((anim) => anim.cancel());
    activeAnimations.clear();
    hero.classList.remove('is-cycling');
    title.style.minHeight = '';
    if (desc) desc.style.minHeight = '';
  }

  return { exit, enterNext, dispose };
}
