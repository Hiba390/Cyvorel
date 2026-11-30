// Seats the card blocks on the background grid. Columns line up through CSS alone; this
// moves each block's top to the next grid line and rounds its cards up to whole squares.
// Without JavaScript the columns still line up and only the rows float.
import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

/** Distance from the top of the page. Unlike a bounding box, it ignores transforms. */
function pageTop(element: HTMLElement) {
  let top = 0;
  for (let node: HTMLElement | null = element; node; node = node.offsetParent as HTMLElement) {
    top += node.offsetTop;
  }
  return top;
}

function snap() {
  const grid = getComputedStyle(document.body, '::before');
  // Blocks start on a visible line. Card heights step in half squares to stay compact,
  // or in quarters for tall cards that must still fit the screen.
  const tile = parseFloat(grid.backgroundSize);
  const start = parseFloat(grid.backgroundPositionY) || 0;
  if (!tile) return;

  // In page order, because moving one block moves everything after it.
  for (const block of document.querySelectorAll<HTMLElement>('[data-snap]')) {
    const alone = block.dataset.snap === 'self';
    const cell = tile / (block.dataset.snap === 'fine' ? 4 : 2);
    const cards = alone
      ? [block]
      : ([...block.children] as HTMLElement[]).filter((el) => !el.matches('.record-anchor'));
    block.style.marginTop = '';
    cards.forEach((card) => (card.style.minHeight = ''));

    let margin = parseFloat(getComputedStyle(block).marginTop) || 0;
    // Neighbouring margins can overlap, so a few passes may be needed.
    for (let pass = 0; pass < 24; pass++) {
      const over = (((pageTop(block) - start) % tile) + tile) % tile;
      if (over < 0.5 || over > tile - 0.5) break;
      margin += tile - over;
      block.style.marginTop = `${margin}px`;
    }

    // A block on its own has both borders; cards in a block share its top border.
    const border = alone ? 1 : 0;
    const heights = cards.map((card) => card.offsetHeight);
    cards.forEach((card, i) => {
      card.style.minHeight = `${Math.ceil((heights[i] - border - 0.5) / cell) * cell + border}px`;
    });
  }
}

export function GridSnap() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    let timer = 0;
    let stopped = false;
    const later = () => {
      clearTimeout(timer);
      timer = window.setTimeout(snap, 150);
    };
    snap();
    // Text changes size when the fonts arrive. A linked section is then found again.
    void document.fonts.ready.then(() => {
      if (stopped) return;
      snap();
      if (location.hash && scrollY > 0) {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
      }
    });
    const observer = new ResizeObserver(later);
    observer.observe(document.body);
    addEventListener('resize', later);
    return () => {
      stopped = true;
      clearTimeout(timer);
      observer.disconnect();
      removeEventListener('resize', later);
    };
  }, [pathname]);

  return null;
}
