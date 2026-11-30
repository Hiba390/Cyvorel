// Writes one complete HTML file per route into dist/.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

process.env.NODE_ENV = 'production';
const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));

// Vite loads render.tsx, which renders the React site.
const vite = await createServer({
  appType: 'custom',
  logLevel: 'error',
  mode: 'production',
  server: { middlewareMode: true, hmr: false, watch: null },
  // Leave the dependency cache of a running dev server alone.
  cacheDir: 'node_modules/.vite-prerender',
  optimizeDeps: { noDiscovery: true, include: [] },
});
const { allRoutes, fillTemplate, renderPage } = await vite.ssrLoadModule('/src/render.tsx');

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
};

// The security policy refuses style attributes in HTML. The libraries that write them
// set the same values from script, and styles.css covers the page until then.
const page = (route) =>
  fillTemplate(template, renderPage(route, ctx)).replace(/ style="[^"]*"/g, '');

for (const route of allRoutes) {
  mkdirSync(path(`dist${route}`), { recursive: true });
  writeFileSync(path(`dist${route}index.html`), page(route));
}
for (const prefix of ['', '/es', '/ur']) {
  writeFileSync(path(`dist${prefix}/404.html`), page(`${prefix}/404`));
}
await vite.close();
console.log(`Pre-rendered ${allRoutes.length} pages and three 404 pages`);
