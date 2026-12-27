/** Sky, road, roadside scenery, snowfall and lighting, all blended between stages. */
import * as THREE from 'three';
import { RAGE, STAGES } from '../config.js';
import { sculpt, box, sph, cyl, cone, ring, tube, halo, rand, pick } from '../core/toolkit.js';

const ROAD_WIDTH = 13;
const LOOP = 210;
const DRIFT = 24;       // world units covered by one snow-drift tile

/* ---------- Scenery models ---------- */
const pine = (id, tint) => () => {
  const g = sculpt(id, () => {
    const parts = [{ g: cyl(0.3, 0.42, 1.4, 7), c: 0x5a3c2c, p: [0, 0.6, 0] }];
    for (let i = 0; i < 4; i++) {
      parts.push({ g: cone(2.3 - i * 0.46, 2.1, 9), c: tint, p: [0, 2.1 + i * 1.15, 0], flat: true },
        { g: cone(1.5 - i * 0.32, 1.15, 9), c: 0xeaf4ff, p: [0, 2.68 + i * 1.15, 0], flat: true });
    }
    return parts;
  }, { shadow: false, outline: 0.06 });
  return g;
};

const cottage = (id, wall, roof, tint = (c) => c) => () => {
  const g = sculpt(id, () => {
    const gable = new THREE.Shape([[-2.4, 0], [2.4, 0], [0, 2.3]].map((p) => new THREE.Vector2(...p)));
    const parts = [
      { g: box(4.6, 2.8, 4.4), c: wall, p: [0, 1.4, 0] },
      { g: new THREE.ExtrudeGeometry(gable, { depth: 4.4, bevelEnabled: false }), c: wall, p: [0, 2.7, -2.2] },
      { g: box(3.7, 0.3, 5.2), c: roof, p: [-1.4, 3.85, 0], r: [0, 0, 0.77] }, { g: box(3.7, 0.3, 5.2), c: roof, p: [1.4, 3.85, 0], r: [0, 0, -0.77] },
      { g: box(3.5, 0.34, 5.3), c: 0xf0f6ff, p: [-1.35, 4.1, 0], r: [0, 0, 0.77] }, { g: box(3.5, 0.34, 5.3), c: 0xf0f6ff, p: [1.35, 4.1, 0], r: [0, 0, -0.77] },
      { g: box(0.7, 1.9, 0.7), c: 0x8a5548, p: [1.5, 4.9, -0.8] }, { g: box(0.9, 0.25, 0.9), c: 0xf0f6ff, p: [1.5, 5.9, -0.8] },
      { g: box(1.05, 1.8, 0.14), c: 0x6b3a2c, p: [0, 0.9, 2.25] }, { g: ring(0.32, 0.1), c: 0x2f7d48, p: [0, 1.35, 2.38] },
      { g: sph(0.95, 10, 6), c: 0x5b402f, p: [0, 3.9, 2.2], s: [0.55, 0.55, 0.05] },
      { g: sph(0.8, 10, 6), c: 0xffd27a, p: [0, 3.9, 2.25], s: [0.5, 0.5, 0.05], lit: false },
    ];
    for (const x of [-1.5, 1.5]) parts.push({ g: box(1.15, 1.15, 0.1), c: 0x5b402f, p: [x, 1.6, 2.22] }, { g: box(0.42, 0.95, 0.12), c: 0xffcf73, p: [x - 0.24, 1.6, 2.25], lit: false }, { g: box(0.42, 0.95, 0.12), c: 0xffcf73, p: [x + 0.24, 1.6, 2.25], lit: false });
    const bulbs = [0xff6257, 0x62e07c, 0x5cb4ff, 0xffdc66];
    for (let i = 0; i < 9; i++) {
      const t = Math.abs(i - 4) / 4;
      parts.push({ g: sph(0.13, 6, 5), c: bulbs[i % 4], p: [(i - 4) * 0.66, 5.05 - t * 2.55, 2.6], lit: false });
    }
    for (const s of [-1, 1]) for (const y of [0.9, 2.1]) parts.push({ g: box(0.12, 0.95, 0.9), c: 0xffcf73, p: [s * 2.32, y - 0.1, y > 1 ? -0.9 : 0.9], lit: false });
    return parts.map((part) => ({ ...part, c: tint(part.c) }));
  }, { shadow: false, outline: 0.06 });
  return g;
};

