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
              '/src/render.ts',
            )) as typeof import('./src/render.ts');
            const route = url.pathname.replace(/index\.html$/, '');
            if (render.routes.includes(`${route}/`)) {
              res.writeHead(301, { Location: `${route}/${url.search}` });
              return res.end();
            }
            const page = render.renderPage(route, {
              builtDate: new Date().toLocaleDateString('en-CA'),
              fallbackSvg: readFileSync(file('src/fallback.svg'), 'utf8'),
            });
            const template = await server.transformIndexHtml(
              route,
              readFileSync(file('index.html'), 'utf8'),
            );
            res.statusCode = render.routes.includes(route) ? 200 : 404;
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
        res.end(readFileSync(file('dist/404.html')));
      });
    },
    handleHotUpdate({ file: changed, server }) {
      if (/(copy|render|status|config)\.ts$|components\/ui\/[^/]+\.tsx$/.test(changed)) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  plugins: [react(), tailwindcss(), pages()],
  resolve: { alias: { '@': file('src') } },
});
