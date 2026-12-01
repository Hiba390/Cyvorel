// The Cy mark as a bevelled, metallic-paint 3D object. Loaded on demand (see
// head-logo.tsx), so Three.js stays out of the main bundle. Sizes are in styles.css,
// because the security policy refuses style attributes in the built pages.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* The source artwork, embedded so the component is standalone. */
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 439.27 386.76" fill="#141a24">
<path d="M323.03,293.97c-7.91,47.57-37.16,92.79-119.78,92.79H52.78l16.11-31.38s77.85,1.17,136.42,0l55.41-2c21.97,0,40.58-18.63,46.4-37.65,2.63-6.08,3.56-13.26,2.07-21.76-.51-2.95-1.31-6.06-2.44-9.34-12.91-37.63-22.91-68.27-31.4-93.38l-.19-.6c-32.31-95.37-58.11-109.86-78.37-117.57-6.91-2.63-14.86-4.28-24.08-4.87h-.01c-.08-.03-.15-.05-.23-.07h37.24c56.22,3.1,67.95,34.63,105.75,142.58,8.97,25.61,12.01,53.02,8.1,79.87-.16,1.13-.34,2.26-.53,3.39Z"/>
<path d="M238.9,230.09c-4.9,6.44-10.89,11.89-17.9,16.29-11.59,7.34-24.74,11-39.43,11-7.08,0-13.7-.85-19.85-2.57,5.57-1.8,10.84-4.27,15.84-7.43,1.05-.66,2.07-1.35,3.08-2.06.58-.41,1.14-.83,1.71-1.25.21-.15.42-.31.63-.46.79-.61,1.56-1.23,2.32-1.87.17-.14.33-.29.5-.43.58-.5,1.16-1.01,1.72-1.53.26-.24.51-.48.76-.72.47-.44.93-.89,1.39-1.34.26-.27.52-.54.79-.81.43-.45.86-.91,1.28-1.38.25-.27.5-.54.74-.82.45-.51.88-1.02,1.31-1.54.2-.24.41-.48.61-.73.61-.77,1.22-1.55,1.81-2.35h42.69Z"/>
<polygon points="439.27 20.42 355.51 225.69 343.07 184.18 406.25 20.42 439.27 20.42"/>
<path d="M223.17,287.83l.16.45c-24.2,20.67-56.11,31.73-88.21,31.73-27.46,0-55.05-8.1-78.08-25.19C20.95,268.02,0,222.6,0,161.51,0,65.09,52.83,29.33,63.91,21.91,85.52,7.44,111.07,0,136.86,0c17.02,0,34.13,3.24,50.29,9.83,17.26,7.04,31.23,16.89,43.75,30.97-6.43-4.59-13.41-8.37-21.13-11.52-14.26-5.82-29.36-8.68-44.38-8.68-22.76,0-45.31,6.57-64.38,19.34-9.78,6.55-56.4,38.11-56.4,123.2,0,53.91,18.49,93.99,50.34,117.64,20.32,15.09,44.67,22.23,68.9,22.23,20.73,0,41.37-5.23,59.32-15.18Z"/>
<path d="M172.7,68.21c-.34-.03-.68-.05-1.03-.07h.8c.08.02.15.04.23.07Z"/>
</svg>`;

/* Tunables */
const DEPTH = 46; // extrusion depth, in SVG units
const BEVEL = 5; // edge rounding, in SVG units
const MODEL_WIDTH = 3.4; // world units after normalising
const FLAKE_TILE = 120; // SVG units covered by one flake texture tile

/** A dark studio built from emissive softboxes. Gives the metal long, clean reflections. */
function buildStudioEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const scene = new THREE.Scene();

  const room = new THREE.Mesh(
    new THREE.BoxGeometry(26, 26, 26),
    new THREE.MeshBasicMaterial({ color: 0x0b1018, side: THREE.BackSide }),
  );
  scene.add(room);

  const panel = (
    w: number,
    h: number,
    pos: [number, number, number],
    color: number,
    intensity: number,
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      }),
    );
    mesh.position.set(...pos);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
  };

  panel(10, 6, [0, 10, 2], 0xffffff, 5); //   top softbox
  panel(2.5, 12, [-9, 1, 4], 0xbcd4ff, 9); // cool key strip
  panel(2.5, 12, [9, 0, 3], 0xffe2c4, 6); //  warm strip
  panel(14, 1.5, [0, 2, -10], 0xffffff, 7); // back rim
  panel(8, 3, [0, -5, 9], 0x8fa4c8, 1.2); //  low fill

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(scene, 0.02);
  pmrem.dispose();

  scene.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  });

  return target.texture;
}

/** Random per-cell normals. Sitting under the clearcoat, they read as metallic flakes. */
function buildFlakeNormalMap(renderer: THREE.WebGLRenderer): THREE.DataTexture {
  const size = 256;
  const cell = 2;
  const cells = size / cell;
  const data = new Uint8Array(size * size * 4);

  const cellNormals = new Float32Array(cells * cells * 3);
  for (let i = 0; i < cells * cells; i++) {
    const nx = (Math.random() - 0.5) * 1.7;
    const ny = (Math.random() - 0.5) * 1.7;
    const len = Math.hypot(nx, ny, 1);
    cellNormals[i * 3] = nx / len;
    cellNormals[i * 3 + 1] = ny / len;
    cellNormals[i * 3 + 2] = 1 / len;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const c = ((y / cell) | 0) * cells + ((x / cell) | 0);
      const o = (y * size + x) * 4;
      data[o] = (cellNormals[c * 3] * 0.5 + 0.5) * 255;
      data[o + 1] = (cellNormals[c * 3 + 1] * 0.5 + 0.5) * 255;
      data[o + 2] = (cellNormals[c * 3 + 2] * 0.5 + 0.5) * 255;
      data[o + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.repeat.set(1 / FLAKE_TILE, 1 / FLAKE_TILE);
  tex.needsUpdate = true;
  return tex;
}

/** Turn the SVG paths into bevelled, smooth-shaded 3D geometry, centred on the origin. */
function buildLogoGeometries(): THREE.BufferGeometry[] {
  const parsed = new SVGLoader().parse(LOGO_SVG);
  const geometries: THREE.BufferGeometry[] = [];

  for (const path of parsed.paths) {
    for (const shape of path.toShapes()) {
      // Skip degenerate slivers that would break triangulation / bevelling.
      const box = new THREE.Box2().setFromPoints(shape.getPoints());
      const size = box.getSize(new THREE.Vector2());
      if (size.x < 3 || size.y < 3) continue;

      const extruded = new THREE.ExtrudeGeometry(shape, {
        depth: DEPTH,
        curveSegments: 28,
        bevelEnabled: true,
        bevelThickness: BEVEL,
        bevelSize: BEVEL,
        bevelOffset: -BEVEL, // keeps the original silhouette
        bevelSegments: 7,
      });
      const smooth = toCreasedNormals(extruded, Math.PI / 5);
      extruded.dispose();
      geometries.push(smooth);
    }
  }

  const bounds = new THREE.Box3();
  for (const g of geometries) {
    g.computeBoundingBox();
    bounds.union(g.boundingBox!);
  }
  const center = bounds.getCenter(new THREE.Vector3());
  for (const g of geometries) g.translate(-center.x, -center.y, -center.z);

  return geometries;
}

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

export interface MetallicLogoProps {
  /** Base paint colour under the clearcoat. */
  paint?: string;
}

export default function MetallicLogo({ paint = '#2f56a6' }: MetallicLogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* Renderer */
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    /* Scene */
    const scene = new THREE.Scene();
    const envMap = buildStudioEnvironment(renderer);
    scene.environment = envMap;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

    const glint = new THREE.PointLight(0xffffff, 40, 24, 2);
    glint.position.set(0, 0, 5);
    scene.add(glint);

    /* Metallic paint: coloured metal base + flake normals + glossy clearcoat */
    const flakes = buildFlakeNormalMap(renderer);
    const material = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(paint),
      metalness: 1,
      roughness: 0.38,
      normalMap: flakes,
      normalScale: new THREE.Vector2(0.55, 0.55),
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.2,
    });

    const geometries = buildLogoGeometries();
    const scale = MODEL_WIDTH / 439.27;

    const flip = new THREE.Group(); // SVG y-axis points down; flip it here
    flip.scale.set(scale, -scale, scale);
    for (const g of geometries) flip.add(new THREE.Mesh(g, material));

    const logo = new THREE.Group();
    logo.add(flip);
    scene.add(logo);

    /* Sizing */
    const modelH = MODEL_WIDTH * (386.76 / 439.27);
    const fit = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;

      const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const margin = 1.45; // room for rotation
      const distH = (modelH * margin) / (2 * half);
      const distW = (MODEL_WIDTH * margin) / (2 * half * camera.aspect);
      camera.position.set(0, 0, Math.max(distH, distW));
      camera.updateProjectionMatrix();
    };
    fit();
    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(container);

    /* Pointer */
    let px = 0;
    let py = 0;
    let lastMove = 0;
    let elapsed = 0;
    const onPointerMove = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = -((e.clientY / window.innerHeight) * 2 - 1);
      lastMove = elapsed;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    /* Loop */
    const timer = new THREE.Timer();
    let yaw = 0;
    let pitch = 0;

    renderer.setAnimationLoop((time) => {
      timer.update(time);
      const dt = Math.min(timer.getDelta(), 0.05);
      elapsed += dt;

      // One entrance: the logo swings in and settles.
      const k = reducedMotion ? 1 : easeOutCubic(Math.min(elapsed / 1.6, 1));
      const introYaw = (1 - k) * -1.1;
      logo.scale.setScalar(0.9 + 0.1 * k);

      // After a moment of no pointer input, a slow sway keeps the flakes alive.
      const idle = reducedMotion
        ? 0
        : THREE.MathUtils.clamp((elapsed - lastMove - 2.5) / 2, 0, 1);
      const targetYaw = px * 0.55 + Math.sin(elapsed * 0.5) * 0.35 * idle;
      const targetPitch = -py * 0.3 + Math.sin(elapsed * 0.37) * 0.08 * idle;

      const damp = 1 - Math.exp(-dt * 4);
      yaw += (targetYaw - yaw) * damp;
      pitch += (targetPitch - pitch) * damp;
      logo.rotation.set(pitch, yaw + introYaw, 0);

      glint.position.set(px * 4, py * 3, 5);

      renderer.render(scene, camera);
    });

    /* Cleanup */
    return () => {
      renderer.setAnimationLoop(null);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObserver.disconnect();
      geometries.forEach((g) => g.dispose());
      material.dispose();
      flakes.dispose();
      envMap.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [paint]);

  // Flat fallback if WebGL isn't available.
  const fallbackSvg = LOGO_SVG.replace('#141a24', paint).replace(
    '<svg ',
    '<svg width="100%" height="100%" ',
  );

  // Decorative, like the flat mark it replaces: the page title names the page.
  return (
    <div ref={containerRef} className="metallic-logo" aria-hidden="true">
      {failed && (
        <div className="metallic-flat" dangerouslySetInnerHTML={{ __html: fallbackSvg }} />
      )}
    </div>
  );
}
