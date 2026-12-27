/** The player: reindeer team, wheeled sleigh and Santa. Handles steering, hopping and animation. */
import * as THREE from 'three';
import { LANES, PLAYER } from '../config.js';
import { sculpt, box, sph, cyl, cone, ring, capsule, tube, profile, halo, damp } from '../core/toolkit.js';
import { createSanta } from './santa.js';

const RED = 0xb32430, DEEP = 0x8a1822, GOLD = 0xd9a441, WOOD = 0x8a5a34, IRON = 0x565c6b, HIDE = 0xa8693c, CREAM = 0xf0dfc4;

function createReindeer(phase) {
  const deer = new THREE.Group();
  const body = sculpt('deer-body', () => {
    const parts = [
      { g: capsule(0.42, 0.95), c: HIDE, p: [0, 1.45, 0], r: [Math.PI / 2, 0, 0] },
      { g: capsule(0.25, 0.6), c: HIDE, p: [0, 1.95, -0.85], r: [-0.55, 0, 0] },
      { g: sph(0.32), c: CREAM, p: [0, 1.62, -0.85], s: [0.95, 1.1, 0.8] },
      { g: sph(0.29), c: HIDE, p: [0, 2.42, -1.15], s: [0.9, 0.95, 1.1] },
      { g: capsule(0.16, 0.25), c: 0x8b5632, p: [0, 2.32, -1.48], r: [Math.PI / 2 - 0.2, 0, 0] },
      { g: sph(0.1, 8, 6), c: 0x2a1c1a, p: [0, 2.33, -1.74] },
      { g: sph(0.16, 8, 6), c: CREAM, p: [0, 1.72, 0.85], s: [0.8, 1.3, 0.8] },
      { g: ring(0.45, 0.075), c: DEEP, p: [0, 1.48, -0.5] },
      { g: ring(0.45, 0.06), c: DEEP, p: [0, 1.46, 0.15] },
      { g: ring(0.3, 0.06), c: DEEP, p: [0, 1.98, -0.92], r: [0.95, 0, 0] },
    ];
    for (const x of [-1, 1]) {
      const antler = 0x7d6450;
      parts.push(
        { g: cone(0.1, 0.32, 6), c: HIDE, p: [x * 0.32, 2.58, -1.0], r: [0, 0, x * -1.1] },
        { g: sph(0.06, 8, 6), c: 0x191317, p: [x * 0.25, 2.48, -1.3] },
        { g: tube([[x * 0.12, 2.65, -1.05], [x * 0.35, 3.0, -0.9], [x * 0.62, 3.3, -0.95], [x * 0.6, 3.72, -1.05]], 0.05), c: antler },
        { g: tube([[x * 0.38, 3.02, -0.9], [x * 0.42, 3.25, -1.15], [x * 0.38, 3.5, -1.25]], 0.04, 6), c: antler },
        { g: tube([[x * 0.6, 3.3, -0.95], [x * 0.85, 3.42, -0.95], [x * 0.95, 3.65, -1]], 0.04, 6), c: antler },
        { g: sph(0.08, 8, 6), c: 0xffcf4a, p: [x * 0.72, 3.22, -0.95] },
        { g: sph(0.08, 8, 6), c: 0xffcf4a, p: [x * 0.4, 1.6, -0.72] },
        { g: sph(0.08, 8, 6), c: 0xffcf4a, p: [x * 0.44, 1.62, 0.15] });
    }
    return parts;
  }, { outline: 0.035 });
  deer.add(body);

  const legs = [[-0.24, -0.5, 0], [0.24, -0.5, 0.5], [-0.24, 0.5, Math.PI], [0.24, 0.5, Math.PI + 0.5]].map(([x, z, offset]) => {
    const leg = sculpt('deer-leg', () => [
      { g: capsule(0.13, 0.45), c: HIDE, p: [0, -0.28, 0] },
      { g: capsule(0.085, 0.4), c: HIDE, p: [0, -0.75, 0] },
      { g: cyl(0.12, 0.12, 0.18, 8), c: CREAM, p: [0, -1.0, 0] },
      { g: cyl(0.09, 0.13, 0.16, 8), c: 0x2a1f22, p: [0, -1.14, 0] },
    ], { outline: 0.03 });
    leg.position.set(x, 1.25, z);
    leg.userData.offset = offset;
    deer.add(leg);
    return leg;
  });
  deer.userData = { legs, body, phase };
  return deer;
}