const cottages = [
  cottage('cottage-a', 0xc98d5e, 0x8c3040),
  cottage('cottage-b', 0x86a5b8, 0x40527a),
  cottage('cottage-c', 0xd0a7a0, 0x55406e),
];
export const createCottage = (i) => cottages[i % cottages.length]();

/** The same cottage cast in gold, keeping light and dark parts apart. */
export const createGoldenCottage = cottage('cottage-gold', 0xc98d5e, 0x8c3040, (c) => {
  const { r, g, b } = new THREE.Color(c);
  const light = Math.sqrt(r * 0.3 + g * 0.6 + b * 0.1);
  return new THREE.Color(0xa86400).lerp(new THREE.Color(0xfff0a0), Math.min(1, light * 1.05)).getHex();
});

const MODELS = {
  pine: pine('pine', 0x2c6b52),
  darkPine: pine('pine-dark', 0x1f5a55),
  cottageA: cottages[0],
  cottageB: cottages[1],
  cottageC: cottages[2],
  mound: () => sculpt('mound', () => [
    { g: sph(2, 12, 8), c: 0xe4eefb, s: [1.5, 0.55, 1.1] }, { g: sph(1.3, 12, 8), c: 0xf2f7ff, p: [1.6, 0, 0.6], s: [1.2, 0.6, 1] },
  ], { shadow: false, outline: 0 }),
  spire: () => sculpt('spire', () => [
    { g: cone(1.1, 7.5, 6), c: 0x8ccdf0, p: [0, 3.4, 0], r: [0, 0, 0.08], flat: true }, { g: cone(0.8, 5, 6), c: 0xb8e6fb, p: [1.2, 2.2, 0.5], r: [0.1, 0, -0.3], flat: true },
    { g: cone(0.7, 3.8, 6), c: 0x74bce6, p: [-1.1, 1.6, 0.4], r: [0.1, 0, 0.4], flat: true }, { g: sph(1.7, 10, 6), c: 0xeaf5ff, s: [1.4, 0.35, 1.2] },
  ], { shadow: false, outline: 0.06 }),
  lamp: () => {
    const g = sculpt('lamp', () => [
      { g: cyl(0.1, 0.15, 4, 8), c: 0x3d3440, p: [0, 2, 0] }, { g: cyl(0.3, 0.38, 0.4, 8), c: 0x3d3440, p: [0, 0.2, 0] },
      { g: cyl(0.3, 0.2, 0.7, 6), c: 0xffd27a, p: [0, 4.35, 0], lit: false }, { g: cone(0.48, 0.5, 6), c: 0x3d3440, p: [0, 4.95, 0] },
      { g: ring(0.35, 0.1), c: 0x2f7d48, p: [0, 3.5, 0.16] }, { g: sph(0.1, 6, 5), c: 0xd22b36, p: [0, 3.2, 0.28] },
    ], { shadow: false, outline: 0.04 });
    const h = halo(0xffb552, 4.6, 0.75);
    h.position.set(0, 4.35, 0.3);
    g.add(h);
    return g;
  },
  lantern: () => {
    const g = sculpt('sky-lantern', () => [
      { g: cyl(0.75, 0.5, 1.5, 8), c: 0xffb14a, lit: false }, { g: cyl(0.52, 0.52, 0.12, 8), c: 0x6b3a2c, p: [0, -0.78, 0] },
      { g: sph(0.74, 8, 5), c: 0xff9a3c, p: [0, 0.75, 0], s: [1, 0.35, 1], lit: false },
    ], { shadow: false, outline: 0.05 });
    g.add(halo(0xff9f3f, 5, 0.75));
    return g;
  },
  cane: () => sculpt('cane-post', () => {
    const parts = [];
    const path = new THREE.CatmullRomCurve3([[0, 0, 0], [0, 2.6, 0], [0.12, 3.5, 0], [0.7, 3.95, 0], [1.3, 3.5, 0], [1.35, 3.0, 0]].map((p) => new THREE.Vector3(...p)));
    for (let i = 0; i < 14; i++) {
      const pts = [0, 0.5, 1].map((k) => path.getPointAt((i + k) / 14).toArray());
      parts.push({ g: tube(pts, 0.21, 3), c: i % 2 ? 0xd5303a : 0xfaf5ec });
    }
    return parts;
  }, { shadow: false, outline: 0.04 }),
  gate: () => {
    const g = sculpt('gate', () => {
      const parts = [];
      for (const s of [-1, 1]) {
        parts.push({ g: box(1.3, 8, 1.3), c: 0x7e6a78, p: [s * 8.4, 4, 0] }, { g: box(1.7, 0.6, 1.7), c: 0xeaf3ff, p: [s * 8.4, 8.2, 0] },
          { g: cone(0.9, 1.7, 6), c: 0x2f7d48, p: [s * 8.4, 9.2, 0] }, { g: sph(0.26, 8, 6), c: 0xffdb66, p: [s * 8.4, 10.15, 0], lit: false });
      }
      const arch = (t) => [Math.cos(Math.PI * (1 - t)) * 8.2, 7 + Math.sin(Math.PI * t) * 2.6, 0];
      parts.push({ g: tube([0, 0.2, 0.4, 0.6, 0.8, 1].map(arch), 0.45, 24), c: 0x2f7d48 });
      const bulbs = [0xff6257, 0xffdc66, 0x62c8ff];
      for (let i = 1; i < 16; i++) { const p = arch(i / 16); parts.push({ g: sph(0.22, 8, 6), c: bulbs[i % 3], p: [p[0], p[1] - 0.25, 0.42], lit: false }); }
      return parts;
    }, { shadow: false });
    return g;
  },
};

