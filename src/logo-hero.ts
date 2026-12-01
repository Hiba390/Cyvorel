// The hero artwork: the Cyvorel "Cy" mark drawn with many small file icons that
// stream along its strokes in an endless loop. On scroll they fall, top first, and
// line up into the numbers 1 to 5, one for each solution area.
// The shape is read from src/fallback.svg, so the 3D and fallback versions match.
import {
  CanvasTexture,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  PlaneGeometry,
  SRGBColorSpace,
  Color,
} from 'three';
import logo from './fallback.svg?raw';
import type { Theme } from './theme.ts';

const VIEW_W = 439.27;
const VIEW_H = 386.76;
const SIZE = 128;
/** How often each icon appears. Dark icons dominate so the mark stays readable. */
const MIX = [0, 0, 0, 0, 1, 1, 2, 3, 3, 4, 5, 6, 6];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Icons ----------

type Draw = (ctx: CanvasRenderingContext2D) => void;

const sheet = (ctx: CanvasRenderingContext2D, x: number, y: number, fill: string, edge: string) => {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 60, y);
  ctx.lineTo(x + 84, y + 24);
  ctx.lineTo(x + 84, y + 108);
  ctx.lineTo(x, y + 108);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = edge;
  ctx.stroke();
  // Folded corner.
  ctx.beginPath();
  ctx.moveTo(x + 60, y);
  ctx.lineTo(x + 60, y + 24);
  ctx.lineTo(x + 84, y + 24);
  ctx.stroke();
};

const lines = (ctx: CanvasRenderingContext2D, color: string, rows: [number, number, number][]) => {
  ctx.fillStyle = color;
  for (const [x, y, w] of rows) ctx.fillRect(x, y, w, 8);
};

function icons(theme: Theme): Draw[] {
  const soft = `#${new Color(theme.ink).lerp(new Color(theme.bg), 0.22).getHexString()}`;
  return [
    // Text document.
    (ctx) => {
      sheet(ctx, 22, 10, theme.ink, theme.ink);
      lines(ctx, theme.bg, [
        [38, 52, 52],
        [38, 70, 52],
        [38, 88, 34],
      ]);
    },
    // Reviewed document with a check mark.
    (ctx) => {
      sheet(ctx, 22, 10, theme.brand, theme.brand);
      ctx.beginPath();
      ctx.moveTo(42, 72);
      ctx.lineTo(58, 88);
      ctx.lineTo(88, 54);
      ctx.lineWidth = 11;
      ctx.strokeStyle = theme.bg;
      ctx.stroke();
    },
    // Light document.
    (ctx) => {
      sheet(ctx, 22, 10, theme.bg, theme.ink);
      lines(ctx, theme.ink, [
        [38, 52, 52],
        [38, 70, 40],
        [38, 88, 52],
      ]);
    },
    // Spreadsheet.
    (ctx) => {
      sheet(ctx, 22, 10, theme.brandDark, theme.brandDark);
      ctx.strokeStyle = theme.bg;
      ctx.lineWidth = 5;
      ctx.strokeRect(38, 48, 52, 54);
      ctx.beginPath();
      for (const y of [66, 84]) {
        ctx.moveTo(38, y);
        ctx.lineTo(90, y);
      }
      ctx.moveTo(60, 48);
      ctx.lineTo(60, 102);
      ctx.stroke();
    },
    // Report with a chart.
    (ctx) => {
      sheet(ctx, 22, 10, theme.brandTint, theme.brand);
      ctx.fillStyle = theme.brand;
      ctx.fillRect(40, 78, 12, 24);
      ctx.fillRect(58, 60, 12, 42);
      ctx.fillRect(76, 46, 12, 56);
    },
    // Folder.
    (ctx) => {
      ctx.fillStyle = soft;
      ctx.beginPath();
      ctx.roundRect(10, 24, 48, 24, 8);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(10, 36, 108, 72, 8);
      ctx.fill();
      lines(ctx, theme.bg, [[24, 52, 80]]);
    },
    // A cluster of records.
    (ctx) => {
      for (const [x, y, fill] of [
        [36, 4, soft],
        [24, 12, theme.bg],
        [12, 20, theme.ink],
      ] as const) {
        sheet(ctx, x, y, fill, theme.ink);
      }
      lines(ctx, theme.bg, [
        [28, 62, 50],
        [28, 80, 50],
      ]);
    },
  ];
}

