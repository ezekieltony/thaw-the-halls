/** Lord Frostbite's battle logic: telegraphed attacks, stagger and thaw. */
import * as THREE from 'three';
import { BOSS, LANES, PLAYER } from '../config.js';
import { additive, damp, pick } from '../core/toolkit.js';
import { createWishBubble, setWish, WISHES } from '../core/wishes.js';
import { createFrostbite } from './snowmen.js';

const SCALE = 1.75;

export class Boss {
  constructor(scene) {
    this.root = createFrostbite();
    this.root.scale.setScalar(SCALE);
    this.warnings = LANES.map((x) => {
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 42, 1, 16), additive(0xff3b4e, 0));
      mesh.rotation.x = -Math.PI / 2;
      mesh.position.set(x, 0.12, -8);
      scene.add(mesh);
      return mesh;
    });
    this.bubble = createWishBubble(3.4);
    scene.add(this.bubble);
    // Icicles drop on wherever the player stands; a ring marks each landing spot.
    this.icicles = Array.from({ length: 6 }, () => {
      const mesh = new THREE.Mesh(new THREE.ConeGeometry(0.9, 5, 6), new THREE.MeshToonMaterial({ color: 0xa5e4ff }));
      mesh.rotation.x = Math.PI;
      const mark = new THREE.Mesh(new THREE.RingGeometry(1.05, 1.6, 32), additive(0xff3b4e, 0.9));
      mark.rotation.x = -Math.PI / 2;
      scene.add(mesh, mark);
      return { mesh, mark, t: -1, x: 0, z: -4 };
    });
    this.beam = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 0.4, 1, 16, 8, true), additive(0x3fb8ff, 0.75));
    this.wave = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 13, 7), new THREE.MeshToonMaterial({ color: 0x9be3ff }));
    this.wave.rotation.z = Math.PI / 2;
    scene.add(this.root, this.beam, this.wave);
    this.hide();
  }

  hide() {
    this.active = false;
    this.root.visible = this.bubble.visible = false;
    this.cancel();
    this.warnings.forEach((w) => { w.material.opacity = 0; });
  }

  enter(rules) {
    Object.assign(this, { active: true, rules, maxHp: BOSS.hp * rules.bossHealth, hp: BOSS.hp * rules.bossHealth, raging: false, rageTime: 0, wishIn: 0, wish: 0, x: 0, y: -13, age: 0, hit: 0, attack: null, wait: 1.6, allies: 2, stunned: false, thawed: false, last: '' });
    const { evil, kind, hat, fury } = this.root.userData;
    hat.visible = evil.visible = true;
    fury.visible = false;
    this.root.userData.frostGlow.forEach((g) => { g.visible = true; });
    hat.position.set(0, 5.88, 0.05);
    hat.rotation.set(0, 0, 0);
    kind.visible = false;
    this.root.visible = true;
  }

  get health() { return Math.max(0, this.hp / this.maxHp); }

  damage(amount) {
    if (this.stunned || this.rageTime > 0) return;
    // The first phase always ends at the threshold, so a big hit cannot skip the second.
    const floor = this.raging ? 0 : this.maxHp * BOSS.rageAt;
    this.hp = Math.max(floor, this.hp - amount);
    this.hit = 1;
    if (this.hp <= 0) { this.stunned = true; this.cancel(); }
  }

  cancel() {
    this.attack = null;
    this.beam.visible = this.wave.visible = false;
    this.icicles.forEach((i) => { i.t = -1; i.mesh.visible = i.mark.visible = false; });
  }

  /** True once, when health first reaches the second phase. */
  get readyToRage() { return !this.raging && this.hp <= this.maxHp * BOSS.rageAt; }

  rage() {
    this.raging = true;
    this.rageTime = BOSS.rageTime;
    this.wait = 0.5;
    this.cancel();
    this.root.userData.fury.visible = true;
    this.root.userData.frostGlow.forEach((g) => { g.visible = false; });
  }

  thaw() {
    this.thawed = true;
    this.root.userData.evil.visible = this.root.userData.fury.visible = false;
    this.root.userData.kind.visible = true;
  }

  chooseAttack() {
    const options = ['volley', 'slam', 'breath', this.health < 0.75 ? 'minions' : 'volley', ...(this.raging ? ['icicles', 'icicles'] : [])].filter((n) => n !== this.last);
    this.last = pick(options);
    const safe = Math.floor(Math.random() * 3);
    const lanes = { volley: [0, 1, 2].filter((l) => l !== safe), slam: [0, 1, 2], breath: [0, 1, 2].filter((l) => l !== safe), minions: [], icicles: [] }[this.last];
    this.attack = { type: this.last, lanes, t: 0, windup: ['minions', 'icicles'].includes(this.last) ? 0.6 : 1.0 - (1 - this.health) * 0.18, fired: false };
  }

  /** @param {object} game used for player position, spawning and damage */
  update(dt, game, fighting) {
    this.age += dt;
    this.hit = Math.max(0, this.hit - dt * 7);
    this.y = damp(this.y, 0, 2.6, dt);
    if (!this.stunned) this.x = damp(this.x, Math.sin(this.age * 0.6) * 2.6, 3, dt);
    const { left, right } = this.root.userData;
    const a = this.attack;
    let raise = Math.sin(this.age * 2) * 0.08, stomp = Math.abs(Math.sin(this.age * 4)) * 0.35;

    const { hat } = this.root.userData;
    if (this.rageTime > 0) {
      this.rageTime -= dt;
      raise = -2.5;
      stomp = Math.abs(Math.sin(this.age * 18)) * 0.25;
      hat.position.x += dt * 5;
      hat.position.y += dt * (BOSS.rageTime * 0.9 + this.rageTime * 2.2 - 4);
      hat.position.z -= dt * 5;
      hat.rotation.z -= dt * 9;
      if (this.rageTime <= 0) hat.visible = false;
    }
    this.updateWish(dt, game);
    this.updateIcicles(dt, game, fighting);

    if (fighting && !this.stunned && this.rageTime <= 0) {
      if (!a) {
        this.wait -= dt;
        if (this.wait <= 0) { this.chooseAttack(); game.sound.warn(); }
      } else {
        a.t += dt;
        raise = a.t < a.windup ? -2.3 * Math.min(1, a.t / (a.windup * 0.7)) : -0.2;
        if (a.t >= a.windup) this.perform(a, dt, game);
      }
    }
    this.warnings.forEach((w, lane) => {
      const on = a && a.lanes.includes(lane) && a.t < a.windup && !this.stunned;
      w.material.opacity = on ? 0.28 + Math.sin(a.t * 24) * 0.14 : 0;
    });

    if (this.stunned && !this.thawed) { raise = 0.35; stomp = 0; }
    if (this.thawed) { raise = -2.4 + Math.sin(this.age * 9) * 0.35; stomp = Math.abs(Math.sin(this.age * 5)) * 1.1; }
    left.rotation.x = damp(left.rotation.x, raise, 14, dt);
    right.rotation.x = damp(right.rotation.x, raise, 14, dt);
    this.root.position.set(this.x + this.hit * Math.sin(this.age * 60) * 0.12, this.y + stomp, BOSS.z);
    this.root.rotation.x = damp(this.root.rotation.x, this.stunned && !this.thawed ? 0.22 : 0, 5, dt);
    this.root.rotation.z = Math.sin(this.age * (this.stunned && !this.thawed ? 5 : 2)) * 0.04;
  }

  /** He keeps changing his mind about the present he wants. */
  updateWish(dt, game) {
    this.wishIn -= dt;
    if (this.wishIn <= 0) {
      this.wishIn = BOSS.wishTime;
      this.wish = (this.wish + 1 + Math.floor(Math.random() * (WISHES.length - 1))) % WISHES.length;
      setWish(this.bubble, this.wish);
      this.pop = 1;
    }
    this.pop = Math.max(0, (this.pop ?? 0) - dt * 3);
    this.bubble.visible = this.rules.wishes && !this.stunned && !this.thawed && !game.special && this.y > -2;
    this.bubble.scale.setScalar(1 + this.pop * 0.5);
    this.bubble.position.set(this.x + 5.6, this.y + 11.2, BOSS.z + 2);
  }

  updateIcicles(dt, game, fighting) {
    for (const i of this.icicles) {
      if (i.t < 0) continue;
      i.t += dt;
      const landing = 0.95;
      i.mark.visible = i.t < landing;
      i.mark.position.set(i.x, 0.16, i.z);
      i.mark.scale.setScalar(1.6 - Math.min(1, i.t / landing) * 0.6);
      i.mesh.visible = i.t > landing - 0.4;
      i.mesh.position.set(i.x, 2.2 + Math.max(0, (landing - i.t) / 0.4) * 24, i.z + Math.max(0, i.t - landing) * 26);
      if (!i.landed && i.t >= landing) {
        i.landed = true;
        game.effects.chunks(i.x, 0.8, i.z, 10, true);
        game.effects.shake = Math.max(game.effects.shake, 0.3);
        game.sound.hit();
        if (fighting && Math.abs(i.x - game.sleigh.x) < 1.8) game.hurt();
      }
      if (i.t > landing + 0.7) { i.t = -1; i.mesh.visible = false; }
    }
  }

  dropIcicle(x) {
    const i = this.icicles.find((c) => c.t < 0);
    if (i) Object.assign(i, { t: 0, x, landed: false });
  }

  perform(a, dt, game) {
    const after = a.t - a.windup;
    if (!a.fired) {
      a.fired = true;
      if (a.type === 'volley') {
        for (const lane of a.lanes) game.road.add('ball', LANES[lane], BOSS.z + 3, { velocity: 24, y: 1.1 });
        game.sound.hit();
      } else if (a.type === 'slam') {
        this.wave.visible = true;
        this.wave.position.set(0, 0.35, BOSS.z + 4);
        game.effects.ring(this.x, BOSS.z + 3, 0x9be3ff, 12);
        game.effects.shake = Math.max(game.effects.shake, 0.55);
        game.sound.roar();
      } else if (a.type === 'breath') {
        a.lane = pick(a.lanes);
        this.beam.visible = true;
        game.sound.noise({ d: 1, v: 0.35, f: 900, to: 3000 });
      } else if (a.type === 'icicles') {
        a.drops = 0;
      } else {
        const kinds = this.health < 0.4 ? ['runner', 'thrower', 'runner'] : ['grunt', 'runner', 'grunt'];
        game.patternWish = game.randomWish();
        LANES.forEach((x, i) => game.addSnowman(kinds[i], x, BOSS.z - 6 - i * 5));
        game.road.cookies(pick(LANES), BOSS.z - 10, 5);
      }
      if (a.type !== 'minions' && Math.random() < 0.55) game.road.cookies(pick(LANES), BOSS.z - 12, 4);
    }
    if (a.type === 'slam') {
      this.wave.position.z += 46 * dt;
      this.wave.rotation.x += dt * 10;
      const z = this.wave.position.z;
      if (!a.hit && z > -6.5 && z < 1.2 && game.sleigh.y < PLAYER.hopClearance * 0.7) { a.hit = true; game.hurt(); }
      if (z > 14) { this.wave.visible = false; this.finish(); }
    } else if (a.type === 'breath') {
      // The beam sweeps from one marked lane to the other.
      const t = Math.min(1, after / 1.1);
      const [from, to] = a.lane === a.lanes[0] ? a.lanes : [...a.lanes].reverse();
      const jump = Math.abs(from - to) === 2 && t > 0.35 && t < 0.65;
      const x = jump ? 99 : LANES[t < 0.5 && Math.abs(from - to) === 2 ? from : to] * t + LANES[from] * (1 - t);
      const lane = Math.abs(from - to) === 2 ? LANES[t < 0.5 ? from : to] : x;
      this.aimBeam(lane);
      this.beam.material.opacity = jump ? 0.1 : 0.65 + Math.sin(after * 50) * 0.2;
      if (!jump && Math.abs(lane - game.sleigh.x) < 1.6) game.hurt();
      if (t >= 1) { this.beam.visible = false; this.finish(); }
    } else if (a.type === 'icicles') {
      if (after >= a.drops * 0.62) {
        if (a.drops++ >= 5) this.finish();
        else { this.dropIcicle(LANES[game.sleigh.lane]); game.sound.warn(); }
      }
    } else if (after > 0.35) this.finish();
  }

  aimBeam(x) {
    const from = new THREE.Vector3(this.x, 8, BOSS.z + 2.4), to = new THREE.Vector3(x, 1.5, 0);
    this.beam.position.copy(from).add(to).multiplyScalar(0.5);
    this.beam.scale.set(1, from.distanceTo(to), 1);
    this.beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.sub(from).normalize());
  }

  finish() {
    this.attack = null;
    const [slow, fast] = BOSS.attackGap;
    this.wait = (fast + (slow - fast) * this.health) * this.rules.bossGap;
  }
}
