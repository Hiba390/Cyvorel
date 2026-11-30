// Smooth wheel scrolling with Lenis. Touch scrolling stays native, and the page still
// scrolls through the browser, so ScrollTrigger needs no extra wiring.
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import { useEffect, useState } from 'react';

export function SmoothScroll() {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setEnabled(!reduced.matches);
    update();
    reduced.addEventListener('change', update);
    return () => reduced.removeEventListener('change', update);
  }, []);

  return enabled ? (
    <ReactLenis
      root
      options={{
        autoRaf: true,
        // Menus that scroll on their own keep native scrolling.
        prevent: (node) => node.matches('.mobile-panel, .language ul'),
      }}
    />
  ) : null;
}
