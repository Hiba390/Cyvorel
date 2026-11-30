// Progressive enhancement only. Every page is complete before this script runs.
import type { SceneHandle } from './scene.ts';
import { startSmoothScroll } from './smooth.ts';

const root = document.documentElement;

/** Closes the language list on outside clicks and on Escape. */
const closeLanguage = (keep?: Node) => {
  for (const menu of document.querySelectorAll<HTMLDetailsElement>('.language')) {
    if (!keep || !menu.contains(keep)) menu.open = false;
  }
};
document.addEventListener('click', (event) => closeLanguage(event.target as Node));
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const open = document.activeElement?.closest<HTMLDetailsElement>('.language[open]');
  open?.querySelector('summary')?.focus();
  closeLanguage();
});

/** Makes the pre-rendered navbar interactive. */
async function hydrateHeader(header: HTMLElement) {
  if (header.dataset.hydrated) return;
  header.dataset.hydrated = 'true';
  const [{ hydrateRoot }, { headerElement }] = await Promise.all([
    import('react-dom/client'),
    import('./header.ts'),
  ]);
  hydrateRoot(header, headerElement(header.dataset.path ?? '/'));
}

// React loads once the page is idle, or as soon as someone reaches for the navbar.
const siteHeader = document.querySelector<HTMLElement>('.site-header');
if (siteHeader) {
  const hydrate = () => void hydrateHeader(siteHeader);
  for (const type of ['pointerover', 'pointerdown', 'focusin']) {
    siteHeader.addEventListener(type, hydrate, { once: true, passive: true });
  }
  whenIdle(hydrate);
}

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
