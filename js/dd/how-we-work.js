// /design-development, HOW WE WORK (DD-ANIMATIONS.md, section 3; live values).
// #pinned-stage pins for 6000px. Particles sampled from four PNGs morph Strategy -> Copy ->
// Design -> Development (bursting outward between shapes) while the italic title swaps; then
// the particles fade and two reveal-text phases play. Three.js r128 is the global THREE,
// loaded by a deferred <script> before this module.
import { gsap } from '../gsap-setup.js';

const IS_MOBILE = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const PARTICLE_COUNT = IS_MOBILE ? 50000 : 60000;
const MAX_DPR = IS_MOBILE ? 1.75 : 2;
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;
const randN = () => (Math.random() + Math.random() + Math.random() - 1.5) * 0.8165; // ~gaussian
const rand = (a, b) => a + Math.random() * (b - a);
const STAGES = ['strategy', 'copy', 'design', 'development']
  .map((n) => '/assets/images/dd-3d-particles/' + n + '.png');
const STAGE_COUNT = STAGES.length;

const PARTICLE_END = 3;
const FADE = 0.6;
const TEXT_START = PARTICLE_END + FADE * 0.8;
const PHASE_GAP = 1.3;

// ---------- Sampling ----------
function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function shapeFromImage(img, N) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const data = ctx.getImageData(0, 0, w, h).data;

  const px = [];
  const py = [];
  let minX = Infinity; let minY = Infinity; let maxX = -Infinity; let maxY = -Infinity;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 60) {
        px.push(x); py.push(y);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  if (!px.length) throw new Error('empty shape');

  const bw = maxX - minX;
  const bh = maxY - minY;
  const s = 21 / Math.max(bw, bh);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const k = (Math.random() * px.length) | 0;
    pos[i * 3] = (px[k] - cx) * s + randN() * 0.08;
    pos[i * 3 + 1] = -(py[k] - cy) * s + randN() * 0.08;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 1.6 + randN() * 0.25;
  }
  return pos;
}

function discShape(N) {
  const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const r = Math.sqrt(Math.random()) * 9;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 1.6 + randN() * 0.25;
  }
  return pos;
}

function greyColors(N) {
  const col = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const v = 0.78 + Math.random() * 0.22;
    col[i * 3] = v; col[i * 3 + 1] = v; col[i * 3 + 2] = v;
  }
  return col;
}

// ---------- Text splitting ----------
function splitTitle(el) {
  const text = el.textContent;
  el.textContent = '';
  [...text].forEach((ch, i) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.style.transitionDelay = `${i * 0.03}s`;
    span.textContent = ch === ' ' ? ' ' : ch;
    el.appendChild(span);
  });
}

// Words (inline-block, nowrap) of chars; <br> lines are kept.
function splitReveal(el) {
  const nodes = [...el.childNodes];
  el.textContent = '';
  nodes.forEach((node) => {
    if (node.nodeName === 'BR') { el.appendChild(document.createElement('br')); return; }
    const parts = (node.textContent || '').split(/(\s+)/);
    parts.forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
      const word = document.createElement('span');
      word.className = 'word';
      word.style.display = 'inline-block';
      word.style.whiteSpace = 'nowrap';
      [...part].forEach((ch) => {
        const c = document.createElement('span');
        c.className = 'char';
        c.style.display = 'inline-block';
        c.textContent = ch;
        word.appendChild(c);
      });
      el.appendChild(word);
    });
  });
}

