// Full-background interactive 3D depth scenes for all 4 service pages
// (apps, campaign, systems, analytics). Matches the /design-development
// hero depth strategy while giving each service its own palette & 3D motif.
// Live-syncs with light/dark mode via MutationObserver and pauses offscreen.
import { prefersReducedMotion } from '../gsap-setup.js';

const rgba = (rgb, a) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;

// Shared 3D cube geometry (used by tilted wireframe/glass prisms)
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

// Color palettes strictly aligned with each service page's existing identity
const PALETTES = {
  apps: {
    dark: {
      bloom1: [128, 62, 255], bloom2: [188, 120, 255], bloom3: [74, 112, 255],
      line: [192, 152, 255], fill: [138, 86, 255], mote: [216, 184, 255], accent: [148, 112, 255],
      gridAlpha: 0.16, faceAlpha: 0.05, edgeAlpha: 0.30, moteAlpha: 0.46, ringAlpha: 0.22,
    },
    light: {
      bloom1: [146, 86, 255], bloom2: [204, 148, 255], bloom3: [108, 142, 255],
      line: [109, 40, 217], fill: [146, 92, 255], mote: [109, 40, 217], accent: [124, 58, 237],
      gridAlpha: 0.18, faceAlpha: 0.08, edgeAlpha: 0.32, moteAlpha: 0.40, ringAlpha: 0.22,
    },
  },
  campaign: {
    dark: {
      bloom1: [255, 114, 52], bloom2: [255, 166, 96], bloom3: [218, 64, 48],
      line: [255, 168, 122], fill: [255, 122, 68], mote: [255, 206, 158], accent: [255, 146, 84],
      gridAlpha: 0.14, faceAlpha: 0.05, edgeAlpha: 0.28, moteAlpha: 0.48, ringAlpha: 0.26,
    },
    light: {
      bloom1: [255, 134, 72], bloom2: [255, 186, 124], bloom3: [224, 92, 54],
      line: [197, 61, 20], fill: [255, 136, 78], mote: [197, 61, 20], accent: [217, 82, 34],
      gridAlpha: 0.15, faceAlpha: 0.085, edgeAlpha: 0.28, moteAlpha: 0.36, ringAlpha: 0.24,
    },
  },
  systems: {
    dark: {
      bloom1: [22, 204, 152], bloom2: [100, 242, 198], bloom3: [18, 132, 146],
      line: [100, 242, 198], fill: [42, 206, 160], mote: [152, 255, 222], accent: [100, 242, 198],
      gridAlpha: 0.15, faceAlpha: 0.05, edgeAlpha: 0.30, moteAlpha: 0.46, ringAlpha: 0.22,
    },
    light: {
      bloom1: [32, 196, 148], bloom2: [96, 226, 186], bloom3: [16, 142, 126],
      line: [11, 122, 94], fill: [38, 188, 142], mote: [11, 122, 94], accent: [10, 142, 108],
      gridAlpha: 0.18, faceAlpha: 0.08, edgeAlpha: 0.30, moteAlpha: 0.38, ringAlpha: 0.22,
    },
  },
  analytics: {
    dark: {
      bloom1: [38, 118, 255], bloom2: [103, 216, 255], bloom3: [168, 255, 96],
      line: [103, 216, 255], fill: [56, 142, 255], mote: [182, 238, 255], accent: [202, 255, 115],
      gridAlpha: 0.15, faceAlpha: 0.05, edgeAlpha: 0.28, moteAlpha: 0.48, ringAlpha: 0.22,
    },
    light: {
      bloom1: [56, 132, 255], bloom2: [106, 188, 255], bloom3: [44, 196, 148],
      line: [24, 82, 212], fill: [56, 126, 255], mote: [24, 82, 212], accent: [24, 112, 218],
      gridAlpha: 0.17, faceAlpha: 0.075, edgeAlpha: 0.30, moteAlpha: 0.38, ringAlpha: 0.22,
    },
  },
};

