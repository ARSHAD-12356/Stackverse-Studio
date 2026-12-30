// Resolves "3d-carousel/aquila1.webp"-style paths (relative to ./assets) to URLs that
// Vite fingerprints and copies into the build.
const urls = import.meta.glob([
  '/assets/**/*.{webp,png,jpg,svg,mp4}',
  '!/assets/videos/*.mp4',
  '!/assets/video/hero.mp4',
], {
  eager: true,
  query: '?url',
  import: 'default',
});

export function asset(path) {
  const key = `/assets/${path}`;
  if (!(key in urls)) console.warn(`[assets] missing ${key}`);
  return urls[key] ?? key;
}
