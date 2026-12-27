/** Everything on the road that is not a snowman: cookies, candy canes, ice hazards and thrown ice. */
import * as THREE from 'three';
import { RUN, PLAYER } from '../config.js';
import { sculpt, box, sph, cyl, cone, tube, halo } from '../core/toolkit.js';
import { createIceBall } from '../entities/snowmen.js';

const MODELS = {
  cookie: () => sculpt('cookie', () => {
    const parts = [{ g: cyl(0.62, 0.62, 0.2, 18), c: 0xd9974f, r: [Math.PI / 2, 0, 0] }, { g: cyl(0.5, 0.5, 0.24, 18), c: 0xe8b36c, r: [Math.PI / 2, 0, 0] }];
    for (const [x, y] of [[0, 0.1], [-0.28, 0.2], [0.27, 0.22], [-0.2, -0.24], [0.22, -0.2]]) parts.push({ g: sph(0.1, 8, 6), c: 0x5a2f22, p: [x, y, 0.1], s: [1, 1, 0.7] }, { g: sph(0.1, 8, 6), c: 0x5a2f22, p: [x, y, -0.1], s: [1, 1, 0.7] });
    return parts;
  }),
  cane: () => {
    const g = sculpt('cane-pickup', () => {
      const path = new THREE.CatmullRomCurve3([[-0.3, -1.1, 0], [-0.3, 0.4, 0], [-0.2, 0.9, 0], [0.2, 1.1, 0], [0.6, 0.85, 0], [0.62, 0.5, 0]].map((p) => new THREE.Vector3(...p)));
      return Array.from({ length: 11 }, (_, i) => ({ g: tube([0, 0.5, 1].map((k) => path.getPointAt((i + k) / 11).toArray()), 0.2, 3), c: i % 2 ? 0xe03540 : 0xfffaf0 }));
    });
    const h = halo(0xff6b6b, 4.5, 0.8);
    h.position.z = -0.3;
    g.add(h);
    return g;
  },
  wall: () => sculpt('ice-wall', () => {
    const parts = [{ g: box(3.3, 0.7, 0.9), c: 0x9fdcf7, p: [0, 0.35, 0] }, { g: sph(0.8, 10, 6), c: 0xf0f8ff, p: [-1, 0.1, 0.4], s: [1.3, 0.5, 0.8] }, { g: sph(0.7, 10, 6), c: 0xf0f8ff, p: [1.1, 0.1, 0.4], s: [1.2, 0.5, 0.8] }];
    for (let i = 0; i < 6; i++) parts.push({ g: cone(0.3, 0.85 + (i % 2) * 0.3, 5), c: i % 2 ? 0x74c5ec : 0xc5eefd, p: [-1.35 + i * 0.54, 0.95, 0], flat: true });
    return parts;
  }),
  pillar: () => sculpt('ice-pillar', () => [
    { g: cone(1.15, 6, 6), c: 0x7ccdf2, p: [0, 2.8, 0], flat: true }, { g: cone(0.8, 4, 6), c: 0xc0ecfd, p: [0.75, 1.8, 0.3], r: [0, 0, -0.25], flat: true },
    { g: cone(0.75, 3.4, 6), c: 0x9bdcf8, p: [-0.75, 1.5, 0.3], r: [0, 0, 0.28], flat: true }, { g: sph(1.4, 10, 6), c: 0xf0f8ff, s: [1.2, 0.35, 1] },
  ]),
  ball: () => createIceBall(0.75),
};

const HEIGHT = { cookie: 1.3, cane: 1.9, wall: 0, pillar: 0, ball: 1.0 };

export class Road {
  constructor(scene) {
    this.scene = scene;
    this.items = [];
    this.pools = { cookie: [], cane: [], wall: [], pillar: [], ball: [] };
  }

  add(type, x, z, { velocity = 0, y = HEIGHT[type] } = {}) {
    const object = this.pools[type].pop() ?? MODELS[type]();
    this.scene.add(object);
    object.visible = true;
    object.rotation.set(0, 0, 0);
    const item = { type, object, x, y, z, velocity, age: 0, dead: false, struck: false };
    object.position.set(x, y, z);
    this.items.push(item);
    return item;
  }

  cookies(x, z, count = 5, arc = false) {
    for (let i = 0; i < count; i++) this.add('cookie', x, z - i * 3.2, { y: 1.3 + (arc ? Math.sin((i / (count - 1)) * Math.PI) * 2.2 : 0) });
  }

  clear() {
    for (const item of this.items) this.recycle(item);
    this.items = [];
  }

  recycle(item) {
    item.object.visible = false;
    this.pools[item.type].push(item.object);
  }

  /** Move items and report contacts with the sleigh team through `on.collect(item)` and `on.crash(item)`. */
  update(dt, speed, sleigh, on) {
    for (const item of this.items) {
      item.age += dt;
      item.z += (speed + item.velocity) * dt;
      const o = item.object;
      if (item.type === 'cookie' || item.type === 'cane') {
        o.rotation.y = item.age * 3 + item.z * 0.05;
        o.position.set(item.x, item.y + Math.sin(item.age * 4) * 0.12, item.z);
        const reach = item.z > -7.6 && item.z < 1.5 && Math.abs(item.x - sleigh.x) < 1.9;
        if (reach && item.y - sleigh.y < 2.7 && !on.locked) { item.dead = true; on.collect(item); }
      } else {
        o.position.set(item.x, item.y, item.z);
        if (item.type === 'ball') { o.rotation.x += dt * 9; o.rotation.z += dt * 4; }
        const width = item.type === 'pillar' ? 2.1 : item.type === 'wall' ? 2.6 : 1.7;
        const touching = item.z > -7.2 && item.z < 1.6 && Math.abs(item.x - sleigh.x) < width;
        const cleared = item.type !== 'pillar' && sleigh.y > PLAYER.hopClearance * (item.type === 'wall' ? 0.75 : 1);
        if (touching && !cleared && !item.struck) { item.struck = true; on.crash(item); if (item.type === 'ball') item.dead = true; }
      }
      if (item.z > RUN.despawnZ) item.dead = true;
    }
    this.items = this.items.filter((item) => { if (item.dead) this.recycle(item); return !item.dead; });
  }
}
