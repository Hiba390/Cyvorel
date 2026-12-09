// The five area coins: navy enamel in a polished metal rim, lit like the Cyvorel mark.
import {
  CanvasTexture,
  CircleGeometry,
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  ShaderMaterial,
  SRGBColorSpace,
  Vector2,
  type Scene,
} from 'three';
import { coinState } from './lib/coin-state.ts';

type Draw = (ctx: CanvasRenderingContext2D) => void;

const line = (ctx: CanvasRenderingContext2D, ...points: number[]) => {
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.stroke();
};
const ring = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
};

// Drawn on a 256 square, in the order of the areas: quality, security, privacy, suppliers, AI.
const glyphs: Draw[] = [
  (ctx) => {
    // A rosette with a tick: work that has passed its check.
    ring(ctx, 128, 108, 40);
    line(ctx, 111, 108, 123, 121, 147, 95);
    line(ctx, 106, 142, 94, 188, 114, 178, 126, 192, 128, 152);
    line(ctx, 150, 142, 162, 188, 142, 178, 130, 192, 128, 152);
  },
  (ctx) => {
    ctx.beginPath();
    ctx.moveTo(128, 70);
    ctx.lineTo(176, 90);
    ctx.lineTo(176, 130);
    ctx.quadraticCurveTo(176, 170, 128, 190);
    ctx.quadraticCurveTo(80, 170, 80, 130);
    ctx.lineTo(80, 90);
    ctx.closePath();
    ctx.stroke();
  },
  (ctx) => {
    ctx.strokeRect(94, 122, 68, 58);
    ctx.beginPath();
    ctx.arc(128, 110, 24, Math.PI, 0);
    ctx.stroke();
    line(ctx, 104, 110, 104, 122);
    line(ctx, 152, 110, 152, 122);
  },
  (ctx) => {
    ctx.strokeRect(70, 94, 74, 58);
    line(ctx, 144, 114, 170, 114, 188, 134, 188, 152, 144, 152);
    ring(ctx, 100, 164, 12);
    ring(ctx, 162, 164, 12);
  },
  (ctx) => {
    ctx.strokeRect(96, 96, 64, 64);
    ring(ctx, 128, 128, 13);
    for (const at of [112, 144]) {
      line(ctx, at, 96, at, 76);
      line(ctx, at, 160, at, 180);
      line(ctx, 96, at, 76, at);
      line(ctx, 160, at, 180, at);
    }
  },
];

function canvasTexture(draw: Draw) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function face(glyph: Draw) {
  const texture = canvasTexture((ctx) => {
    const fill = ctx.createRadialGradient(92, 76, 8, 128, 128, 176);
    fill.addColorStop(0, '#3d4d92');
    fill.addColorStop(0.55, '#1b2a5c');
    fill.addColorStop(1, '#0f1633');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = 'rgba(200,212,255,0.34)';
    ctx.lineWidth = 1.5;
    ring(ctx, 128, 128, 112);
    ring(ctx, 128, 128, 104);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(5,10,35,0.55)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 6;
    glyph(ctx);
  });
  // The shader writes straight to the screen, so the colours are read as they were drawn.
  texture.colorSpace = '';
  return texture;
}

const vertex = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    vUv = uv;
    gl_Position = projectionMatrix * mv;
  }
`;

// Enamel face: a soft reflection that moves as the coin turns, and a glint that sweeps across.
const faceFragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uBlur;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    // A higher mip level when out of focus.
    vec3 col = texture2D(uMap, vUv, uBlur * 4.0).rgb;
    vec3 n = normalize(vNormal);
    vec3 r = reflect(-normalize(vView), n);
    float sheen = smoothstep(-0.35, 0.9, r.x * 0.62 + r.y * 0.54 + (vUv.x - 0.5) * 0.7 + (vUv.y - 0.5) * 0.5);
    col += vec3(0.2, 0.27, 0.45) * sheen * 0.55;
    float across = vUv.x * 0.8 + vUv.y * 0.55 + r.x * 0.5;
    float sweep = fract(uTime * 0.22) * 3.4 - 1.0;
    float wide = smoothstep(0.24, 0.0, abs(across - sweep));
    float thin = smoothstep(0.035, 0.0, abs(across - sweep + 0.3));
    col += vec3(0.75, 0.83, 1.0) * (wide * 0.26 + thin * 0.45) * (1.0 - uBlur);
    col = mix(col, vec3(0.72, 0.76, 0.86), uBlur * 0.3);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

// Polished rim: the same hard studio strip reflections as the walls of the mark.
const rimFragment = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uBlur;
  varying vec3 vNormal;
  varying vec3 vView;
  varying vec2 vUv;
  void main() {
    vec3 n = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 v = normalize(vView);
    vec3 r = reflect(-v, n);
    // Long smooth reflections round the rim, so it reads as polished rather than grainy.
    float around = vUv.x * 6.28318;
    float tilt = r.x * 1.4 + r.y * 1.0;
    float broad = pow(abs(sin(around + tilt + uTime * 0.35)), 1.6);
    float crisp = smoothstep(0.9, 0.995, abs(sin(around * 2.0 - tilt - uTime * 0.5)));
    vec3 col = mix(vec3(0.2, 0.27, 0.52), vec3(0.62, 0.71, 0.93), broad);
    col = mix(col, vec3(0.98, 0.99, 1.0), crisp * 0.85);
    float spec = pow(max(dot(n, normalize(normalize(vec3(-0.42, 0.72, 0.8)) + v)), 0.0), 40.0);
    col += spec * 0.7;
    col = mix(col, vec3(0.72, 0.76, 0.86), uBlur * 0.45);
    gl_FragColor = vec4(col, uOpacity);
  }
`;

