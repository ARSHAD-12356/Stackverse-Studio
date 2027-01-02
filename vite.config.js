import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defineConfig } from 'vite';
import { featureRoutes, features } from './site-features.js';
import { heroMarkup } from './js/hero/markup.js';

// Each route is <route>/index.html.
const allRoutes = [
  'design-development',
  'app-development',
  'digital-marketing-services',
  'automation-services',
  'data-analytics',
  'latest-work',
  'about',
  'contact',
  'real-estate-templates',
  'demo/classic-professional',
  'demo/luxury-estate',
  'demo/modern-animated',
];
const isHidden = (route) => route in featureRoutes && !features[featureRoutes[route]];
const routes = allRoutes.filter((r) => !isHidden(r));

// <!--if:name-->on<!--else-->off<!--endif-->: keeps the side that matches site-features.js.
const applyFeatures = (html) =>
  html.replace(/<!--if:(\w+)-->([\s\S]*?)(?:<!--else-->([\s\S]*?))?<!--endif-->/g,
    (_, name, on, off = '') => (features[name] ? on : off));

const innerPages = () => {
  // /about and /about/ -> /about/index.html, in dev and in preview.
  const cleanUrls = (server) => {
    server.middlewares.use((req, res, next) => {
      const [path, query] = req.url.split('?');
      const route = path.replace(/^\/|\/$/g, '');
      if (isHidden(route.replace(/\/index\.html$/, ''))) {
        res.writeHead(302, { Location: '/', 'Cache-Control': 'no-store' });
        return res.end();
      }
      if (routes.includes(route)) req.url = `/${route}/index.html${query ? `?${query}` : ''}`;
      next();
    });
  };
  return {
    name: 'inner-pages',
    configureServer: cleanUrls,
    configurePreviewServer: cleanUrls,
    transformIndexHtml: {
      order: 'pre',
      // Keep essential hero HTML in the initial response. The header is shared by all routes.
      handler(html) {
        // Inline only the vector marks used on this page, never the icon library.
        html = html.replace(/<!--brand:([a-z0-9]+)-->/g, (_, name) =>
          readFileSync(resolve('node_modules/simple-icons/icons', name + '.svg'), 'utf8')
            .replace('<svg ', '<svg aria-hidden="true" '));
        if (html.includes('<!--studio-hero-->')) {
          const { hero } = JSON.parse(readFileSync(resolve('content.json'), 'utf8'));
          html = html.replace('<!--studio-hero-->', () => heroMarkup(hero));
        }
        if (!html.includes('<!--site-header-->')) return applyFeatures(html);
        const themeInit = `<script>try{const t=localStorage.getItem('studio-theme');if(t==='dark'||t==='light')document.documentElement.dataset.studioTheme=t;}catch{}</script>`;
        const header = readFileSync(resolve('index.html'), 'utf8').match(/<header[\s\S]*?<\/header>/)[0];
        return applyFeatures(html.replace('<!--site-header-->', () => `${themeInit}\n${header}`));
      },
    },
  };
};

// Files the build cannot see. Vite only bundles what is imported or linked as a module, so
// these would be missing from dist (and 404 once deployed) even though the dev server serves
// them straight from the project folder:
//  - anything loaded by path at runtime (videos, gifs and images set from JS, the downloaded
//    /latest-work scripts and styles), all under assets/
//  - plain <script src> files the pages load as classic scripts (left as-is in the built HTML)
// Copy them into dist at the same paths after the build. Hashed build files are never
// overwritten (assets/ has only sub-folders, Vite's hashed files sit at dist/assets/ root).
// Full-length screen recordings: hundreds of MB each, with private screens in them. The site uses
// the short project-*.mp4 clips cut from them, so these must never reach dist.
const RAW_RECORDINGS = /[\\/]videos[\\/](RickyTasha|NextFurn|Bigrahpurm Developers|FOS)\.mp4$/;

const copyRuntimeFiles = () => {
  let outDir = 'dist';
  return {
    name: 'copy-runtime-files',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir; },
    closeBundle() {
      const out = resolve(outDir);
      const retiredVideo = resolve('assets/video/hero.mp4');
      cpSync(resolve('assets'), join(out, 'assets'), {
        recursive: true,
        force: false,
        filter: (src) => src !== retiredVideo && !RAW_RECORDINGS.test(src),
      });

      // Classic scripts / styles the built HTML still points at by their source path.
      const html = readdirSync(out, { recursive: true }).filter((f) => f.endsWith('.html'));
      const refs = new Set();
      for (const file of html) {
        const text = readFileSync(join(out, file), 'utf8');
        for (const [, path] of text.matchAll(/(?:src|href)="(\/[^"?#]+\.(?:js|css))"/g)) refs.add(path);
      }
      for (const path of refs) {
        const target = join(out, path);
        const source = resolve(`.${path}`);
        if (!existsSync(target) && existsSync(source)) {
          mkdirSync(dirname(target), { recursive: true });
          cpSync(source, target);
        }
      }
    },
  };
};

export default defineConfig({
  plugins: [innerPages(), copyRuntimeFiles()],
  resolve: {
    alias: {
      '@': resolve('src/re-template'),
      'next/image': resolve('src/re-template/shims/image.tsx'),
      'next/link': resolve('src/re-template/shims/link.tsx'),
      'next/navigation': resolve('src/re-template/shims/navigation.ts'),
    },
  },
  server: { port: 3000, strictPort: true, host: '127.0.0.1' },
  preview: { port: 4173, strictPort: true, host: '127.0.0.1' },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0, // keep fonts/images as files
    rollupOptions: {
      input: {
        main: resolve('index.html'),
        ...Object.fromEntries(routes.map((r) => [r, resolve(r, 'index.html')])),
      },
    },
  },
  optimizeDeps: {
    // The TubesCursor bundle is a large self-contained ES module; load it as-is.
    exclude: ['threejs-components'],
  },
});
