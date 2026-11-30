// Progressive enhancement only. Every page is complete before this script runs.
import { startTransition } from 'react';
import { hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './app.tsx';
import { loadDictionary, locales, setLocale, splitLocale } from './i18n.ts';

const root = document.getElementById('root')!;

const { locale } = splitLocale(location.pathname);

// The page's language is loaded first, so React finds the same text it was sent.
void loadDictionary(locale).then((dictionary) => {
  setLocale(locale, dictionary);
  // A transition lets React hydrate in small pieces, so the page stays responsive.
  startTransition(() => {
    hydrateRoot(
      root,
      <BrowserRouter basename={locales[locale].prefix || '/'}>
        <App builtDate={root.dataset.built!} />
      </BrowserRouter>,
    );
  });
});
