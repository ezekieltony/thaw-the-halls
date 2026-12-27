/**
 * Modelling toolkit: everything in the game is sculpted from primitives in code.
 * `sculpt()` merges coloured parts into one mesh plus an ink outline, giving the
 * hand-illustrated look of the concept art at one draw call per layer.
 */
import * as THREE from 'three';

/* ---------- Curved world: bend every built-in material away from the camera ---------- */
const flatChunk = THREE.ShaderChunk.project_vertex;
export const BEND = 0.0011;
THREE.ShaderLib.depth.vertexShader =
  THREE.ShaderLib.depth.vertexShader.replace('#include <project_vertex>', flatChunk);
THREE.ShaderChunk.project_vertex = flatChunk.replace(
  'gl_Position =', `mvPosition.y -= mvPosition.z * mvPosition.z * ${BEND};\ngl_Position =`);

/* ---------- Shared materials ---------- */
const ramp = new THREE.DataTexture(new Uint8Array([120, 185, 235, 255]), 4, 1, THREE.RedFormat);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;

export const toon = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: ramp });
export const glow = new THREE.MeshBasicMaterial({ vertexColors: true });
export const flash = new THREE.MeshBasicMaterial({ color: 0xffffff });

const ink = new THREE.MeshBasicMaterial({ color: 0x1d1426, side: THREE.BackSide });
ink.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec3 hull;')
    .replace('#include <begin_vertex>', 'vec3 transformed = position + hull;');
};

export const additive = (color, opacity = 1) => new THREE.MeshBasicMaterial({
  color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
});

/* ---------- Primitive shorthands ---------- */
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const sph = (r, w = 16, h = 12) => new THREE.SphereGeometry(r, w, h);
export const cyl = (top, bottom, h, s = 12) => new THREE.CylinderGeometry(top, bottom, h, s);
export const cone = (r, h, s = 8) => new THREE.ConeGeometry(r, h, s);
export const ring = (r, t, arc = Math.PI * 2, s = 18) => new THREE.TorusGeometry(r, t, 7, s, arc);
export const capsule = (r, len) => new THREE.CapsuleGeometry(r, len, 5, 12);
export const tube = (points, r, seg = 10) =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), seg, r, 6);
/** Extrude a side profile given as [forward, up] points; forward maps to -z. */
export function profile(points, thickness) {
  const shape = new THREE.Shape();
  shape.moveTo(...points[0]);
  shape.splineThru(points.slice(1).map((p) => new THREE.Vector2(...p)));
  const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 16 });
  g.translate(0, 0, -thickness / 2);
  g.rotateY(Math.PI / 2);
  return g;
}

/* ---------- Merging ---------- */
const matrix = new THREE.Matrix4();
const quaternion = new THREE.Quaternion();
const euler = new THREE.Euler();

function bake(part, thickness) {
  const s = part.s ?? 1;
  const scale = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s);
  const g = part.g.index ? part.g.toNonIndexed() : part.g.clone();
  matrix.compose(new THREE.Vector3(...(part.p ?? [0, 0, 0])),
    quaternion.setFromEuler(euler.set(...(part.r ?? [0, 0, 0]))), scale);
  g.applyMatrix4(matrix);
  if (part.flat) g.computeVertexNormals();

  const pos = g.attributes.position.array;
  const nor = g.attributes.normal.array;
  // Average normals at shared corners so the outline hull has no gaps.
  const sums = new Map();
  const key = (i) => `${pos[i].toFixed(2)},${pos[i + 1].toFixed(2)},${pos[i + 2].toFixed(2)}`;
  for (let i = 0; i < pos.length; i += 3) {
    const sum = sums.get(key(i)) ?? [0, 0, 0];
    for (let a = 0; a < 3; a++) sum[a] += nor[i + a];
    sums.set(key(i), sum);
  }
  const hull = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) {
    const sum = sums.get(key(i));
    const len = Math.hypot(...sum) || 1;
    for (let a = 0; a < 3; a++) hull[i + a] = (sum[a] / len) * thickness;
  }
  const c = new THREE.Color(part.c);
  const col = new Float32Array(pos.length);
  for (let i = 0; i < pos.length; i += 3) col.set([c.r, c.g, c.b], i);
  return { pos, nor, col, hull };
}

function merge(parts, thickness) {
  const baked = parts.map((p) => bake(p, thickness));
  const total = baked.reduce((n, b) => n + b.pos.length, 0);
  const out = new THREE.BufferGeometry();
  for (const [name, field] of [['position', 'pos'], ['normal', 'nor'], ['color', 'col'], ['hull', 'hull']]) {
    const data = new Float32Array(total);
    let offset = 0;
    for (const b of baked) { data.set(b[field], offset); offset += b.pos.length; }
    out.setAttribute(name, new THREE.BufferAttribute(data, 3));
  }
  return out;
}

const cache = new Map();

/**
 * @param {string} id cache key; geometry is built once and shared by all instances
 * @param {() => object[]} makeParts parts: {g geometry, c colour, p position, r rotation, s scale, lit:false for glowing, flat}
 * @param {{outline?: number, shadow?: boolean}} options
 */
export function sculpt(id, makeParts, { outline = 0.045, shadow = true } = {}) {
  if (!cache.has(id)) {
    const parts = makeParts();
    const solid = parts.filter((p) => p.lit !== false);
    const bright = parts.filter((p) => p.lit === false);
    cache.set(id, {
      solid: solid.length ? merge(solid, outline) : null,
      bright: bright.length ? merge(bright, outline) : null,
    });
  }
  const { solid, bright } = cache.get(id);
  const group = new THREE.Group();
  if (solid) {
    const mesh = new THREE.Mesh(solid, toon);
    mesh.castShadow = shadow;
    group.add(mesh);
    if (outline) group.add(new THREE.Mesh(solid, ink));
  }
  if (bright) group.add(new THREE.Mesh(bright, glow));
  return group;
}

/** Soft round glow used for lanterns, windows and magic. */
let glowTexture;
export function halo(color, size, opacity = 0.7) {
  if (!glowTexture) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,.35)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 64, 64);
    glowTexture = new THREE.CanvasTexture(c);
  }
  const m = additive(color, opacity);
  m.map = glowTexture;
  return new THREE.Mesh(new THREE.PlaneGeometry(size, size), m);
}

export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (list) => list[Math.floor(Math.random() * list.length)];
export const damp = (from, to, sharpness, dt) => from + (to - from) * (1 - Math.exp(-sharpness * dt));
