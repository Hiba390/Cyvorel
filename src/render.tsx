// Renders the React site to static HTML. Runs at build time (and in the dev server),
// so every page is complete without JavaScript or WebGL.
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App, routes } from './app.tsx';
import { SITE_URL } from './config.ts';
import { c, locales, setLocale, splitLocale, type Locale } from './i18n.ts';
import es from './locales/es.ts';
import ur from './locales/ur.ts';

const dictionaries = { en: undefined, es, ur };

/** Every page address, in every language. */
export const allRoutes = Object.values(locales).flatMap(({ prefix }) =>
  routes.map((route) => prefix + route),
);

export interface RenderedPage {
  lang: Locale;
  dir: string;
  /** The same page in the other languages. */
  alternates: string;
  title: string;
  description: string;
  builtDate: string;
  body: string;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderPage(path: string, { builtDate }: { builtDate: string }): RenderedPage {
  const { locale, path: page } = splitLocale(path);
  const { prefix, dir } = locales[locale];
  setLocale(locale, dictionaries[locale]);
  const html = renderToString(
    <StaticRouter basename={prefix || '/'} location={prefix + page}>
      <App builtDate={builtDate} />
    </StaticRouter>,
  );
  return {
    lang: locale,
    dir,
    // Search engines accept only full addresses here.
    alternates: SITE_URL && routes.includes(page)
      ? Object.entries(locales)
          .map(([code, l]) => `<link rel="alternate" hreflang="${code}" href="${SITE_URL}${l.prefix}${page}" />`)
          .join('')
      : '',
    title: c.brand.meta,
    description: c.brand.meta,
    builtDate,
    // Style attributes stay here so the dev server matches what React renders in the
    // browser. The build removes them (scripts/prerender.mjs).
    body: html,
  };
}

/** Fills the placeholders of index.html. */
export function fillTemplate(template: string, page: RenderedPage): string {
  return template
    .replace('%LANG%', page.lang)
    .replace('%DIR%', page.dir)
    .replace('<!--alternates-->', page.alternates)
    .replaceAll('%TITLE%', esc(page.title))
    .replaceAll('%DESCRIPTION%', esc(page.description))
    .replace('%BUILT%', page.builtDate)
    .replace('<!--app-->', () => page.body);
}
