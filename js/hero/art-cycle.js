// Controller for the homepage right-side .hero-art 3D component cycle:
//   studio -> apps -> campaign -> systems -> analytics -> studio ...
// Has NO internal timer — driven directly by hero-cycle.js so every exit and
// entrance stays frame-locked with the headline animation.
const SEQUENCE = ['studio', 'apps', 'campaign', 'systems', 'analytics'];
const EXIT_MS = 860;
const ENTER_MS = 1150;

const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)';
const EASE_IN = 'cubic-bezier(.55, 0, .85, .35)';

export function createArtController(hero) {
  if (!hero) return null;
  const art = hero.querySelector('.hero-art');
  if (!art) return null;
  const studioLayer = art.querySelector('.hero-canvas');
  if (!studioLayer) return null;

  const existing = art.querySelector('.hero-service-stage');
  if (existing) existing.remove();
  const serviceLayer = document.createElement('div');
  serviceLayer.className = 'hero-service-stage';
  serviceLayer.setAttribute('aria-hidden', 'true');
  art.appendChild(serviceLayer);

  let disposed = false;
  let index = 0;
  let showcase = null;
  let showcasePromise = null;
  let preparedNext = false;
  const activeAnims = new Set();

  hero.dataset.artKind = 'studio';

  function track(anim) {
    activeAnims.add(anim);
    anim.finished.catch(() => {}).finally(() => activeAnims.delete(anim));
    return anim;
  }

  function loadShowcase() {
    if (showcasePromise) return showcasePromise;
    showcasePromise = import('../service/art.js').then(({ createServiceShowcase }) => {
      if (disposed) return null;
      showcase = createServiceShowcase(serviceLayer, hero, false);
      return showcase;
    }).catch(() => null);
    return showcasePromise;
  }

  async function prepareNext() {
    const nextKind = SEQUENCE[(index + 1) % SEQUENCE.length];
    if (nextKind === 'studio') {
      preparedNext = true;
      return true;
    }
    const sc = await loadShowcase();
    if (!sc || disposed) return false;
    try {
      await sc.preload(nextKind);
      preparedNext = !disposed;
      return preparedNext;
    } catch {
      return false;
    }
  }

  async function exit() {
    if (disposed) return;
    const currentKind = SEQUENCE[index];
    const nextKind = SEQUENCE[(index + 1) % SEQUENCE.length];
    const layer = currentKind === 'studio' ? studioLayer : serviceLayer;

    // Shift ambient glow palette softly as both sides begin transitioning out.
    hero.dataset.artKind = nextKind;

    const outAnim = track(layer.animate([
      { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      { opacity: 0, transform: 'translate3d(-18px, -10px, 0) scale(.90)' },
    ], { duration: EXIT_MS, easing: EASE_IN, fill: 'forwards' }));

    await Promise.allSettled([outAnim.finished]);
    if (disposed) return;

    layer.style.opacity = '0';
    if (currentKind === 'studio') {
      studioLayer.style.pointerEvents = 'none';
    } else if (nextKind === 'studio') {
      showcase?.pause();
    }
    outAnim.cancel();
  }

  async function enterNext() {
    if (disposed) return;
    const nextIndex = (index + 1) % SEQUENCE.length;
    const nextKind = SEQUENCE[nextIndex];
    preparedNext = false;

    if (nextKind === 'studio') {
      studioLayer.style.pointerEvents = '';
      const inAnim = track(studioLayer.animate([
        { opacity: 0, transform: 'translate3d(22px, 24px, 0) scale(.89)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      ], { duration: ENTER_MS, easing: EASE_OUT, fill: 'forwards' }));
      await Promise.allSettled([inAnim.finished]);
      if (disposed) return;
      inAnim.cancel();
      studioLayer.style.opacity = '';
      studioLayer.style.transform = '';
    } else {
      const sc = await loadShowcase();
      if (!sc || disposed) return;
      const ok = await sc.activate(nextKind);
      if (!ok || disposed) return;

      const inAnim = track(serviceLayer.animate([
        { opacity: 0, transform: 'translate3d(22px, 24px, 0) scale(.89)' },
        { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
      ], { duration: ENTER_MS, easing: EASE_OUT, fill: 'forwards' }));
      await Promise.allSettled([inAnim.finished]);
      if (disposed) return;
      inAnim.cancel();
      serviceLayer.style.opacity = '1';
      serviceLayer.style.transform = 'none';
    }

    index = nextIndex;
  }

  function pause() {
    showcase?.pause();
  }

  function resume() {
    if (SEQUENCE[index] !== 'studio') showcase?.resume();
  }

  function getNextKind() {
    return SEQUENCE[(index + 1) % SEQUENCE.length];
  }

  function isReady() {
    return preparedNext;
  }

  function dispose() {
    disposed = true;
    activeAnims.forEach((a) => a.cancel());
    activeAnims.clear();
    showcase?.dispose();
    serviceLayer.remove();
    studioLayer.style.opacity = '';
    studioLayer.style.transform = '';
    studioLayer.style.pointerEvents = '';
    delete hero.dataset.artKind;
  }

  return { prepareNext, exit, enterNext, pause, resume, isReady, getNextKind, dispose };
}