export async function initHowWeWork({ refreshPriority = 0 } = {}) {
  const section = document.querySelector('.tl-how-we-work');
  if (!section) return;
  const stage = section.querySelector('#pinned-stage');
  const container = section.querySelector('#canvas-container');

  // ---------- Titles ----------
  const titles = [1, 2, 3, 4].map((n) => section.querySelector(`#title-${n}`));
  titles.forEach(splitTitle);
  let activeTitle = -1;
  const setActiveTitle = (idx) => {
    if (idx === activeTitle) return;
    activeTitle = idx;
    titles.forEach((t, i) => {
      t.classList.toggle('active', i === idx);
      // Past titles blur out, except the last one (#title-4).
      t.classList.toggle('blur-out', i < idx && i !== titles.length - 1);
    });
  };
  setActiveTitle(0);

  const progress = { value: 0 };
  const eased = { value: 0 };

  function updateTitleFromProgress() {
    const val = progress.value;
    const segment = Math.min(Math.floor(val), 2);
    let idx = (val - segment) > 0.5 ? segment + 1 : segment;
    if (val <= 0) idx = 0;
    if (val >= 3) idx = 3;
    setActiveTitle(idx);
  }

  // ---------- Reveal text ----------
  section.querySelectorAll('.tl-reveal-text-animation h2').forEach(splitReveal);
  const wrapTwo = section.querySelector('.reveal-wrapper-two');
  const wrapThrees = [...section.querySelectorAll('.reveal-wrapper-three')];
  const wrapTwoWords = wrapTwo.querySelectorAll('.word');

  gsap.set([wrapTwo, ...wrapThrees], { xPercent: -50, yPercent: -50, left: '50%', top: '50%', opacity: 0, scale: 1.15 });
  gsap.set(wrapTwo.querySelectorAll('.char'), { opacity: 1, filter: 'blur(0px)', scale: 1 });
  gsap.set(wrapTwoWords, { opacity: 0, filter: 'blur(8px) brightness(30%)' });

  // ---------- Render loop state (filled in once WebGL is up) ----------
  let gl = null;            // { renderer, scene, camera, group, material, ... }
  let running = false;
  let inView = false;
  let particlesSettled = false;
  let raf = 0;
  let last = 0;

  const shouldRun = () => gl && inView && !document.hidden && !particlesSettled;
  function frame(now) {
    if (!running) return;
    const t = now * 0.001;
    const dt = Math.min(0.05, last ? t - last : 0.016);
    last = t;
    gl.render(t, dt);
    raf = requestAnimationFrame(frame);
  }
  function startLoop() {
    if (running || !shouldRun()) return;
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stopLoop() {
    running = false;
    cancelAnimationFrame(raf);
  }
  const syncLoop = () => (shouldRun() ? startLoop() : stopLoop());

  // ---------- Master timeline (pin) ----------
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '.tl-how-we-work',
      pin: '#pinned-stage',
      start: 'top top',
      end: '+=6000',
      scrub: 0.6,
      anticipatePin: 1,
      refreshPriority,
    },
  });
  tl.to(progress, { value: 3, duration: 3, ease: 'none', onUpdate: updateTitleFromProgress }, 0);
  tl.to(['#canvas-container', '.text-content'], { opacity: 0, duration: FADE, ease: 'power1.in' }, PARTICLE_END);
  tl.to(wrapTwo, { opacity: 1, scale: 1, xPercent: -50, yPercent: -50, ease: 'power2.out', duration: 0.5 }, TEXT_START + 0.05);
  tl.to(wrapTwoWords, {
    opacity: 1, filter: 'blur(0px) brightness(100%)', duration: 0.4,
    stagger: { amount: 0.5, from: 'start' }, ease: 'power2.out',
  }, TEXT_START + 0.05);
  tl.to(wrapTwo, { opacity: 0, scale: 0.9, xPercent: -50, yPercent: -50, ease: 'power2.in', duration: 0.6 }, TEXT_START + 0.9);
  const THREE_START = TEXT_START + PHASE_GAP;
  tl.to(wrapThrees, { opacity: 1, scale: 1, xPercent: -50, yPercent: -50, ease: 'power2.out', duration: 0.5 }, THREE_START + 0.09);
  wrapThrees.forEach((w) => tl.to(w.querySelectorAll('.char'), {
    opacity: 1, scale: 1, filter: 'blur(0px) brightness(100%)', duration: 0.35,
    stagger: { each: 0.012, from: 'start' }, ease: 'power2.out',
  }, THREE_START));
  tl.eventCallback('onUpdate', () => { // stop rendering once the particles are gone
    const done = tl.time() >= PARTICLE_END + FADE;
    if (done !== particlesSettled) { particlesSettled = done; done ? stopLoop() : startLoop(); }
  });

  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; syncLoop(); }, { threshold: 0.01 }).observe(stage);
  document.addEventListener('visibilitychange', syncLoop);

  // ---------- WebGL particles ----------
  try {
    const THREE = window.THREE;
    if (!THREE) throw new Error('Three.js (r128) did not load');
    gl = await createParticles(THREE, stage, container, progress, eased);
    syncLoop();
  } catch (e) {
    console.error(e);
  }
}

