// "From scattered records to a clear next step": one continuous, text-free scene.
// A design prototype. Nothing here represents real data.
import {
  AmbientLight,
  Color,
  DirectionalLight,
  DynamicDrawUsage,
  ExtrudeGeometry,
  Fog,
  Group,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Path,
  PlaneGeometry,
  RingGeometry,
  CircleGeometry,
  Scene,
  Shape,
  ShapeGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLogoHero, digitFrame } from './logo-hero.ts';
import { NODE_KINDS, nodeStates } from './loop.ts';
import { readTheme } from './theme.ts';

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  /** Reduced motion: render one composed frame, with no animation or camera travel. */
  still: boolean;
  /** Start with the mark already assembled, as when the colours change. */
  settled?: boolean;
  onLost: () => void;
}

export interface SceneHandle {
  /** `keepContext` leaves the canvas usable for a new scene. */
  dispose(options?: { keepContext?: boolean }): void;
}

const FOV = 35;
const DISTANCE = 12;
const HALF_TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
/** Scroll progress range owned by each `data-scene` block. */
const RANGES: Record<string, [number, number]> = {
  hero: [0, 0.2],
  example: [0.2, 0.4],
  solutions: [0.4, 0.6],
  how: [0.6, 0.85],
  end: [0.85, 1],
};
/** Camera keyframes: progress, distance, height. */
const CAMERA: [number, number, number][] = [
  [0, 12, 0],
  [0.3, 11.4, 0.15],
  [0.5, 12.4, 0],
  [0.72, 12, 0],
  [0.85, 12.2, 0],
  [1, 16, 0],
];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (from: number, to: number, v: number) => {
  const t = clamp((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Small seeded generator, so the composition is the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function roundedRect<T extends Path>(path: T, w: number, h: number, r: number): T {
  const x = -w / 2;
  const y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.quadraticCurveTo(x + w, y, x + w, y + r);
  path.lineTo(x + w, y + h - r);
  path.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  path.lineTo(x + r, y + h);
  path.quadraticCurveTo(x, y + h, x, y + h - r);
  path.lineTo(x, y + r);
  path.quadraticCurveTo(x, y, x + r, y);
  return path;
}

function outlineGeometry(w: number, h: number, r: number, thickness: number, segments: number) {
  const shape = roundedRect(new Shape(), w, h, r);
  shape.holes.push(
    roundedRect(new Path(), w - thickness * 2, h - thickness * 2, Math.max(0.01, r - thickness)),
  );
  return new ShapeGeometry(shape, segments);
}

/** Two short bars that make a card read as a record. */
function barsGeometry(w: number, h: number, depth: number) {
  const bar = (width: number, y: number) =>
    new PlaneGeometry(width, h * 0.07).translate(-w * 0.34 + width / 2, y, depth);
  return mergeGeometries([bar(w * 0.62, h * 0.12), bar(w * 0.42, -h * 0.14)]);
}

interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
}
const pose = (x = 0, y = 0, z = 0, s = 1, rx = 0, ry = 0, rz = 0): Pose => ({
  x,
  y,
  z,
  s,
  rx,
  ry,
  rz,
});
function mix(into: Pose, to: Pose, t: number) {
  if (t <= 0) return;
  into.x = lerp(into.x, to.x, t);
  into.y = lerp(into.y, to.y, t);
  into.z = lerp(into.z, to.z, t);
  into.rx = lerp(into.rx, to.rx, t);
  into.ry = lerp(into.ry, to.ry, t);
  into.rz = lerp(into.rz, to.rz, t);
  into.s = lerp(into.s, to.s, t);
}

export function createScene({ canvas, still, settled, onLost }: SceneOptions): SceneHandle {
  const theme = readTheme();
  const small = matchMedia('(max-width: 61.99rem)').matches;
  const count = small ? 28 : 56;
  const segments = small ? 2 : 5;
  const cleanups: (() => void)[] = [];

  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'default',
  });
  let pixelRatio = Math.min(devicePixelRatio, small ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  // Transparent, so the page background shows through in either theme.
  renderer.setClearColor(new Color(theme.bg), 0);

  const colors = {
    bg: new Color(theme.bg),
    brand: new Color(theme.brand),
    brandDark: new Color(theme.brandDark),
    tint: new Color(theme.brandTint),
    ink: new Color(theme.ink),
    line: new Color(theme.line),
  };
  const blend = (a: Color, b: Color, t: number) => a.clone().lerp(b, t);
  const clusterColors = [
    colors.brand,
    blend(colors.brand, colors.bg, 0.4),
    colors.brandDark,
    blend(colors.ink, colors.bg, 0.5),
    blend(colors.line, colors.ink, 0.15),
  ];
  const edgeGrey = blend(colors.line, colors.ink, 0.08);

  const scene = new Scene();
  const fog = new Fog(colors.bg, DISTANCE + 1, DISTANCE + 12);
  scene.fog = fog;
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const sun = new DirectionalLight(0xffffff, 0.9);
  sun.position.set(3, 5, 6);
  scene.add(new AmbientLight(0xffffff, 2.6), sun);

  // ---------- Record cards (instanced) ----------
  const W = 0.62;
  const H = 0.42;
  const D = 0.03;
  const faceGeometry = new ExtrudeGeometry(roundedRect(new Shape(), W, H, 0.07), {
    depth: D,
    bevelEnabled: false,
    curveSegments: segments,
  });
  const edgeGeometry = outlineGeometry(W, H, 0.07, 0.012, segments).translate(0, 0, D + 0.002);
  const faces = new InstancedMesh(faceGeometry, new MeshStandardMaterial({ roughness: 1 }), count);
  const edges = new InstancedMesh(edgeGeometry, new MeshBasicMaterial(), count);
  const bars = new InstancedMesh(barsGeometry(W, H, D + 0.003), new MeshBasicMaterial(), count);
  for (const mesh of [faces, edges, bars]) {
    mesh.instanceMatrix.setUsage(DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  const random = seeded(7);
  const cards = Array.from({ length: count }, (_, i) => ({
    u: random(),
    v: random(),
    w: random(),
    phase: random() * Math.PI * 2,
    tilt: [random() - 0.5, random() - 0.5, random() - 0.5] as const,
    accent: i === 0,
    cluster: i % 5,
    c: pose(),
    d: pose(),
  }));

  const fading = (color: Color) =>
    new MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false });

  // ---------- Hero: the mark made of file icons ----------
  const hero = createLogoHero(theme, small);
  scene.add(hero.group);
  const art = document.querySelector<HTMLElement>('[data-art]');
  /** The artwork's box in canvas pixels. `top` ignores scrolling. */
  const box = { x: 0, top: 0, width: 0, height: 0, canvasWidth: 1, canvasHeight: 1 };
  /** Seconds of the assembling animation. A still frame shows the finished mark. */
  let intro = still || settled ? 10 : 0;

  // ---------- The number being read ----------
  // A box over its digit, in three blended layers: remove colour, invert, tint green.
  // Phones show the digits faintly behind the cards, so they get none.
  const highlight =
    still || small
      ? []
      : ['grey', 'invert', 'tint'].map((layer) => {
          const element = document.createElement('div');
          element.className = `digit-marker digit-marker-${layer}`;
          element.setAttribute('aria-hidden', 'true');
          return element;
        });
  canvas.after(...highlight);
  cleanups.push(() => highlight.forEach((element) => element.remove()));
  const onScreen = new Vector3();

  function placeHighlight(
    p: number,
    clusters: Parameters<typeof digitFrame>[1],
    perPixel: number,
  ) {
    if (!highlight.length) return;
    const area = state.area;
    // Only while the five numbers stand complete.
    const shown = area < 0 ? 0 : smooth(0.36, 0.41, p) * (1 - smooth(0.57, 0.62, p));
    for (const element of highlight) element.style.opacity = String(shown);
    if (area < 0) return;
    const digit = digitFrame(area, clusters, glow[area]);
    camera.updateMatrixWorld();
    onScreen.set(digit.x, digit.y, 0).project(camera);
    const width = digit.width / perPixel;
    const height = digit.height / perPixel;
    const x = ((onScreen.x + 1) / 2) * box.canvasWidth - width / 2;
    const y = ((1 - onScreen.y) / 2) * box.canvasHeight - height / 2;
    for (const { style } of highlight) {
      style.width = `${width}px`;
      style.height = `${height}px`;
      style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  // ---------- Six-step loop ----------
  const loop = new Group();
  scene.add(loop);
  const track = new Mesh(new TorusGeometry(1, 0.006, 6, 96), fading(colors.line));
  const finalRing = new Mesh(
    new TorusGeometry(1, 0.026, small ? 6 : 12, small ? 72 : 128),
    fading(colors.brand),
  );
  loop.add(track, finalRing);

  const disc = new CircleGeometry(0.25, small ? 24 : 40);
  const rim = new RingGeometry(0.235, 0.265, small ? 24 : 40);
  const checkGeometry = mergeGeometries([
    new PlaneGeometry(0.05, 0.14).rotateZ(Math.PI / 4).translate(-0.07, -0.025, 0),
    new PlaneGeometry(0.05, 0.25).rotateZ(-Math.PI / 4).translate(0.05, 0.015, 0),
  ]);
  const nodes = NODE_KINDS.map(() => {
    const group = new Group();
    const pending = new Group();
    pending.add(new Mesh(disc, fading(colors.bg)), new Mesh(rim, fading(edgeGrey)));
    const agent = new Group();
    agent.add(new Mesh(disc, fading(colors.brand)), new Mesh(rim, fading(colors.brand)));
    const solid = new Group();
    const check = new Mesh(checkGeometry, fading(colors.bg));
    check.position.z = 0.004;
    solid.add(new Mesh(disc, fading(colors.brand)), check);
    group.add(pending, agent, solid);
    loop.add(group);
    return { group, pending, agent, solid, pop: 0, state: 'pending' };
  });
  const marker = new Group();
  marker.add(
    new Mesh(new CircleGeometry(0.09, 24), fading(colors.ink)),
    new Mesh(new RingGeometry(0.35, 0.375, 48), fading(colors.ink)),
  );
  loop.add(marker);

  function setOpacity(object: Object3D, opacity: number) {
    object.visible = opacity > 0.001;
    object.traverse((child) => {
      if (child instanceof Mesh) (child.material as MeshBasicMaterial).opacity = opacity;
    });
  }

  // ---------- Layout ----------
  const view = { focus: 0, radius: 2, halfW: 6, fit: 1 };

  function layout() {
    const width = canvas.clientWidth || innerWidth;
    const height = canvas.clientHeight || innerHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    if (art) {
      const area = art.getBoundingClientRect();
      const origin = canvas.getBoundingClientRect();
      box.x = area.left + area.width / 2 - origin.left;
      box.top = area.top + area.height / 2 + (still ? -origin.top : scrollY);
      box.width = area.width;
      box.height = area.height;
    }
    box.canvasWidth = width;
    box.canvasHeight = height;

    const halfH = DISTANCE * HALF_TAN;
    const halfW = halfH * camera.aspect;
    const wide = width >= 992;
    const wrap = document.querySelector<HTMLElement>('main .wrap');
    const content = wrap?.clientWidth ?? width;
    const toWorld = (px: number) => (px / (height / 2)) * DISTANCE * HALF_TAN;
    view.halfW = halfW;
    // Centre of the open right-hand side.
    // The open side is on the left when the page reads from right to left.
    const side = document.documentElement.dir === 'rtl' ? -1 : 1;
    view.focus = wide ? side * toWorld(content * 0.25) : 0;
    view.radius = wide ? Math.min(2.1, toWorld(content * 0.17)) : Math.min(1.9, halfW * 0.72);
    view.fit = view.radius / 2.1;

    cards.forEach((card) => {
      const { u, v, w, tilt } = card;
      // C: five clusters.
      const angle = Math.PI / 2 - (card.cluster * Math.PI * 2) / 5;
      const reach = view.radius * 0.95;
      const r = Math.sqrt(w) * 0.62 * view.fit;
      card.c = pose(
        view.focus + Math.cos(angle) * reach + Math.cos(u * Math.PI * 2) * r,
        Math.sin(angle) * reach + Math.sin(u * Math.PI * 2) * r,
        (v - 0.5) * 1.1,
        0.5 * view.fit,
        tilt[0] * 0.3,
        tilt[1] * 0.4,
        tilt[2] * 0.35,
      );
      // D: records recede behind the loop.
      card.d = pose(
        view.focus + (u - 0.5) * halfW * 2.4,
        (v - 0.5) * halfH * 3,
        lerp(-8, -5.5, w),
        0.6,
        tilt[0] * 0.4,
        tilt[1] * 0.5,
        tilt[2] * 0.5,
      );
    });
  }

  // ---------- Scroll state ----------
  const state = { target: 0, shown: 0, area: -1, step: 0, shownStep: 0 };
  const glow = [0, 0, 0, 0, 0];
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0, seen: false };
  let clock = 0;
  let frame = 0;
  let last = 0;
  let slowFrames = 0;
  let disposed = false;

  const current = pose();
  const centre = pose();
  const dummy = new Object3D();
  const face = new Color();
  const edge = new Color();
  const bar = new Color();

  function draw(dt: number) {
    const p = state.shown;
    const toClusters = smooth(0.36, 0.45, p);
    const toLoop = smooth(0.56, 0.66, p);
    const toEnd = smooth(0.83, 0.93, p);
    const loopIn = smooth(0.58, 0.66, p);

    for (let k = 0; k < 5; k++) {
      glow[k] = lerp(glow[k], state.area === k ? 1 : 0, still ? 1 : Math.min(1, dt * 7));
    }

    cards.forEach((card, i) => {
      Object.assign(current, card.c);
      mix(current, card.d, toLoop);

      // Very subtle idle drift. The wall holds still.
      const loose = 1;
      current.x += Math.sin(clock * 0.23 + card.phase) * 0.06 * loose;
      current.y += Math.cos(clock * 0.19 + card.phase * 1.7) * 0.07 * loose;
      current.rz += Math.sin(clock * 0.17 + card.phase) * 0.035 * loose;

      const clusterWeight = toClusters * (1 - toLoop);
      if (clusterWeight > 0) current.s *= 1 + glow[card.cluster] * 0.22 * clusterWeight;

      let held = 0;
      if (i === 0) {
        // The one record settles at the centre of the loop.
        Object.assign(centre, pose(view.focus, 0, 0, 2.1 * view.fit));
        mix(current, centre, toLoop);
        mix(current, pose(view.focus, 0, 0, 2.6 * view.fit), toEnd);
        held = toLoop;
      } else {
        current.s *= 1 - toEnd;
      }

      // Cards take over from the file clusters as the loop forms.
      current.s *= smooth(0.57, 0.66, p);

      dummy.position.set(current.x, current.y, current.z);
      dummy.rotation.set(current.rx, current.ry, current.rz);
      dummy.scale.setScalar(current.s);
      dummy.updateMatrix();
      faces.setMatrixAt(i, dummy.matrix);
      edges.setMatrixAt(i, dummy.matrix);
      bars.setMatrixAt(i, dummy.matrix);

      face.copy(colors.bg);
      edge.copy(card.accent ? colors.brand : edgeGrey);
      bar.copy(colors.line);
      if (card.accent) face.copy(colors.tint);
      if (clusterWeight > 0) {
        const tone = clusterColors[card.cluster];
        const strength = glow[card.cluster];
        face.lerp(blend(colors.bg, tone, lerp(0.1, 0.5, strength)), clusterWeight);
        edge.lerp(blend(colors.line, tone, lerp(0.55, 1, strength)), clusterWeight);
        bar.lerp(blend(colors.bg, tone, lerp(0.3, 0.8, strength)), clusterWeight);
      }
      // Fade cards that sit behind text, and cards that recede behind the loop.
      const fade = toLoop * 0.6 * (1 - held);
      face.lerp(colors.bg, fade);
      edge.lerp(colors.bg, fade);
      bar.lerp(colors.bg, fade);
      if (held > 0) {
        face.lerp(colors.tint, held);
        edge.lerp(colors.brand, held);
        bar.lerp(blend(colors.tint, colors.brand, 0.45), held);
      }
      faces.setColorAt(i, face);
      edges.setColorAt(i, edge);
      bars.setColorAt(i, bar);
    });
    for (const mesh of [faces, edges, bars]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }

    // Loop: outlined nodes are agent-prepared, solid nodes are person-approved.
    const states = nodeStates(p < 0.58 ? -1 : state.shownStep);
    const radius = view.radius;
    loop.position.set(view.focus, 0, 0.1);
    track.scale.setScalar(radius);
    setOpacity(track, loopIn * (1 - toEnd));
    const ringRadius = lerp(radius, radius * 0.92, toEnd);
    finalRing.scale.setScalar(ringRadius);
    setOpacity(finalRing, toEnd);
    nodes.forEach((node, i) => {
      if (node.state !== states[i]) {
        node.state = states[i];
        node.pop = still ? 0 : 1;
      }
      node.pop = Math.max(0, node.pop - dt * 3);
      const angle = Math.PI / 2 - (i * Math.PI) / 3;
      node.group.position.set(Math.cos(angle) * ringRadius, Math.sin(angle) * ringRadius, 0.02);
      const scale = view.fit * lerp(0.4, 1, loopIn) * (1 - toEnd) * (1 + node.pop * 0.25);
      node.group.scale.setScalar(Math.max(0.001, scale));
      const alpha = loopIn * (1 - toEnd);
      setOpacity(node.pending, node.state === 'pending' ? alpha : 0);
      setOpacity(node.agent, node.state === 'agent' ? alpha : 0);
      if (node.state === 'agent') {
        // Translucent fill with a full-strength outline.
        ((node.agent.children[0] as Mesh).material as MeshBasicMaterial).opacity = alpha * 0.18;
      }
      setOpacity(node.solid, node.state === 'solid' ? alpha : 0);
    });
    const markerAngle = Math.PI / 2 - (state.shownStep * Math.PI) / 3;
    marker.position.set(Math.cos(markerAngle) * radius, Math.sin(markerAngle) * radius, 0.1);
    marker.scale.setScalar(view.fit);
    setOpacity(marker, loopIn * (1 - toEnd));
    // The dot gives way to the node's own mark when the marker arrives.
    const between = Math.abs(state.shownStep - Math.round(state.shownStep));
    setOpacity(marker.children[0], loopIn * (1 - toEnd) * smooth(0.12, 0.3, between));

    // Camera: a gentle path, plus at most two degrees of mouse parallax.
    let k = 0;
    while (k < CAMERA.length - 2 && p > CAMERA[k + 1][0]) k++;
    const [p0, z0, y0] = CAMERA[k];
    const [p1, z1, y1] = CAMERA[k + 1];
    const t = smooth(p0, p1, p);
    const distance = lerp(z0, z1, t);
    const limit = (1.4 * Math.PI) / 180;
    const yaw = pointer.sx * limit;
    const pitch = pointer.sy * limit;
    camera.position.set(
      Math.sin(yaw) * distance,
      Math.sin(pitch) * distance + lerp(y0, y1, t),
      Math.cos(yaw) * Math.cos(pitch) * distance,
    );
    camera.lookAt(0, lerp(y0, y1, t), 0);
    fog.near = distance + 1;
    fog.far = distance + 12;

    const perPixel = (distance * HALF_TAN) / (box.canvasHeight / 2);
    const toWorldX = (px: number) => (px - box.canvasWidth / 2) * perPixel;
    const height = lerp(y0, y1, t);
    const toWorldY = (px: number) => height + (box.canvasHeight / 2 - px) * perPixel;
    const clusters = { x: view.focus, y: height, radius: view.radius, fit: view.fit };
    hero.update({
      x: toWorldX(box.x),
      y: toWorldY(box.top - (still ? 0 : Math.min(scrollY * 0.35, box.top * 0.3))),
      unit: Math.min(box.width / 439.27, box.height / 386.76) * 0.97 * perPixel,
      distance,
      cameraY: height,
      progress: p,
      intro,
      clock,
      dt,
      pointer:
        pointer.seen
          ? { x: toWorldX(pointer.px), y: toWorldY(pointer.py) }
          : null,
      clusters,
      glow,
    });
    placeHighlight(p, clusters, perPixel);
    // Full strength for the mark and the clusters, softer while they pass behind text.
    const passing = smooth(0.07, 0.15, p) * (1 - smooth(0.36, 0.44, p));
    const later = smooth(0.58, 0.68, p);
    canvas.style.opacity = String(
      small ? lerp(1, 0.18, smooth(0.07, 0.15, p)) : 1 - passing * 0.65 - later * 0.2,
    );

    renderer.render(scene, camera);
  }

  function tick(now: number) {
    frame = 0;
    if (disposed) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    // On slow devices, trade sharpness for frame rate.
    if (last && now - last > 30) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames > 45 && pixelRatio > 1) {
      pixelRatio = 1;
      renderer.setPixelRatio(pixelRatio);
      layout();
    }
    last = now;
    clock += dt;
    intro += dt;
    const ease = Math.min(1, dt * 6);
    state.shown = lerp(state.shown, state.target, ease);
    state.shownStep = lerp(state.shownStep, state.step, ease);
    pointer.sx = lerp(pointer.sx, pointer.x, ease * 0.5);
    pointer.sy = lerp(pointer.sy, pointer.y, ease * 0.5);
    draw(dt);
    request();
  }

  function request() {
    if (!frame && !disposed && !still && !document.hidden) frame = requestAnimationFrame(tick);
  }

  /** Draws after a change. */
  function invalidate() {
    if (still) draw(0);
    else request();
  }

  const listen = (
    target: Window | Document | Element,
    type: string,
    handler: (event: Event) => void,
    options?: AddEventListenerOptions,
  ) => {
    target.addEventListener(type, handler, options);
    cleanups.push(() => target.removeEventListener(type, handler, options));
  };

  listen(window, 'resize', () => {
    layout();
    // Resizing clears the canvas, so draw straight away.
    draw(0);
  });
  listen(canvas, 'webglcontextlost', (event) => {
    event.preventDefault();
    onLost();
  });

  layout();

  if (!still) {
    gsap.registerPlugin(ScrollTrigger);
    const triggers: ScrollTrigger[] = [];
    const progress: Record<string, number> = {};
    const update = () => {
      state.target = Object.entries(RANGES).reduce(
        (sum, [key, [from, to]]) => sum + (progress[key] ?? 0) * (to - from),
        0,
      );
      invalidate();
    };
    for (const key of Object.keys(RANGES)) {
      const element = document.querySelector(`[data-scene="${key}"]`);
      if (!element) continue;
      const track = (self: ScrollTrigger) => {
        progress[key] = self.progress;
        update();
      };
      triggers.push(
        ScrollTrigger.create({
          trigger: element,
          start: key === 'hero' ? 0 : 'top center',
          end: key === 'end' ? 'max' : 'bottom center',
          onUpdate: track,
          onRefresh: track,
        }),
      );
    }

    document.querySelectorAll<HTMLElement>('.solution').forEach((card, i) => {
      triggers.push(
        ScrollTrigger.create({
          trigger: card,
          start: 'top 62%',
          end: 'bottom 38%',
          onToggle: (self) => {
            if (self.isActive) state.area = i;
            else if (state.area === i) state.area = -1;
            document
              .querySelectorAll('.solution')
              .forEach((el, j) => el.classList.toggle('is-active', j === state.area));
            invalidate();
          },
        }),
      );
    });

    // The marker follows the step that is crossing the middle of the screen.
    const steps = [...document.querySelectorAll<HTMLElement>('.step')];
    let centres: number[] = [];
    const follow = () => {
      const middle = scrollY + innerHeight * 0.55;
      let step = 0;
      for (let i = 0; i < centres.length - 1; i++) {
        if (middle > centres[i]) {
          step = i + clamp((middle - centres[i]) / (centres[i + 1] - centres[i]));
        }
      }
      state.step = step;
      const active = Math.round(step);
      const inView = middle > centres[0] - innerHeight * 0.3 && middle < centres[5] + innerHeight * 0.3;
      steps.forEach((el, i) => el.classList.toggle('is-active', inView && i === active));
      invalidate();
    };
    const measure = () => {
      layout();
      centres = steps.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + scrollY + box.height / 2;
      });
      follow();
    };
    listen(window, 'scroll', follow, { passive: true });
    ScrollTrigger.addEventListener('refresh', measure);
    cleanups.push(() => {
      ScrollTrigger.removeEventListener('refresh', measure);
      triggers.forEach((t) => t.kill());
      document.querySelectorAll('.is-active').forEach((el) => el.classList.remove('is-active'));
    });
    ScrollTrigger.refresh();
    measure();

    // Opening a panel changes the page height, so the scroll positions are measured again.
    let height = document.body.offsetHeight;
    let pending = 0;
    const resized = new ResizeObserver(() => {
      if (Math.abs(document.body.offsetHeight - height) < 2) return;
      height = document.body.offsetHeight;
      clearTimeout(pending);
      pending = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    });
    resized.observe(document.body);
    cleanups.push(() => {
      resized.disconnect();
      clearTimeout(pending);
    });
    state.shown = state.target;
    state.shownStep = state.step;

    if (matchMedia('(pointer: fine)').matches) {
      listen(
        window,
        'pointermove',
        (event) => {
          const { clientX, clientY } = event as PointerEvent;
          pointer.px = clientX;
          pointer.py = clientY;
          pointer.seen = true;
          pointer.x = clamp((clientX / innerWidth) * 2 - 1, -1, 1);
          pointer.y = clamp(1 - (clientY / innerHeight) * 2, -1, 1);
        },
        { passive: true },
      );
    }

    listen(document, 'visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        last = 0;
        request();
      }
    });
  }

  draw(0);
  request();

  return {
    dispose({ keepContext = false } = {}) {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(frame);
      cleanups.forEach((cleanup) => cleanup());
      const geometries = new Set<BufferGeometry>();
      const materials = new Set<Material>();
      scene.traverse((object) => {
        if (object instanceof Mesh) {
          geometries.add(object.geometry as BufferGeometry);
          materials.add(object.material as Material);
        }
        if (object instanceof InstancedMesh) object.dispose();
      });
      hero.dispose();
      canvas.style.opacity = '';
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      renderer.dispose();
      // When the page is left, a new canvas is made on the next visit, so the context
      // can be released. A lost context cannot be used again on this canvas.
      if (!keepContext) renderer.forceContextLoss();
      else {
        // The next renderer expects the context with its upload settings untouched.
        const gl = renderer.getContext();
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      }
    },
  };
}
