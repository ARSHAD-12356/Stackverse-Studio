// Reads the brand tokens defined once in css/base.css (:root), so JS-drawn colors
// (canvas, WebGL, GSAP tweens) stay in sync with the stylesheet.
export function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export const brand = {
  get primary() { return cssVar('--color-primary'); },
  get primaryLight() { return cssVar('--color-primary-light'); },
  get primaryDark() { return cssVar('--color-primary-dark'); },
  get bg() { return cssVar('--color-bg'); },
  get white() { return cssVar('--color-white'); },
};

// #RRGGBB -> rgba() with the given alpha (for glows / shadows built in JS).
export function withAlpha(hex, alpha) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}