const SCATTER = [
  ['cottageA', 'cottageB', 'cottageC', 'cottageA', 'pine', 'pine', 'mound'],
  ['pine', 'darkPine', 'darkPine', 'pine', 'darkPine', 'mound'],
  ['lantern', 'lantern', 'lantern', 'darkPine', 'mound', 'lantern'],
  ['spire', 'spire', 'mound', 'mound', 'darkPine'],
  ['spire', 'mound', 'spire'],
];
const ROADSIDE = [['lamp', 'cane'], ['lamp', 'mound', 'cane'], ['lamp', 'lantern'], ['spire', 'lamp'], ['spire']];

/* ---------- Procedural textures ---------- */
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

const roadTexture = () => canvasTexture(512, 512, (x, w, h) => {
  x.fillStyle = '#5d6178';
  x.fillRect(0, 0, w, h);
  const rows = 12, rowH = h / rows;
  for (let r = 0; r < rows; r++) {
    for (let i = -1; i < 12; i++) {
      const sx = (i + (r % 2) * 0.5) * (w / 11);
      const shade = 128 + ((r * 37 + i * 53) % 34);
      x.fillStyle = `rgb(${shade},${shade + 4},${shade + 26})`;
      x.beginPath();
      x.roundRect(sx + 3, r * rowH + 3, w / 11 - 6, rowH - 6, 11);
      x.fill();
    }
  }
  // snow drifts over the stones; drawn wrapped so the texture tiles
  const blob = (cx, cy, rx, ry, a) => { for (const o of [-h, 0, h]) { x.fillStyle = `rgba(236,243,255,${a})`; x.beginPath(); x.ellipse(cx, cy + o, rx, ry, 0, 0, 7); x.fill(); } };
  for (let i = 0; i < 26; i++) blob((i * 197) % w, (i * 131) % h, 14 + (i * 7) % 30, 8 + (i * 5) % 20, 0.75);
  for (let i = 0; i < 18; i++) { blob((i * 31) % 30, i * 30, 34, 26, 1); blob(w - (i * 23) % 30, i * 30, 34, 26, 1); }
  // lane guides worn into the snow
  for (const lane of [w / 3, (2 * w) / 3]) for (let i = 0; i < 4; i++) blob(lane, i * 128 + 30, 5, 34, 0.9);
});

