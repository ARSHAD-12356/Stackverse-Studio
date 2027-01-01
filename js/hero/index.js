import { gsap } from 'gsap';
import { logoShown, loaderDone } from '../loader.js';
import { reveal } from './reveal.js';
import { startHeroCycle } from './hero-cycle.js';
import { initHeroBg } from './bg.js';
import content from '../../content.json';
import dayScene from '../../assets/images/studio-scene.webp';
import nightScene from '../../assets/images/studio-scene-dark.webp';

// Load the artwork behind the logo, but save the entrances for the homepage.
function initHero(hero) {
  const art = hero.querySelector('.hero-art');
  const stopBg = initHeroBg(hero);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.removeAttribute('data-hero-pending');
    art.classList.add('is-static');
    return;
  }
  let disposed = false;
  let stopReveal;
  let stopCycle;
  loaderDone.then(() => {
    if (disposed) return;
    stopReveal = reveal(hero, () => {
      if (!disposed) stopCycle = startHeroCycle(hero, content.hero);
    });
  });
  let fade;
  const fallback = () => {
    if (disposed) return;
    art.dispatchEvent(new Event('scene-ready'));
    art.replaceChildren();
    const still = new Image();
    still.onload = still.onerror = async () => {
      await loaderDone;
      if (disposed) return;
      art.classList.add('is-static');
      fade = gsap.from(art, { opacity: 0, y: 35, scale: .93, duration: 1.3, ease: 'power2.out', clearProps: 'opacity,transform' });
    };
    still.src = document.documentElement.dataset.studioTheme === 'dark' ? nightScene : dayScene;
  };
  let unmount;
  // Fetch the renderer in parallel, then draw its first frame behind the logo.
  Promise.all([import('./canvas.tsx'), logoShown]).then(([{ mountScene }]) => {
    if (!disposed) unmount = mountScene(art, fallback);
  }).catch(fallback);
  function dispose() {
    disposed = true;
    stopBg?.();
    stopReveal?.();
    stopCycle?.();
    fade?.kill();
    unmount?.();
  }
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) dispose();
  }, { once: true });
  if (import.meta.hot) import.meta.hot.dispose(dispose);
}

initHero(document.querySelector('.studio-hero'));
