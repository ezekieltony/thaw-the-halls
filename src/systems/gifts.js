/** Santa's gift projectiles: pooled, gently homing presents. */
import * as THREE from 'three';
import { GIFT } from '../config.js';
import { sculpt, box, ring } from '../core/toolkit.js';
import { WISHES } from '../core/wishes.js';

const COLORS = WISHES.map(({ color }) => [color, 0xfff1cf]);

const model = (i) => {
  const [paper, ribbon] = COLORS[i];
  return sculpt(`gift-${i}`, () => [
    { g: box(0.62, 0.62, 0.62), c: paper }, { g: box(0.66, 0.66, 0.16), c: ribbon }, { g: box(0.16, 0.66, 0.66), c: ribbon },
    { g: ring(0.14, 0.05), c: ribbon, p: [-0.13, 0.42, 0] }, { g: ring(0.14, 0.05), c: ribbon, p: [0.13, 0.42, 0] },
  ], { shadow: false });
};

export class Gifts {
  constructor(scene) {
    this.pool = Array.from({ length: 72 }, (_, i) => {
      const wish = i % COLORS.length;
      const object = model(wish);
      object.visible = false;
      scene.add(object);
      return { object, wish, live: false, position: object.position, velocity: new THREE.Vector3() };
    });
  }

  /** @param {{point: () => THREE.Vector3|null}|null} target homing target, or null to fly along `direction` */
  fire(from, direction, target, wish) {
    const gift = this.pool.find((g) => !g.live && g.wish === wish);
    if (!gift) return;
    gift.live = true;
    gift.age = 0;
    gift.target = target;
    gift.position.copy(from);
    gift.velocity.copy(direction).multiplyScalar(GIFT.speed);
    gift.object.visible = true;
  }

  retire(gift) { gift.live = false; gift.object.visible = false; }
  clear() { this.pool.forEach((g) => this.retire(g)); }

  update(dt, onMove) {
    for (const gift of this.pool) {
      if (!gift.live) continue;
      gift.age += dt;
      const aim = gift.target?.point();
      if (aim) gift.velocity.copy(aim).sub(gift.position).setLength(GIFT.speed);
      gift.position.addScaledVector(gift.velocity, dt);
      gift.object.rotation.x += dt * 13;
      gift.object.rotation.y += dt * 9;
      if (gift.age > 1.6 || gift.position.y < 0) this.retire(gift);
      else onMove(gift);
    }
  }
}
