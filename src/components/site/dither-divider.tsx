import { useEffect, useRef } from "react";

type Variant = "aurora-weave" | "rain" | "sea-waves" | "diagonal-sweep" | "pulse-grid";

type Props = {
  /** Fill color of the dither dots */
  color?: string;
  /** Size of one dither pixel in CSS px */
  cell?: number;
  /** Rows of dither pixels (height = rows * cell) */
  rows?: number;
  /** Flip vertical direction */
  flip?: boolean;
  /** Animation style */
  variant?: Variant;
  /** Extra Tailwind classes */
  className?: string;
};

// 4x4 Bayer matrix, normalised to 0..1
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (n) => (n + 0.5) / 16,
);

const hexToABGR = (hex: string): number => {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};

export default function DitherDivider({
  color = "#0a4c41",
  cell = 2,
  rows = 36,
  flip = false,
  variant = "aurora-weave",
  className = "",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const ink = hexToABGR(color);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let img: ImageData;
    let buf: Uint32Array;
    let raf = 0;
    let last = 0;
    let visible = true;

    const resize = () => {
      w = Math.max(1, Math.ceil(canvas.clientWidth / cell));
      canvas.width = w;
      canvas.height = rows;
      img = ctx.createImageData(w, rows);
      buf = new Uint32Array(img.data.buffer);
      draw(performance.now());
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const cy = rows * 0.5;

      for (let y = 0; y < rows; y++) {
        const ny = flip ? rows - 1 - y : y;
        const ramp = 1 - ny / rows;

        for (let x = 0; x < w; x++) {
          let v = 0;

          if (variant === "aurora-weave") {
            // Dual counter-moving sine interference bands with a sweeping scanline
            const a = Math.sin(x * 0.06 + t * 1.8) * 0.5 + 0.5;
            const b = Math.cos(x * 0.09 - t * 1.3 + y * 0.15) * 0.5 + 0.5;
            const scan = Math.exp(-Math.pow((y - cy - Math.sin(t * 1.4) * (cy * 0.5)) / 5, 2));
            v = Math.min(1, 0.2 + a * b * 0.65 + scan * 0.45);
          } else if (variant === "rain") {
            // Lightweight vertical rain streaks
            const colHash = Math.sin(x * 12.9898) * 43758.5453;
            const speed = 12 + (colHash - Math.floor(colHash)) * 14;
            const offset = (colHash * 7) % rows;
            const drop = ((ny - t * speed + offset) % rows + rows) % rows;
            const streak = Math.max(0, 1 - drop / (rows * 0.45));
            v = 0.18 + streak * 0.82;
          } else if (variant === "sea-waves") {
            // Layered horizontal ocean swells
            const swell1 = Math.sin(x * 0.05 + t * 1.4) * 0.25;
            const swell2 = Math.sin(x * 0.11 - t * 1.9 + 1.2) * 0.15;
            const crest = cy + (swell1 + swell2) * rows;
            const distToCrest = Math.abs(ny - crest);
            v = Math.max(0.15, 1 - distToCrest / (rows * 0.55));
          } else if (variant === "diagonal-sweep") {
            // Smooth diagonal interference bands
            const band = Math.sin((x + ny * 1.5) * 0.12 - t * 2.0) * 0.5 + 0.5;
            v = 0.25 + band * 0.75 * (0.5 + ramp * 0.5);
          } else {
            // pulse-grid: breathing diamond interference
            const d = Math.sin(x * 0.14) * Math.cos(ny * 0.22) * Math.sin(t * 1.8);
            v = 0.45 + d * 0.55;
          }

          buf[y * w + x] = v > BAYER[(y & 3) * 4 + (x & 3)] ? ink : 0;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    // ~12fps is plenty for dither and keeps CPU near zero
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || now - last < 83) return;
      last = now;
      draw(now);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    resize();
    if (!reduce) raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [color, cell, rows, flip, variant]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ height: rows * cell }}
      className={`block w-full [image-rendering:pixelated] ${className}`}
    />
  );
}
