// Progressive enhancement only. Every page is complete before this script runs.
import type { SceneHandle } from './scene.ts';
import { startSmoothScroll } from './smooth.ts';

const root = document.documentElement;
const menus = [...document.querySelectorAll<HTMLDetailsElement>('.mobile-menu, .language')];

const closeMenus = (keep?: Node) => {
  for (const menu of menus) if (!keep || !menu.contains(keep)) menu.open = false;
};
document.addEventListener('click', (event) => {
  const target = event.target as Element;
  closeMenus(target.closest('a') ? undefined : target);
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const open = menus.filter((m) => m.open && m.contains(document.activeElement));
  open.at(-1)?.querySelector('summary')?.focus();
  closeMenus();
});

startSmoothScroll();

const canvas = document.querySelector<HTMLCanvasElement>('#scene');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
// ?3d=off shows the fallback. ?3d=force skips the performance checks (for testing).
const override = new URLSearchParams(location.search).get('3d');
let handle: SceneHandle | undefined;
let run = 0;

function canRun3D(): boolean {
  if (override === 'off') return false;
  const force = override === 'force';
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const lowPower =
    nav.connection?.saveData === true ||
    (nav.hardwareConcurrency ?? 8) <= 2 ||
    (nav.deviceMemory ?? 8) <= 2;
  if (lowPower && !force) return false;
  const gl = document
    .createElement('canvas')
    .getContext('webgl2', { failIfMajorPerformanceCaveat: !force });
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return gl !== null;
}

function stopScene() {
  run += 1;
  handle?.dispose();
  handle = undefined;
  root.classList.remove('has-3d', 'scene-static', 'scene-ready');
}

/** Waits until the text and layout are on screen before loading Three.js. */
function whenIdle(task: () => void) {
  const idle = () =>
    'requestIdleCallback' in window
      ? requestIdleCallback(task, { timeout: 2000 })
      : setTimeout(task, 200);
  const afterPaint = () => requestAnimationFrame(() => setTimeout(idle, 0));
  if (document.readyState === 'complete') afterPaint();
  else addEventListener('load', afterPaint, { once: true });
}

function startScene(target: HTMLCanvasElement) {
  if (!canRun3D()) return;
  const still = reducedMotion.matches;
  const current = ++run;
  root.classList.add(still ? 'scene-static' : 'has-3d');
  whenIdle(async () => {
    try {
      const { createScene } = await import('./scene.ts');
      await document.fonts.ready;
      if (current !== run) return;
      handle = createScene({ canvas: target, still, onLost: stopScene });
      root.classList.add('scene-ready');
    } catch (error) {
      console.warn('3D layer unavailable, showing the illustration.', error);
      stopScene();
    }
  });
}

if (canvas) {
  startScene(canvas);
  reducedMotion.addEventListener('change', () => location.reload());
  addEventListener('pagehide', (event) => {
    if (!event.persisted) stopScene();
  });
}
