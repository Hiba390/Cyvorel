// The 3D layer of the home page: the mark made of file icons, which falls into the ring
// of five numbers beside the five areas of work. A design prototype, with no real data.
import {
  Color,
  InstancedMesh,
  Mesh,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
  type BufferGeometry,
  type Material,
} from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createLogoHero } from './logo-hero.ts';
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

export function createScene({ canvas, still, settled, onLost }: SceneOptions): SceneHandle {
  const theme = readTheme();
  const small = matchMedia('(max-width: 61.99rem)').matches;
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

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);

  // ---------- Hero: the mark made of file icons ----------
  const hero = createLogoHero(theme, small);
  scene.add(hero.group);
  const art = document.querySelector<HTMLElement>('[data-art]');
  /** The artwork's box in canvas pixels. `top` ignores scrolling. */
  const box = { x: 0, top: 0, width: 0, height: 0, canvasWidth: 1, canvasHeight: 1 };
  /** Seconds of the assembling animation. A still frame shows the finished mark. */
  let intro = still || settled ? 10 : 0;

  // ---------- Layout ----------
  /** Where the numbers stand: across from the five areas, in world units. */
  const view = { focus: 0, radius: 2 };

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

    const halfW = DISTANCE * HALF_TAN * camera.aspect;
    const wide = width >= 992;
    const toWorld = (px: number) => (px / (height / 2)) * DISTANCE * HALF_TAN;
    // Centre of the open right-hand side.
    // The open side is on the left when the page reads from right to left.
    const side = document.documentElement.dir === 'rtl' ? -1 : 1;
    view.focus = wide ? side * toWorld(width * 0.25) : 0;
    view.radius = wide ? Math.min(2.1, toWorld(width * 0.17)) : Math.min(1.9, halfW * 0.72);
  }

  // ---------- Scroll state ----------
  const state = { target: 0, shown: 0, area: -1 };
  /** The ring of numbers: where it is, and where the reading position has put it. */
  let roll = 0;
  let turn = 0;
  /** The middle of each area's card, measured from the top of the page. */
  let areaCentres: number[] = [];
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, px: 0, py: 0, seen: false };
  let clock = 0;
  let frame = 0;
  let last = 0;
  let slowFrames = 0;
  let disposed = false;

  function draw(dt: number) {
    const p = state.shown;
    // Quick to start and soft to settle, in either direction.
    roll = still ? turn : lerp(roll, turn, 1 - Math.exp(-dt * 11));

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

    const perPixel = (distance * HALF_TAN) / (box.canvasHeight / 2);
    const toWorldX = (px: number) => (px - box.canvasWidth / 2) * perPixel;
    const height = lerp(y0, y1, t);
    const toWorldY = (px: number) => height + (box.canvasHeight / 2 - px) * perPixel;
    // The numbers hold the middle of the screen only while the areas pass it. Before the
    // first and after the last they scroll with the section, like the cards beside them.
    let away = 0;
    if (areaCentres.length) {
      const middle = scrollY + innerHeight * 0.5;
      away = clamp(middle, areaCentres[0], areaCentres[areaCentres.length - 1]) - middle;
    }
    const clusters = { x: view.focus, y: height - away * perPixel, radius: view.radius };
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
      roll,
    });
    // Full strength for the mark and the numbers, softer while they pass behind text.
    const passing = smooth(0.07, 0.15, p) * (1 - smooth(0.36, 0.44, p));
    canvas.style.opacity = String(
      small
        ? lerp(1, lerp(0.18, 0.34, smooth(0.38, 0.42, p)), smooth(0.07, 0.15, p))
        : 1 - passing * 0.65,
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

    // The ring turns with the five areas. It rests on a number while that area is in
    // the middle of the screen, and moves to the next across the gap between them.
    const areas = [...document.querySelectorAll<HTMLElement>('.solution')];
    const turnRing = () => {
      if (!areaCentres.length) return;
      const middle = scrollY + innerHeight * 0.5;
      let at = 0;
      for (let i = 0; i < areaCentres.length - 1; i++) {
        if (middle > areaCentres[i]) {
          const between = (middle - areaCentres[i]) / (areaCentres[i + 1] - areaCentres[i]);
          at = i + smooth(0.22, 0.78, between);
        }
      }
      turn = at;
      const reach = innerHeight * 0.45;
      const inView =
        middle > areaCentres[0] - reach && middle < areaCentres[areaCentres.length - 1] + reach;
      const area = inView ? Math.round(at) : -1;
      if (area !== state.area) {
        state.area = area;
        areas.forEach((el, j) => el.classList.toggle('is-active', j === area));
      }
    };

    const measure = () => {
      layout();
      areaCentres = areas.map((el) => {
        const box = el.getBoundingClientRect();
        return box.top + scrollY + box.height / 2;
      });
      turnRing();
    };
    listen(
      window,
      'scroll',
      () => {
        turnRing();
        invalidate();
      },
      { passive: true },
    );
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
    roll = turn;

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
