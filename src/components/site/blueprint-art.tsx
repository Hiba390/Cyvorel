/**
 * Decorative generative art components for the blueprint redesign.
 * All elements are aria-hidden and purely visual.
 */
import { useEffect, useRef } from 'react';

/** ~120 vertical 1px lines of varied height rising from a shared baseline. */
export function SpectrumBars() {
  const count = 120;
  const W = 300;
  const H = 160;
  const bars: { x: number; h: number }[] = [];
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const noise =
      Math.sin(t * 11.3) * 0.35 +
      Math.sin(t * 23.7 + 1.1) * 0.25 +
      Math.sin(t * 5.1 + 2.3) * 0.2 +
      Math.sin(t * 41.0 + 0.7) * 0.1 +
      0.5;
    bars.push({ x: (i / count) * W, h: Math.max(2, noise * H) });
  }
  return (
    <svg
      className="bp-art bp-spectrum"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax meet"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeWidth="1">
        {bars.map((b, i) => (
          <line key={i} x1={b.x} y1={H} x2={b.x} y2={H - b.h} />
        ))}
      </g>
      {/* Corner brackets */}
      <g stroke="currentColor" strokeWidth="1" fill="none">
        <path d="M12 4 L4 4 L4 12" />
        <path d={`M${W - 12} 4 L${W - 4} 4 L${W - 4} 12`} />
        <path d={`M12 ${H - 4} L4 ${H - 4} L4 ${H - 12}`} />
        <path d={`M${W - 12} ${H - 4} L${W - 4} ${H - 4} L${W - 4} ${H - 12}`} />
      </g>
    </svg>
  );
}

/** 6–8 phase-shifted 1px sine curves with a ruler-tick scale beneath. */
export function SineWaves() {
  const W = 300;
  const H = 140;
  const waves = 7;
  const paths: string[] = [];
  for (let w = 0; w < waves; w++) {
    const phase = (w / waves) * Math.PI * 2;
    const amp = 20 + w * 4;
    const cy = H / 2;
    const pts: string[] = [];
    for (let x = 0; x <= W; x += 2) {
      const y = cy + Math.sin((x / W) * Math.PI * 4 + phase) * amp * 0.5;
      pts.push(`${x === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    paths.push(pts.join(' '));
  }
  // Ruler ticks
  const ticks: { x: number; h: number }[] = [];
  for (let x = 0; x <= W; x += 4) {
    const big = x % 40 === 0;
    const mid = x % 20 === 0;
    ticks.push({ x, h: big ? 10 : mid ? 7 : 4 });
  }
  return (
    <svg
      className="bp-art bp-sine"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeWidth="1" fill="none" opacity="0.7">
        {paths.map((d, i) => (
          <path key={i} d={d} opacity={(0.4 + (i / waves) * 0.6).toFixed(2)} />
        ))}
      </g>
      <g stroke="currentColor" strokeWidth="1">
        {ticks.map((t, i) => (
          <line key={i} x1={t.x} y1={H} x2={t.x} y2={H - t.h} />
        ))}
      </g>
      {/* baseline */}
      <line x1="0" y1={H} x2={W} y2={H} stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

/** Irregular thick (~6px) horizontal dashes on two or three baselines. */
export function BarcodeLines() {
  const W = 240;
  const H = 80;
  const rows = [20, 40, 60];
  // Deterministic pseudo-random dashes
  const dashes: { y: number; x: number; w: number }[] = [];
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) & 0xffffffff;
    return ((seed >>> 0) / 0xffffffff);
  };
  for (const y of rows) {
    let x = 0;
    while (x < W) {
      const w = 4 + rand() * 28;
      const gap = 2 + rand() * 10;
      if (x + w <= W) dashes.push({ y, x, w });
      x += w + gap;
    }
  }
  return (
    <svg
      className="bp-art bp-barcode"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
      focusable="false"
    >
      <g stroke="currentColor" strokeWidth="6" strokeLinecap="square">
        {dashes.map((d, i) => (
          <line key={i} x1={d.x} y1={d.y} x2={d.x + d.w} y2={d.y} />
        ))}
      </g>
    </svg>
  );
}

/** Ordered-dither halftone canvas, rendered at devicePixelRatio, ResizeObserver-aware. */
export function HalftoneCanvas({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    // Bayer 4x4 matrix (0–15)
    const bayer = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      canvas.width = W * dpr;
      canvas.height = H * dpr;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, W, H);

      const pitch = 4; // dot grid pitch
      const dotR = 1; // dot radius

      // Density field: a soft diamond gradient
      ctx.fillStyle = 'currentColor';
      for (let y = 0; y < H; y += pitch) {
        for (let x = 0; x < W; x += pitch) {
          // Normalised 0-1 distance from centre
          const nx = (x / W - 0.5) * 2;
          const ny = (y / H - 0.5) * 2;
          // Diamond silhouette
          const dist = Math.abs(nx) + Math.abs(ny);
          // Density: high near centre, fades to edges
          const density = Math.max(0, 1 - dist * 0.85);

          // Bayer threshold
          const bx = Math.floor(x / pitch) % 4;
          const by = Math.floor(y / pitch) % 4;
          const threshold = bayer[by][bx] / 16;

          if (density > threshold) {
            ctx.beginPath();
            ctx.arc(x + pitch / 2, y + pitch / 2, dotR, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  return (
    <canvas
      ref={ref}
      className={`bp-art bp-halftone ${className}`}
      aria-hidden="true"
      style={{ display: 'block', width: '100%', height: '100%' }}
    />
  );
}