/** Soft wind-blown drifts so the open snow has a sense of speed. */
const driftTexture = () => canvasTexture(256, 256, (x, w, h) => {
  x.fillStyle = '#eef2fb';
  x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    const cx = (i * 83) % w, cy = (i * 149) % h, rx = 16 + (i * 13) % 34, ry = 4 + (i * 5) % 9;
    x.fillStyle = i % 3 ? 'rgba(255,255,255,.75)' : 'rgba(196,206,232,.55)';
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { x.beginPath(); x.ellipse(cx + ox, cy + oy, rx, ry, 0.15, 0, 7); x.fill(); }
  }
});

const flakeTexture = () => canvasTexture(32, 32, (x) => {
  const g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, '#fff');
  g.addColorStop(0.5, 'rgba(255,255,255,.9)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 32);
});

/* ---------- Sky ---------- */
const skyMaterial = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, haze: { value: new THREE.Color() }, aurora: { value: 0 }, time: { value: 0 } },
  vertexShader: `varying vec3 dir; void main(){ dir = position; gl_Position = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position,1.); }`,
  fragmentShader: `
    varying vec3 dir; uniform vec3 top,mid,low,haze; uniform float aurora,time;
    float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
    float n1(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(hash(vec2(i,1.)),hash(vec2(i+1.,1.)),f); }
    float ridge(float a,float s){ return n1(a*s)*.6+n1(a*s*2.7+9.)*.28+n1(a*s*7.+3.)*.12; }
    void main(){
      vec3 d = normalize(dir); float h = d.y + .17; float a = atan(d.x,-d.z);
      vec3 c = mix(low,mid,smoothstep(0.,.24,h)); c = mix(c,top,smoothstep(.2,.7,h));
      vec2 g = vec2(a*60.,d.y*60.); vec2 id = floor(g); float r = hash(id);
      float star = step(.972,r)*smoothstep(.32,.0,length(fract(g)-.5))*(.6+.4*sin(time*2.+r*90.));
      c += star*smoothstep(.12,.45,h);
      float wave = sin(a*5.+time*.18)*.05+sin(a*11.-time*.25)*.025;
      float band = exp(-pow((h-.36-wave)*9.,2.))*(.55+.45*sin(a*38.+time*.6+wave*30.));
      c += aurora*band*mix(vec3(.15,.95,.6),vec3(.45,.35,1.),smoothstep(.3,.5,h))*.75;
      vec3 m = normalize(vec3(.36,.1,-1.)); float md = distance(d,m);
      c = mix(c,vec3(1.,.97,.86),smoothstep(.075,.07,md)); c += vec3(1.,.85,.6)*exp(-md*9.)*.35;
      float r1 = ridge(a+4.,3.2)*.2+.03, r2 = ridge(a+11.,5.)*.13;
      c = mix(c,mix(mid,haze,.45),smoothstep(r1+.004,r1-.004,h));
      c = mix(c,vec3(.93,.96,1.),smoothstep(r1+.004,r1-.004,h)*smoothstep(r1-.05,r1-.01,h)*smoothstep(.12,.2,r1)*.5);
      c = mix(c,haze*.88,smoothstep(r2+.004,r2-.004,h));
      c = mix(haze,c,smoothstep(-.02,.09,h));
      gl_FragColor = vec4(c,1.); 
      #include <colorspace_fragment>
    }`,
});

