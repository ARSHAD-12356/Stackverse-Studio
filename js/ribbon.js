// The folded ribbon from the Stackverse logo, drawn as a twisted 3D strip on a 2D canvas.
// It turns slowly, leans towards the pointer, and untwists as the hero scrolls away.
import { prefersReducedMotion } from './gsap-setup.js';
import { brand } from './theme.js';

const STEPS = 150;
const toRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export function initRibbon(canvas) {
  const ctx = canvas.getContext('2d');
  const hero = canvas.parentElement;
  const shades = [brand.primaryDark, brand.primary, brand.primaryLight].map(toRgb);
  const shade = (t) => `rgb(${(t < 0.5 ? mix(shades[0], shades[1], t * 2) : mix(shades[1], shades[2], t * 2 - 1)).join()})`;
  let w = 0;
  let h = 0;
  let lean = 0;
  let leanTo = 0;
  let visible = true;
  let frame = 0;

  function draw(time) {
    const scroll = Math.min(1, Math.max(0, window.scrollY / h));
    lean += (leanTo - lean) * 0.05;
    const phone = w < 768;
    const turn = time * 0.00016 + lean;
    const twist = Math.PI * 2.3 * (1 - scroll * 0.85);
    const half = (phone ? w * 0.2 : Math.min(w * 0.115, h * 0.23));
    const centreX = w * (phone ? 0.86 : 0.79);
    const centreY = h * (phone ? 0.14 : 0.5);
    const length = h * (phone ? 0.5 : 1.35);

    const edge = [];
    for (let i = 0; i <= STEPS; i += 1) {
      const u = i / STEPS - 0.5;
      const angle = u * twist + turn;
      // The spine bends in an S, like the mark.
      const x = Math.sin(u * Math.PI * 2) * half * 0.8 * (1 - scroll * 0.6) - u * length * 0.28;
      const y = u * length;
      const side = [1, -1].map((s) => {
        const z = Math.sin(angle) * half * s;
        const p = 1100 / (1100 - z);
        return [centreX + (x + Math.cos(angle) * half * s) * p, centreY + (y - Math.cos(angle) * half * 0.42 * s) * p];
      });
      edge.push({ side, depth: Math.cos(u * twist * 0.5 + turn), angle });
    }

    ctx.clearRect(0, 0, w, h);
    const order = [...Array(STEPS).keys()].sort((a, b) => edge[a].depth - edge[b].depth);
    for (const i of order) {
      const a = edge[i];
      const b = edge[i + 1];
      const colour = shade(0.08 + 0.92 * Math.abs(Math.cos(a.angle - 0.5)) ** 1.4);
      ctx.beginPath();
      ctx.moveTo(...a.side[0]);
      ctx.lineTo(...b.side[0]);
      ctx.lineTo(...b.side[1]);
      ctx.lineTo(...a.side[1]);
      ctx.closePath();
      ctx.fillStyle = colour;
      ctx.strokeStyle = colour; // hides hairline gaps between strips
      ctx.fill();
      ctx.stroke();
    }
  }

  const loop = (time) => {
    draw(time);
    frame = visible && !prefersReducedMotion ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!frame) frame = requestAnimationFrame(loop); };

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = hero.clientWidth;
    h = hero.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) start();
  }).observe(hero);
  if (!prefersReducedMotion) {
    window.addEventListener('pointermove', (e) => { leanTo = (e.clientX / window.innerWidth - 0.5) * 0.7; }, { passive: true });
  }
}
