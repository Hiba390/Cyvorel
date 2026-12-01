// A divider drawn as dithered sea-shore waves: each one washes down the sand, leaves a
// line of foam at its edge, and draws back as it fades. Decorative only.
import { useEffect, useRef } from 'react';

/** Size of one dither pixel in CSS pixels. */
const CELL = 3;
/** 4x4 Bayer matrix, as thresholds between 0 and 1. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

/** Length of each wave's cycle in seconds, and where in it that wave starts. */
const WAVES = [
  { period: 5.2, offset: 0 },
  { period: 6.7, offset: 0.37 },
  { period: 8.3, offset: 0.71 },
];
/** Share of a cycle spent coming in. The rest is spent drawing back. */
const IN = 0.55;

/** A repeatable value between 0 and 1, so every wave reaches a different distance. */
const noise = (n: number) => {
  const x = Math.sin(n * 91.7) * 43758.5453;
  return x - Math.floor(x);
};

export default function ShoreWaves() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let columns = 0;
    let rows = 0;
    let image: ImageData | null = null;
    let colour = [0, 0, 0];
    let frame = 0;
    let last = 0;
    let visible = true;

    const readColour = () => {
      // The canvas turns any CSS colour into #rrggbb.
      ctx.fillStyle = getComputedStyle(canvas).color;
      const hex = String(ctx.fillStyle);
      colour = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    };

    const draw = (now: number) => {
      if (!image) return;
      const t = now / 1000;
      const waves = WAVES.map(({ period, offset }, w) => {
        const time = t / period + offset;
        const count = Math.floor(time);
        const p = time - count;
        const coming = p < IN;
        // Quick up the sand and slowing; then slipping back, gathering speed.
        const travel = coming
          ? 1 - Math.pow(1 - p / IN, 2.4)
          : 1 - Math.pow((p - IN) / (1 - IN), 1.7);
        // It appears as it arrives and fades away as it leaves.
        const strength = coming ? Math.min(1, p / 0.12) : Math.pow(1 - (p - IN) / (1 - IN), 0.8);
        const seed = count * 3 + w;
        return {
          reach: (0.45 + 0.5 * noise(seed)) * travel,
          strength,
          phase: noise(seed + 11) * 6.28,
          drift: t * (0.5 + 0.25 * w),
        };
      });

      const data = image.data;
      data.fill(0);
      const edges = new Float32Array(waves.length);
      for (let x = 0; x < columns; x++) {
        waves.forEach((wave, i) => {
          // A shoreline made of a long swell, a shorter one and fine ripples.
          const bend =
            0.1 * Math.sin(x * 0.021 + wave.phase + wave.drift) +
            0.05 * Math.sin(x * 0.067 - wave.phase * 2 - wave.drift * 1.7) +
            0.018 * Math.sin(x * 0.23 + wave.phase * 3 + wave.drift * 2.6);
          edges[i] = (wave.reach + bend * (0.4 + wave.reach)) * rows;
        });
        for (let y = 0; y < rows; y++) {
          // Calm water along the top, always there.
          let density = Math.max(0, 0.5 - (y / rows) * 2.2);
          for (let i = 0; i < waves.length; i++) {
            const behind = edges[i] - y;
            if (behind < 0) continue;
            // Solid foam at the edge, thinning into the water behind it.
            const foam = behind < 1.6 ? 1 : 0.7 * Math.exp(-behind / (rows * 0.16)) + 0.08;
            density = Math.max(density, foam * waves[i].strength);
          }
          if (density > BAYER[(y & 3) * 4 + (x & 3)]) {
            const at = (y * columns + x) * 4;
            data[at] = colour[0];
            data[at + 1] = colour[1];
            data[at + 2] = colour[2];
            data[at + 3] = 255;
          }
        }
      }
      ctx.putImageData(image, 0, 0);
    };

    // About twenty frames a second suits dithering and keeps the cost low.
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      if (!visible || now - last < 50) return;
      last = now;
      draw(now);
    };

    // With reduced motion there is one still moment, with the waves part way in.
    const redraw = () => draw(still ? 2400 : performance.now());

    const sized = new ResizeObserver(() => {
      columns = canvas.width = Math.max(1, Math.floor(canvas.clientWidth / CELL));
      rows = canvas.height = Math.max(1, Math.floor(canvas.clientHeight / CELL));
      image = ctx.createImageData(columns, rows);
      readColour();
      redraw();
    });
    sized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    seen.observe(canvas);
    const themed = new MutationObserver(() => {
      readColour();
      redraw();
    });
    themed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
    if (!still) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      themed.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="shore-waves" aria-hidden="true" />;
}
