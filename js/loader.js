const root = document.documentElement;
const loader = document.querySelector('.ta-loader');
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
const frame = () => new Promise(resolve => requestAnimationFrame(resolve));

async function startLogo() {
  if (!loader || !root.hasAttribute('data-loading')) {
    loader?.remove();
    document.body.classList.add('loaded');
    return;
  }
  // Paint the overlay and decode the single shared wordmark before starting
  // its CSS clock. A cold renderer shouldn't skip the entrance.
  const brand = loader.querySelector('.ld-word-line img');
  await Promise.all([
    frame().then(frame),
    Promise.race([brand.decode().catch(() => {}), wait(300)]),
  ]);
  if (loader.isConnected) root.dataset.loading = 'playing';
}

// Keep WebGL compilation and page layout out of the moving logo.
export const logoShown = startLogo().then(async () => {
  if (!root.hasAttribute('data-loading')) return;
  const word = loader?.querySelector('.ld-sub')?.getAnimations()[0];
  if (word) await word.finished.catch(() => {});
});

async function runLoader() {
  if (!loader || !root.hasAttribute('data-loading')) return;
  const ready = new Promise(resolve => {
    document.querySelector('.hero-art').addEventListener('scene-ready', resolve, { once: true });
  });
  await logoShown;
  if (!loader.isConnected) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    await wait(120);
  } else {
    // Give WebGL a bounded warm-up while the full logo is visible. A slow
    // network or unavailable graphics context must never hold the page.
    await Promise.all([wait(150), Promise.race([ready, wait(2000)])]);
  }
  if (!loader.isConnected) return;
  loader.classList.add('is-leaving');
  const exit = loader.getAnimations()[0];
  if (exit) await exit.finished.catch(() => {});
  loader.remove();
  root.removeAttribute('data-loading');
  document.body.classList.add('loaded');
}

export const loaderDone = runLoader();