function texture(draw: Draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  draw(canvas.getContext('2d')!);
  const result = new CanvasTexture(canvas);
  result.colorSpace = SRGBColorSpace;
  return result;
}

// ---------- Strokes ----------

type Point = readonly [number, number];

/**
 * Rough centre lines of the mark in viewBox units, in the direction of travel.
 * The exact centre and width are measured from the shape itself.
 */
const STROKES: Point[][] = [
  // The C.
  [
    [228, 37], [200, 20], [165, 11], [137, 10], [104, 18], [72, 37], [44, 70], [27, 108],
    [22, 161], [27, 207], [46, 252], [74, 286], [105, 305], [138, 313], [170, 309],
    [200, 300], [221, 289],
  ],
  // The body and tail of the y.
  [
    [176, 69], [205, 74], [232, 88], [252, 112], [268, 146], [283, 188], [298, 232],
    [312, 270], [316, 298], [308, 327], [288, 353], [256, 368], [205, 371], [140, 371],
    [64, 371],
  ],
  // The arm of the y.
  [[423, 22], [398, 88], [374, 150], [355, 214]],
  // The short inner stroke.
  [[230, 233], [214, 243], [194, 251], [168, 255]],
];

/** Entries in each stroke's lookup table. */
const STEPS = 240;
/** How fast records travel, in record spacings per second. */
const SPEED = 0.85;

/** A smooth curve through the control points. */
function curve(points: Point[], t: number): [number, number] {
  const scaled = t * (points.length - 1);
  const i = Math.min(points.length - 2, Math.floor(scaled));
  const f = scaled - i;
  const at = (k: number) => points[clamp(k, 0, points.length - 1)];
  const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
  const blend = (axis: 0 | 1) =>
    0.5 *
    (2 * b[axis] +
      (c[axis] - a[axis]) * f +
      (2 * a[axis] - 5 * b[axis] + 4 * c[axis] - d[axis]) * f * f +
      (3 * b[axis] - a[axis] - 3 * c[axis] + d[axis]) * f * f * f);
  return [blend(0), blend(1)];
}

/** Tells whether a viewBox position lies inside the logo. */
function logoShape() {
  const w = Math.ceil(VIEW_W);
  const h = Math.ceil(VIEW_H);
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  for (const [element] of logo.matchAll(/<(path|polygon)\b[^>]*class="art-logo"[^>]*>/g)) {
    const path = /\sd="([^"]+)"/.exec(element)?.[1];
    const points = /\spoints="([^"]+)"/.exec(element)?.[1];
    ctx.fill(new Path2D(path ?? `M${points}Z`));
  }
  const alpha = ctx.getImageData(0, 0, w, h).data;
  return (x: number, y: number) =>
    x >= 0 && y >= 0 && x < w && y < h && alpha[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 110;
}

/**
 * Measures one stroke and returns a table spaced by record size, so records sit
 * closer together, and travel more slowly, where the stroke is thin.
 */
