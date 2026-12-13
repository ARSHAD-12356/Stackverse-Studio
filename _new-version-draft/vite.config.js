import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { routes, renderPage } from './site/pages.mjs';

// Every page is a small .html stub; its markup comes from site/pages.mjs, so the header
// and footer live in one place. /about is served from about.html, /work/x from work/x.html.
const pages = () => ({
  name: 'stackverse-pages',
  transformIndexHtml: {
    order: 'pre',
    handler(_html, ctx) {
      const file = ctx.path.replace(/^\//, '').replace(/\.html$/, '');
      return renderPage(file in routes ? file : '404');
    },
  },
});

export default defineConfig({
  appType: 'mpa',
  plugins: [pages()],
  server: { port: 5173, strictPort: true, host: '127.0.0.1' },
  preview: { port: 4173, strictPort: true, host: '127.0.0.1' },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: Object.fromEntries(Object.keys(routes).map((r) => [r.replace('/', '-'), resolve(`${r}.html`)])),
    },
  },
});

