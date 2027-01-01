// Single master clock synchronizing BOTH the homepage hero headline
// (reverse-exit -> forward-enter) AND the right-side 3D component transition
// so they always exit and enter on the exact same frame with zero drift.
import { createHeadlineController } from './headline-cycle.js';
import { createArtController } from './art-cycle.js';

const INITIAL_HOLD_MS = 3000;
const HOLD_MS = 3800;
const PAUSE_BETWEEN_MS = 140;

export function startHeroCycle(hero, heroContent) {
  if (!hero) return () => {};
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const headline = createHeadlineController(hero, heroContent);
  const art = createArtController(hero);
  if (!headline && !art) return () => {};

  let disposed = false;
  let visible = true;
  let tabActive = document.visibilityState !== 'hidden';
  let timer = 0;
  let preloadTimer = 0;
  let transitioning = false;

  function scheduleNext(delayMs) {
    clearTimeout(timer);
    if (disposed || !visible || !tabActive || transitioning) return;
    timer = window.setTimeout(runSyncedStep, delayMs);
  }

  function warmUpcoming() {
    clearTimeout(preloadTimer);
    if (!art || disposed) return;
    preloadTimer = window.setTimeout(() => {
      if (!disposed && visible && tabActive) art.prepareNext();
    }, 900);
  }

  function wait(ms) {
    return new Promise((resolve) => {
      timer = window.setTimeout(() => {
        if (!disposed) resolve();
      }, ms);
    });
  }

  async function runSyncedStep() {
    if (disposed || !visible || !tabActive || transitioning) return;
    transitioning = true;

    // Make sure the next 3D sculpture is already built BEFORE starting exit,
    // so both headline and 3D art never wait awkwardly mid-transition.
    if (art && !art.isReady()) {
      await art.prepareNext();
      if (disposed || !visible || !tabActive) {
        transitioning = false;
        return;
      }
    }

    // Phase 1 — BOTH exit together on the exact same frame.
    const exits = [];
    if (headline) exits.push(headline.exit());
    if (art) exits.push(art.exit());
    await Promise.allSettled(exits);
    if (disposed) return;

    await wait(PAUSE_BETWEEN_MS);
    if (disposed) return;

    // Phase 2 — BOTH enter together on the exact same frame with matching service kind.
    const nextKind = art?.getNextKind?.();
    const enters = [];
    if (headline) enters.push(headline.enterNext(nextKind));
    if (art) enters.push(art.enterNext());
    await Promise.allSettled(enters);
    if (disposed) return;

    transitioning = false;
    warmUpcoming();
    scheduleNext(HOLD_MS);
  }

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && tabActive) {
      art?.resume();
      if (!transitioning) scheduleNext(HOLD_MS * 0.45);
    } else if (!visible && !transitioning) {
      clearTimeout(timer);
      art?.pause();
    }
  }, { threshold: 0.15 });

  const onVisibilityChange = () => {
    tabActive = document.visibilityState !== 'hidden';
    if (tabActive && visible) {
      art?.resume();
      if (!transitioning) scheduleNext(HOLD_MS * 0.45);
    } else if (!tabActive && !transitioning) {
      clearTimeout(timer);
      art?.pause();
    }
  };

  visibilityObserver.observe(hero);
  document.addEventListener('visibilitychange', onVisibilityChange);

  warmUpcoming();
  scheduleNext(INITIAL_HOLD_MS);

  return () => {
    disposed = true;
    clearTimeout(timer);
    clearTimeout(preloadTimer);
    visibilityObserver.disconnect();
    document.removeEventListener('visibilitychange', onVisibilityChange);
    headline?.dispose();
    art?.dispose();
  };
}
