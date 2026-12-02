// The files behind the story on /home2/. The same records stay on screen from start to
// finish and regroup for each chapter, so the story never restarts. Plain 2D canvas.

export interface StoryFiles {
  /** Where the visitor is: 0 is the opening, 8 the last chapter. Fractions are in between. */
  seek(position: number): void;
  /** Holds the files where they are. A change of chapter still finishes. */
  pause(paused: boolean): void;
  dispose(): void;
}

/** Five loose groups, one for each area of work, as fractions of the art area. */
export const CLUSTERS: [number, number][] = [
  [0.2, 0.18],
  [0.76, 0.14],
  [0.5, 0.48],
  [0.18, 0.76],
  [0.8, 0.72],
];

/** The five areas around the platform, on a circle. Fractions of the art area. */
export const ORBIT: [number, number][] = [0, 1, 2, 3, 4].map((i) => {
  const angle = -Math.PI / 2 + (i * Math.PI * 2) / 5;
  return [0.5 + Math.cos(angle) * 0.37, 0.52 + Math.sin(angle) * 0.38];
});

/** Centre lines of the Cy mark, in a 439 by 387 box. */
const MARK: [number, number][][] = [
  [[228, 37], [200, 20], [165, 11], [137, 10], [104, 18], [72, 37], [44, 70], [27, 108], [22, 161], [27, 207], [46, 252], [74, 286], [105, 305], [138, 313], [170, 309], [200, 300], [221, 289]],
  [[176, 69], [205, 74], [232, 88], [252, 112], [268, 146], [283, 188], [298, 232], [312, 270], [316, 298], [308, 327], [288, 353], [256, 368], [205, 371], [140, 371], [64, 371]],
  [[423, 22], [398, 88], [374, 150], [355, 214]],
  [[230, 233], [214, 243], [194, 251], [168, 255]],
];

interface File {
  a: number;
  b: number;
  c: number;
  phase: number;
  depth: number;
  group: number;
  icon: number;
}


interface Pose {
  x: number;
  y: number;
  size: number;
  alpha: number;
  turn: number;
  drift: number;
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * t * (3 - 2 * t);

/** A repeatable value between 0 and 1. */
const noise = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** A point a given share of the way along the whole mark. */
function onMark(share: number): [number, number] {
  const segments = MARK.flatMap((line) => line.slice(1).map((to, i) => ({ from: line[i], to })));
  const lengths = segments.map(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]));
  let rest = share * lengths.reduce((sum, n) => sum + n, 0);
  for (let i = 0; i < segments.length; i++) {
    if (rest <= lengths[i]) {
      const { from, to } = segments[i];
      const t = rest / lengths[i];
      return [mix(from[0], to[0], t), mix(from[1], to[1], t)];
    }
    rest -= lengths[i];
  }
  return MARK[0][0];
}

/** Draws the six kinds of record, in the theme's colours. */
function sprites(soften: boolean): HTMLCanvasElement[] {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string) => style.getPropertyValue(name).trim();
  const ink = read('--ink');
  const bg = read('--bg');
  const brand = read('--brand');
  const tint = read('--brand-tint');

  return [0, 1, 2, 3, 4, 5].map((kind) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    if (soften) ctx.filter = 'blur(4px)';
    const fill = [ink, brand, bg, brand, tint, ink][kind];
    const edge = [ink, brand, ink, brand, brand, ink][kind];
    const mark = [bg, bg, ink, bg, brand, bg][kind];
    ctx.beginPath();
    ctx.moveTo(24, 12);
    ctx.lineTo(82, 12);
    ctx.lineTo(106, 36);
    ctx.lineTo(106, 116);
    ctx.lineTo(24, 116);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.strokeStyle = edge;
    ctx.lineWidth = 5;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = ctx.strokeStyle = mark;
    if (kind === 1) {
      // Reviewed.
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(44, 74);
      ctx.lineTo(60, 90);
      ctx.lineTo(90, 56);
      ctx.stroke();
    } else if (kind === 3) {
      // A table.
      ctx.strokeRect(40, 50, 50, 52);
      ctx.strokeRect(40, 68, 50, 17);
      ctx.strokeRect(62, 50, 1, 52);
    } else if (kind === 4) {
      // A chart.
      ctx.fillRect(40, 80, 12, 22);
      ctx.fillRect(58, 62, 12, 40);
      ctx.fillRect(76, 48, 12, 54);
    } else {
      for (const [y, w] of [
        [52, 50],
        [70, kind === 5 ? 32 : 50],
        [88, 34],
      ]) {
        ctx.fillRect(40, y, w, 8);
      }
    }
    return canvas;
  });
}