function measure(points: Point[], inside: (x: number, y: number) => boolean, small: boolean) {
  const raw = Array.from({ length: STEPS }, (_, i) => {
    const t = i / (STEPS - 1);
    const [x, y] = curve(points, t);
    const [ax, ay] = curve(points, Math.max(0, t - 0.004));
    const [bx, by] = curve(points, Math.min(1, t + 0.004));
    const length = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / length;
    const ny = (bx - ax) / length;
    // Walk out to both edges and move to the middle of the stroke.
    const reach = (sign: number) => {
      let d = 0;
      while (d < 34 && inside(x + nx * sign * (d + 1), y + ny * sign * (d + 1))) d++;
      return d;
    };
    const within = inside(x, y);
    const left = within ? reach(1) : 3;
    const right = within ? reach(-1) : 3;
    const shift = (left - right) / 2;
    return { x: x + nx * shift, y: y + ny * shift, nx, ny, half: (left + right) / 2 };
  });
  // Even out single-pixel jumps.
  const rows = raw.map((row, i) => {
    const near = raw.slice(Math.max(0, i - 4), i + 5);
    const mean = (key: 'x' | 'y' | 'half') => near.reduce((s, r) => s + r[key], 0) / near.length;
    const edge = i < 4 || i > STEPS - 5;
    return { ...row, x: edge ? row.x : mean('x'), y: edge ? row.y : mean('y'), half: mean('half') };
  });

  const size = (half: number) => clamp(half * 0.95, small ? 7 : 5, small ? 24 : 21);
  const phase = [0];
  for (let i = 1; i < rows.length; i++) {
    const step = Math.hypot(rows[i].x - rows[i - 1].x, rows[i].y - rows[i - 1].y);
    phase.push(phase[i - 1] + step / size(rows[i].half));
  }
  const total = phase[phase.length - 1];
  let j = 0;
  const table = Array.from({ length: STEPS }, (_, i) => {
    const target = (i / (STEPS - 1)) * total;
    while (j < rows.length - 2 && phase[j + 1] < target) j++;
    const f = clamp((target - phase[j]) / (phase[j + 1] - phase[j] || 1));
    const a = rows[j];
    const b = rows[j + 1];
    const half = lerp(a.half, b.half, f);
    return {
      // Centred on the mark, with y pointing up.
      x: lerp(a.x, b.x, f) - VIEW_W / 2,
      y: VIEW_H / 2 - lerp(a.y, b.y, f),
      nx: lerp(a.nx, b.nx, f),
      ny: -lerp(a.ny, b.ny, f),
      half,
      size: size(half),
    };
  });
  return { table, total };
}

// ---------- Numbers ----------

/** Size of one digit, in icons. Strokes are three icons thick. */
const COLUMNS = 8;
const ROWS = 13;

/** A filled rectangle of a digit: left, top, width and height, in icons. */
type Block = [number, number, number, number];

const top: Block = [0, 0, 8, 3];
const middle: Block = [0, 5, 8, 3];
const bottom: Block = [0, 10, 8, 3];
const upperLeft: Block = [0, 3, 3, 2];
const upperRight: Block = [5, 3, 3, 2];
const lowerLeft: Block = [0, 8, 3, 2];
const lowerRight: Block = [5, 8, 3, 2];

/** The digits 1 to 5, one for each solution area. */
const DIGITS: Block[][] = [
  // 1: the upright, its flag and its foot.
  [[3, 0, 3, 13], [1, 2, 2, 3], [1, 10, 7, 3]],
  [top, upperRight, middle, lowerLeft, bottom],
  [top, upperRight, [1, 5, 7, 3], lowerRight, bottom],
  [[0, 0, 3, 8], [5, 0, 3, 13], middle],
  [top, upperLeft, middle, lowerRight, bottom],
];

/**
 * Where the icons of each digit sit, measured in icon spacings from its centre. Each
 * square of a digit holds four icons, so one number is a dense cluster of files.
 */
const SLOTS = DIGITS.map((blocks) => {
  // Blocks may overlap, so each place is listed once.
  const places = new Set<number>();
  for (const [left, from, width, height] of blocks) {
    for (let y = from * 2; y < (from + height) * 2; y++) {
      for (let x = left * 2; x < (left + width) * 2; x++) places.add(y * COLUMNS * 2 + x);
    }
  }
  return [...places].map((place) => ({
    dx: ((place % (COLUMNS * 2)) + 0.5) / 2 - COLUMNS / 2,
    dy: ROWS / 2 - (Math.floor(place / (COLUMNS * 2)) + 0.5) / 2,
  }));
});
/** Icons needed to fill the fullest digit. */
const MOST = Math.max(...SLOTS.map((slots) => slots.length));
/** Solid icons make the cleanest digits, so they are given places first. */
const PLACE_ORDER = [0, 1, 3, 6, 4, 2, 5];