function createCarriage() {
  const root = new THREE.Group();
  root.add(sculpt('carriage', () => {
    const side = [[-2.2, 1.0], [-2.35, 1.9], [-2.6, 2.55], [-1.6, 2.2], [0, 1.75], [1.2, 1.75], [1.9, 2.15], [2.3, 1.7], [1.9, 1.05], [0, 0.85], [-2.2, 1.0]];
    const parts = [
      { g: profile(side, 0.14), c: RED, p: [-1.25, 0, 0] }, { g: profile(side, 0.14), c: RED, p: [1.25, 0, 0] },
      { g: box(2.4, 0.16, 3.9), c: WOOD, p: [0, 1.02, 0.1] },
      { g: box(2.5, 1.35, 0.16), c: RED, p: [0, 1.65, 2.2], r: [0.14, 0, 0] },
      { g: box(2.76, 0.16, 0.26), c: GOLD, p: [0, 2.36, 2.33] }, { g: box(2.76, 0.16, 0.26), c: GOLD, p: [0, 1.02, 2.18] },
      { g: box(2.4, 0.7, 0.16), c: RED, p: [0, 1.4, -1.9], r: [-0.3, 0, 0] },
      { g: box(2.2, 0.35, 0.8), c: DEEP, p: [0, 1.5, 0.2] },
      { g: cyl(0.09, 0.09, 3.2), c: IRON, p: [0, 0.85, 1.3], r: [0, 0, Math.PI / 2] }, { g: cyl(0.09, 0.09, 3.2), c: IRON, p: [0, 0.85, -1.2], r: [0, 0, Math.PI / 2] },
      { g: box(0.16, 0.16, 5.4), c: WOOD, p: [0, 1.0, -4.3] },
      // gilded snowflake on the tailboard
      ...[0, 1, 2].map((i) => ({ g: box(0.07, 0.86, 0.06), c: GOLD, p: [0, 1.7, 2.32], r: [0.14, 0, i * Math.PI / 3] })),
      { g: tube([[-1.15, 1.25, 2.27], [-0.95, 1.65, 2.32], [-0.62, 1.4, 2.3], [-0.85, 1.25, 2.28]], 0.045), c: GOLD },
      { g: tube([[1.15, 1.25, 2.27], [0.95, 1.65, 2.32], [0.62, 1.4, 2.3], [0.85, 1.25, 2.28]], 0.045), c: GOLD },
    ];
    for (const x of [-1.25, 1.25]) {
      parts.push(
        { g: tube([[x, 2.55, 2.55], [x, 2.2, 1.5], [x, 1.8, 0], [x, 1.8, -1.2], [x, 2.2, -1.9], [x, 1.72, -2.32]], 0.1, 24), c: GOLD },
        { g: ring(0.24, 0.09), c: GOLD, p: [x, 2.72, 2.75], r: [0, Math.PI / 2, 0] },
        { g: tube([[x, 1.45, -5.6], [x, 1.5, -3.5], [x * 0.6, 1.6, -1.9]], 0.035), c: 0x4b2c1c });
      // lanterns
      parts.push({ g: box(0.34, 0.46, 0.34), c: 0xffcf6b, p: [x * 1.28, 2.2, 2.5], lit: false },
        { g: cone(0.32, 0.26, 4), c: 0x5d4326, p: [x * 1.28, 2.55, 2.5], r: [0, Math.PI / 4, 0] },
        { g: box(0.42, 0.08, 0.42), c: 0x5d4326, p: [x * 1.28, 1.95, 2.5] });
    }
    // cargo
    const gifts = [[-0.75, 2.1, 1.55, 0.62, 0x2f8f56], [0.72, 2.05, 1.6, 0.56, 0x3f7fc4], [0.75, 2.52, 1.45, 0.42, 0xd13340], [-0.72, 2.58, 1.6, 0.36, 0x7b4aa8]];
    parts.push({ g: sph(0.62), c: 0x9a744a, p: [0, 2.0, 1.5], s: [1, 1.05, 0.85] }, { g: ring(0.32, 0.12), c: 0x9a744a, p: [0, 2.62, 1.5], r: [Math.PI / 2, 0, 0] },
      { g: tube([[0.05, 2.55, 1.5], [0.1, 3.05, 1.5], [0.3, 3.15, 1.5], [0.42, 2.95, 1.5]], 0.07), c: 0xf4ede0 });
    for (const [x, y, z, s, c] of gifts) {
      parts.push({ g: box(s, s, s), c, p: [x, y, z] }, { g: box(s * 1.04, s * 1.04, s * 0.2), c: 0xffd36a, p: [x, y, z] },
        { g: box(s * 0.2, s * 1.04, s * 1.04), c: 0xffd36a, p: [x, y, z] },
        { g: ring(s * 0.16, 0.04), c: 0xffd36a, p: [x - s * 0.15, y + s * 0.62, z] }, { g: ring(s * 0.16, 0.04), c: 0xffd36a, p: [x + s * 0.15, y + s * 0.62, z] });
    }
    return parts;
  }));
  const wheels = [[-1.55, 1.3, 1], [1.55, 1.3, 1], [-1.5, -1.2, 0.85], [1.5, -1.2, 0.85]].map(([x, z, s]) => {
    const wheel = sculpt('wheel', () => [
      { g: ring(0.78, 0.12, Math.PI * 2, 22), c: IRON, r: [0, Math.PI / 2, 0] },
      { g: ring(0.68, 0.08, Math.PI * 2, 22), c: RED, r: [0, Math.PI / 2, 0] },
      { g: cyl(0.2, 0.2, 0.3), c: GOLD, r: [0, 0, Math.PI / 2] },
      ...[0, 1, 2, 3].map((i) => ({ g: box(0.1, 1.4, 0.12), c: 0xc8323a, r: [i * Math.PI / 4, 0, 0] })),
    ]);
    wheel.position.set(x, 0.9 * s, z);
    wheel.scale.setScalar(s);
    root.add(wheel);
    return wheel;
  });
  for (const x of [-1.6, 1.6]) {
    const h = halo(0xffb347, 2.4, 0.7);
    h.position.set(x, 2.2, 2.75);
    root.add(h);
  }
  root.userData = { wheels };
  return root;
}

