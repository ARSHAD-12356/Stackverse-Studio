// Full-background 3D depth environment for /design-development hero (no old ribbon).
// Renders an advancing perspective studio grid, floating 3D wireframe depth prisms,
// layered volumetric glows, and bokeh motes, while driving smooth mouse parallax
// on the right-hand 3D browser/phone centerpiece (.dd-rig).
import { prefersReducedMotion } from './gsap-setup.js';

const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

// Cube vertices, edges & faces for luminous floating 3D glass prisms
const CUBE_VERTS = [
  [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
  [-1, -1,  1], [1, -1,  1], [1, 1,  1], [-1, 1,  1],
];
const CUBE_EDGES = [
  [0,1],[1,2],[2,3],[3,0],
  [4,5],[5,6],[6,7],[7,4],
  [0,4],[1,5],[2,6],[3,7],
];
const CUBE_FACES = [
  [0,1,2,3], [4,5,6,7], [0,1,5,4],
  [2,3,7,6], [0,3,7,4], [1,2,6,5],
];

export function initRibbon(canvas) {
  const ctx = canvas.getContext('2d');
  const hero = canvas.closest('.design-hero') || canvas.parentElement;
  const rig = hero.querySelector('.dd-rig');

  let isDark = document.documentElement.dataset.studioTheme !== 'light';
  let w = 0;
  let h = 0;
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  let visible = true;
  let frame = 0;

  // Floating 3D glass prisms at varied depths
  const prisms = [
    { x: 0.13, y: 0.25, z: 0.58, size: 58, rx: 0.4, ry: 0.8, speed: 0.00028 },
    { x: 0.46, y: 0.17, z: 0.72, size: 42, rx: 0.9, ry: 0.3, speed: -0.00022 },
    { x: 0.91, y: 0.21, z: 0.48, size: 74, rx: 0.3, ry: 1.1, speed: 0.00024 },
    { x: 0.87, y: 0.78, z: 0.56, size: 54, rx: 0.6, ry: 0.5, speed: -0.0003 },
    { x: 0.35, y: 0.79, z: 0.66, size: 46, rx: 0.2, ry: 0.7, speed: 0.0002 },
  ];

  // Ambient floating bokeh motes
  const motes = Array.from({ length: 48 }, (_, i) => ({
    x: ((i * 73) % 100) / 100,
    y: ((i * 41) % 100) / 100,
    z: 0.2 + ((i * 29) % 100) / 115,
    r: 1.4 + (i % 4) * 1.1,
    phase: i * 1.17,
    speed: 0.24 + (i % 5) * 0.08,
  }));

  function drawAtmosphere() {
    const mobile = w < 768;
    const baseSpan = mobile ? w : Math.max(w, h);
    const tint = mobile ? 0.52 : 1;

    // Primary volumetric aurora bloom behind the 3D showcase
    const g1 = ctx.createRadialGradient(
      w * (mobile ? 0.5 : 0.72 + mx * 0.05), h * (mobile ? 0.66 : 0.46 + my * 0.04), 24,
      w * (mobile ? 0.5 : 0.72), h * (mobile ? 0.66 : 0.46), baseSpan * (mobile ? 0.92 : 0.58),
    );
    if (isDark) {
      g1.addColorStop(0, rgba([130, 44, 255], 0.36 * tint));
      g1.addColorStop(0.45, rgba([58, 18, 148], 0.18 * tint));
      g1.addColorStop(1, 'rgba(7, 4, 17, 0)');
    } else {
      g1.addColorStop(0, rgba([140, 72, 255], 0.36 * tint));
      g1.addColorStop(0.42, rgba([182, 128, 255], 0.22 * tint));
      g1.addColorStop(0.74, rgba([214, 190, 255], 0.10 * tint));
      g1.addColorStop(1, 'rgba(247, 243, 255, 0)');
    }
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    // Orchid/rose warm accent bloom mid-right for luxury studio depth
    const g3 = ctx.createRadialGradient(
      w * (0.88 - mx * 0.03), h * 0.22, 10,
      w * 0.88, h * 0.22, baseSpan * (mobile ? 0.68 : 0.38),
    );
    if (isDark) {
      g3.addColorStop(0, rgba([212, 92, 255], 0.2 * tint));
      g3.addColorStop(1, 'rgba(7, 4, 17, 0)');
    } else {
      g3.addColorStop(0, rgba([232, 126, 255], 0.24 * tint));
      g3.addColorStop(0.6, rgba([245, 198, 255], 0.1 * tint));
      g3.addColorStop(1, 'rgba(247, 243, 255, 0)');
    }
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, w, h);

    // Soft cool sky-indigo bloom top-left
    const g2 = ctx.createRadialGradient(
      w * 0.12, h * 0.20, 10,
      w * 0.12, h * 0.20, baseSpan * (mobile ? 0.72 : 0.44),
    );
    if (isDark) {
      g2.addColorStop(0, rgba([64, 96, 255], 0.18 * tint));
      g2.addColorStop(1, 'rgba(7, 4, 17, 0)');
    } else {
      g2.addColorStop(0, rgba([98, 138, 255], 0.22 * tint));
      g2.addColorStop(0.55, rgba([176, 198, 255], 0.1 * tint));
      g2.addColorStop(1, 'rgba(247, 243, 255, 0)');
    }
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);
  }

  function drawOrbitalRings(time) {
    const cx = w * 0.71 + mx * 18;
    const cy = h * 0.48 + my * 12;
    const baseR = Math.min(w * 0.26, h * 0.40);
    const ringColor = isDark ? [196, 152, 255] : [107, 13, 248];

    ctx.save();
    for (let i = 0; i < 2; i += 1) {
      const r = baseR * (0.9 + i * 0.34);
      const tilt = (i === 0 ? -0.32 : 0.24) + mx * 0.06;
      const dashOffset = time * (i === 0 ? 0.015 : -0.012);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.scale(1, 0.44);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(ringColor, isDark ? (0.20 - i * 0.06) : (0.22 - i * 0.07));
      ctx.lineWidth = i === 0 ? 1.5 : 1;
      if (i === 1) {
        ctx.setLineDash([8, 10]);
        ctx.lineDashOffset = dashOffset;
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawDepthGrid(time, scroll) {
    const mobile = w < 768;
    const horizonY = h * ((mobile ? 0.56 : 0.50) + my * 0.025) - scroll * h * 0.08;
    const vanishX = w * ((mobile ? 0.5 : 0.56) + mx * 0.07);
    const cols = mobile ? 8 : 16;
    const rows = mobile ? 7 : 11;
    const lineColor = isDark ? [184, 134, 255] : [107, 13, 248];
    const baseAlpha = mobile ? (isDark ? 0.11 : 0.11) : (isDark ? 0.17 : 0.22);

    // Subtle soft floor tint below horizon in light mode for crisp 3D plane separation
    if (!isDark) {
      const floor = ctx.createLinearGradient(0, horizonY, 0, h);
      floor.addColorStop(0, rgba([130, 72, 245], mobile ? 0.03 : 0.07));
      floor.addColorStop(0.55, rgba([130, 72, 245], mobile ? 0.01 : 0.02));
      floor.addColorStop(1, rgba([130, 72, 245], mobile ? 0.04 : 0.09));
      ctx.fillStyle = floor;
      ctx.fillRect(0, horizonY, w, h - horizonY);
    }

    ctx.save();
    ctx.lineWidth = isDark ? 1 : 1.1;

    // Floor perspective rays
    for (let i = -cols; i <= cols; i += 1) {
      const spread = (i / cols) * w * 1.7;
      const g = ctx.createLinearGradient(vanishX, horizonY, vanishX + spread, h * 1.1);
      g.addColorStop(0, rgba(lineColor, 0));
      g.addColorStop(0.28, rgba(lineColor, baseAlpha * 0.55));
      g.addColorStop(1, rgba(lineColor, baseAlpha));
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(vanishX + spread, h * 1.1);
      ctx.stroke();
    }

    // Smooth advancing horizontal floor lines
    const drift = (time * 0.00022) % 1;
    for (let r = 0; r < rows; r += 1) {
      const p = Math.pow((r + drift) / rows, 2.3);
      const y = horizonY + p * (h * 1.1 - horizonY);
      ctx.strokeStyle = rgba(lineColor, baseAlpha * (0.2 + p * 1.05));
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Luminous horizon seam line
    const hGlow = ctx.createLinearGradient(0, horizonY, w, horizonY);
    hGlow.addColorStop(0, rgba(lineColor, 0));
    hGlow.addColorStop(0.5, rgba(lineColor, isDark ? 0.24 : 0.34));
    hGlow.addColorStop(1, rgba(lineColor, 0));
    ctx.strokeStyle = hGlow;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();

    ctx.restore();
  }

  function drawPrisms(time, scroll) {
    const mobile = w < 768;
    const edgeColor = isDark ? [204, 162, 255] : [107, 13, 248];
    const fillColor = isDark ? [146, 86, 255] : [152, 92, 255];
    const scaleFactor = Math.min(1.15, Math.max(mobile ? 0.56 : 0.65, w / 1400));
    const prismFade = mobile ? 0.65 : 1;

    ctx.save();
    for (let i = 0; i < prisms.length; i += 1) {
      if (mobile && (i === 1 || i === 4)) continue;
      const p = prisms[i];
      const rx = p.rx + time * p.speed + my * 0.25;
      const ry = p.ry + time * p.speed * 1.3 + mx * 0.35;
      const crx = Math.cos(rx), srx = Math.sin(rx);
      const cry = Math.cos(ry), sry = Math.sin(ry);

      const cx = w * p.x + mx * (1 - p.z) * 44;
      const cy = h * p.y + Math.sin(time * 0.0007 + i * 1.9) * 14 + my * (1 - p.z) * 30 - scroll * h * (1 - p.z) * 0.35;
      const sz = p.size * scaleFactor;

      const pts = CUBE_VERTS.map(([vx, vy, vz]) => {
        const x1 = vx * cry - vz * sry;
        const z1 = vx * sry + vz * cry;
        const y2 = vy * crx - z1 * srx;
        const z2 = vy * srx + z1 * crx;
        const persp = 4.2 / (4.2 - z2 * 0.65);
        return [cx + x1 * sz * persp, cy + y2 * sz * persp, z2];
      });

      const depthAlpha = (1 - p.z * 0.42) * prismFade;

      // Soft translucent tinted glass faces for real 3D solid volume
      const faceOrder = CUBE_FACES
        .map((face) => ({ face, z: face.reduce((acc, idx) => acc + pts[idx][2], 0) / 4 }))
        .sort((a, b) => a.z - b.z);
      for (const { face, z } of faceOrder) {
        const lit = 0.35 + 0.65 * Math.max(0, (z + 1) / 2);
        ctx.fillStyle = rgba(fillColor, (isDark ? 0.045 : 0.085) * depthAlpha * lit);
        ctx.beginPath();
        ctx.moveTo(pts[face[0]][0], pts[face[0]][1]);
        for (let k = 1; k < 4; k += 1) ctx.lineTo(pts[face[k]][0], pts[face[k]][1]);
        ctx.closePath();
        ctx.fill();
      }

      // Crisp specular wireframe edges
      ctx.strokeStyle = rgba(edgeColor, (isDark ? 0.32 : 0.34) * depthAlpha);
      ctx.lineWidth = isDark ? 1 : 1.15;
      ctx.beginPath();
      for (const [a, b] of CUBE_EDGES) {
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
      }
      ctx.stroke();

      // Tiny corner vertex highlights
      ctx.fillStyle = rgba(isDark ? [240, 224, 255] : [107, 13, 248], (isDark ? 0.48 : 0.42) * depthAlpha);
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.arc(px, py, isDark ? 1.5 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawMotes(time, scroll) {
    const mobile = w < 768;
    const color = isDark ? [216, 182, 255] : [118, 42, 252];
    ctx.save();
    for (let i = 0; i < motes.length; i += 1) {
      if (mobile && i % 2 === 1) continue;
      const m = motes[i];
      const px = ((m.x + Math.sin(time * 0.00024 * m.speed + m.phase) * 0.025 + mx * (1 - m.z) * 0.04) + 1) % 1 * w;
      const py = ((m.y + Math.cos(time * 0.00028 * m.speed + m.phase) * 0.03 + my * (1 - m.z) * 0.03 - scroll * (1 - m.z) * 0.25) + 1) % 1 * h;
      const pulse = 0.45 + 0.55 * Math.sin(time * 0.0014 + m.phase);
      const radius = m.r * (1.25 - m.z * 0.45);
      const alpha = (isDark ? 0.5 : 0.44) * (mobile ? 0.62 : 1) * (1 - m.z * 0.5) * pulse;

      // Soft outer bokeh halo
      ctx.fillStyle = rgba(color, alpha * 0.26);
      ctx.beginPath();
      ctx.arc(px, py, radius * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Crisp luminous core
      ctx.fillStyle = rgba(color, alpha);
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(time) {
    const scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(h, 1)));
    mx += (tx - mx) * 0.07;
    my += (ty - my) * 0.07;

    ctx.clearRect(0, 0, w, h);
    drawAtmosphere();
    drawDepthGrid(time, scroll);
    drawOrbitalRings(time);
    drawPrisms(time, scroll);
    drawMotes(time, scroll);

    // Sync right-hand 3D sculpture rig with smooth mouse parallax
    if (rig && !prefersReducedMotion) {
      rig.style.setProperty('--rx', `${(2 - my * 7).toFixed(2)}deg`);
      rig.style.setProperty('--ry', `${(-3 + mx * 9).toFixed(2)}deg`);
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

  const onMove = (e) => {
    if (e.pointerType !== 'mouse') return;
    tx = (e.clientX / Math.max(w, 1) - 0.5) * 2;
    ty = (e.clientY / Math.max(h, 1) - 0.5) * 2;
  };
  const onLeave = () => { tx = 0; ty = 0; };
  const onScroll = () => { if (prefersReducedMotion || !visible) draw(performance.now()); };

  const themeObserver = new MutationObserver(() => {
    isDark = document.documentElement.dataset.studioTheme !== 'light';
    if (!frame) draw(performance.now());
  });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-studio-theme'] });

  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !prefersReducedMotion) start();
  }).observe(hero);

  hero.addEventListener('pointermove', onMove, { passive: true });
  hero.addEventListener('pointerleave', onLeave);
  window.addEventListener('scroll', onScroll, { passive: true });
  if (!prefersReducedMotion) start();
}