/** Spreads records evenly along every stroke. */
function fill(small: boolean) {
  const inside = logoShape();
  const random = seeded(20);
  const strokes = STROKES.map((points) => measure(points, inside, small));
  // Enough records to fill every place in the fullest digit.
  const length = strokes.reduce((sum, stroke) => sum + stroke.total, 0);
  const density = Math.max(small ? 3 : 4.4, (MOST * 1.02) / length);
  const records = strokes.flatMap((stroke) => {
    const count = Math.ceil(stroke.total * density);
    return Array.from({ length: count }, (_, i) => ({
      stroke,
      start: (i + random() * 0.8) / count,
      lane: (random() - 0.5) * 2,
      // A few records stand out, which gives the mark depth.
      scale: (0.7 + random() * 0.55) * (random() > 0.94 ? 1.4 : 1),
      z: (random() - 0.5) * 0.7,
      fromX: (random() - 0.5) * 520,
      fromY: (random() - 0.5) * 360,
      away: random(),
      delay: random() * 0.9,
      variant: MIX[Math.floor(random() * MIX.length)],
      focus: 0,
      /** The record's place in the first digit. */
      slot: { dx: 0, dy: 0, spare: false },
    }));
  });

  // Places are dealt in a shuffled order, so the kinds of icon mix within each digit.
  const order = [...records].sort(
    (a, b) => PLACE_ORDER.indexOf(a.variant) - PLACE_ORDER.indexOf(b.variant),
  );
  const places = SLOTS[0]
    .map((slot) => ({ slot, key: random() }))
    .sort((a, b) => a.key - b.key)
    .map((entry) => entry.slot);
  // Icons left over double up behind the others.
  order.forEach((record, i) => {
    record.slot = { ...places[i % places.length], spare: i >= places.length };
  });
  return records;
}

// ---------- The ring of numbers ----------

/**
 * Where a digit stands on the ring. The five digits share one tilted circle: the one
 * being read is in front, the next waits down to the right and the one before has
 * moved up to the left. `turn` is how far round the ring the digit is, in digits.
 */
function ringPose(turn: number, clusters: HeroFrame['clusters']) {
  // The ring does not wrap: nothing comes before 1 or after 5, so at 1 the 5 is
  // hidden, and at 5 the 1 is hidden.
  const away = turn;
  const angle = (away * Math.PI * 2) / 5;
  const spacing = Math.min(clusters.radius * 1.7, 3.5) / ROWS;
  const near = (1 + Math.cos(angle)) / 2;
  const size = 0.24 + 0.76 * near ** 3;
  return {
    x: clusters.x + Math.sin(angle) * spacing * ROWS * 0.5,
    y: clusters.y - Math.sin(angle) * spacing * ROWS * 0.43,
    z: (Math.cos(angle) - 1) * 0.5,
    spacing: spacing * size,
    /** Icons shrink inside the waiting digits, which makes them look lighter. */
    weight: (0.45 + 0.55 * near ** 4) * clamp((2 - Math.abs(away)) / 0.7),
  };
}

export interface HeroFrame {
  /** Centre of the artwork in world units. */
  x: number;
  y: number;
  /** World units for one logo unit. */
  unit: number;
  /** Camera distance and height. */
  distance: number;
  cameraY: number;
  /** Scroll progress of the whole page, 0 to 1. */
  progress: number;
  /** Seconds since the scene started. */
  intro: number;
  clock: number;
  dt: number;
  pointer: { x: number; y: number } | null;
  /** Where the number stands, in world units. */
  clusters: { x: number; y: number; radius: number };
  /** Which digit is in front, 0 to 4. In between, the ring is turning. */
  roll: number;
}

