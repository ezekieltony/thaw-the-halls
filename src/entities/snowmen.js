/** Frozen-hearted snowmen, their thawed selves, and the giant Lord Frostbite. All face +z (the player). */
import * as THREE from 'three';
import { sculpt, box, sph, cyl, cone, ring, capsule, tube, halo, rand } from '../core/toolkit.js';
import { createWishBubble, setWish } from '../core/wishes.js';

const SNOW = 0xe9f3fc, SHADE = 0xd2e4f5, TWIG = 0x5b3d2c, COAL = 0x2a2833, CARROT = 0xf08030, ICE = 0x8fd8f5;

const snowBody = () => [
  { g: sph(0.72), c: SNOW, p: [0, 0.78, 0], s: [1, 0.92, 0.95] },
  { g: sph(0.52), c: SNOW, p: [0, 1.6, 0] },
  { g: sph(0.26, 10, 8), c: SHADE, p: [-0.4, 0.14, 0.15], s: [1, 0.7, 1.3] },
  { g: sph(0.26, 10, 8), c: SHADE, p: [0.4, 0.14, 0.15], s: [1, 0.7, 1.3] },
  { g: sph(0.07, 8, 6), c: COAL, p: [0, 1.78, 0.49] }, { g: sph(0.07, 8, 6), c: COAL, p: [0, 1.52, 0.53] },
  { g: sph(0.08, 8, 6), c: COAL, p: [0, 0.95, 0.69] },
];

const twigArm = (id, side) => sculpt(id, () => [
  { g: tube([[0, 0, 0], [side * 0.35, 0.05, 0.1], [side * 0.7, 0.22, 0.25]], 0.075), c: TWIG },
  ...[-0.5, 0, 0.5].map((a) => ({
    g: tube([[side * 0.68, 0.2, 0.24], [side * (0.86 + Math.abs(a) * -0.1), 0.32 + a * 0.35, 0.35], [side * 0.92, 0.3 + a * 0.6, 0.55]], 0.045, 6), c: TWIG,
  })),
]);

function frozenHead(eyes) {
  const parts = [
    { g: sph(0.46), c: SNOW, p: [0, 2.3, 0] },
    { g: cone(0.1, 0.55, 8), c: CARROT, p: [0, 2.3, 0.65], r: [Math.PI / 2 + 0.15, 0, 0] },
    { g: sph(0.3, 14, 10), c: 0x2b1520, p: [0, 2.1, 0.27], s: [1.05, 0.5, 0.75] },
  ];
  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 0.12;
    parts.push({ g: cone(0.05, 0.13, 4), c: 0xf3ead2, p: [x, 2.17, 0.49 - Math.abs(x) * 0.35], r: [Math.PI, 0, 0] },
      { g: cone(0.05, 0.12, 4), c: 0xf3ead2, p: [x, 2.02, 0.47 - Math.abs(x) * 0.35] });
  }
  for (const s of [-1, 1]) {
    parts.push({ g: sph(0.1, 10, 8), c: eyes, p: [s * 0.18, 2.42, 0.4], lit: false },
      { g: box(0.26, 0.08, 0.12), c: SHADE, p: [s * 0.18, 2.54, 0.42], r: [0, 0, s * 0.55] });
  }
  return parts;
}

const shards = () => [
  { g: cone(0.12, 0.6, 5), c: ICE, p: [-0.3, 2.0, -0.4], r: [-0.6, 0, 0.5], flat: true },
  { g: cone(0.1, 0.5, 5), c: ICE, p: [0.32, 1.95, -0.38], r: [-0.6, 0, -0.6], flat: true },
];

