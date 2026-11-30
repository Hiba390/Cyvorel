// Writes one complete HTML file per route into dist/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

process.env.NODE_ENV = 'production';
const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

// Vite loads render.ts, which imports the React header.
const vite = await createServer({
  appType: 'custom',
  logLevel: 'error',
  mode: 'production',
  server: { middlewareMode: true, hmr: false, watch: null },
});
const { fillTemplate, renderPage, routes } = await vite.ssrLoadModule('/src/render.ts');

const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "font-src 'self'",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const built = readFileSync(path('dist/index.html'), 'utf8');
const template = built.replace(
  /<meta charset="UTF-8"\s*\/?>/i,
  (charset) => `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />`,
);
if (template === built) throw new Error('The Content-Security-Policy tag was not inserted');

const ctx = {
  // en-CA formats the local date as YYYY-MM-DD.
  builtDate: new Date().toLocaleDateString('en-CA'),
  fallbackSvg: readFileSync(path('src/fallback.svg'), 'utf8'),
};

for (const route of routes) {
  mkdirSync(path(`dist${route}`), { recursive: true });
  writeFileSync(path(`dist${route}index.html`), fillTemplate(template, renderPage(route, ctx)));
}
writeFileSync(path('dist/404.html'), fillTemplate(template, renderPage('/404', ctx)));
await vite.close();
console.log(`Pre-rendered ${routes.length} pages and 404.html`);