/** Where one file sits in one chapter. */
function pose(chapter: number, file: File, i: number, count: number, stage: Box, art: Box, time: number): Pose {
  const { a, b, c, depth, group } = file;
  const at = (fx: number, fy: number) => [art.x + fx * art.w, art.y + fy * art.h] as const;
  const unit = Math.max(0.65, Math.min(1.15, stage.w / 1300));
  const base = mix(14, 46, depth * depth) * unit;
  const tilt = (c - 0.5) * 0.9;

  switch (chapter) {
    // The opening and the problem: first everywhere, then in separate heaps.
    case 0:
      return { x: a * stage.w, y: b * stage.h, size: base, alpha: 0.25 + depth * 0.65, turn: tilt, drift: 34 };
    case 1: {
      const [cx, cy] = at(...CLUSTERS[group]);
      const radius = Math.sqrt(b) * Math.min(art.w, art.h) * 0.14;
      const angle = a * Math.PI * 2;
      return { x: cx + Math.cos(angle) * radius * 1.25, y: cy + Math.sin(angle) * radius, size: base * 0.85, alpha: 0.35 + depth * 0.6, turn: tilt, drift: 13 };
    }
    // Five streams run into one workspace in the middle.
    case 2: {
      const from = [[0, 0], [1, 0], [1.04, 0.6], [0.5, 1.04], [-0.04, 0.62]][group];
      const t = (a + time * 0.045) % 1;
      const u = t * 0.78;
      const bend = Math.sin(u * Math.PI) * 0.1;
      const [x, y] = at(mix(from[0], 0.5, u) + (group % 2 ? bend : -bend) + (b - 0.5) * 0.05 * (1 - t), mix(from[1], 0.5, u) + (c - 0.5) * 0.05 * (1 - t));
      return { x, y, size: base * mix(0.95, 0.45, t), alpha: Math.min(1, t * 5, (1 - t) * 4) * 0.9, turn: tilt * (1 - t), drift: 3 };
    }
    // A quiet ring around the record being reviewed.
    case 3: {
      const angle = a * Math.PI * 2 + time * 0.025;
      const [x, y] = at(0.5 + Math.cos(angle) * (0.55 + b * 0.12), 0.5 + Math.sin(angle) * (0.52 + b * 0.1));
      return { x, y, size: base * 0.65, alpha: 0.28, turn: tilt, drift: 8 };
    }
    // Work moves along from the agent, past a person, to a decision.
    case 4: {
      const t = (a + time * 0.035) % 1;
      const [x, y] = at(t, 0.9 + (b - 0.5) * 0.13);
      return { x, y, size: base * 0.55, alpha: i % 2 ? 0 : Math.min(0.65, t * 4, (1 - t) * 4), turn: 0, drift: 2 };
    }
    // Everything is in order above and below the one action.
    case 5: {
      const columns = Math.ceil(count / 4);
      const row = [-0.04, 0.06, 0.94, 1.04][i % 4];
      const [x, y] = at(Math.floor(i / 4) / (columns - 1), row);
      return { x, y, size: 17 * unit, alpha: 0.3, turn: 0, drift: 0 };
    }
    // Five connected areas around the platform.
    case 6: {
      // Most files gather at their area, the rest travel along the line to the middle.
      const travelling = i % 4 === 0;
      const t = (a + time * 0.06) % 1;
      const [ox, oy] = ORBIT[group];
      const angle = b * Math.PI * 2 + time * 0.12;
      const [x, y] = travelling
        ? at(mix(ox, 0.5, t), mix(oy, 0.52, t))
        : at(ox + Math.cos(angle) * (0.07 + c * 0.05), oy + Math.sin(angle) * (0.075 + c * 0.05));
      return { x, y, size: base * (travelling ? 0.4 : 0.55), alpha: travelling ? 0.7 : 0.55, turn: tilt * 0.4, drift: 3 };
    }
    // The workflow runs beside the people who advise on it.
    case 7: {
      const t = (a + time * 0.04) % 1;
      const [x, y] = at(0.06 + (b - 0.5) * 0.11, t);
      return { x, y, size: base * 0.6, alpha: Math.min(0.85, t * 6, (1 - t) * 6), turn: 0, drift: 3 };
    }
    // The records settle into the mark.
    default: {
      const scale = Math.min(art.w / 460, art.h / 400);
      const [mx, my] = onMark(i / count);
      return {
        x: art.x + art.w / 2 + (mx - 220 + (b - 0.5) * 17) * scale,
        y: art.y + art.h / 2 + (my - 190 + (c - 0.5) * 17) * scale,
        size: mix(19, 31, depth) * scale,
        alpha: 0.96,
        turn: tilt * 0.25,
        drift: 1.5,
      };
    }
  }
}