const DRESS = {
  grunt: () => [...frozenHead(0xffd23e), ...shards(),
    { g: cone(0.09, 0.4, 5), c: 0x3d7a4a, p: [0.25, 2.78, 0], r: [0, 0, -0.5] }],
  runner: () => [...frozenHead(0xffa62e),
    { g: sph(0.47, 14, 8), c: 0x7a5c40, p: [0, 2.47, -0.03], s: [1.02, 0.85, 1.02] },
    { g: ring(0.42, 0.11), c: 0xd8c8a8, p: [0, 2.55, 0], r: [Math.PI / 2 - 0.1, 0, 0] },
    { g: sph(0.16, 8, 6), c: 0xd8c8a8, p: [0, 2.93, -0.03] },
    { g: ring(0.4, 0.13), c: 0xa8323a, p: [0, 1.95, 0], r: [Math.PI / 2, 0, 0] },
    { g: box(0.24, 0.75, 0.1), c: 0xa8323a, p: [0.28, 1.6, 0.5], r: [0.1, 0, 0.15] },
    { g: box(0.25, 0.14, 0.11), c: 0x5f8a48, p: [0.28, 1.65, 0.505], r: [0.1, 0, 0.15] },
    { g: box(0.25, 0.14, 0.11), c: 0x5f8a48, p: [0.32, 1.38, 0.53], r: [0.1, 0, 0.15] }],
  pothead: () => [...frozenHead(0xff3b30), ...shards(),
    { g: cyl(0.42, 0.44, 0.42, 16), c: 0x5b5b66, p: [0, 2.82, 0] }, { g: ring(0.44, 0.06), c: 0x77778a, p: [0, 2.63, 0], r: [Math.PI / 2, 0, 0] },
    { g: ring(0.12, 0.04), c: 0x44444f, p: [-0.52, 2.82, 0] }, { g: ring(0.12, 0.04), c: 0x44444f, p: [0.52, 2.82, 0] },
    ...[-0.22, 0, 0.22].map((x) => ({ g: cone(0.07, 0.3, 5), c: 0x9a9aac, p: [x, 3.15, 0] }))],
  thrower: () => [...frozenHead(0xff5a2e), ...shards(),
    { g: cone(0.09, 0.4, 5), c: 0x3d7a4a, p: [-0.25, 2.78, 0], r: [0, 0, 0.5] }],
};

export function createSnowman(kind) {
  const root = new THREE.Group();
  const frozen = new THREE.Group();
  frozen.add(sculpt(`snowman-${kind}`, () => [...snowBody(), ...DRESS[kind]()]));
  const left = twigArm('twig-l', -1), right = twigArm('twig-r', 1);
  left.position.set(-0.42, 1.68, 0);
  right.position.set(0.42, 1.68, 0);
  if (kind === 'thrower') {
    const ball = createIceBall(0.36);
    ball.position.set(0.95, 0.5, 0.5);
    right.add(ball);
  }
  frozen.add(left, right);
  root.add(frozen);

  const happy = createHappySnowman();
  happy.visible = false;
  root.add(happy);
  root.userData = { frozen, happy, left, right };
  return root;
}

export function createHappySnowman() {
  return sculpt('snowman-happy', () => [
    ...snowBody(),
    { g: sph(0.46), c: SNOW, p: [0, 2.3, 0] },
    { g: cone(0.09, 0.42, 8), c: CARROT, p: [0, 2.3, 0.6], r: [Math.PI / 2, 0, 0] },
    { g: sph(0.07, 8, 6), c: COAL, p: [-0.17, 2.42, 0.41] }, { g: sph(0.07, 8, 6), c: COAL, p: [0.17, 2.42, 0.41] },
    { g: sph(0.08, 8, 6), c: 0xffa3a0, p: [-0.3, 2.22, 0.34] }, { g: sph(0.08, 8, 6), c: 0xffa3a0, p: [0.3, 2.22, 0.34] },
    { g: tube([[-0.18, 2.14, 0.4], [0, 2.04, 0.44], [0.18, 2.14, 0.4]], 0.035, 8), c: COAL },
    { g: ring(0.4, 0.11), c: 0xf8f3ea, p: [0, 2.56, 0], r: [Math.PI / 2, 0, 0] },
    { g: cone(0.4, 0.7, 12), c: 0xd22b36, p: [0, 2.9, 0], r: [0, 0, -0.12] },
    { g: sph(0.13, 8, 6), c: 0xf8f3ea, p: [0.08, 3.28, 0] },
    { g: ring(0.4, 0.12), c: 0x2f8f56, p: [0, 1.94, 0], r: [Math.PI / 2, 0, 0] },
    { g: tube([[-0.42, 1.7, 0], [-0.8, 2.1, 0.1], [-0.95, 2.5, 0.1]], 0.07), c: TWIG },
    { g: tube([[0.42, 1.7, 0], [0.8, 2.1, 0.1], [0.95, 2.5, 0.1]], 0.07), c: TWIG },
  ]);
}