export function createCoins(scene: Scene) {
  // The edge of the coin in cross-section: a raised, rounded lip round a flat face.
  const profile = [
    [0.86, -0.09], [0.9, -0.125], [0.95, -0.12], [0.985, -0.085], [1, -0.04],
    [1, 0.04], [0.985, 0.085], [0.95, 0.12], [0.9, 0.125], [0.86, 0.09],
  ].map(([x, y]) => new Vector2(x, y));
  const rimGeometry = new LatheGeometry(profile, 96);
  rimGeometry.rotateX(Math.PI / 2);
  const faceGeometry = new CircleGeometry(0.865, 96);
  const shadowTexture = canvasTexture((ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(21,28,54,0.55)');
    g.addColorStop(1, 'rgba(21,28,54,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
  const shadowGeometry = new PlaneGeometry(2.6, 2.6);
  const coins = glyphs.map((glyph) => {
    const map = face(glyph);
    const uniforms = {
      uMap: { value: map },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
      uBlur: { value: 0 },
    };
    const enamel = new ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: faceFragment,
      transparent: true,
    });
    const metal = new ShaderMaterial({
      uniforms,
      vertexShader: vertex,
      fragmentShader: rimFragment,
      transparent: true,
      side: DoubleSide,
    });
    const front = new Mesh(faceGeometry, enamel);
    front.position.z = 0.092;
    const back = new Mesh(faceGeometry, enamel);
    back.position.z = -0.092;
    back.rotation.y = Math.PI;
    const mesh = new Group();
    mesh.add(new Mesh(rimGeometry, metal), front, back);
    const shadowMaterial = new MeshBasicMaterial({
      map: shadowTexture,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    const shadow = new Mesh(shadowGeometry, shadowMaterial);
    mesh.visible = shadow.visible = false;
    scene.add(shadow, mesh);
    return { mesh, shadow, shadowMaterial, uniforms, enamel, metal, map };
  });

  return {
    /** `per` is scene units for each screen pixel at depth 0; `distance` is the camera's. */
    update(t: number, per: number, width: number, height: number, distance: number) {
      coins.forEach(({ mesh, shadow, shadowMaterial, uniforms }, i) => {
        const coin = coinState[i];
        mesh.visible = shadow.visible = coin.opacity > 0.01;
        if (!mesh.visible) return;
        // Nearer things look bigger, so pull the size and place back to what was asked for.
        const k = (per * (distance - coin.depth)) / distance;
        const x = (coin.x - width / 2) * k;
        const y = -(coin.y - height / 2) * k;
        const radius = (coin.size / 2) * k;
        mesh.position.set(x, y, coin.depth);
        mesh.scale.setScalar(radius);
        // It never quite stops moving, so the light keeps travelling over it.
        mesh.rotation.set(
          Math.sin(t * 0.7 + i * 2) * 0.1,
          coin.turn + Math.sin(t * 0.8 + i * 1.7) * 0.2,
          0,
        );
        uniforms.uTime.value = t + i * 1.3;
        uniforms.uOpacity.value = coin.opacity;
        uniforms.uBlur.value = coin.blur;
        shadow.position.set(x, y - radius * 0.35, coin.depth - radius * 0.5);
        shadow.scale.setScalar(radius);
        shadowMaterial.opacity = coin.opacity * (0.7 - 0.4 * coin.blur);
      });
    },
    dispose() {
      rimGeometry.dispose();
      faceGeometry.dispose();
      shadowGeometry.dispose();
      shadowTexture.dispose();
      coins.forEach(({ enamel, metal, shadowMaterial, map }) => {
        enamel.dispose();
        metal.dispose();
        shadowMaterial.dispose();
        map.dispose();
      });
    },
  };
}
