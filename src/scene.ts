// The 3D layer: the extruded gradient Cyvorel mark, gliding smoothly across the
// slots marked data-orb="..." and freely rotatable 360 degrees by dragging.
import {
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  Scene,
  Shape,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import logoSvg from './logo-mark.svg?raw';
import { createCoins } from './coins.ts';
import { markState } from './lib/coin-state.ts';

export interface SceneOptions {
  canvas: HTMLCanvasElement;
  /** Reduced motion: draw one calm frame and redraw only when the page is resized. */
  still: boolean;
  /** Skip the opening assembly (used when the scene is rebuilt). */
  settled: boolean;
  onLost: () => void;
}

export interface SceneHandle {
  dispose: (options?: { keepContext?: boolean }) => void;
}

/** Half-extent of the scaled 3D mark in world units. */
const EXTENT = 1.28;

/** The mark's colour. The shader writes straight to the screen, so it is kept in screen values. */
const NAVY = '#1b2a5c';

const ease = (t: number) => 1 - Math.pow(1 - t, 3);

const coreVertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vLocalNormal;
  varying vec3 vView;
  varying vec3 vPos;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vLocalNormal = normalize(normal);
    vView = normalize(-mv.xyz);
    vPos = position;
    gl_Position = projectionMatrix * mv;
  }
`;

// Precision-machined dark obsidian/gunmetal chrome shader inspired by CAD studio reflections:
// flat satin front faces paired with sharp striped studio-light reflections along curved side walls & bevels.
const coreFragment = /* glsl */ `
  uniform float uTime;
  uniform float uPulse;
  uniform float uBreak;
  uniform vec3 uColor;
  varying vec3 vNormal;
  varying vec3 vLocalNormal;
  varying vec3 vView;
  varying vec3 vPos;
  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }
  float vnoise(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  void main() {
    // The mark crumbles away as uBreak rises from 0 to 1.
    float grain = vnoise(vPos * 5.0) * 0.65 + vnoise(vPos * 11.0) * 0.35;
    float cut = uBreak * 1.25 - 0.12;
    if (grain < cut) discard;

    vec3 n = normalize(vNormal);
    vec3 v = normalize(vView);
    vec3 r = normalize(reflect(-v, n));

    float capMask = smoothstep(0.84, 0.96, abs(vLocalNormal.z));
    float bevelMask = smoothstep(0.22, 0.55, abs(vLocalNormal.z)) * (1.0 - capMask);

    // Front & back flat machined plate: dark obsidian base with diagonal studio softbox sweep.
    float sheen = smoothstep(-0.35, 0.85, r.x * 0.62 + r.y * 0.54 + vPos.x * 0.12);
    float fineSheen = pow(max(r.x * 0.55 + r.y * 0.72 + 0.15, 0.0), 3.0);
    vec3 frontCol = mix(uColor * 0.68, uColor * 1.65 + vec3(0.11, 0.14, 0.2), sheen * 0.78);
    frontCol += vec3(0.42, 0.50, 0.66) * fineSheen * 0.38;

    // Extruded curved side walls & bevel chamfers: crisp alternating dark/silver studio strip reflections.
    float bandCoord = r.x * 2.25 + r.y * 1.3 + r.z * 0.7;
    float stripeBroad = pow(smoothstep(0.32, 0.98, abs(sin(bandCoord * 3.1))), 1.75);
    float stripeCrisp = smoothstep(0.84, 0.99, abs(cos(bandCoord * 6.2 - 0.45)));
    vec3 wallDark = uColor * 0.38;
    vec3 wallMid = vec3(0.24, 0.31, 0.44);
    vec3 wallHot = vec3(0.84, 0.90, 0.98);
    vec3 sideCol = mix(wallDark, wallMid, stripeBroad * 0.88);
    sideCol = mix(sideCol, wallHot, stripeCrisp * 0.82 + bevelMask * stripeBroad * 0.38);

    vec3 col = mix(sideCol, frontCol, capMask);

    // Sharp key & rim specular glints + clean metallic Fresnel.
    vec3 lightFront = normalize(vec3(-0.42, 0.72, 0.8));
    float specFront = pow(max(dot(n, normalize(lightFront + v)), 0.0), 64.0) * 0.62;
    col += vec3(0.88, 0.93, 1.0) * specFront * (0.45 + 0.8 * (1.0 - capMask));
    float fres = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 3.0);
    col = mix(col, vec3(0.62, 0.72, 0.92), fres * 0.32);

    col += uPulse * 0.18;
    float edge = 1.0 - smoothstep(cut, cut + 0.08, grain);
    col = mix(col, vec3(0.75, 0.84, 1.0), edge * step(0.001, uBreak));
    gl_FragColor = vec4(col, 1.0);
  }