export class World {
  constructor(scene, { shadows }) {
    this.scene = scene;
    scene.fog = new THREE.Fog(0xffffff, 40, 150);
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 24), skyMaterial());
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.ambient = new THREE.HemisphereLight(0xffffff, 0x8890b0, 1.75);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.3);
    this.sun.position.set(14, 26, 12);
    this.sun.target.position.set(0, 0, -14);
    if (shadows) {
      this.sun.castShadow = true;
      this.sun.shadow.mapSize.set(1536, 1536);
      Object.assign(this.sun.shadow.camera, { left: -24, right: 24, top: 38, bottom: -26, near: 1, far: 90 });
      this.sun.shadow.bias = -0.002;
      this.sun.shadow.normalBias = 0.06;
    }
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(420, 300, 24, 70), new THREE.MeshLambertMaterial({ map: driftTexture() }));
    this.ground.material.map.repeat.set(420 / DRIFT, 300 / DRIFT);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.set(0, -0.06, -115);
    this.roadMap = roadTexture();
    this.roadMap.repeat.set(1, 300 / ROAD_WIDTH);
    this.road = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 300, 4, 90), new THREE.MeshLambertMaterial({ map: this.roadMap }));
    this.road.rotation.x = -Math.PI / 2;
    this.road.position.set(0, 0, -115);
    this.ground.receiveShadow = this.road.receiveShadow = shadows;
    scene.add(this.sky, this.ambient, this.sun, this.sun.target, this.ground, this.road);

    this.pools = {};
    this.slots = [];
    for (let i = 0; i < 26; i++) this.slots.push({ kind: 'roadside', side: i % 2 ? 1 : -1, z: 12 - Math.floor(i / 2) * (LOOP / 13) });
    for (let i = 0; i < 44; i++) this.slots.push({ kind: 'scatter', side: i % 2 ? 1 : -1, z: 12 - i * (LOOP / 44) });
    this.createSnowfall();
    this.colors = Object.fromEntries(['top', 'mid', 'low', 'fog', 'ground', 'sun', 'amb'].map((k) => [k, new THREE.Color()]));
    this.reset();
  }

  reset() {
    this.stage = 0;
    this.rage = 0;
    this.gateObject?.removeFromParent();
    this.gateObject = null;
    for (const slot of this.slots) this.dress(slot);
    this.blend(0);
  }

  /** Start at a later chapter, used by checkpoints. */
  jumpTo(progress) {
    this.blend(progress);
    for (const slot of this.slots) this.dress(slot);
  }

  /** Remove scenery that would overlap a delivery house. */
  makeRoom(house) {
    for (const slot of this.slots) {
      if (slot.side === Math.sign(house.x) && Math.abs(slot.z - house.z) < 7 && Math.abs(slot.x) < 21) slot.object.visible = false;
    }
  }

  createSnowfall() {
    const count = 900;
    const data = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) data.set([rand(-35, 35), rand(0, 26), rand(-68, 6)], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(data, 3));
    this.snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.24, map: flakeTexture(), transparent: true, opacity: 0.9, depthWrite: false }));
    this.snow.frustumCulled = false;
    this.scene.add(this.snow);
  }

  /** Give a roadside slot a new model that fits the current stage. */
  dress(slot) {
    if (slot.object) {
      slot.object.visible = false;
      this.pools[slot.type].push(slot.object);
    }
    const list = (slot.kind === 'roadside' ? ROADSIDE : SCATTER)[this.stage];
    slot.type = pick(list);
    this.pools[slot.type] ??= [];
    slot.object = this.pools[slot.type].pop();
    if (!slot.object) {
      slot.object = MODELS[slot.type]();
      this.scene.add(slot.object);
    }
    const o = slot.object;
    o.visible = true;
    const near = slot.kind === 'roadside';
    const cottage = slot.type.startsWith('cottage');
    slot.x = slot.side * (near ? (slot.type === 'mound' ? 9.6 : slot.type === 'spire' ? 10.5 : 8.1) : cottage ? rand(13, 26) : rand(13, 52));
    o.position.set(slot.x, slot.type === 'lantern' ? (near ? rand(2.6, 4) : rand(3, 13)) : 0, slot.z);
    o.rotation.y = cottage ? slot.side * -rand(0.35, 0.8) : near ? (slot.side > 0 ? Math.PI : 0) : rand(0, 6);
    if (slot.type === 'lamp') o.rotation.y = 0;
    o.scale.setScalar(near ? (slot.type === 'spire' ? 0.55 : 0.95) : rand(0.85, 1.45));
  }

  /** Hide scenery on the camera side while the tree smash plays out in profile. */
  clearView(clear) {
    for (const slot of this.slots) if (slot.side > 0) slot.object.visible = !clear;
  }

  raiseGate(z) {
    if (!this.gateObject) this.gateObject = MODELS.gate();
    this.gateObject.position.set(0, 0, z);
    this.scene.add(this.gateObject);
  }

  /** Blend sky, fog and light for overall progress 0..1 (1 = boss arena). */
  blend(progress) {
    let i = STAGES.length - 1;
    while (i > 0 && progress < STAGES[i].at) i--;
    const from = STAGES[Math.max(0, i - 1)], to = STAGES[i];
    const t = i === 0 ? 1 : Math.min(1, (progress - to.at) / 0.05 + (i === STAGES.length - 1 ? this.bossBlend ?? 1 : 0));
    const a = new THREE.Color(), b = new THREE.Color();
    for (const key in this.colors) this.colors[key].copy(a.set(from[key]).lerp(b.set(to[key]), t).lerp(b.set(RAGE[key]), this.rage));
    const u = this.sky.material.uniforms, c = this.colors;
    u.top.value.copy(c.top); u.mid.value.copy(c.mid); u.low.value.copy(c.low); u.haze.value.copy(c.fog);
    u.aurora.value = from.aurora + (to.aurora - from.aurora) * t;
    this.scene.fog.color.copy(c.fog);
    this.ground.material.color.copy(c.ground);
    this.sun.color.copy(c.sun);
    this.ambient.color.copy(c.amb).lerp(a.set(0xffffff), 0.45);
    const changed = i !== this.stage;
    this.stage = i;
    return changed;
  }

  update(dt, speed, camera) {
    const u = this.sky.material.uniforms;
    u.time.value += dt;
    this.sky.position.copy(camera.position);
    this.roadMap.offset.y += (speed * dt) / ROAD_WIDTH;
    this.ground.material.map.offset.y += (speed * dt) / DRIFT;
    for (const slot of this.slots) {
      slot.z += speed * dt;
      if (slot.z > 20) { slot.z -= LOOP; this.dress(slot); }
      slot.object.position.z = slot.z;
    }
    if (this.gateObject) {
      this.gateObject.position.z += speed * dt;
      if (this.gateObject.position.z > 20) { this.gateObject.removeFromParent(); this.gateObject = null; }
    }
    const p = this.snow.geometry.attributes.position;
    const wind = this.stage >= 3 ? 7 + this.rage * 12 : 1.5;
    for (let i = 0; i < p.count; i++) {
      let x = p.getX(i) + wind * dt, y = p.getY(i) - (3 + (i % 5)) * dt, z = p.getZ(i) + speed * dt * 0.8;
      if (y < 0) y += 26;
      if (z > 6) z -= 74;
      if (x > 35) x -= 70;
      p.setXYZ(i, x, y, z);
    }
    p.needsUpdate = true;
  }
}