async function createParticles(THREE, stage, container, progress, eased) {
  const N = PARTICLE_COUNT;

  // Shapes
  const shapePositions = await Promise.all(STAGES.map(async (src) => {
    try { return shapeFromImage(await loadImage(src), N); } catch { return discShape(N); }
  }));
  const shapeColors = STAGES.map(() => greyColors(N));

  // Per-particle randoms
  const aSize = new Float32Array(N);
  const aSeed = new Float32Array(N);
  const delay = new Float32Array(N);
  const burst = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    aSize[i] = rand(0.35, 1.0);
    delay[i] = Math.random();
    aSeed[i] = Math.random() * 100;
    // random unit vector
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    burst[i * 3] = r * Math.cos(a);
    burst[i * 3 + 1] = r * Math.sin(a);
    burst[i * 3 + 2] = u;
  }

  // Renderer / scene
  let stageW = stage.clientWidth;
  let stageH = stage.clientHeight;
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, MAX_DPR));
  renderer.setSize(stageW, stageH);
  container.appendChild(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    setTimeout(() => location.reload(), 800);
  });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, stageW / stageH, 0.1, 200);
  camera.position.set(0, 0, 34);
  const particleGroup = new THREE.Group();
  scene.add(particleGroup);

  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(shapePositions[0]);
  const colors = new Float32Array(shapeColors[0]);
  const posAttr = new THREE.BufferAttribute(positions, 3);
  const colAttr = new THREE.BufferAttribute(colors, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', posAttr);
  geometry.setAttribute('color', colAttr);
  geometry.setAttribute('aSize', new THREE.BufferAttribute(aSize, 1));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));

  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    uniforms: { uTime: { value: 0 }, uPixelRatio: { value: Math.min(devicePixelRatio, MAX_DPR) } },
    vertexShader: `
      attribute float aSize; attribute float aSeed;
      uniform float uTime; uniform float uPixelRatio;
      varying vec3 vColor; varying float vTwinkle;
      void main(){
        vColor = color;
        vec3 p = position;
        p += 0.09 * vec3(sin(uTime*0.9 + aSeed), cos(uTime*1.1 + aSeed*1.7), sin(uTime*0.7 + aSeed*0.6));
        vTwinkle = 0.75 + 0.25 * sin(uTime*2.2 + aSeed*3.0);
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        gl_PointSize = aSize * uPixelRatio * (95.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vColor; varying float vTwinkle;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float alpha = smoothstep(0.5, 0.08, d);
        gl_FragColor = vec4(vColor, alpha * vTwinkle);
      }`,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  particleGroup.add(points);

  // Layout
  let visibleW = 0;
  let visibleH = 0;
  function applyStageLayout() {
    const w = stageW;
    const h = stageH;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    particleGroup.scale.setScalar(Math.min(1, Math.max(0.4, camera.aspect / 1.3)));
    visibleH = 2 * Math.tan((25 * Math.PI) / 180) * 34;
    visibleW = visibleH * camera.aspect;
    if (innerWidth < 768) particleGroup.position.set(0, -visibleH * 0.11, 0);
    else particleGroup.position.set(visibleW * 0.25, 0, 0); // shape on the right
  }
  applyStageLayout();

  let lastW = innerWidth;
  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    if (innerWidth === lastW) return; // width changes only
    lastW = innerWidth;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      stageW = stage.clientWidth;
      stageH = stage.clientHeight;
      renderer.setSize(stageW, stageH);
      applyStageLayout();
    }, 150);
  });

  // Mouse parallax
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    mouse.tx = (e.clientX / innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / innerHeight) * 2 - 1;
  }, { passive: true });

  // Morph
  function updateParticles(dt) {
    eased.value += (progress.value - eased.value) * Math.min(1, dt * 7);
    const p = eased.value;
    const s0 = Math.min(Math.floor(p), STAGE_COUNT - 1);
    const s1 = Math.min(s0 + 1, STAGE_COUNT - 1);
    const f = p - s0;
    const spread = 0.45;
    const BURST = innerWidth < 768 ? 3.15 : 2.15;
    const BURST_X = BURST;
    const BURST_Y = BURST;
    const BURST_DEPTH = 1.35;
    const reachX = visibleW * BURST_X * 0.5;
    const reachY = visibleH * BURST_Y * 0.5;
    const shapeA = shapePositions[s0];
    const shapeB = shapePositions[s1];
    const colA = shapeColors[s0];
    const colB = shapeColors[s1];

    for (let i = 0; i < N; i++) {
      let fi = f * (1 + spread) - delay[i] * spread;
      fi = fi < 0 ? 0 : fi > 1 ? 1 : fi;
      fi = fi * fi * (3 - 2 * fi);
      const mid = Math.sin(fi * Math.PI);
      const dist = mid * (0.3 + 0.7 * delay[i]);
      const j = i * 3;
      const mx = shapeA[j] + (shapeB[j] - shapeA[j]) * fi;
      const my = shapeA[j + 1] + (shapeB[j + 1] - shapeA[j + 1]) * fi;
      const mz = shapeA[j + 2] + (shapeB[j + 2] - shapeA[j + 2]) * fi;
      positions[j] = mx + burst[j] * dist * reachX;
      positions[j + 1] = my + burst[j + 1] * dist * reachY;
      positions[j + 2] = mz + burst[j + 2] * dist * reachX * BURST_DEPTH;
      colors[j] = colA[j] + (colB[j] - colA[j]) * fi;
      colors[j + 1] = colA[j + 1] + (colB[j + 1] - colA[j + 1]) * fi;
      colors[j + 2] = colA[j + 2] + (colB[j + 2] - colA[j + 2]) * fi;
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  }

  return {
    render(t, dt) {
      material.uniforms.uTime.value = t;
      mouse.x += (mouse.tx - mouse.x) * 0.04;
      mouse.y += (mouse.ty - mouse.y) * 0.04;
      camera.position.x = mouse.x * 3.2;
      camera.position.y = -mouse.y * 2.2;
      camera.lookAt(0, 0, 0);
      if (!REDUCED_MOTION) {
        particleGroup.rotation.y = t * 0.12;
        particleGroup.rotation.x = Math.sin(t * 0.18) * 0.12;
      }
      updateParticles(dt);
      renderer.render(scene, camera);
    },
  };
}