`;

/** The logo's vector shapes, CNC-extruded with crisp flat faces, 1-step chamfer, and creased normals. */
function markGeometry() {
  const shapes = new SVGLoader()
    .parse(logoSvg)
    .paths.flatMap((path) => path.toShapes());
  const raw = new ExtrudeGeometry(shapes, {
    depth: 36,
    bevelEnabled: true,
    bevelThickness: 2.2,
    bevelSize: 1.8,
    bevelSegments: 1,
    curveSegments: 36,
  });
  const geometry = toCreasedNormals(raw, Math.PI / 6);
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const centre = box.getCenter(new Vector3());
  geometry.translate(-centre.x, -centre.y, -centre.z);
  const size = box.getSize(new Vector3());
  geometry.scale(2.5 / Math.max(size.x, size.y), 2.5 / Math.max(size.x, size.y), 2.5 / Math.max(size.x, size.y));
  return geometry;
}

/** Random points inside the logo's silhouette, in the same units as the extruded mark. */
function sampleMark(count: number, random: () => number): Vector3[] {
  const W = 439;
  const H = 387;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#000';
  for (const [, d] of logoSvg.matchAll(/<path[^>]*\sd="([^"]+)"/g)) ctx.fill(new Path2D(d));
  for (const [, points] of logoSvg.matchAll(/<polygon[^>]*\spoints="([^"]+)"/g)) {
    ctx.fill(new Path2D(`M${points.trim().replace(/\s+/g, ' ').replace(/ /g, ' L')}Z`));
  }
  const data = ctx.getImageData(0, 0, W, H).data;
  const inside: [number, number][] = [];
  let minX = W, maxX = 0, minY = H, maxY = 0;
  for (let y = 0; y < H; y += 3) {
    for (let x = 0; x < W; x += 3) {
      if (data[(y * W + x) * 4 + 3] > 128) {
        inside.push([x, y]);
        minX = Math.min(minX, x); maxX = Math.max(maxX, x);
        minY = Math.min(minY, y); maxY = Math.max(maxY, y);
      }
    }
  }
  const k = 2.5 / Math.max(maxX - minX, maxY - minY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return Array.from({ length: count }, () => {
    const [x, y] = inside[Math.floor(random() * inside.length)];
    return new Vector3((x - cx) * k, -(y - cy) * k, (random() - 0.5) * 0.2);
  });
}

/** A small file-shaped chip with a folded corner. */
function chipGeometry() {
  const w = 0.8, h = 1, f = 0.3;
  const shape = new Shape();
  shape.moveTo(-w / 2, -h / 2);
  shape.lineTo(w / 2, -h / 2);
  shape.lineTo(w / 2, h / 2 - f);
  shape.lineTo(w / 2 - f, h / 2);
  shape.lineTo(-w / 2, h / 2);
  shape.closePath();
  const geometry = new ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  geometry.translate(0, 0, -0.05);
  return geometry;
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export function createScene({ canvas, still, settled, onLost }: SceneOptions): SceneHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const pixelRatio = () => Math.min(devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pixelRatio());

  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0, 14);
  const FOV = (camera.fov * Math.PI) / 180;

  scene.add(new HemisphereLight(0xffffff, 0xd8dce6, 1.15));
  const key = new DirectionalLight(0xffffff, 1.35);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const rim = new DirectionalLight(0xe6ebf5, 0.85);
  rim.position.set(4, -3, -6);
  scene.add(rim);

  // ---- The 3D mark -------------------------------------------------------
  const orb = new Group();
  scene.add(orb);

  const coreMaterial = new ShaderMaterial({
    vertexShader: coreVertex,
    fragmentShader: coreFragment,
    transparent: true,
    side: DoubleSide,
    uniforms: {
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uBreak: { value: 0 },
      uColor: { value: new Color(NAVY).convertLinearToSRGB() },
    },
  });
  // The mark. The SVG's y axis points down, so the mesh is turned over to stand upright.
  const core = new Mesh(markGeometry(), coreMaterial);
  core.rotation.x = Math.PI;
  orb.add(core);

  const areaCoins = createCoins(scene);

  // ---- Debris: file chips that break away from the mark ------------------
  const CHIPS = 96;
  const rng = (() => {
    let seed = 11;
    return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  })();
  const homes = sampleMark(CHIPS, rng);
  const chipMesh = new InstancedMesh(
    chipGeometry(),
    new MeshStandardMaterial({ roughness: 0.35, metalness: 0.05 }),
    CHIPS,
  );
  chipMesh.visible = false;
  chipMesh.frustumCulled = false;
  scene.add(chipMesh);
  const chips = homes.map((home, i) => {
    const card = i % 5;
    chipMesh.setColorAt(i, new Color(NAVY).lerp(new Color('#ffffff'), 0.1 + rng() * 0.2));
    // Spread over the whole circle, so pieces reach the top, the sides and the bottom.
    const angle = ((i + rng() * 0.8) / CHIPS) * Math.PI * 2;
    return {
      home,
      card,
      scatter: [rng() - 0.5, rng() - 0.5] as const,
      delay: rng() * 0.4,
      angle,
      reachX: 0.5 + rng() * 0.55,
      reachY: 0.55 + rng() * 0.55,
      curve: (rng() - 0.5) * 0.8,
      spin: new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(9),
      px: 16 + rng() * 22,
    };
  });
  const dummy = new Object3D();
  const world = new Vector3();

  // ---- Page-driven state -------------------------------------------------
  let width = 1;
  let height = 1;
  const resize = () => {
    width = innerWidth;
    height = innerHeight;
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    if (still) frame(0, true);
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const drag = {
    active: false,
    pointerId: -1,
    lastX: 0,
    lastY: 0,
    targetYaw: 0,
    targetPitch: 0,
    yaw: 0,
    pitch: 0,
    vx: 0,
    vy: 0,
    userControlled: false,
  };

  const onPointerDown = (event: PointerEvent) => {
    const target = event.target as Element | null;
    if (!target) return;
    if (target.closest('a, button')) return;
    if (!target.closest('[data-orb-interactive]')) return;
    drag.active = true;
    drag.userControlled = true;
    drag.pointerId = event.pointerId;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.vx = 0;
    drag.vy = 0;
    document.body.classList.add('is-grabbing');
    if (event.pointerType === 'mouse') event.preventDefault();
  };

  const onPointer = (event: PointerEvent) => {
    pointer.tx = (event.clientX / innerWidth - 0.5) * 2;
    pointer.ty = (event.clientY / innerHeight - 0.5) * 2;
    if (!drag.active || (drag.pointerId !== -1 && event.pointerId !== drag.pointerId)) return;
    const dx = event.clientX - drag.lastX;
    const dy = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;
    drag.vx = dx * 0.011;
    drag.vy = dy * 0.011;
    drag.targetYaw += drag.vx;
    drag.targetPitch += drag.vy;
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!drag.active || (drag.pointerId !== -1 && event.pointerId !== drag.pointerId)) return;
    drag.active = false;
    drag.pointerId = -1;
    document.body.classList.remove('is-grabbing');
  };

  const onDblClick = (event: MouseEvent) => {
    const target = event.target as Element | null;
    if (!target?.closest?.('[data-orb-interactive]')) return;
    drag.targetYaw = 0;
    drag.targetPitch = 0;
    drag.vx = 0;
    drag.vy = 0;
    drag.userControlled = false;
  };

  let pulse = 0;
  const onFocus = (event: Event) => {
    const index = (event as CustomEvent<{ index: number }>).detail?.index ?? -1;
    if (index >= 0) pulse = 0.45;
  };
  const onPulse = () => {
    pulse = 1;
  };
  // How far the opening has broken the mark apart (0 whole, 1 gone), sent by the page.
  let split = 0;
  let broken = 0;
  const onSplit = (event: Event) => {
    split = (event as CustomEvent<{ split: number }>).detail?.split ?? 0;
  };

  // Position, size and visibility of the orb, smoothed so it glides between places.
  const place = { x: 0, y: 0, size: 300, opacity: 0, ready: false };
  let mode = 'hero';
  let modeBlend = 0;

  // How far the pieces have fallen from the five area cards to the ring of steps (0 to 1).
  // It follows the ring's logo spot as it scrolls up the screen.
  const ringGather = () => {
    const el = document.querySelector<HTMLElement>('[data-orb="loop"]');
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (rect.width < 10) return 0;
    const centre = rect.top + rect.height / 2;
    return smooth(0, 1, Math.max(0, Math.min(1, (innerHeight * 0.85 - centre) / (innerHeight * 0.35))));
  };

  const pickSlot = (gather: number) => {
    if (gather > 0.02) {
      const ring = document.querySelector<HTMLElement>('[data-orb="loop"]');
      const rect = ring?.getBoundingClientRect();
      // Only while the ring is still on screen; once it has gone by, the mark moves on.
      if (rect && rect.bottom > 0) return { rect, mode: 'loop', score: 0 };
    }
    let best: { rect: DOMRect; mode: string; score: number } | undefined;
    for (const el of document.querySelectorAll<HTMLElement>('[data-orb]')) {
      if (getComputedStyle(el).visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (el.dataset.orb === 'who') {
        const whoRect = document.getElementById('who')?.getBoundingClientRect();
        if (whoRect && whoRect.bottom > 0 && whoRect.top < innerHeight) {
          const heroCenter = rect.top + rect.height / 2;
          const pinnedY = Math.max(innerHeight * 0.5, heroCenter);
          const pinnedRect = {
            left: rect.left,
            width: rect.width,
            height: rect.height,
            top: pinnedY - rect.height / 2,
            bottom: pinnedY + rect.height / 2,
          } as DOMRect;
          return { rect: pinnedRect, mode: 'who', score: 0 };
        }
      }
      if (rect.width < 10 || rect.bottom < 0 || rect.top > innerHeight) continue;
      const centre = rect.top + rect.height / 2;
      const score = Math.abs(centre - innerHeight * 0.5);
      if (!best || score < best.score) best = { rect, mode: el.dataset.orb!, score };
    }
    if (best) return best;
    // Nothing on screen: the mark falls ahead of the page towards the next spot below,
    // and waits at the bottom edge until that spot scrolls up to it.
    let next: { rect: DOMRect; mode: string; score: number } | undefined;
    for (const el of document.querySelectorAll<HTMLElement>('[data-orb]')) {
      if (getComputedStyle(el).visibility === 'hidden') continue;
      const rect = el.getBoundingClientRect();
      if (rect.width < 10 || rect.top <= innerHeight) continue;
      if (!next || rect.top < next.rect.top) next = { rect, mode: el.dataset.orb!, score: 0 };
    }
    if (!next) return undefined;
    const r = next.rect;
    const top = innerHeight - r.height * 0.45;
    return {
      ...next,
      rect: { left: r.left, width: r.width, height: r.height, top, bottom: top + r.height } as DOMRect,
    };
  };

  const clock = { last: performance.now(), time: 0, start: performance.now() };
  let raf = 0;
  let running = false;
  const intro = settled || still ? 1 : 0;
  let assembled = intro;

  const worldPerPixel = () => (2 * Math.tan(FOV / 2) * camera.position.z) / height;

  function frame(dt: number, instant = false) {
    clock.time += dt;
    const t = clock.time;

    // Opening: the scattered records come together.
    if (!instant && assembled < 1) assembled = Math.min(1, assembled + dt / 3.2);
    const a = ease(assembled);

    const gather = ringGather();
    const slot = pickSlot(gather);
    if (slot) {
      const target = {
        x: slot.rect.left + slot.rect.width / 2,
        y: slot.rect.top + slot.rect.height / 2,
        size: Math.min(slot.rect.width, slot.rect.height),
      };
      if (!place.ready || instant || (slot.mode === 'who' && mode !== 'who')) {
        Object.assign(place, target, { ready: true });
      } else {
        const k = 1 - Math.pow(slot.mode === 'cinema' ? 0.000001 : 0.0009, dt);
        place.x += (target.x - place.x) * k;
        place.y += (target.y - place.y) * k;
        place.size += (target.size - place.size) * k;
      }
      if (slot.mode !== mode) {
        mode = slot.mode;
        modeBlend = 0;
      }
      place.opacity += (1 - place.opacity) * Math.min(1, dt * 4);
    } else {
      place.opacity += (0 - place.opacity) * Math.min(1, dt * 6);
    }
    modeBlend = Math.min(1, modeBlend + dt * 2);
    if (instant) place.opacity = slot ? 1 : 0;

    // When #who is active, the 3D mark falls tilted top-left / bottom-right without flipping upside down,
    // and stays softly centered behind the transparent role cards as you scroll through #who-table.
    let fallY = 0;
    let tumbleX = 0;
    let tumbleY = 0;
    let tumbleZ = 0;
    let whoScale = 1;
    let whoAlpha = 1;
    if (mode === 'who') {
      const whoEl = document.getElementById('who');
      const whoRect = whoEl?.getBoundingClientRect();
      const whoR = whoRect ? -(whoRect.top - height) / (height || 1) : 1;
      const enter = still ? 1 : smooth(0.42, 0.98, whoR);
      const settle = ease(enter);
      fallY = (1 - settle) * 5.2;
      // Gentle 3D lean without any top-to-bottom flip; positive Z tilts top-left & bottom-right.
      tumbleX = (1 - settle) * 0.18;
      tumbleY = (1 - settle) * 0.36;
      tumbleZ = 0.34 - settle * 0.14;
      whoScale = 0.86 + 0.14 * settle;
      whoAlpha = still ? 1 : smooth(0.42, 0.56, whoR);
    }

    const per = worldPerPixel();
    orb.position.set((place.x - width / 2) * per, -(place.y - height / 2) * per + fallY, 0);
    orb.scale.setScalar(
      Math.max(0.05, (place.size * per) / (EXTENT * 2)) *
        (0.9 + 0.1 * a) *
        whoScale *
        Math.max(0.001, 1 - markState.hidden),
    );
    canvas.style.opacity = String(Math.max(0, Math.min(1, place.opacity * whoAlpha)));

    // Pointer parallax, scroll drift, and Sketchfab-style click-hold-drag orbit.
    pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
    pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
    if (!drag.active) {
      drag.targetYaw += drag.vx;
      drag.targetPitch += drag.vy;
      const decay = Math.pow(0.04, dt);
      drag.vx *= decay;
      drag.vy *= decay;
    }
    const damp = 1 - Math.pow(0.0004, dt);
    drag.yaw += (drag.targetYaw - drag.yaw) * damp;
    drag.pitch += (drag.targetPitch - drag.pitch) * damp;
    orb.rotation.y = drag.yaw + pointer.x * 0.24 + Math.sin(scrollY * 0.0015) * 0.2 + tumbleY;
    orb.rotation.x = 0.08 + drag.pitch + pointer.y * 0.12 + tumbleX;
    orb.rotation.z = tumbleZ;

    pulse = Math.max(0, pulse - dt * 1.6);
    coreMaterial.uniforms.uTime.value = t;
    coreMaterial.uniforms.uPulse.value = pulse;
    core.scale.setScalar(1 + pulse * 0.06);
    core.position.y = Math.sin(t * 0.9) * 0.05;
    // Gentle idle sway until the visitor grabs and orbits the 3D mark directly.
    core.rotation.y = still
      ? 0.18
      : drag.userControlled
        ? 0
        : Math.sin(t * 0.55) * 0.42 + pointer.x * 0.2;

    // The break: the mark crumbles while its pieces fly to the top, sides and bottom.
    // After the area cards, the pieces fall away from them and rebuild the mark in the ring.
    const target = (mode === 'cinema' || mode === 'loop') && slot && !still ? split * (1 - gather) : 0;
    broken += (target - broken) * Math.min(1, dt * 9);
    if (instant) broken = target;
    coreMaterial.uniforms.uBreak.value = broken;
    core.visible = broken < 0.995 && markState.hidden < 0.98;
    chipMesh.visible = broken > 0.002;
    if (chipMesh.visible) {
      orb.updateMatrixWorld(true);
      const halfW = (width * per) / 2;
      const halfH = (height * per) / 2;
      const fade = 1 - smooth(0.8, 1, broken);
      // Each piece flies to the area card that matches its colour.
      const cardRects = Array.from(document.querySelectorAll<HTMLElement>('.cluster-file-slot')).map((el) =>
        el.getBoundingClientRect(),
      );
      chips.forEach((chip, i) => {
        const q = Math.max(0, Math.min(1, (broken - chip.delay) / 0.6));
        const e = 1 - Math.pow(1 - q, 3);
        world.copy(chip.home);
        core.localToWorld(world);
        const rect = cardRects[chip.card];
        const dx = rect
          ? (rect.left + rect.width / 2 + chip.scatter[0] * rect.width * 0.6 - width / 2) * per
          : orb.position.x + Math.cos(chip.angle) * chip.reachX * halfW;
        const dy = rect
          ? -(rect.top + rect.height / 2 + chip.scatter[1] * rect.height * 0.6 - height / 2) * per
          : orb.position.y + Math.sin(chip.angle) * chip.reachY * halfH;
        const arc = Math.sin(Math.PI * q) * chip.curve;
        dummy.position.set(
          world.x + (dx - world.x) * e - Math.sin(chip.angle) * arc,
          world.y + (dy - world.y) * e + Math.cos(chip.angle) * arc,
          world.z + (1 - Math.abs(Math.sin(chip.angle))) * e * 0.8,
        );
        dummy.rotation.set(chip.spin.x * q, chip.spin.y * q, chip.spin.z * q * 0.4);
        dummy.scale.setScalar(chip.px * per * smooth(0, 0.12, q) * (1 - 0.85 * smooth(0.8, 1, q)) * fade);
        dummy.updateMatrix();
        chipMesh.setMatrixAt(i, dummy.matrix);
      });
      chipMesh.instanceMatrix.needsUpdate = true;
    }

    areaCoins.update(t, per, width, height, camera.position.z);

    renderer.render(scene, camera);
  }

  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - clock.last) / 1000);
    clock.last = now;
    frame(dt);
  };
  const start = () => {
    if (running || still) return;
    running = true;
    clock.last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(raf);
  };
  const onVisibility = () => (document.hidden ? stop() : start());
  const onLost2 = (event: Event) => {
    event.preventDefault();
    stop();
    onLost();
  };

  resize();
  addEventListener('resize', resize);
  const onScrollStill = () => frame(0, true);
  if (still) addEventListener('scroll', onScrollStill, { passive: true });
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('dblclick', onDblClick);
  addEventListener('pointermove', onPointer, { passive: true });
  addEventListener('pointerup', onPointerUp);
  addEventListener('pointercancel', onPointerUp);
  addEventListener('cy-focus', onFocus);
  addEventListener('cy-pulse', onPulse);
  addEventListener('cy-split', onSplit);
  document.addEventListener('visibilitychange', onVisibility);
  canvas.addEventListener('webglcontextlost', onLost2);
  if (still) frame(0, true);
  else start();

  return {
    dispose({ keepContext = false } = {}) {
      stop();
      document.body.classList.remove('is-grabbing');
      removeEventListener('resize', resize);
      removeEventListener('scroll', onScrollStill);
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('dblclick', onDblClick);
      removeEventListener('pointermove', onPointer);
      removeEventListener('pointerup', onPointerUp);
      removeEventListener('pointercancel', onPointerUp);
      canvas.style.opacity = '0';
      removeEventListener('cy-focus', onFocus);
      removeEventListener('cy-pulse', onPulse);
      removeEventListener('cy-split', onSplit);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onLost2);
      areaCoins.dispose();
      scene.traverse((object) => {
        const o = object as Mesh;
        o.geometry?.dispose?.();
        const materials = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
        for (const m of materials) {
          m.dispose();
        }
      });
      if (!keepContext) renderer.forceContextLoss();
      renderer.dispose();
    },
  };
}
