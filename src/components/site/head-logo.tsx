// The mark beside a page title. The flat image is in the built page; on wide screens
// the 3D version replaces it once its code has loaded.
import { useEffect, useState, type ComponentType } from 'react';
import type { MetallicLogoProps } from './metallic-logo.tsx';

export function HeadLogo() {
  const [Logo, setLogo] = useState<ComponentType<MetallicLogoProps> | null>(null);
  const [paint, setPaint] = useState('');

  // Matches the breakpoint in styles.css where the mark is shown.
  useEffect(() => {
    const wide = matchMedia('(min-width: 62rem)');
    let mounted = true;
    const load = () => {
      if (!wide.matches) return;
      import('./metallic-logo.tsx')
        .then((module) => mounted && setLogo(() => module.default))
        .catch(() => {}); // The flat image stays.
    };
    load();
    wide.addEventListener('change', load);
    return () => {
      mounted = false;
      wide.removeEventListener('change', load);
    };
  }, []);

  // The paint is the brand green, which differs between the light and dark themes.
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setPaint(getComputedStyle(root).getPropertyValue('--brand').trim());
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="head-aside head-logo">
      {Logo && paint ? (
        <Logo paint={paint} />
      ) : (
        <img className="head-mark" src="/cyvorel-logo.svg" alt="" width="55" height="48" />
      )}
    </div>
  );
}
