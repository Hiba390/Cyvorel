// Smooth wheel scrolling with Lenis. Touch scrolling stays native, and the page
// still scrolls through the browser, so ScrollTrigger needs no extra wiring.
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export function startSmoothScroll(): () => void {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return () => {};
  const lenis = new Lenis({
    autoRaf: true,
    // Same-page links glide to their target. Focus and the address bar still update.
    anchors: true,
    // Menus that scroll on their own keep native scrolling.
    prevent: (node) => node.matches('.mobile-panel, .language ul'),
  });
  return () => lenis.destroy();
}
