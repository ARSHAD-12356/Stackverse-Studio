// Image trail inside the combined-scroll pin (desktop >= 768px). Each image is sliced into
// a 3x3 clip-path grid; as the pointer travels > 80px the next image appears under it and
// its tiles scatter out. Activated/deactivated by the combined-scroll timeline.
import { gsap, prefersReducedMotion } from './gsap-setup.js';

const NOOP = { start() {}, stop() {} };

export function initImageTrail() {
  const container = document.querySelector('.trail-img-content');
  if (!container) return null;
  if (window.innerWidth < 768 || prefersReducedMotion) return NOOP;

  const lerp = (a, b, n) => (1 - n) * a + n * b;
  const threshold = 80;

  const setClipPath = (els, rows, cols) => {
    if (els.length !== rows * cols) return;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        const top = (100 / rows) * i + '%';
        const bottom = (100 / rows) * (i + 1) + '%';
        const left = (100 / cols) * j + '%';
        const right = (100 / cols) * (j + 1) + '%';
        els[i * cols + j].style.clipPath = `polygon(${left} ${top}, ${right} ${top}, ${right} ${bottom}, ${left} ${bottom})`;
      }
    }
  };

  function createTrailImage(el) {
    const item = { el, inner: el.querySelector('.content__img-inner'), clips: null, rect: null, rows: 3, cols: 3 };
    for (let i = 1; i < item.rows * item.cols; ++i) el.appendChild(item.inner.cloneNode(true));
    el.classList.add('content__img--clip');
    item.clips = el.children;
    setClipPath(item.clips, item.rows, item.cols);
    item.getRect = () => { item.rect = el.getBoundingClientRect(); };
    item.resize = () => { gsap.set(el, { scale: 1, x: 0, y: 0, opacity: 0 }); item.getRect(); };
    item.getRect();
    return item;
  }

  const images = [...container.querySelectorAll('.content__img')].map(createTrailImage);
  const total = images.length;

  let resizeWidth = window.innerWidth;
  window.addEventListener('resize', () => {
    if (window.innerWidth === resizeWidth) return;
    resizeWidth = window.innerWidth;
    images.forEach((img) => img.resize());
  });

  let imgPosition = 0;
  let zIndexVal = 1;
  let activeCount = 0;
  let isIdle = true;
  let isActive = false;
  let rafId = null;
  let mousePos = { x: 0, y: 0 };
  let lastMousePos = { x: 0, y: 0 };
  let cacheMousePos = { x: 0, y: 0 };

  function relativePos(ev) {
    const rect = container.getBoundingClientRect();
    const src = ev.touches && ev.touches.length ? ev.touches[0] : ev;
    return { x: src.clientX - rect.left, y: src.clientY - rect.top };
  }

  const onPointerMove = (ev) => { if (isActive) mousePos = relativePos(ev); };
  window.addEventListener('mousemove', onPointerMove, { passive: true });
  window.addEventListener('touchmove', onPointerMove, { passive: true });

  function showNextImage() {
    ++zIndexVal;
    imgPosition = imgPosition < total - 1 ? imgPosition + 1 : 0;
    const img = images[imgPosition];
    gsap.killTweensOf(img.clips);

    gsap.timeline({
      onStart: () => { activeCount++; isIdle = false; },
      onComplete: () => { activeCount--; if (activeCount === 0) isIdle = true; },
    })
      .set(img.el, { opacity: 1, zIndex: zIndexVal, x: mousePos.x - img.rect.width / 2, y: mousePos.y - img.rect.height / 2 }, 0)
      .set(img.clips, { x: 0, y: 0, scale: 1, opacity: 1 }, 0)
      .to(img.clips, {
        duration: 0.25,
        ease: 'power2.out',
        x: () => gsap.utils.random(-15, 15),
        y: () => gsap.utils.random(-15, 15),
        opacity: 0,
        scale: () => gsap.utils.random(0.8, 1),
        stagger: 0.005,
        onComplete: () => gsap.set(img.el, { opacity: 0 }),
      }, 0.02);
  }

  function renderLoop() {
    if (!isActive) return;
    const dist = Math.hypot(mousePos.x - lastMousePos.x, mousePos.y - lastMousePos.y);
    cacheMousePos.x = lerp(cacheMousePos.x || mousePos.x, mousePos.x, 0.3);
    cacheMousePos.y = lerp(cacheMousePos.y || mousePos.y, mousePos.y, 0.3);
    if (dist > threshold) {
      showNextImage();
      lastMousePos = { ...mousePos };
    }
    if (isIdle && zIndexVal !== 1) zIndexVal = 1;
    rafId = requestAnimationFrame(renderLoop);
  }

  function start() {
    if (isActive) return;
    isActive = true;
    images.forEach((img) => img.getRect());

    // One automatic sweep across the screen, then the real pointer takes over.
    mousePos = { x: window.innerWidth * 0.2, y: window.innerHeight / 2 };
    lastMousePos = { ...mousePos };
    cacheMousePos = { ...mousePos };
    gsap.killTweensOf(mousePos);
    setTimeout(() => {
      if (!isActive) return;
      gsap.to(mousePos, { x: window.innerWidth * 0.8, y: window.innerHeight / 2, duration: 1.3, ease: 'power2.inOut' });
    }, 300);

    rafId = requestAnimationFrame(renderLoop);
  }

  function stop() {
    if (!isActive) return;
    isActive = false;
    if (rafId) cancelAnimationFrame(rafId);
    images.forEach((img) => {
      gsap.killTweensOf(img.clips);
      gsap.killTweensOf(img.el);
      gsap.set(img.el, { opacity: 0 });
    });
    isIdle = true;
    activeCount = 0;
    zIndexVal = 1;
  }

  return { start, stop };
}
