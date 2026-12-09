import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const file = (p: string) => resolve(import.meta.dirname, p);

/** Renders pages during development and serves the real 404 page in preview. */
function pages(): Plugin {
  return {
    name: 'cyvorel-pages',
    configureServer(server) {
      return () => {
        server.middlewares.use(async (req, res, next) => {
          if (!req.headers.accept?.includes('text/html')) return next();
          try {
            const url = new URL(req.originalUrl ?? '/', 'http://localhost');
            const render = (await server.ssrLoadModule(
              '/src/render.tsx',
            )) as typeof import('./src/render.tsx');
            const route = url.pathname.replace(/index\.html$/, '');
            if (render.allRoutes.includes(`${route}/`)) {
              res.writeHead(301, { Location: `${route}/${url.search}` });
              return res.end();
            }
            const page = render.renderPage(route, {
              builtDate: new Date().toLocaleDateString('en-CA'),
            });
            const template = await server.transformIndexHtml(
              route,
              readFileSync(file('index.html'), 'utf8'),
            );
            res.statusCode = render.allRoutes.includes(route) ? 200 : 404;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(render.fillTemplate(template, page));
          } catch (error) {
            next(error);
          }
        });
      };
    },
    configurePreviewServer(server) {
      // Registered before Vite's own handlers, so unknown pages get 404.html.
      server.middlewares.use((req, res, next) => {
        if (!req.headers.accept?.includes('text/html')) return next();
        const path = new URL(req.url ?? '/', 'http://localhost').pathname;
        const page = file(`dist${path.replace(/\/(index\.html)?$/, '')}/index.html`);
        if (existsSync(page) || (path.includes('.') && existsSync(file(`dist${path}`)))) {
          return next();
        }
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        const language = /^\/(es|ur)(\/|$)/.exec(path)?.[1];
        res.end(readFileSync(file(language ? `dist/${language}/404.html` : 'dist/404.html')));
      });
    },
    handleHotUpdate({ file: changed, server }) {
      if (/(copy|status|config|es|ur|i18n)\.ts$/.test(changed)) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), tailwindcss(), pages()],
  resolve: { alias: { '@': file('src') } },
  // The 3D libraries load late. Preparing them at startup stops the dev server from
  // rebuilding its cache mid-visit ("504 Outdated Optimize Dep").
  optimizeDeps: {
    include: [
      'three',
      'three/examples/jsm/loaders/SVGLoader.js',
      'three/examples/jsm/utils/BufferGeometryUtils.js',
      'gsap',
      'gsap/ScrollTrigger',
    ],
  },
});
