// Eases content in as it is scrolled to. Content is visible in the HTML: only items
// still below the screen when the script starts are held back.
import { useEffect, useRef, type ElementType, type HTMLAttributes } from 'react';

export function Reveal({
  as: Tag = 'div',
  ...props
}: HTMLAttributes<HTMLElement> & { as?: ElementType }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (element.getBoundingClientRect().top < innerHeight * 0.92) return;
    element.dataset.reveal = 'waiting';
    const show = () => {
      element.dataset.reveal = 'shown';
      observer.disconnect();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Also show anything that was jumped past, for example by a link to a section.
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) show();
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    observer.observe(element);
    element.addEventListener('focusin', show, { once: true });
    return () => {
      observer.disconnect();
      element.removeEventListener('focusin', show);
      delete element.dataset.reveal;
    };
  }, []);

  return <Tag ref={ref} {...props} />;
}