export function createIceBall(radius = 0.6) {
  const ball = sculpt('ice-ball', () => {
    const parts = [{ g: new THREE.IcosahedronGeometry(1, 1), c: 0xb9e8fb, flat: true }];
    const spikes = new THREE.IcosahedronGeometry(1, 0).attributes.position;
    const seen = new Set();
    for (let i = 0; i < spikes.count; i++) {
      const v = new THREE.Vector3().fromBufferAttribute(spikes, i);
      const key = v.toArray().map((n) => n.toFixed(1)).join();
      if (seen.has(key)) continue;
      seen.add(key);
      const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v));
      parts.push({ g: cone(0.26, 0.75, 5), c: 0x7fd0f2, p: v.multiplyScalar(1.2).toArray(), r: [e.x, e.y, e.z], flat: true });
    }
    return parts;
  }, { outline: 0.06 });
  ball.scale.setScalar(radius);
  return ball;
}

/** The giant. Built at 1:1 with a snowman, then scaled by the boss controller. */
export function createFrostbite() {
  const root = new THREE.Group();
  root.add(sculpt('boss-body', () => {
    const parts = [
      { g: sph(1.5, 20, 14), c: SNOW, p: [0, 1.9, 0], s: [1.08, 0.95, 0.95] },
      { g: sph(1.3, 20, 14), c: SNOW, p: [0, 3.5, 0.05], s: [1.2, 0.92, 0.95] },
      { g: sph(0.8), c: SHADE, p: [-1.0, 0.7, 0.1], s: [0.9, 1, 1] }, { g: sph(0.8), c: SHADE, p: [1.0, 0.7, 0.1], s: [0.9, 1, 1] },
      { g: sph(0.55), c: SNOW, p: [-1.05, 0.25, 0.4], s: [1.1, 0.6, 1.3] }, { g: sph(0.55), c: SNOW, p: [1.05, 0.25, 0.4], s: [1.1, 0.6, 1.3] },
      { g: sph(0.75), c: SHADE, p: [-1.65, 4.1, 0], s: [1.1, 0.85, 1] }, { g: sph(0.75), c: SHADE, p: [1.65, 4.1, 0], s: [1.1, 0.85, 1] },
      { g: sph(0.95), c: SNOW, p: [0, 5.0, 0.15] },
      { g: cone(0.2, 1.15, 9), c: CARROT, p: [0.05, 4.95, 1.5], r: [Math.PI / 2 + 0.3, 0, 0] },
      { g: new THREE.OctahedronGeometry(0.2), c: ICE, p: [0, 3.9, 1.26], s: [1.3, 0.9, 0.8] }, { g: new THREE.OctahedronGeometry(0.2), c: ICE, p: [0, 3.2, 1.28], s: [1.3, 0.9, 0.8] },
      { g: new THREE.OctahedronGeometry(0.2), c: ICE, p: [0, 2.2, 1.45], s: [1.3, 0.9, 0.8] },
    ];
    for (const s of [-1, 1]) {
      for (let i = 0; i < 8; i++) {   // hanging chain, alternating link orientation
        const t = i / 7;
        parts.push({ g: ring(0.15, 0.055, Math.PI * 2, 10), c: 0x76808f, p: [s * (1.75 - t * 0.95), 4.72 - t * 1.5, 0.7 + Math.sin(t * 1.9) * 0.62], r: [0, i % 2 ? 1.3 : 0.2, s * 0.55] });
      }
      parts.push(
        { g: cone(0.3, 1.6, 5), c: ICE, p: [s * 1.95, 5.1, -0.1], r: [0, 0, s * -0.5], flat: true },
        { g: cone(0.24, 1.2, 5), c: 0xb9ecff, p: [s * 2.4, 4.6, 0.1], r: [0, 0, s * -1.05], flat: true },
        { g: cone(0.2, 1.1, 5), c: ICE, p: [s * 1.45, 5.2, -0.3], r: [-0.3, 0, s * -0.15], flat: true });
      for (let i = 0; i < 4; i++) parts.push({ g: cone(0.08, 0.6, 5), c: 0xbdeafc, p: [s * (1.25 + i * 0.26), 3.35, 0.35], r: [Math.PI, 0, 0], flat: true });
    }
    return parts;
  }, { outline: 0.06 }));

  const hat = sculpt('boss-hat', () => {
    const parts = [
      { g: cyl(0.62, 0.68, 1.15, 16), c: 0x40322f, p: [0, 0.57, 0], r: [0, 0, 0.05] },
      { g: cyl(1.08, 1.08, 0.13, 18), c: 0x40322f, r: [0.05, 0, 0.05] },
      { g: cyl(0.7, 0.71, 0.24, 16), c: 0x6b7480, p: [0, 0.2, 0], r: [0, 0, 0.05] },
      { g: sph(0.62, 12, 8), c: SNOW, p: [-0.03, 1.12, 0], s: [1, 0.25, 1] },
    ];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      parts.push({ g: cone(0.07, 0.42, 5), c: 0xbdeafc, p: [Math.cos(a), -0.22, Math.sin(a)], r: [Math.PI, 0, 0], flat: true });
    }
    return parts;
  }, { outline: 0.06 });
  // Revealed when the hat flies off: a crown of ice and burning eyes.
  const fury = sculpt('boss-fury', () => {
    const parts = [];
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      parts.push({ g: cone(0.17, i % 2 ? 0.8 : 1.3, 5), c: i % 2 ? 0xc9efff : ICE, p: [Math.cos(a) * 0.62, 6.05, 0.1 + Math.sin(a) * 0.62], r: [Math.sin(a) * 0.35, 0, -Math.cos(a) * 0.35], flat: true });
    }
    for (const s of [-1, 1]) parts.push({ g: sph(0.21, 12, 8), c: 0xff5040, p: [s * 0.38, 5.3, 0.96], lit: false });
    return parts;
  });
  for (const s of [-1, 1]) {
    const h = halo(0xff3020, 1.7, 0.75);
    h.position.set(s * 0.38, 5.3, 1.25);
    fury.add(h);
  }

  const evil = sculpt('boss-evil', () => {
    const parts = [{ g: sph(0.72, 18, 12), c: 0x121b2c, p: [0, 4.62, 0.55], s: [1.05, 0.55, 0.75] }];
    for (let i = 0; i < 7; i++) {
      const x = (i - 3) * 0.19;
      parts.push({ g: cone(0.09, 0.34, 4), c: 0xe4f6ff, p: [x, 4.82, 1.06 - x * x * 0.65], r: [Math.PI, 0, 0] },
        { g: cone(0.09, 0.3, 4), c: 0xe4f6ff, p: [x, 4.42, 1.02 - x * x * 0.65] });
    }
    for (const s of [-1, 1]) {
      parts.push({ g: sph(0.19, 12, 8), c: 0x6ff0ff, p: [s * 0.38, 5.3, 0.95], lit: false },
        { g: box(0.62, 0.18, 0.25), c: SHADE, p: [s * 0.4, 5.52, 0.96], r: [0, 0, s * 0.5] });
    }
    return parts;
  });
  const frostGlow = [];
  for (const s of [-1, 1]) {
    const h = halo(0x4fe0ff, 1.7, 0.9);
    h.position.set(s * 0.38, 5.3, 1.2);
    evil.add(h);
    frostGlow.push(h);
  }
  const kind = sculpt('boss-kind', () => [
    { g: sph(0.14, 10, 8), c: COAL, p: [-0.36, 5.25, 0.98] }, { g: sph(0.14, 10, 8), c: COAL, p: [0.36, 5.25, 0.98] },
    { g: sph(0.17, 10, 8), c: 0xff9f9c, p: [-0.6, 4.85, 0.8] }, { g: sph(0.17, 10, 8), c: 0xff9f9c, p: [0.6, 4.85, 0.8] },
    { g: tube([[-0.42, 4.68, 0.95], [0, 4.45, 1.06], [0.42, 4.68, 0.95]], 0.07, 10), c: COAL },
    { g: ring(0.9, 0.24), c: 0xc8202b, p: [0, 4.22, 0.1], r: [Math.PI / 2, 0, 0] },
  ]);
  kind.visible = false;

  const arm = (side) => {
    const g = sculpt(`boss-arm${side}`, () => [
      { g: tube([[0, 0, 0], [side * 0.55, -0.7, 0.2], [side * 0.7, -1.7, 0.6]], 0.42), c: TWIG },
      { g: tube([[side * 0.65, -1.3, 0.4], [side * 0.8, -2.1, 0.8], [side * 0.7, -2.7, 1.1]], 0.52), c: 0x6d4a35 },
      { g: sph(0.62), c: 0x5b3d2c, p: [side * 0.7, -2.8, 1.15], s: [1, 0.85, 1] },
      { g: tube([[side * 0.6, -1.0, 0.3], [side * 1.25, -0.8, 0.2], [side * 1.6, -0.2, 0.1]], 0.12, 6), c: TWIG },
      { g: tube([[side * 0.8, -1.7, 0.6], [side * 1.45, -1.6, 0.5], [side * 1.9, -1.2, 0.4]], 0.11, 6), c: TWIG },
      ...[-0.4, -0.13, 0.14, 0.4].map((x) => ({ g: cone(0.14, 0.75, 5), c: 0xc6eefc, p: [side * 0.7 + x, -3.0, 1.8], r: [Math.PI / 2 + 0.5, 0, 0], flat: true })),
      { g: cone(0.16, 0.8, 5), c: ICE, p: [side * 0.95, -1.9, 0.3], r: [0, 0, side * -1.1], flat: true },
    ], { outline: 0.06 });
    g.position.set(side * 1.85, 4.0, 0.1);
    root.add(g);
    return g;
  };
  const left = arm(-1), right = arm(1);
  root.add(evil, kind, hat, fury);
  root.userData = { evil, kind, left, right, hat, fury, frostGlow };
  return root;
}