export function createLogoHero(theme: Theme, small: boolean) {
  const tiles = fill(small);
  const group = new Group();
  const geometry = new PlaneGeometry(1, 1);
  const textures = icons(theme).map(texture);
  const instances = (map: CanvasTexture, count: number) => {
    const mesh = new InstancedMesh(
      geometry,
      new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.02 }),
      count,
    );
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    group.add(mesh);
    return mesh;
  };
  const sets = textures.map((map, variant) => {
    const members = tiles.filter((tile) => tile.variant === variant);
    return { mesh: instances(map, members.length), members };
  });
  // The mark becomes the first digit. The other four have icons of their own.
  const random = seeded(31);
  const others = SLOTS.slice(1).flatMap((slots, i) =>
    slots.map((slot) => ({
      ...slot,
      digit: i + 1,
      variant: MIX[Math.floor(random() * MIX.length)],
    })),
  );
  const ring = textures.map((map, variant) => {
    const members = others.filter((icon) => icon.variant === variant);
    return { mesh: instances(map, members.length), members };
  });
  const dummy = new Object3D();

  function update(frame: HeroFrame) {
    const morph = clamp((frame.progress - 0.03) / 0.39);
    const reach = 62 * frame.unit;
    const { clusters } = frame;
    const poses = SLOTS.map((_, digit) => ringPose(digit - frame.roll, clusters));
    const first = poses[0];
    /** Keeps the projected shape exact although the icons sit at different depths. */
    const depthAt = (z: number) => (frame.distance - z) / frame.distance;
    // The waiting digits appear as the first one finishes forming.
    const arrived = smooth(0.7, 1, morph);
    for (const { mesh, members } of ring) {
      (mesh.material as MeshBasicMaterial).opacity = arrived;
      mesh.visible = arrived > 0.001;
      members.forEach((icon, i) => {
        const pose = poses[icon.digit];
        const depth = depthAt(pose.z);
        const x = pose.x + icon.dx * pose.spacing;
        const y = pose.y + icon.dy * pose.spacing;
        dummy.position.set(x * depth, frame.cameraY + (y - frame.cameraY) * depth, pose.z);
        dummy.scale.setScalar(pose.spacing * 0.74 * pose.weight * arrived * depth);
        dummy.rotation.z = 0;
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }

    for (const { mesh, members } of sets) {
      members.forEach((tile, i) => {
        // Where the record is on its stroke now. It wraps around at the end.
        const along = (tile.start + (frame.clock * SPEED) / tile.stroke.total) % 1;
        const position = along * (STEPS - 1);
        const index = Math.min(STEPS - 2, Math.floor(position));
        const f = position - index;
        const a = tile.stroke.table[index];
        const b = tile.stroke.table[index + 1];
        const size = lerp(a.size, b.size, f) * tile.scale;
        const offset = tile.lane * Math.max(0, lerp(a.half, b.half, f) - size * 0.3);
        const x = lerp(a.x, b.x, f) + lerp(a.nx, b.nx, f) * offset;
        const y = lerp(a.y, b.y, f) + lerp(a.ny, b.ny, f) * offset;
        // Records grow in at the start of a stroke and shrink away at its end.
        const ends = smooth(0, 0.035, along) * (1 - smooth(0.965, 1, along));

        const t = clamp((frame.intro - tile.delay) / 1.1);
        const arrive = 1 - (1 - t) ** 3;
        const baseX = frame.x + (x + tile.fromX * (1 - arrive)) * frame.unit;
        const baseY = frame.y + (y + tile.fromY * (1 - arrive)) * frame.unit;

        // Records near the pointer come forward and grow.
        let near = 0;
        if (frame.pointer) {
          const d = Math.hypot(frame.pointer.x - baseX, frame.pointer.y - baseY);
          near = clamp(1 - d / reach) ** 2;
        }
        tile.focus += (near - tile.focus) * Math.min(1, frame.dt * 8);

        // Records leave from the top of the mark first, so the change runs downwards.
        const order = clamp(0.5 - y / VIEW_H);
        const turn = smooth(0, 1, clamp((morph - order * 0.45 - tile.away * 0.08) / 0.47));

        // Their place in the first digit, which travels round the ring with the rest.
        const slot = tile.slot;
        const toX = first.x + slot.dx * first.spacing;
        const toY = first.y + slot.dy * first.spacing;
        const toZ = first.z - (slot.spare ? 0.02 : 0);
        const digitSize = first.spacing * 0.74 * first.weight;

        // In between, they dip downwards and fan out like falling paper.
        const arc = Math.sin(Math.PI * turn);
        const px = lerp(baseX, toX, turn) + arc * tile.lane * 1.3;
        const py = lerp(baseY, toY, turn) - arc * (1.1 + tile.away * 1.6);

        // All digits finish on one flat plane.
        const z = (tile.z + tile.focus * 0.8) * (1 - turn) + toZ * turn + arc * tile.away * 1.5;
        // Keep the projected shape exact although the records sit at different depths.
        const depth = (frame.distance - z) / frame.distance;
        dummy.position.set(px * depth, frame.cameraY + (py - frame.cameraY) * depth, z);
        const logoSize = size * 1.45 * ends * frame.unit * (1 + tile.focus * 1.3);
        dummy.scale.setScalar(lerp(logoSize, digitSize, turn) * depth * (0.3 + 0.7 * arrive));
        dummy.rotation.z = arc * tile.lane * 0.7;
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  return {
    group,
    update,
    dispose() {
      textures.forEach((t) => t.dispose());
    },
  };
}
