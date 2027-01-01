// Homepage hero background: full-viewport interactive 3D liquid-silk aurora field.
// Spans 100% of the hero (top to bottom, edge to edge) with zero boxy shapes:
// drifting volumetric aurora plasma, a 26-strand parametric satin-fold wave mesh
// with caustic highlights, real-time cursor magnetic ripple physics, and starlight motes.
// Subtle attenuation keeps hero typography razor-sharp in both light and night modes.
import { prefersReducedMotion } from '../gsap-setup.js';

const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

export function initHeroBg(hero) {
  if (!hero) return () => {};
  const existing = hero.querySelector('.hero-wave-bg');
  if (existing) existing.remove();

  const canvas = document.createElement('canvas');
  canvas.className = 'hero-wave-bg';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const ctx = canvas.getContext('2d');
  let isDark = document.documentElement.dataset.studioTheme === 'dark';
  let w = 0;
  let h = 0;
  let visible = true;
  let frame = 0;
  let disposed = false;

  // Smooth cursor position + decaying ripple energy
  let tx = 0.68;
  let ty = 0.44;
  let mx = 0.68;
  let my = 0.44;
  let energy = 0;

  // Full-canvas drifting aurora orbs (independent Lissajous orbits)
  const orbs = [
    { cx: 0.16, cy: 0.28, r: 0.44, fx: 0.00021, fy: 0.00017, ph: 0.4,  dark: [74, 58, 232],   darkA: 0.22, light: [128, 152, 255], lightA: 0.18 },
    { cx: 0.84, cy: 0.28, r: 0.42, fx: 0.00019, fy: 0.00024, ph: 2.1,  dark: [198, 72, 255],  darkA: 0.24, light: [224, 134, 255], lightA: 0.22 },
    { cx: 0.66, cy: 0.56, r: 0.52, fx: 0.00016, fy: 0.00021, ph: 4.0,  dark: [118, 32, 255],  darkA: 0.30, light: [152, 92, 255],  lightA: 0.24 },
    { cx: 0.24, cy: 0.82, r: 0.44, fx: 0.00023, fy: 0.00015, ph: 5.3,  dark: [142, 48, 240],  darkA: 0.20, light: [188, 146, 255], lightA: 0.19 },
  ];

  // Full-viewport bokeh starlight motes spanning top -> bottom
  const motes = Array.from({ length: 52 }, (_, i) => ({
    u: (i * 0.6180339887) % 1,
    v: ((i * 0.3819660113 + 0.08) % 0.90) + 0.05,
    phase: i * 1.37,
    speed: 0.16 + (i % 5) * 0.05,
    r: 1.0 + (i % 4) * 0.55,
  }));

  // 26 parametric silk wave lines spanning the entire viewport height
  const STRANDS = 26;

  // Satin fold surface equation: maps (u in [0..1], v in [0..1]) -> screen y
  function foldPoint(u, v, time, cx, cy) {
    const x = u * w;
    // Span from just beneath the header rule (0.05) all the way to bottom (0.97)
    const baseY = (0.05 + v * 0.92) * h;

    // Coherent 3D curtain fold twisting gently across the canvas
    const twist = (u - 0.5) * (v - 0.5) * h * 0.56;
    const wave1 = Math.sin(u * Math.PI * 2.15 + v * 3.8 + time * 0.00038) * (h * 0.072);
    const wave2 = Math.cos(u * Math.PI * 1.45 - v * 2.9 - time * 0.00029) * (h * 0.054);
    const pinch = Math.sin(u * Math.PI * 3.1 + v * 5.2 + time * 0.00046) * (h * 0.020);

    // Real-time interactive cursor liquid magnetic warp + ripple ring
    const dx = x - cx;
    const dy = (baseY + wave1 * 0.5) - cy;
    const distSq = dx * dx + dy * dy * 1.1;
    const radius = Math.max(240, w * 0.27);
    const falloff = Math.exp(-distSq / (radius * radius));
    const ripple = Math.sin(Math.sqrt(distSq) * 0.02 - time * 0.0046) * 20 * energy * falloff;
    const pull = (cy - baseY) * 0.24 * falloff * (0.55 + energy * 0.45);

    // Soft-knee keeps wave crests kissing the header hairline without flat-clipping or crossing
    const rawY = baseY + twist + wave1 + wave2 + pinch + pull + ripple;
    const margin = 1;
    const knee = 28;
    const y = rawY < margin + knee
      ? margin + knee - knee * Math.tanh((margin + knee - rawY) / knee)
      : rawY;
    return [x, y, falloff];
  }

  function drawAuroraField(time) {
    const span = Math.max(w, h);
    for (const orb of orbs) {
      const ox = (orb.cx + Math.sin(time * orb.fx + orb.ph) * 0.08 + (mx - 0.5) * 0.12) * w;
      const oy = (orb.cy + Math.cos(time * orb.fy + orb.ph) * 0.08 + (my - 0.5) * 0.10) * h;
      const r = orb.r * span;
      const g = ctx.createRadialGradient(ox, oy, 8, ox, oy, r);
      const rgb = isDark ? orb.dark : orb.light;
      const alpha = isDark ? orb.darkA : orb.lightA;
      g.addColorStop(0, rgba(rgb, alpha));
      g.addColorStop(0.5, rgba(rgb, alpha * 0.38));
      g.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle cursor glow aura following pointer smoothly
    const cx = mx * w;
    const cy = my * h;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(240, w * 0.28));
    if (isDark) {
      cg.addColorStop(0, rgba([208, 146, 255], 0.13 + energy * 0.10));
      cg.addColorStop(0.55, rgba([112, 34, 255], 0.06));
      cg.addColorStop(1, 'rgba(9, 8, 16, 0)');
    } else {
      cg.addColorStop(0, rgba([132, 52, 255], 0.10 + energy * 0.07));
      cg.addColorStop(0.55, rgba([188, 138, 255], 0.045));
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = cg;
    ctx.fillRect(0, 0, w, h);

    // Feather only the top 32px of ambient plasma so outer margins have no hard seam
    const fadeH = Math.min(36, h * 0.08);
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const topFade = ctx.createLinearGradient(0, 0, 0, fadeH);
    topFade.addColorStop(0, 'rgba(0,0,0,1)');
    topFade.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topFade;
    ctx.fillRect(0, 0, w, fadeH);
    ctx.restore();
  }

  function drawSilkCurtain(time) {
    const cx = mx * w;
    const cy = my * h;
    const steps = w < 768 ? 44 : 80;

    // 1. Soft translucent satin band fills between pairs of folds for 3D depth
    ctx.save();
    for (let b = 0; b < 5; b += 1) {
      const vTop = 0.08 + b * 0.18;
      const vBot = vTop + 0.16;
      const g = ctx.createLinearGradient(0, vTop * h, w, vBot * h);
      if (isDark) {
        const a = 0.04 + (b % 2) * 0.025;
        g.addColorStop(0, rgba([118, 44, 255], a * 0.35));
        g.addColorStop(0.55, rgba([156, 72, 255], a));
        g.addColorStop(1, rgba([212, 118, 255], a * 0.9));
      } else {
        const a = 0.045 + (b % 2) * 0.025;
        g.addColorStop(0, rgba([138, 76, 255], a * 0.3));
        g.addColorStop(0.55, rgba([168, 112, 255], a));
        g.addColorStop(1, rgba([216, 152, 255], a * 0.85));
      }

      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const [x, y] = foldPoint(i / steps, vTop, time, cx, cy);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i -= 1) {
        const [x, y] = foldPoint(i / steps, vBot, time, cx, cy);
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
    }
    ctx.restore();

    // 2. 26 ultra-fine luminous harmonic wave threads spanning top -> bottom
    ctx.save();
    for (let s = 0; s < STRANDS; s += 1) {
      const v = s / (STRANDS - 1);
      // Center-most folds shimmer brighter (caustic satin highlight)
      const bandBoost = 0.55 + 0.45 * Math.sin(v * Math.PI);
      const isHeroThread = s % 5 === 2;

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      if (isDark) {
        const a = (isHeroThread ? 0.28 : 0.13) * bandBoost;
        grad.addColorStop(0,    rgba([164, 116, 255], a * 0.22));
        grad.addColorStop(0.32, rgba([188, 134, 255], a * 0.48));
        grad.addColorStop(0.68, rgba([224, 168, 255], a * 1.15));
        grad.addColorStop(0.92, rgba([196, 118, 255], a * 0.85));
        grad.addColorStop(1,    rgba([132, 72, 255],  a * 0.35));
      } else {
        const a = (isHeroThread ? 0.25 : 0.12) * bandBoost;
        grad.addColorStop(0,    rgba([108, 28, 252], a * 0.20));
        grad.addColorStop(0.32, rgba([118, 42, 252], a * 0.44));
        grad.addColorStop(0.68, rgba([148, 68, 252], a * 1.05));
        grad.addColorStop(0.92, rgba([178, 86, 248], a * 0.82));
        grad.addColorStop(1,    rgba([108, 28, 252], a * 0.32));
      }

      ctx.strokeStyle = grad;
      ctx.lineWidth = isHeroThread ? 1.45 : 0.85;
      ctx.beginPath();
      for (let i = 0; i <= steps; i += 1) {
        const [x, y] = foldPoint(i / steps, v, time, cx, cy);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawMotes(time) {
    const color = isDark ? [232, 202, 255] : [116, 28, 252];
    ctx.save();
    for (const m of motes) {
      const u = (m.u + time * 0.000016 * m.speed) % 1;
      const x = u * w + (mx - 0.5) * 26;
      const rawY = m.v * h + Math.sin(u * Math.PI * 3 + time * 0.0005 + m.phase) * 22 + (my - 0.5) * 18;
      const y = Math.max(m.r * 3 + 2, Math.min(h - m.r * 3 - 2, rawY));
      const pulse = 0.35 + 0.65 * Math.sin(time * 0.0014 + m.phase);
      // Keep headline corner calmer than right/top/bottom canvas
      const calm = (u < 0.46 && m.v > 0.25 && m.v < 0.72) ? 0.32 : 1;
      const alpha = (isDark ? 0.56 : 0.40) * pulse * calm;

      ctx.fillStyle = rgba(color, alpha * 0.26);
      ctx.beginPath();
      ctx.arc(x, y, m.r * 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(color, alpha);
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Gentle left-center clarity veil ensures hero headline & CTAs remain 100% crisp
  function drawClarityVeil() {
    const gx = w * 0.24;
    const gy = h * 0.48;
    const g = ctx.createRadialGradient(gx, gy, Math.min(w, h) * 0.08, gx, gy, Math.max(w, h) * 0.40);
    if (isDark) {
      g.addColorStop(0, 'rgba(9, 8, 16, 0.54)');
      g.addColorStop(0.65, 'rgba(9, 8, 16, 0.20)');
      g.addColorStop(1, 'rgba(9, 8, 16, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
      g.addColorStop(0.65, 'rgba(255, 255, 255, 0.24)');
      g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function draw(time) {
    mx += (tx - mx) * 0.06;
    my += (ty - my) * 0.06;
    energy *= 0.945;
    if (energy < 0.002) energy = 0;

    ctx.clearRect(0, 0, w, h);
    drawAuroraField(time);
    drawSilkCurtain(time);
    drawMotes(time);
    drawClarityVeil();
  }

  const loop = (time) => {
    if (disposed) return;
    draw(time);
    frame = visible && !prefersReducedMotion ? requestAnimationFrame(loop) : 0;
  };
  const start = () => { if (!frame && !disposed) frame = requestAnimationFrame(loop); };

  function resize() {
    if (disposed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = canvas.getBoundingClientRect();
    const nx = (e.clientX - r.left) / Math.max(r.width, 1);
    const ny = (e.clientY - r.top) / Math.max(r.height, 1);
    if (ny < 0 || ny > 1) return;
    const speed = Math.hypot(nx - tx, ny - ty);
    energy = Math.min(1, energy + speed * 5.2);
    tx = nx;
    ty = ny;
  };
  const onLeave = () => {
    tx = 0.68;
    ty = 0.44;
  };

  const themeObserver = new MutationObserver(() => {
    isDark = document.documentElement.dataset.studioTheme === 'dark';
    if (!frame) draw(performance.now());
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-studio-theme'] });

  const resizeObserver = new ResizeObserver(resize);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !prefersReducedMotion) start();
  });

  resize();
  resizeObserver.observe(hero);
  visibility.observe(hero);
  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);
  if (!prefersReducedMotion) start();

  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    themeObserver.disconnect();
    resizeObserver.disconnect();
    visibility.disconnect();
    hero.removeEventListener('pointermove', onMove);
    hero.removeEventListener('pointerleave', onLeave);
    canvas.remove();
  };
}