const LEAP_TIME = 0.65; // seconds from thawing to joining the parade

/** One enemy on the road. Reused through a pool. */
export class Snowman {
  constructor(kind, scene) {
    this.kind = kind;
    this.root = createSnowman(kind);
    this.bubble = createWishBubble();
    this.root.add(this.bubble);
    this.root.visible = false;
    this.active = false;
    scene.add(this.root);
  }

  spawn(stats, x, z, wish) {
    this.wish = wish;
    this.wrong = 0;
    if (wish !== null) setWish(this.bubble, wish);
    this.bubble.visible = wish !== null;
    Object.assign(this, { active: true, thawed: false, hp: stats.hp, stats, x, z, y: 0, age: rand(0, 6), hit: 0, targetX: x, weaveIn: rand(0.5, 1.2), throwIn: rand(0.5, 1), leap: 0, struck: false, missed: false });
    const { frozen, happy } = this.root.userData;
    frozen.visible = true;
    happy.visible = false;
    this.root.visible = true;
    this.root.scale.setScalar(stats.scale);
    this.root.rotation.set(0, 0, 0);
  }

  /**
   * Thawed: leap straight to a place beside the sleigh.
   * @param {{x: number, z: number, aboard: boolean}} seat `aboard` means the parade is full, so he hops into the sleigh
   */
  thaw(seat) {
    this.thawed = true;
    this.bubble.visible = false;
    this.leap = 0;
    this.seat = seat;
    this.from = { x: this.x, y: this.y, z: this.z };
    this.root.userData.frozen.visible = false;
    this.root.userData.happy.visible = true;
  }

