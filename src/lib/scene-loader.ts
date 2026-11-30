// Decides whether the 3D layer can run, and loads it after the page is on screen.
import type { SceneHandle } from '../scene.ts';

function canRun3D(override: string | null): boolean {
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

/** Starts the scene in `canvas` and returns the function that stops it. */
export function mountScene(canvas: HTMLCanvasElement): () => void {
  const root = document.documentElement;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // ?3d=off shows the fallback. ?3d=force skips the performance checks (for testing).
  const override = new URLSearchParams(location.search).get('3d');
  let handle: SceneHandle | undefined;
  let stopped = false;
  let rebuild: (() => void) | undefined;

  const clear = () => {
    handle?.dispose();
    handle = undefined;
    root.classList.remove('has-3d', 'scene-static', 'scene-ready');
  };
  const stop = () => {
    stopped = true;
    clear();
  };
  const onPageHide = (event: PageTransitionEvent) => {
    if (!event.persisted) stop();
  };
  const onMotionChange = () => location.reload();

  const start = () => {
    if (stopped || !canRun3D(override)) return;
    const still = reducedMotion.matches;
    root.classList.add(still ? 'scene-static' : 'has-3d');
    whenIdle(async () => {
      try {
        const { createScene } = await import('../scene.ts');
        await document.fonts.ready;
        if (stopped) return;
        const create = (settled: boolean) =>
          createScene({ canvas, still, settled, onLost: stop });
        handle = create(false);
        rebuild = () => {
          handle?.dispose({ keepContext: true });
          handle = undefined;
          try {
            handle = create(true);
          } catch (error) {
            console.warn('3D layer unavailable, showing the illustration.', error);
            stop();
          }
        };
        root.classList.add('scene-ready');
      } catch (error) {
        console.warn('3D layer unavailable, showing the illustration.', error);
        stop();
      }
    });
  };

  // The scene reads the colours when it is built, so a theme change rebuilds it.
  const onThemeChange = () => {
    if (handle && !stopped) rebuild?.();
  };
  addEventListener('themechange', onThemeChange);

  // The test for WebGL also waits, so it does not delay the first paint.
  whenIdle(start);
  reducedMotion.addEventListener('change', onMotionChange);
  addEventListener('pagehide', onPageHide);

  return () => {
    reducedMotion.removeEventListener('change', onMotionChange);
    removeEventListener('pagehide', onPageHide);
    removeEventListener('themechange', onThemeChange);
    stop();
  };
}