export class Sleigh {
  constructor() {
    this.root = new THREE.Group();
    this.carriage = createCarriage();
    this.santa = createSanta();
    this.santa.position.set(0, 1.05, -0.35);
    this.santa.scale.setScalar(1.12);
    this.carriage.add(this.santa);
    this.root.add(this.carriage);
    this.team = [[-0.95, -3.9], [0.95, -3.9], [-0.95, -6.6], [0.95, -6.6]].map(([x, z], i) => {
      const deer = createReindeer(i * 0.7);
      deer.position.set(x, 0, z);
      this.root.add(deer);
      return deer;
    });
    this.light = new THREE.PointLight(0xffb45e, 16, 20, 1.6);
    this.light.position.set(0, 4.5, 4.5);
    this.root.add(this.light);
    this.reset();
  }

  reset() {
    this.lane = 1;
    this.x = 0;
    this.y = 0;
    this.velocityY = 0;
    this.invulnerable = 0;
    this.gait = 0;
    this.recoil = 0;
    this.aimYaw = 0;
    this.root.visible = true;
    this.root.position.set(0, 0, 0);
  }

  get airborne() { return this.y > 0; }

  steer(direction) {
    const next = Math.max(0, Math.min(LANES.length - 1, this.lane + direction));
    const moved = next !== this.lane;
    this.lane = next;
    return moved;
  }

  hop() {
    if (this.y > 0.02) return false;
    this.velocityY = PLAYER.hopVelocity;
    this.y = 0.03;
    return true;
  }

  /** World position of the blaster muzzle. */
  muzzle(target) { return target.set(this.x + 0.1 - Math.sin(this.aimYaw) * 1.6, this.y + 2.75, -2.2); }

  update(dt, speed) {
    const before = this.x;
    this.x = damp(this.x, LANES[this.lane], PLAYER.laneSharpness, dt);
    if (this.y > 0) {
      this.velocityY -= PLAYER.gravity * dt;
      this.y = Math.max(0, this.y + this.velocityY * dt);
    }
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.recoil = Math.max(0, this.recoil - dt * 6);
    this.gait += dt * speed * 0.5;

    const lean = dt > 0 ? (this.x - before) / dt : 0;
    this.root.position.set(this.x, this.y, 0);
    this.root.rotation.y = damp(this.root.rotation.y, -lean * 0.012, 14, dt);
    this.root.rotation.z = damp(this.root.rotation.z, -lean * 0.006, 14, dt);
    this.root.rotation.x = this.y > 0 ? this.velocityY * 0.012 : 0;
    this.root.visible = this.invulnerable <= 0 || Math.floor(this.invulnerable * 14) % 2 === 0;

    for (const wheel of this.carriage.userData.wheels) wheel.rotation.x -= dt * speed * 0.9;
    this.carriage.position.y = Math.abs(Math.sin(this.gait * 1.7)) * 0.05;
    for (const deer of this.team) {
      const { legs, body, phase } = deer.userData;
      const t = this.gait + phase;
      body.position.y = Math.abs(Math.sin(t)) * 0.16;
      body.rotation.x = Math.sin(t * 2) * 0.03;
      for (const leg of legs) {
        leg.rotation.x = this.y > 0 ? (leg.position.z < 0 ? 0.9 : -0.9) : Math.sin(t * 1.0 + leg.userData.offset) * 0.85;
        leg.position.y = 1.25 + body.position.y;
      }
    }
    const { torso, gun } = this.santa.userData;
    torso.rotation.y = damp(torso.rotation.y, this.aimYaw, 16, dt);
    gun.position.z = -0.35 + this.recoil * 0.22;
  }
}