  update(dt, speed) {
    this.age += dt;
    this.hit = Math.max(0, this.hit - dt * 5);
    const { left, right, frozen } = this.root.userData;
    // Bubbles grow with distance so the wish can be read early, and shake when the gift was wrong.
    this.wrong = Math.max(0, this.wrong - dt * 3);
    const size = 1 + Math.max(0, -this.z - 14) / 26;
    this.bubble.scale.setScalar(size);
    this.bubble.position.set(Math.sin(this.age * 50) * this.wrong * 0.25, 3.5 + size * 0.75, 0.3);
    if (this.thawed) {
      this.leap = Math.min(1, this.leap + dt / LEAP_TIME);
      const t = this.leap, { seat, from } = this;
      this.x = from.x + (seat.x - from.x) * t;
      this.z = from.z + (seat.z - from.z) * t;
      this.y = from.y * (1 - t) + Math.sin(t * Math.PI) * 5 + (seat.aboard ? 2.4 * t : 0);
      const size = this.stats.scale + ((seat.aboard ? 0.25 : 0.85) - this.stats.scale) * t;
      this.root.scale.setScalar(size);
      this.root.rotation.y = t * Math.PI * 3;   // one and a half turns, so he lands facing the road ahead
      this.root.position.set(this.x, this.y, this.z);
      return;
    } else {
      this.z += (speed + this.stats.walk) * dt;
      this.x += (this.targetX - this.x) * Math.min(1, dt * 5);
      this.y = Math.abs(Math.sin(this.age * 7)) * 0.22;
      frozen.rotation.z = Math.sin(this.age * 7) * 0.1;
      frozen.rotation.x = this.hit * -0.35;
      left.rotation.z = Math.sin(this.age * 9) * 0.4 - 0.2;
      right.rotation.z = Math.cos(this.age * 9) * 0.4 + 0.2;
    }
    this.root.position.set(this.x, this.y, this.z);
    const s = this.stats.scale * (1 + this.hit * 0.12);
    this.root.scale.set(s, this.stats.scale * (1 - this.hit * 0.1), s);
  }

  retire() {
    this.active = false;
    this.root.visible = false;
  }
}