export function initServiceBg(service) {
  const hero = document.querySelector('.sp-hero');
  const basePalette = PALETTES[service];
  if (!hero || !basePalette) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'sp-bg-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const ctx = canvas.getContext('2d');
  const getIsDark = () => {
    const attr = document.documentElement.dataset.studioTheme;
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
    // Campaign defaults to light if no theme attribute is set; others default to dark.
    return service !== 'campaign';
  };
  let isDark = getIsDark();
  let w = 0;
  let h = 0;
  let mx = 0;
  let my = 0;
  let tx = 0;
  let ty = 0;
  let visible = true;
  let frame = 0;

  // Shared ambient motes
  const motes = Array.from({ length: 42 }, (_, i) => ({
    x: ((i * 71 + 13) % 100) / 100,
    y: ((i * 43 + 7) % 100) / 100,
    z: 0.2 + ((i * 31) % 100) / 115,
    r: 1.3 + (i % 4) * 0.95,
    phase: i * 1.19,
    speed: 0.22 + (i % 5) * 0.08,
  }));

  // Floating 3D prisms (used selectively per service motif)
  const prisms = [
    { x: 0.12, y: 0.24, z: 0.62, size: 52, rx: 0.4, ry: 0.8, speed: 0.00026 },
    { x: 0.46, y: 0.16, z: 0.74, size: 38, rx: 0.9, ry: 0.3, speed: -0.00021 },
    { x: 0.92, y: 0.22, z: 0.52, size: 64, rx: 0.3, ry: 1.1, speed: 0.00023 },
    { x: 0.88, y: 0.78, z: 0.58, size: 48, rx: 0.6, ry: 0.5, speed: -0.00028 },
  ];

  // Apps motif: floating tilted glass rounded-rect cards
  const appCards = [
    { x: 0.16, y: 0.28, z: 0.55, w: 68, h: 112, rot: -0.22 },
    { x: 0.45, y: 0.22, z: 0.72, w: 54, h: 88, rot: 0.18 },
    { x: 0.90, y: 0.68, z: 0.48, w: 78, h: 126, rot: 0.14 },
    { x: 0.08, y: 0.72, z: 0.66, w: 58, h: 94, rot: -0.14 },
  ];

  // Systems motif: interconnected workflow nodes in 3D depth
  const nodes = [
    { x: 0.08, y: 0.28, z: 0.5 }, { x: 0.22, y: 0.18, z: 0.62 },
    { x: 0.39, y: 0.26, z: 0.7 }, { x: 0.52, y: 0.15, z: 0.64 },
    { x: 0.86, y: 0.22, z: 0.48 }, { x: 0.94, y: 0.42, z: 0.56 },
    { x: 0.85, y: 0.74, z: 0.52 }, { x: 0.12, y: 0.74, z: 0.6 },
    { x: 0.28, y: 0.68, z: 0.72 }, { x: 0.48, y: 0.78, z: 0.66 },
  ];
  const nodeLinks = [
    [0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[7,8],[8,9],[0,7],[1,8],[6,9],
  ];

  // Analytics motif: subtle 3D background bar columns
  const bars = Array.from({ length: 12 }, (_, i) => ({
    u: i / 11,
    base: 0.25 + ((Math.sin(i * 1.15) + 1) / 2) * 0.55,
    phase: i * 0.65,
  }));

  function drawAtmosphere(p) {
    const g1 = ctx.createRadialGradient(
      w * (0.74 + mx * 0.05), h * (0.48 + my * 0.04), 24,
      w * 0.74, h * 0.48, Math.max(w, h) * 0.58,
    );
    g1.addColorStop(0, rgba(p.bloom1, isDark ? 0.30 : 0.28));
    g1.addColorStop(0.46, rgba(p.bloom2, isDark ? 0.14 : 0.16));
    g1.addColorStop(1, rgba(p.bloom1, 0));
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const g2 = ctx.createRadialGradient(
      w * (0.88 - mx * 0.03), h * 0.22, 10,
      w * 0.88, h * 0.22, Math.max(w, h) * 0.36,
    );
    g2.addColorStop(0, rgba(p.bloom2, isDark ? 0.18 : 0.22));
    g2.addColorStop(1, rgba(p.bloom2, 0));
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    const g3 = ctx.createRadialGradient(
      w * 0.12, h * 0.24, 10,
      w * 0.12, h * 0.24, Math.max(w, h) * 0.44,
    );
    g3.addColorStop(0, rgba(p.bloom3, isDark ? 0.14 : 0.16));
    g3.addColorStop(1, rgba(p.bloom3, 0));
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, w, h);
  }

  function drawDepthGrid(p, time, scroll, horizonFrac = 0.52, driftSpeed = 0.0002) {
    const horizonY = h * (horizonFrac + my * 0.024) - scroll * h * 0.07;
    const vanishX = w * (0.58 + mx * 0.06);
    const cols = 14;
    const rows = 10;

    if (!isDark) {
      const floor = ctx.createLinearGradient(0, horizonY, 0, h);
      floor.addColorStop(0, rgba(p.line, 0.055));
      floor.addColorStop(0.55, rgba(p.line, 0.015));
      floor.addColorStop(1, rgba(p.line, 0.075));
      ctx.fillStyle = floor;
      ctx.fillRect(0, horizonY, w, h - horizonY);
    }

    ctx.save();
    ctx.lineWidth = isDark ? 1 : 1.05;
    for (let i = -cols; i <= cols; i += 1) {
      const spread = (i / cols) * w * 1.65;
      const g = ctx.createLinearGradient(vanishX, horizonY, vanishX + spread, h * 1.08);
      g.addColorStop(0, rgba(p.line, 0));
      g.addColorStop(0.32, rgba(p.line, p.gridAlpha * 0.55));
      g.addColorStop(1, rgba(p.line, p.gridAlpha));
      ctx.strokeStyle = g;
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(vanishX + spread, h * 1.08);
      ctx.stroke();
    }

    const drift = (time * driftSpeed) % 1;
    for (let r = 0; r < rows; r += 1) {
      const t = Math.pow((r + drift) / rows, 2.3);
      const y = horizonY + t * (h * 1.08 - horizonY);
      ctx.strokeStyle = rgba(p.line, p.gridAlpha * (0.18 + t * 1.05));
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const hGlow = ctx.createLinearGradient(0, horizonY, w, horizonY);
    hGlow.addColorStop(0, rgba(p.line, 0));
    hGlow.addColorStop(0.5, rgba(p.line, isDark ? 0.22 : 0.30));
    hGlow.addColorStop(1, rgba(p.line, 0));
    ctx.strokeStyle = hGlow;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    ctx.lineTo(w, horizonY);
    ctx.stroke();
    ctx.restore();
  }

  function drawOrbitalRings(p, time, count = 2, tiltA = -0.32, scaleY = 0.44) {
    const cx = w * 0.74 + mx * 16;
    const cy = h * 0.47 + my * 11;
    const baseR = Math.min(w * 0.26, h * 0.40);
    ctx.save();
    for (let i = 0; i < count; i += 1) {
      const r = baseR * (0.86 + i * 0.34);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((i % 2 === 0 ? tiltA : -tiltA * 0.75) + mx * 0.05);
      ctx.scale(1, scaleY);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(p.line, Math.max(0.06, p.ringAlpha - i * 0.06));
      ctx.lineWidth = i === 0 ? 1.4 : 1;
      if (i > 0) {
        ctx.setLineDash([7, 10]);
        ctx.lineDashOffset = time * (i % 2 === 1 ? -0.014 : 0.012);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawPrisms(p, time, scroll, count = prisms.length) {
    const scaleFactor = Math.min(1.12, Math.max(0.65, w / 1400));
    ctx.save();
    for (let i = 0; i < count; i += 1) {
      const pr = prisms[i];
      const rx = pr.rx + time * pr.speed + my * 0.24;
      const ry = pr.ry + time * pr.speed * 1.28 + mx * 0.34;
      const crx = Math.cos(rx), srx = Math.sin(rx);
      const cry = Math.cos(ry), sry = Math.sin(ry);
      const cx = w * pr.x + mx * (1 - pr.z) * 40;
      const cy = h * pr.y + Math.sin(time * 0.0007 + i * 1.9) * 12 + my * (1 - pr.z) * 26 - scroll * h * (1 - pr.z) * 0.3;
      const sz = pr.size * scaleFactor;
      const pts = CUBE_VERTS.map(([vx, vy, vz]) => {
        const x1 = vx * cry - vz * sry;
        const z1 = vx * sry + vz * cry;
        const y2 = vy * crx - z1 * srx;
        const z2 = vy * srx + z1 * crx;
        const persp = 4.2 / (4.2 - z2 * 0.65);
        return [cx + x1 * sz * persp, cy + y2 * sz * persp, z2];
      });
      const depthAlpha = 1 - pr.z * 0.4;
      const faces = CUBE_FACES
        .map((face) => ({ face, z: face.reduce((a, idx) => a + pts[idx][2], 0) / 4 }))
        .sort((a, b) => a.z - b.z);
      for (const { face, z } of faces) {
        const lit = 0.35 + 0.65 * Math.max(0, (z + 1) / 2);
        ctx.fillStyle = rgba(p.fill, p.faceAlpha * depthAlpha * lit);
        ctx.beginPath();
        ctx.moveTo(pts[face[0]][0], pts[face[0]][1]);
        for (let k = 1; k < 4; k += 1) ctx.lineTo(pts[face[k]][0], pts[face[k]][1]);
        ctx.closePath();
        ctx.fill();
      }
      ctx.strokeStyle = rgba(p.line, p.edgeAlpha * depthAlpha);
      ctx.lineWidth = isDark ? 1 : 1.1;
      ctx.beginPath();
      for (const [a, b] of CUBE_EDGES) {
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
      }
      ctx.stroke();
      ctx.fillStyle = rgba(p.mote, (isDark ? 0.44 : 0.4) * depthAlpha);
      for (const [px, py] of pts) {
        ctx.beginPath();
        ctx.arc(px, py, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Unique motif 1: App Development — floating glass rounded-rect app cards
  function drawAppCards(p, time, scroll) {
    if (w < 700) return;
    const sc = Math.min(1.12, Math.max(0.7, w / 1400));
    ctx.save();
    for (let i = 0; i < appCards.length; i += 1) {
      const c = appCards[i];
      const px = w * c.x + mx * (1 - c.z) * 42;
      const py = h * c.y + Math.sin(time * 0.00075 + i * 2.1) * 14 + my * (1 - c.z) * 28 - scroll * h * (1 - c.z) * 0.25;
      const rot = c.rot + mx * 0.07 + Math.sin(time * 0.00045 + i) * 0.03;
      const cw = c.w * sc;
      const ch = c.h * sc;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 16 * sc);
      ctx.fillStyle = rgba(p.fill, isDark ? 0.065 : 0.09);
      ctx.fill();
      ctx.strokeStyle = rgba(p.line, isDark ? 0.28 : 0.30);
      ctx.lineWidth = 1.1;
      ctx.stroke();
      // Subtle mini phone notch & UI skeleton line
      ctx.fillStyle = rgba(p.line, isDark ? 0.26 : 0.28);
      ctx.beginPath();
      ctx.roundRect(-cw * 0.18, -ch / 2 + 8 * sc, cw * 0.36, 3.5 * sc, 2 * sc);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-cw * 0.3, ch * 0.16, cw * 0.6, 5 * sc, 3 * sc);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Unique motif 2: Digital Marketing — expanding 3D broadcast signal waves
  // + floating extruded 3D glass marketing tiles (Google Ads, Meta, SEO, ROAS, Leads, Reels)
  const marketingTiles = [
    { kind: 'gads',   label: 'Google Ads', x: 0.14, y: 0.21, z: 0.42, rot: -0.14, w: 122, h: 52, color: '#2b6de0' },
    { kind: 'meta',   label: 'Meta Ads',   x: 0.49, y: 0.18, z: 0.54, rot:  0.11, w: 112, h: 50, color: '#1877f2' },
    { kind: 'seo',    label: 'SEO',        x: 0.43, y: 0.77, z: 0.48, rot: -0.09, w: 94,  h: 48, color: '#1d9a6c' },
    { kind: 'roas',   label: 'ROAS',       x: 0.90, y: 0.22, z: 0.36, rot:  0.13, w: 100, h: 48, color: '#e25a1f' },
    { kind: 'target', label: 'Leads',      x: 0.89, y: 0.75, z: 0.44, rot: -0.12, w: 98,  h: 48, color: '#d63b6a' },
    { kind: 'reels',  label: 'Reels',      x: 0.08, y: 0.74, z: 0.58, rot:  0.10, w: 94,  h: 46, color: '#c445c4' },
  ];

  function drawMarketingGlyph(kind, color, s) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (kind === 'gads') {
      // Classic Google Ads angled ribbon triangle
      ctx.fillStyle = '#fbbc04';
      ctx.beginPath();
      ctx.moveTo(-6 * s, 6 * s);
      ctx.lineTo(-1 * s, -6 * s);
      ctx.lineTo(3 * s, -4.5 * s);
      ctx.lineTo(-2 * s, 7.5 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4285f4';
      ctx.beginPath();
      ctx.moveTo(0.5 * s, -6 * s);
      ctx.lineTo(5.8 * s, 5.8 * s);
      ctx.lineTo(1.8 * s, 7.3 * s);
      ctx.lineTo(-3 * s, -4.2 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#34a853';
      ctx.beginPath();
      ctx.arc(-4.2 * s, 5.6 * s, 2.7 * s, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 'meta') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2 * s;
      ctx.beginPath();
      ctx.moveTo(-7.5 * s, 1 * s);
      ctx.bezierCurveTo(-7.5 * s, -5 * s, -2 * s, -5 * s, 0, 0);
      ctx.bezierCurveTo(2 * s, 5 * s, 7.5 * s, 5 * s, 7.5 * s, 0);
      ctx.bezierCurveTo(7.5 * s, -5 * s, 2 * s, -5 * s, 0, 0);
      ctx.bezierCurveTo(-2 * s, 5 * s, -7.5 * s, 5 * s, -7.5 * s, 1 * s);
      ctx.stroke();
    } else if (kind === 'seo') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(-1.6 * s, -1.6 * s, 4.8 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2 * s, 2 * s);
      ctx.lineTo(6.2 * s, 6.2 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-3.8 * s, 0 * s);
      ctx.lineTo(-1.8 * s, -2 * s);
      ctx.lineTo(0.4 * s, -0.5 * s);
      ctx.stroke();
    } else if (kind === 'roas') {
      ctx.fillStyle = color;
      ctx.fillRect(-6.5 * s, 2 * s, 2.6 * s, 4.5 * s);
      ctx.fillRect(-2.4 * s, -0.5 * s, 2.6 * s, 7 * s);
      ctx.fillRect(1.8 * s, -3 * s, 2.6 * s, 9.5 * s);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      ctx.moveTo(-6.5 * s, -1 * s);
      ctx.lineTo(6 * s, -6.5 * s);
      ctx.moveTo(2.4 * s, -6.8 * s);
      ctx.lineTo(6 * s, -6.5 * s);
      ctx.lineTo(5.6 * s, -3 * s);
      ctx.stroke();
    } else if (kind === 'target') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath(); ctx.arc(0, 0, 6.5 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 3.6 * s, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(0, 0, 1.5 * s, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'reels') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.7 * s;
      ctx.beginPath();
      ctx.roundRect(-6 * s, -6 * s, 12 * s, 12 * s, 3.2 * s);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-2 * s, -3.2 * s);
      ctx.lineTo(3.4 * s, 0);
      ctx.lineTo(-2 * s, 3.2 * s);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawMarketingTiles(p, time, scroll) {
    if (w < 680) return;
    const sc = Math.min(1.14, Math.max(0.72, w / 1420));
    ctx.save();
    for (let i = 0; i < marketingTiles.length; i += 1) {
      const tile = marketingTiles[i];
      const bob = Math.sin(time * 0.00072 + i * 1.45) * 11;
      const px = w * tile.x + mx * (1 - tile.z) * 44;
      const py = h * tile.y + bob + my * (1 - tile.z) * 26 - scroll * h * (1 - tile.z) * 0.24;
      const angle = tile.rot + mx * 0.065 + Math.sin(time * 0.00048 + i) * 0.025;
      const tw = tile.w * sc;
      const th = tile.h * sc;
      const radius = 14 * sc;
      const depth = 6 * sc;
      const alpha = (isDark ? 0.88 : 0.90) * (1 - tile.z * 0.22);

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.globalAlpha = alpha;

      // Soft ambient drop shadow
      ctx.fillStyle = isDark ? 'rgba(0,0,0,0.42)' : 'rgba(130,44,16,0.16)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 + 4 * sc, -th / 2 + 12 * sc, tw, th, radius);
      ctx.fill();

      // Extruded 3D thickness edge (back slab)
      ctx.fillStyle = isDark ? 'rgba(255,152,102,0.22)' : 'rgba(197,61,20,0.18)';
      ctx.strokeStyle = isDark ? 'rgba(255,176,134,0.34)' : 'rgba(197,61,20,0.26)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - depth * 0.55, -th / 2 + depth * 0.85, tw, th, radius);
      ctx.fill();
      ctx.stroke();

      // Main frosted glass front face
      const face = ctx.createLinearGradient(-tw / 2, -th / 2, tw / 2, th / 2);
      if (isDark) {
        face.addColorStop(0, 'rgba(48, 26, 20, 0.86)');
        face.addColorStop(1, 'rgba(26, 14, 11, 0.88)');
      } else {
        face.addColorStop(0, 'rgba(255, 252, 248, 0.92)');
        face.addColorStop(1, 'rgba(255, 236, 224, 0.88)');
      }
      ctx.fillStyle = face;
      ctx.beginPath();
      ctx.roundRect(-tw / 2, -th / 2, tw, th, radius);
      ctx.fill();

      ctx.strokeStyle = isDark ? 'rgba(255, 192, 152, 0.30)' : 'rgba(197, 61, 20, 0.24)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Specular top rim glint
      const rim = ctx.createLinearGradient(-tw / 2 + 12, -th / 2, tw / 2 - 12, -th / 2);
      rim.addColorStop(0, 'rgba(255,255,255,0)');
      rim.addColorStop(0.5, isDark ? 'rgba(255,244,235,0.42)' : 'rgba(255,255,255,0.95)');
      rim.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.strokeStyle = rim;
      ctx.beginPath();
      ctx.moveTo(-tw / 2 + 12 * sc, -th / 2 + 0.5);
      ctx.lineTo(tw / 2 - 12 * sc, -th / 2 + 0.5);
      ctx.stroke();

      // Icon badge pill inside tile
      const iconX = -tw / 2 + 23 * sc;
      ctx.fillStyle = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(iconX - 14 * sc, -14 * sc, 28 * sc, 28 * sc, 8 * sc);
      ctx.fill();
      ctx.strokeStyle = isDark ? 'rgba(255,204,174,0.22)' : 'rgba(197,61,20,0.14)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      ctx.save();
      ctx.translate(iconX, 0);
      drawMarketingGlyph(tile.kind, tile.color, sc * 0.98);
      ctx.restore();

      // Crisp micro label
      ctx.fillStyle = isDark ? '#fff4ec' : '#2a160f';
      ctx.font = `650 ${Math.round(11.5 * sc)}px "Studio Sans", Arial, sans-serif`;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText(tile.label, iconX + 21 * sc, 0.5 * sc);

      ctx.restore();
    }
    ctx.restore();
  }

  function drawBroadcastWaves(p, time) {
    const cx = w * 0.74 + mx * 16;
    const cy = h * 0.48 + my * 12;
    const maxR = Math.min(w, h) * 0.54;
    ctx.save();
    for (let i = 0; i < 4; i += 1) {
      const t = ((time * 0.00018) + i * 0.25) % 1;
      const r = maxR * (0.18 + t * 0.92);
      const alpha = Math.sin(t * Math.PI) * (isDark ? 0.28 : 0.24);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + mx * 0.04);
      ctx.scale(1.12, 0.72);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(p.line, alpha);
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  // Unique motif 3: Automation Services — 3D linked workflow nodes with traveling pulses
  function drawWorkflowNetwork(p, time, scroll) {
    const pts = nodes.map((n, i) => [
      w * n.x + mx * (1 - n.z) * 34,
      h * n.y + Math.sin(time * 0.00065 + i * 1.3) * 8 + my * (1 - n.z) * 24 - scroll * h * (1 - n.z) * 0.22,
      n.z,
    ]);
    ctx.save();
    ctx.lineWidth = 1.1;
    nodeLinks.forEach(([a, b], i) => {
      const [ax, ay] = pts[a];
      const [bx, by] = pts[b];
      ctx.strokeStyle = rgba(p.line, isDark ? 0.16 : 0.18);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();

      // Traveling signal pulse along each link
      const t = ((time * 0.00034) + i * 0.21) % 1;
      const px = ax + (bx - ax) * t;
      const py = ay + (by - ay) * t;
      ctx.fillStyle = rgba(p.accent, isDark ? 0.7 : 0.65);
      ctx.beginPath();
      ctx.arc(px, py, 2.3, 0, Math.PI * 2);
      ctx.fill();
    });
    pts.forEach(([x, y, z]) => {
      const r = 4.2 + (1 - z) * 4;
      ctx.fillStyle = rgba(p.fill, isDark ? 0.18 : 0.16);
      ctx.strokeStyle = rgba(p.line, isDark ? 0.48 : 0.44);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  // Unique motif 4: Data Analytics — translucent 3D depth bars & rising trend curve
  function drawAnalyticsHorizon(p, time, scroll) {
    const baseY = h * (0.86 + my * 0.015) - scroll * h * 0.05;
    const startX = w * 0.04;
    const spanW = w * 0.92;
    const barW = Math.max(12, spanW / 24);
    const maxH = h * 0.28;

    ctx.save();
    bars.forEach((b) => {
      const wave = 0.8 + 0.2 * Math.sin(time * 0.0009 + b.phase);
      const bh = maxH * b.base * wave;
      const x = startX + b.u * (spanW - barW) + mx * 14;
      const g = ctx.createLinearGradient(x, baseY - bh, x, baseY);
      g.addColorStop(0, rgba(p.line, isDark ? 0.18 : 0.16));
      g.addColorStop(1, rgba(p.line, 0));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(x, baseY - bh, barW, bh, [6, 6, 0, 0]);
      ctx.fill();
      ctx.strokeStyle = rgba(p.line, isDark ? 0.2 : 0.18);
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // Subtle rising luminous trend curve across the background
    ctx.strokeStyle = rgba(p.accent, isDark ? 0.34 : 0.32);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let i = 0; i <= 40; i += 1) {
      const u = i / 40;
      const x = w * u;
      const y = h * (0.74 - u * 0.36) + Math.sin(u * 6 + time * 0.0009) * 14 + my * 12;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawMotes(p, time, scroll) {
    ctx.save();
    for (const m of motes) {
      const px = ((m.x + Math.sin(time * 0.00024 * m.speed + m.phase) * 0.025 + mx * (1 - m.z) * 0.04) + 1) % 1 * w;
      const py = ((m.y + Math.cos(time * 0.00028 * m.speed + m.phase) * 0.03 + my * (1 - m.z) * 0.03 - scroll * (1 - m.z) * 0.24) + 1) % 1 * h;
      const pulse = 0.45 + 0.55 * Math.sin(time * 0.0014 + m.phase);
      const r = m.r * (1.2 - m.z * 0.45);
      const alpha = p.moteAlpha * (1 - m.z * 0.5) * pulse;
      ctx.fillStyle = rgba(p.mote, alpha * 0.26);
      ctx.beginPath();
      ctx.arc(px, py, r * 2.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = rgba(p.mote, alpha);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function draw(time) {
    const scroll = Math.min(1, Math.max(0, window.scrollY / Math.max(h, 1)));
    mx += (tx - mx) * 0.065;
    my += (ty - my) * 0.065;
    const p = isDark ? basePalette.dark : basePalette.light;

    ctx.clearRect(0, 0, w, h);
    drawAtmosphere(p);

    if (service === 'apps') {
      drawDepthGrid(p, time, scroll, 0.54, 0.00019);
      drawOrbitalRings(p, time, 2, -0.34, 0.46);
      drawAppCards(p, time, scroll);
    } else if (service === 'campaign') {
      drawDepthGrid(p, time, scroll, 0.58, 0.00016);
      drawBroadcastWaves(p, time);
      drawMarketingTiles(p, time, scroll);
    } else if (service === 'systems') {
      drawDepthGrid(p, time, scroll, 0.50, 0.00024);
      drawWorkflowNetwork(p, time, scroll);
      drawPrisms(p, time, scroll, 2);
    } else if (service === 'analytics') {
      drawDepthGrid(p, time, scroll, 0.52, 0.00020);
      drawAnalyticsHorizon(p, time, scroll);
      drawOrbitalRings(p, time, 2, 0.22, 0.42);
    }

    drawMotes(p, time, scroll);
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

  new MutationObserver(() => {
    isDark = getIsDark();
    if (!frame) draw(performance.now());
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-studio-theme'] });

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
