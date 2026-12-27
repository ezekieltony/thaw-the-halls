/** Homes waiting for a delivery. A house turns to gold for exactly as long as a gift can reach it. */
import * as THREE from 'three';
import { DELIVERY } from '../config.js';
import { halo, pick, toon } from '../core/toolkit.js';
import { createCottage, createGoldenCottage } from '../world/world.js';

const X = 12.6;
const LAST_CHANCE = -5;

export class Houses {
  constructor(scene) {
    this.gold = toon.clone();
    this.gold.emissive.set(0xffa800);
    this.pool = Array.from({ length: 5 }, (_, i) => {
      const root = new THREE.Group();
      const plain = createCottage(i);
      const golden = createGoldenCottage();
      golden.traverse((o) => { if (o.material === toon) o.material = this.gold; });
      const shine = halo(0xffc040, 19, 0.9);
      shine.position.set(0, 3.2, -2.6);
      golden.add(shine);
      root.add(plain, golden);
      root.visible = false;
      scene.add(root);
      return { root, plain, golden, shine, active: false, done: false, open: false, x: 0, z: 0, age: 0 };
    });
  }

  spawn(z) {
    const house = this.pool.find((h) => !h.active);
    if (!house) return null;
    const side = pick([-1, 1]);
    Object.assign(house, { active: true, done: false, open: false, x: side * X, z, age: 9 });
    house.root.visible = true;
    house.root.rotation.y = side * -0.5;
    this.show(house);
    return house;
  }

  show(house) {
    house.golden.visible = house.open;
    house.plain.visible = !house.open;
  }

  clear() { for (const h of this.pool) { h.active = h.open = false; h.root.visible = false; } }

  deliver(house) { house.done = true; house.age = 0; }

  /** @param {() => void} onOpen called when a house lights up */
  update(dt, speed, onOpen) {
    for (const h of this.pool) {
      if (!h.active) continue;
      h.age += dt;
      h.z += speed * dt;
      const open = !h.done && h.z > -DELIVERY.range && h.z < LAST_CHANCE;
      if (open !== h.open) {
        h.open = open;
        this.show(h);
        if (open) { h.age = 0; onOpen(); }
      }
      this.gold.emissiveIntensity = 0.42 + Math.sin(performance.now() / 160) * 0.16;
      h.root.position.set(h.x, 0, h.z);
      h.root.scale.setScalar(1.05 + Math.max(0, 0.4 - h.age) * 0.5 * Math.sin(h.age * 30));
      if (h.z > 18) { h.active = false; h.root.visible = false; }
    }
  }
}
