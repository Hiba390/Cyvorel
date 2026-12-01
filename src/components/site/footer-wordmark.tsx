// The footer logo: the name drawn with dots. The dots gather when the footer comes into
// view and move away from the pointer, then rest. It scales with the width of the page.
import { useEffect, useRef } from 'react';

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  size: number;
}

export function FooterWordmark({ word }: { word: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dots: Dot[] = [];
    let ink = '';
    let brand = '';
    let frame = 0;
    let visible = false;
    let gathered = false;
    const pointer = { x: -1e5, y: -1e5 };

    /** Draws the logo off screen, then turns it into one dot for each covered cell. */
    const build = () => {
      const ratio = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      const mask = document.createElement('canvas');
      mask.width = width;
      mask.height = height;
      const m = mask.getContext('2d', { willReadFrequently: true })!;
      const family = getComputedStyle(canvas).fontFamily;
      m.font = `600 100px ${family}`;
      // Room between the letters, so neighbouring strokes stay apart as dots.
      m.letterSpacing = '5px';
      const text = m.measureText(word);
      const ascent = text.actualBoundingBoxAscent;
      const tall = ascent + text.actualBoundingBoxDescent;
      const scale = Math.min((width * 0.96) / text.width, (height * 0.9) / tall);
      m.translate((width - text.width * scale) / 2, (height - tall * scale) / 2);
      m.scale(scale, scale);
      m.fillText(word, 0, ascent);

      const pixels = m.getImageData(0, 0, width, height).data;
      const cell = Math.max(3, Math.min(6, width / 270));
      dots = [];
      for (let y = cell / 2; y < height; y += cell) {
        for (let x = cell / 2; x < width; x += cell) {
          // Coverage of the cell, from nine samples.
          let sum = 0;
          for (let sy = -1; sy <= 1; sy++) {
            for (let sx = -1; sx <= 1; sx++) {
              const px = Math.min(width - 1, Math.max(0, Math.round(x + (sx * cell) / 3)));
              const py = Math.min(height - 1, Math.max(0, Math.round(y + (sy * cell) / 3)));
              sum += pixels[(py * width + px) * 4 + 3];
            }
          }
          const cover = sum / (9 * 255);
          if (cover < 0.12) continue;
          const loose = !still && !gathered;
          dots.push({
            x: loose ? x + (Math.random() - 0.5) * width * 0.5 : x,
            y: loose ? y + (Math.random() - 0.5) * height * 2 : y,
            vx: 0,
            vy: 0,
            homeX: x,
            homeY: y,
            size: Math.sqrt(cover) * cell * 0.54,
          });
        }
      }
      read();
    };

    /** Draws one frame and tells whether any dot is still on its way. */
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const reach = Math.max(60, width * 0.07);
      // A small circle round the pointer. Only the dots inside it take the theme colour.
      const area = Math.max(36, width * 0.045);
      const hovering = pointer.x > -1e4;
      const path = new Path2D();
      const lit = new Path2D();
      let moving = false;
      for (const dot of dots) {
        if (!still) {
          const dx = dot.x - pointer.x;
          const dy = dot.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < reach) {
            const push = (1 - d / reach) * 2.4;
            dot.vx += (dx / (d || 1)) * push;
            dot.vy += (dy / (d || 1)) * push;
          }
          dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.045) * 0.82;
          dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.045) * 0.82;
          dot.x += dot.vx;
          dot.y += dot.vy;
          if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.02) moving = true;
        }
        const inside = hovering && Math.hypot(dot.homeX - pointer.x, dot.homeY - pointer.y) < area;
        const into = inside ? lit : path;
        into.moveTo(dot.x + dot.size, dot.y);
        into.arc(dot.x, dot.y, dot.size, 0, Math.PI * 2);
      }
      ctx.fillStyle = ink;
      ctx.fill(path);
      ctx.fillStyle = brand;
      ctx.fill(lit);
      return moving;
    };

    const loop = () => {
      frame = 0;
      if (visible && draw()) wake();
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(loop);
    };
    function read() {
      const style = getComputedStyle(canvas);
      ink = style.color;
      brand = style.getPropertyValue('--brand').trim();
      wake();
    }

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      wake();
    };
    const leave = () => {
      pointer.x = pointer.y = -1e5;
      wake();
    };
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    const sized = new ResizeObserver(build);
    sized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        wake();
        // Later rebuilds, for example after a resize, keep the logo in place.
        setTimeout(() => (gathered = true), 600);
      }
    });
    seen.observe(canvas);
    const themed = new MutationObserver(read);
    themed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    let alive = true;
    document.fonts?.ready.then(() => alive && build());
    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      themed.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
    };
  }, [word]);

  return <canvas ref={ref} className="footer-wordmark" aria-hidden="true" />;
}
