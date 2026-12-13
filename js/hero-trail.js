// Hero "smoke" reveal: a white canvas over the video; the pointer erases soft blob
// clusters (destination-out) that disperse and fade. Constants match the live site.
import { prefersReducedMotion } from './gsap-setup.js';
import { brand } from './theme.js';

const NOOP = { triggerAutoTrail() {}, startIntervalTimer() {}, stopIntervalTimer() {} };

export function initHeroTrail() {
  const canvas = document.getElementById('motion-trail-overlay');
  const hero = document.getElementById('motion-trail-hero');
  if (!canvas || !hero || prefersReducedMotion) return NOOP;

  hero.style.touchAction = 'pan-y';
  canvas.style.touchAction = 'pan-y';

  const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
  const HOLE_DIAMETER = 220;
  const TRAIL_LIFETIME = 800;
  const FADE_IN_TIME = 100;
  const IDLE_TIMEOUT = 120;
  const SMOOTHING = 0.30;
  const MIN_MOVE_PX = 4;
  const HOLE_RADIUS = HOLE_DIAMETER / 1.5;

  const BLOB_COUNT = 5;
  const BLOB_SPREAD = 0.55;
  const BLOB_MIN_SCALE = 0.40;
  const BLOB_MAX_SCALE = 0.95;
  const DISPERSE_AMOUNT = 0.7;
  const AUTO_INTERVAL = 10000;

  // Pre-rendered puff texture.
  const maxPuffRadius = HOLE_RADIUS * BLOB_MAX_SCALE * (1 + DISPERSE_AMOUNT);
  const puffCanvas = document.createElement('canvas');
  const textureDPR = 1.5;
  const basePuffSize = Math.ceil(maxPuffRadius * 2);
  puffCanvas.width = basePuffSize * textureDPR;
  puffCanvas.height = basePuffSize * textureDPR;

  const puffCtx = puffCanvas.getContext('2d');
  puffCtx.scale(textureDPR, textureDPR);
  const centerX = basePuffSize / 2;
  const centerY = basePuffSize / 2;
  const maxR = basePuffSize / 2;

  const grad = puffCtx.createRadialGradient(centerX, centerY, 0, centerX, centerY, maxR);
  // Alpha mask only (used with destination-out), not a visible colour.
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.5)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  puffCtx.fillStyle = grad;
  puffCtx.fillRect(0, 0, basePuffSize, basePuffSize);

  puffCtx.globalCompositeOperation = 'source-atop';
  puffCtx.fillStyle = 'rgba(0,0,0,0.8)';
  for (let i = 0; i < 6; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = maxR * 0.4;
    puffCtx.beginPath();
    puffCtx.arc(centerX + Math.cos(angle) * dist, centerY + Math.sin(angle) * dist, maxR * (0.3 + Math.random() * 0.3), 0, Math.PI * 2);
    puffCtx.fill();
  }

  const ctx = canvas.getContext('2d');
  let trail = [];
  let targetX = null, targetY = null;
  let smoothX = 0, smoothY = 0;
  let hasSmoothPos = false;
  let lastPushedX = null, lastPushedY = null;
  let idleTimer = null;
  let autoTriggerInterval = null;
  let isUserInteracting = false;
  let isHeroVisible = true;
  let rafRunning = false;
  let heroRect = hero.getBoundingClientRect();

  const updateRect = () => { heroRect = hero.getBoundingClientRect(); };

  let rectReadQueued = false;
  function queueRectUpdate() {
    if (rectReadQueued) return;
    rectReadQueued = true;
    requestAnimationFrame(() => { rectReadQueued = false; updateRect(); });
  }

  function drawWhiteBase() {
    ctx.clearRect(0, 0, heroRect.width, heroRect.height);
    ctx.fillStyle = brand.bg;
    ctx.fillRect(0, 0, heroRect.width, heroRect.height);
  }

  function resize() {
    updateRect();
    canvas.width = heroRect.width * dpr;
    canvas.height = heroRect.height * dpr;
    canvas.style.width = heroRect.width + 'px';
    canvas.style.height = heroRect.height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWhiteBase();
    trail = [];
    lastPushedX = lastPushedY = null;
  }

  let resizeTimer = null;
  const debouncedResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 100); };

  resize();
  new ResizeObserver(debouncedResize).observe(hero);
  window.addEventListener('orientationchange', debouncedResize, { passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) debouncedResize(); });

  function makeBlobCluster() {
    const blobs = [];
    for (let i = 0; i < BLOB_COUNT; i++) {
      blobs.push({
        angle: Math.random() * Math.PI * 2,
        dist: Math.random() * BLOB_SPREAD,
        scale: BLOB_MIN_SCALE + Math.random() * (BLOB_MAX_SCALE - BLOB_MIN_SCALE),
        driftSpeed: (Math.random() - 0.5) * 0.0015,
        phase: Math.random() * Math.PI * 2,
      });
    }
    return blobs;
  }

  function ensureLoop() {
    if (!rafRunning) {
      rafRunning = true;
      requestAnimationFrame(loop);
    }
  }

  function updatePointer(x, y, userInitiated = true) {
    if (userInitiated) isUserInteracting = true;
    targetX = x - heroRect.left;
    targetY = y - heroRect.top;
    if (!hasSmoothPos) {
      smoothX = targetX;
      smoothY = targetY;
      hasSmoothPos = true;
    }
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      targetX = targetY = null;
      if (userInitiated) isUserInteracting = false;
    }, IDLE_TIMEOUT);
    ensureLoop();
  }

  function clearPointer() {
    clearTimeout(idleTimer);
    targetX = targetY = null;
    hasSmoothPos = false;
    isUserInteracting = false;
  }

  function handlePointer(e) {
    if (!hasSmoothPos) updateRect();
    else queueRectUpdate();
    updatePointer(e.clientX, e.clientY, true);
  }

  hero.addEventListener('pointerdown', handlePointer, { passive: true });
  hero.addEventListener('pointermove', handlePointer, { passive: true });
  hero.addEventListener('pointerup', clearPointer, { passive: true });
  hero.addEventListener('pointercancel', clearPointer, { passive: true });
  hero.addEventListener('pointerleave', clearPointer, { passive: true });

  function triggerAutoTrail() {
    if (isUserInteracting || !isHeroVisible) return;
    stopIntervalTimer();
    updateRect();
    if (canvas.width === 0 || canvas.height === 0) resize();

    trail.length = 0;
    lastPushedX = lastPushedY = null;
    const startX = heroRect.width * 0.25;
    const endX = heroRect.width * 0.75;
    const startY = heroRect.height * 0.45;
    const endY = heroRect.height * 0.55;
    smoothX = startX;
    smoothY = startY;
    hasSmoothPos = true;

    const duration = 1000;
    const startTime = performance.now();

    function step(now) {
      if (isUserInteracting) return;
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      targetX = startX + (endX - startX) * eased;
      targetY = startY + Math.sin(progress * Math.PI) * 40 + (endY - startY) * eased;

      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { targetX = targetY = null; }, IDLE_TIMEOUT);
      ensureLoop();

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        clearTimeout(idleTimer);
        targetX = targetY = null;
        startIntervalTimer();
      }
    }
    requestAnimationFrame(step);
  }

  function startIntervalTimer() {
    if (window.matchMedia('(max-width: 767px), (pointer: coarse)').matches) return;
    stopIntervalTimer();
    autoTriggerInterval = setInterval(() => {
      if (isHeroVisible && !isUserInteracting) triggerAutoTrail();
    }, AUTO_INTERVAL);
  }

  function stopIntervalTimer() {
    if (autoTriggerInterval) {
      clearInterval(autoTriggerInterval);
      autoTriggerInterval = null;
    }
  }

  new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      isHeroVisible = entry.isIntersecting;
      if (!isHeroVisible) stopIntervalTimer(); // as on the live site, it is not restarted
    });
  }, { threshold: 0.1 }).observe(hero);

  function loop(timestamp) {
    const now = timestamp || performance.now();

    if (!isHeroVisible) {
      trail.length = 0;
      lastPushedX = lastPushedY = null;
      hasSmoothPos = false;
      drawWhiteBase();
      rafRunning = false;
      return;
    }

    if (targetX !== null) {
      smoothX += (targetX - smoothX) * SMOOTHING;
      smoothY += (targetY - smoothY) * SMOOTHING;
      const dist = lastPushedX === null ? Infinity : Math.hypot(smoothX - lastPushedX, smoothY - lastPushedY);
      if (dist > MIN_MOVE_PX) {
        trail.push({ x: smoothX, y: smoothY, time: now, blobs: makeBlobCluster() });
        lastPushedX = smoothX;
        lastPushedY = smoothY;
      }
    }

    let active = 0;
    for (let i = 0; i < trail.length; i++) {
      if (now - trail[i].time < TRAIL_LIFETIME) trail[active++] = trail[i];
    }
    trail.length = active;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = brand.bg;
    ctx.fillRect(0, 0, heroRect.width, heroRect.height);
    ctx.globalCompositeOperation = 'destination-out';

    for (const p of trail) {
      const age = now - p.time;
      const life = Math.min(1, age / TRAIL_LIFETIME);
      const opacity = Math.max(0, 1 - life) * Math.min(1, age / FADE_IN_TIME);
      if (opacity < 0.0039) continue;
      const baseDisperse = 1 + life * DISPERSE_AMOUNT;

      for (const blob of p.blobs) {
        const disperse = baseDisperse * (1 + Math.sin(age * 0.005 + blob.phase) * 0.1);
        const angle = blob.angle + age * blob.driftSpeed;
        const offset = blob.dist * HOLE_RADIUS * disperse;
        const radius = blob.scale * HOLE_RADIUS * disperse;
        ctx.globalAlpha = opacity * (0.70 + blob.scale * 0.30);
        ctx.drawImage(puffCanvas, p.x + Math.cos(angle) * offset - radius, p.y + Math.sin(angle) * offset - radius, radius * 2, radius * 2);
      }
    }

    ctx.globalAlpha = 1.0;
    ctx.globalCompositeOperation = 'source-over';

    if (trail.length > 0 || targetX !== null) {
      requestAnimationFrame(loop);
    } else {
      rafRunning = false;
      lastPushedX = lastPushedY = null;
    }
  }

  return { triggerAutoTrail, startIntervalTimer, stopIntervalTimer };
}
