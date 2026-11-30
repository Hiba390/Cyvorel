// What a browser does between pages, kept when pages change without a reload:
// scroll to the top or to the linked section, restore the position on Back, and move
// focus to the new content.
import { useLenis } from 'lenis/react';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/** Room left above a linked section for the navbar. */
const OFFSET = 80;

export function RouteEffects() {
  const { pathname, hash, key } = useLocation();
  const type = useNavigationType();
  const lenis = useLenis();
  const positions = useRef(new Map<string, number>());
  const current = useRef({ key, pathname });
  const handled = useRef(key);

  useEffect(() => {
    history.scrollRestoration = 'manual';
    const save = () => positions.current.set(current.current.key, scrollY);
    // Reloading the page is left to the browser.
    const release = () => (history.scrollRestoration = 'auto');
    addEventListener('scroll', save, { passive: true });
    addEventListener('pagehide', release);
    return () => {
      removeEventListener('scroll', save);
      removeEventListener('pagehide', release);
    };
  }, []);

  useLayoutEffect(() => {
    if (handled.current === key) return;
    handled.current = key;
    const samePage = current.current.pathname === pathname;
    current.current = { key, pathname };

    const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    const saved = type === 'POP' ? positions.current.get(key) : undefined;
    const margin = target ? parseFloat(getComputedStyle(target).scrollMarginTop) || OFFSET : 0;
    const top = saved ?? (target ? target.getBoundingClientRect().top + scrollY - margin : 0);

    if (!samePage) {
      document.getElementById('main')?.focus({ preventScroll: true });
    }
    if (lenis) {
      lenis.resize();
      lenis.scrollTo(top, { immediate: !samePage, force: true });
    } else {
      scrollTo({ top, behavior: 'instant' });
    }
  }, [key, pathname, hash, type, lenis]);

  return null;
}