export const LAST_CHAPTER = 8;

/**
 * One camera angle: zoom, pan right and down (shares of the art area), roll, and the tilt
 * and turn of the panel, in degrees.
 */
type Angle = [zoom: number, x: number, y: number, roll: number, tilt: number, turn: number];

/** For each chapter, where the camera starts and where it travels to. */
const SHOTS: [Angle, Angle][] = [
  [[1, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0]],
  // Wide on the heaps, pulling back.
  [[1.14, 0, 0, -3, 0, 0], [0.98, 0, 0, 0.5, 0, 0]],
  // Pushing in on the workspace.
  [[0.8, 0, 0, 5, 0, 0], [1.08, 0, 0, 0, 0, 0]],
  // From low down, rising to the record.
  [[0.88, 0, 0.04, 0, 28, 0], [1.03, 0, 0, 0, 3, 0]],
  // Travelling past, agent to person.
  [[1.04, 0.08, 0, 0, 0, -32], [1, -0.02, 0, 0, 0, -4]],
  // Closing in on the one action.
  [[0.74, 0, 0, -6, 0, 0], [1.09, 0, 0, -1, 0, 0]],
  // Circling the five areas.
  [[0.78, 0, 0, -16, 0, 0], [1.02, 0, 0, 3, 0, 0]],
  // From the other side, to the advisers.
  [[1.02, -0.08, 0, 0, 0, 30], [1, 0.01, 0, 0, 0, 4]],
  // The reveal: back out to the whole mark.
  [[1.16, 0, 0, 4, 0, 0], [0.98, 0, 0, 0, 0, 0]],
];
/** Seconds a camera move takes. */
const TRAVEL = 5.5;

