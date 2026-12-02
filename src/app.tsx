// The whole site. Rendered to HTML at build time (render.tsx) and hydrated in the
// browser (main.tsx).
import { useEffect, useRef, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { pages } from './copy.ts';
import { c } from './i18n.ts';
import { mountScene } from './lib/scene-loader.ts';
import { Footer } from './components/site/footer.tsx';
import { RouteEffects } from './components/site/route-effects.tsx';
import { SmoothScroll } from './components/site/smooth-scroll.tsx';
import { Navbar1 } from './components/ui/navbar-1.tsx';
import { ContentPage, NotFound } from './pages/content.tsx';
import { Home } from './pages/home.tsx';

export const routes: string[] = ['/', '/home2/', ...Object.keys(pages)];

/** Closes the language list on outside clicks and on Escape. */
function useLanguageMenu() {
  useEffect(() => {
    const close = (keep?: Node) => {
      for (const menu of document.querySelectorAll<HTMLDetailsElement>('.language')) {
        if (!keep || !menu.contains(keep)) menu.open = false;
      }
    };
    const onClick = (event: MouseEvent) => close(event.target as Node);
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      const open = document.activeElement?.closest<HTMLDetailsElement>('.language[open]');
      open?.querySelector('summary')?.focus();
      close();
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
}

/** Lights up a card under the pointer. One listener serves every card. */
function useSpotlight() {
  useEffect(() => {
    if (!matchMedia('(pointer: fine)').matches) return;
    const move = (event: PointerEvent) => {
      // A fold inside a service card leaves the light to the card around it.
      const card = (event.target as Element).closest?.<HTMLElement>(
        '.card, .record, .accordion-item:not(.service .accordion-item)',
      );
      if (!card) return;
      const box = card.getBoundingClientRect();
      card.style.setProperty('--x', `${event.clientX - box.left}px`);
      card.style.setProperty('--y', `${event.clientY - box.top}px`);
    };
    document.addEventListener('pointermove', move, { passive: true });
    return () => document.removeEventListener('pointermove', move);
  }, []);
}

export function App({ builtDate }: { builtDate: string }) {
  const { pathname } = useLocation();
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  const known = routes.includes(path);

  // The page that arrived as HTML is shown as it is. Later pages ease in.
  const [first] = useState(pathname);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (pathname !== first) setMoved(true);
  }, [pathname, first]);

  useLanguageMenu();
  useSpotlight();

  const loaderCanvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => (loaderCanvas.current ? mountScene(loaderCanvas.current) : undefined), []);

  return (
    <div className={path === '/' || path === '/home2/' ? 'site is-home' : 'site is-page'}>
      {/* Loading screen, styled in styles.css. It stays mounted, so it never replays. */}
      <div className="loader" aria-hidden="true">
        <canvas className="loader-scene" ref={loaderCanvas} aria-hidden="true" />
        <div className="loader-bar" />
      </div>
      <a className="skip-link" href="#main">
        {c.ui.skip}
      </a>
      <header className="site-header">
        <Navbar1 path={known ? path : '/404'} />
      </header>
      <div key={path} className={moved ? 'page-enter' : undefined}>
        <Routes>
          <Route path="/" element={<Home builtDate={builtDate} />} />
          {/* The home page again, with the opening story played every time. */}
          <Route path="/home2/" element={<Home builtDate={builtDate} replay />} />
          {Object.keys(c.pages).map((route) => (
            <Route key={route} path={route} element={<ContentPage path={route} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
      <SmoothScroll />
      <RouteEffects />
    </div>
  );
}
