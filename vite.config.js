import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { defineConfig } from 'vite';

// Each route is <route>/index.html.
const routes = ['design-development', 'digital-marketing-services', 'latest-work', 'about', 'contact'];

const innerPages = () => {
  // /about and /about/ -> /about/index.html, in dev and in preview.
  const cleanUrls = (server) => {
    server.middlewares.use((req, _res, next) => {
      const [path, query] = req.url.split('?');
      const route = path.replace(/^\/|\/$/g, '');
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
      // The header lives once, in the root index.html.
      handler(html) {
        if (!html.includes('<!--site-header-->')) return html;
        const header = readFileSync(resolve('index.html'), 'utf8').match(/<header[\s\S]*?<\/header>/)[0];
        return html.replace('<!--site-header-->', () => header);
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
      cpSync(resolve('assets'), join(out, 'assets'), { recursive: true, force: false, filter: (src) => !RAW_RECORDINGS.test(src) });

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
