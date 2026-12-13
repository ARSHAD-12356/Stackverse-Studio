import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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

export default defineConfig({
  plugins: [innerPages()],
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