/** Draws into `canvas`; `area` marks the part of the stage that the chapters' art uses. */
export function createStoryFiles(canvas: HTMLCanvasElement, area: HTMLElement): StoryFiles {
  // The same camera moves the HTML panel, through custom properties on the story.
  const set = area.parentElement!.style;
  const camera: Angle = [...SHOTS[1][0]];
  let cut = 0;
  const ctx = canvas.getContext('2d')!;
  const count = canvas.clientWidth < 700 ? 110 : 190;
  const files: File[] = Array.from({ length: count }, (_, i) => ({
    a: noise(i),
    b: noise(i + 0.31),
    c: noise(i + 0.62),
    phase: noise(i + 0.87) * Math.PI * 2,
    depth: noise(i + 0.13),
    group: i % 5,
    icon: Math.floor(noise(i + 0.47) * 6),
  }));
  let sharp = sprites(false);
  let soft = sprites(true);
  const stage: Box = { x: 0, y: 0, w: 1, h: 1 };
  const art: Box = { x: 0, y: 0, w: 1, h: 1 };
  let target = 0;
  let position = 0;
  let frame = 0;
  let visible = true;
  /** Seconds of movement so far. It stands still while paused. */
  let time = 0;
  let before = 0;
  let paused = false;

  const measure = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const own = canvas.getBoundingClientRect();
    // Measured from layout, so a moving camera does not change the result.
    const inner = {
      left: own.left + area.offsetLeft,
      top: own.top + area.offsetTop,
      width: area.offsetWidth,
      height: area.offsetHeight,
    };
    stage.w = own.width;
    stage.h = own.height;
    Object.assign(art, { x: inner.left - own.left, y: inner.top - own.top, w: inner.width, h: inner.height });
    canvas.width = Math.round(own.width * ratio);
    canvas.height = Math.round(own.height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const draw = (now: number) => {
    frame = requestAnimationFrame(draw);
    if (!visible) return;
    if (!paused && before) time += Math.min(0.1, (now - before) / 1000);
    before = now;
    // The files follow the scroll gently.
    position += (target - position) * 0.045;
    const from = Math.min(LAST_CHAPTER, Math.floor(position));
    const to = Math.min(LAST_CHAPTER, from + 1);
    // Each arrangement holds for a moment before it changes.
    const t = ease(clamp((position - from - 0.18) / 0.64));
    ctx.clearRect(0, 0, stage.w, stage.h);
    // The camera travels towards the current shot, and swings wide between chapters.
    const [start, end] = SHOTS[target];
    const along = ease(clamp((time - cut) / TRAVEL));
    for (let k = 0; k < camera.length; k++) {
      camera[k] += (mix(start[k], end[k], along) - camera[k]) * 0.055;
    }
    const [zoom, panX, panY, roll, tilt, turn] = camera;
    const swing = 1 - 0.12 * Math.sin(Math.PI * clamp(position - from));
    set.setProperty('--cam-zoom', String(zoom * swing));
    set.setProperty('--cam-x', `${panX * art.w}px`);
    set.setProperty('--cam-y', `${panY * art.h}px`);
    set.setProperty('--cam-roll', `${roll}deg`);
    set.setProperty('--cam-tilt', `${tilt}deg`);
    set.setProperty('--cam-turn', `${turn}deg`);
    const middleX = art.x + art.w / 2;
    const middleY = art.y + art.h / 2;
    const turned = (roll * Math.PI) / 180;
    files.forEach((file, i) => {
      const one = pose(from, file, i, count, stage, art, time);
      const two = pose(to, file, i, count, stage, art, time);
      // Files leave one after another, not all at once.
      const own = ease(clamp(t * 1.35 - file.c * 0.35));
      const drift = mix(one.drift, two.drift, own);
      const x = mix(one.x, two.x, own) + Math.sin(time * (0.16 + file.a * 0.2) + file.phase) * drift;
      const y = mix(one.y, two.y, own) + Math.cos(time * (0.13 + file.b * 0.18) + file.phase * 1.7) * drift;
      const size = mix(one.size, two.size, own);
      const alpha = mix(one.alpha, two.alpha, own);
      if (alpha <= 0.01) return;
      // Far files are out of focus until the story brings them forward.
      const far = file.depth < 0.34 && position < 1.6;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Near files move further than far ones, which gives the move its depth.
      const near = 0.45 + file.depth * 1.1;
      const dx = (x - middleX) * zoom * swing;
      const dy = (y - middleY) * zoom * swing;
      ctx.translate(
        middleX + dx * Math.cos(turned) - dy * Math.sin(turned) + panX * art.w * near,
        middleY + dx * Math.sin(turned) + dy * Math.cos(turned) + panY * art.h * near,
      );
      ctx.rotate(turned);
      ctx.scale(zoom, zoom);
      ctx.rotate(mix(one.turn, two.turn, own) + Math.sin(time * 0.2 + file.phase) * drift * 0.004);
      ctx.drawImage((far ? soft : sharp)[file.icon], -size / 2, -size / 2, size, size);
      ctx.restore();
    });
  };

  const sized = new ResizeObserver(measure);
  sized.observe(canvas);
  sized.observe(area);
  const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  seen.observe(canvas);
  const themed = new MutationObserver(() => {
    sharp = sprites(false);
    soft = sprites(true);
  });
  themed.observe(document.documentElement, { attributeFilter: ['data-theme'] });
  measure();
  frame = requestAnimationFrame(draw);

  return {
    seek(next) {
      target = next;
      cut = time;
    },
    pause(next) {
      paused = next;
    },
    dispose() {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      themed.disconnect();
    },
  };
}
