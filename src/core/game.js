/** Game director: owns the scene, the state machine and the rules that connect every system. */
import * as THREE from 'three';
import { BOSS, DELIVERY, DIFFICULTY, ENEMIES, GIFT, LEVELS, MATCH, PLAYER, RUN, SPIRIT, STAGES } from '../config.js';
import { BEND, damp, pick } from './toolkit.js';
import { comboMultiplier, levelForXp, levelProgress, rankFor } from './progression.js';
import { WISHES } from './wishes.js';
import { World } from '../world/world.js';
import { Sleigh } from '../entities/sleigh.js';
import { createBuffSanta } from '../entities/santa.js';
import { Snowman, createHappySnowman, createIceBall } from '../entities/snowmen.js';
import { Boss } from '../entities/boss.js';
import { Road } from '../systems/road.js';
import { Gifts } from '../systems/gifts.js';
import { Houses } from '../systems/houses.js';
import { Spawner } from '../systems/spawner.js';
import { Effects } from '../systems/effects.js';

const FESTIVE = [0xffd45c, 0xff5a5a, 0x5fe08a, 0x6cc4ff];
const ICY = [0xbdf0ff, 0x74d2ff, 0xffffff];
/** States in which the sleigh is under player control. */
const PLAYING = new Set(['run', 'boss']);
const CHAPTERS = ['Chapter one', 'Chapter two', 'Chapter three', 'Chapter four'];
const SONGS = ['ride', 'wish', 'deck', 'merry'];   // one carol per chapter
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (v) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

export class Game {
  constructor({ hud, sound, shadows, calmMotion }) {
    this.hud = hud;
    this.sound = sound;
    this.calmMotion = calmMotion;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    this.world = new World(this.scene, { shadows });
    this.sleigh = new Sleigh();
    this.scene.add(this.sleigh.root);
    this.buff = createBuffSanta();
    this.buff.visible = false;
    this.scene.add(this.buff);
    this.boss = new Boss(this.scene);
    this.road = new Road(this.scene);
    this.gifts = new Gifts(this.scene);
    this.houses = new Houses(this.scene);
    this.effects = new Effects(this.scene);
    this.spawner = new Spawner();
    this.snowmen = [];
    this.allies = Array.from({ length: 8 }, (_, i) => {
      const ally = createHappySnowman();
      ally.visible = false;
      ally.position.set((i % 2 ? 1 : -1) * 7, 0, 0.5 - Math.floor(i / 2) * 3.8);
      ally.rotation.y = Math.PI;
      this.scene.add(ally);
      return ally;
    });
    this.allyBalls = Array.from({ length: BOSS.allyCap }, () => {
      const ball = createIceBall(0.4);
      ball.visible = false;
      this.scene.add(ball);
      return { ball, t: -1 };
    });
    this.lookAt = new THREE.Vector3(0, 2, -4);
    this.time = 0;
    this.setDifficulty('easy');
    this.toTitle();
  }

  /* ---------- State changes ---------- */
  toTitle() {
    this.reset();
    this.state = 'title';
    this.hud.show('title');
  }

  reset() {
    this.sleigh.reset();
    this.road.clear();
    this.gifts.clear();
    this.houses.clear();
    this.boss.hide();
    this.spawner.reset();
    this.snowmen.forEach((s) => s.retire());
    this.allies.forEach((a) => { a.visible = false; a.scale.setScalar(0.85); });
    this.allyBalls.forEach((b) => { b.t = -1; b.ball.visible = false; });
    this.buff.visible = false;
    this.world.bossBlend = 0;
    this.world.reset();
    Object.assign(this, {
      runTime: 0, speed: RUN.startSpeed, hearts: PLAYER.maxHearts, xp: 0, score: 0, spirit: 0, cookies: 0,
      saved: 0, met: 0, streak: 0, fireIn: 0, rapid: 0, special: null, hintIndex: 0, gift: 0, patternWish: 0, delivered: 0, freeze: 0, thaws: 0, wrongHintAt: 0, fightTime: 0,
    });
  }

  setDifficulty(name) {
    this.difficulty = name;
    this.rules = DIFFICULTY[name];
  }

  startRun() {
    this.reset();
    this.checkpoint = null;
    this.state = 'run';
    this.hud.show('play');
    this.hud.banner(STAGES[0].name, CHAPTERS[0]);
    this.sound.play('ride');
  }

  startBoss() {
    this.state = 'bossIntro';
    this.introTime = 0;
    this.road.clear();
    this.snowmen.forEach((s) => s.retire());
    this.houses.clear();
    this.saveCheckpoint(true);
    this.boss.enter(this.rules);
    this.world.bossBlend = 0;
    this.sound.play('duel');
    this.sound.roar();
    this.effects.shake = 1;
    this.hud.cutIn('boss');
  }

  saveCheckpoint(boss = false) {
    const { xp, score, saved, met, delivered, runTime } = this;
    this.checkpoint = { boss, state: { xp, score, saved, met, delivered, runTime } };
  }

  /** Continue from the start of the current chapter, or from the boss. */
  retry() {
    const { boss, state } = this.checkpoint;
    this.reset();
    Object.assign(this, state);
    this.hintIndex = 99;
    this.world.jumpTo(this.journey);
    this.hud.show('play');
    if (boss) { this.startBoss(); return; }
    this.spawner.skipLesson();
    this.state = 'run';
    this.hud.banner(STAGES[this.world.stage].name, CHAPTERS[this.world.stage]);
    this.sound.play(SONGS[this.world.stage]);
  }

  finish(won) {
    this.state = won ? 'won' : 'lost';
    if (won) this.score += this.hearts * 1000 + this.saved * 50;
    let best = 0;
    try {
      best = Number(localStorage.getItem('thaw-best')) || 0;
      if (this.score > best) localStorage.setItem('thaw-best', String(Math.round(this.score)));
    } catch { /* storage unavailable */ }
    this.sound.play(won ? 'ride' : null);
    this.hud.result({
      won, score: Math.round(this.score), saved: this.saved, met: this.met, best: Math.round(best),
      rank: rankFor(this), atBoss: this.boss.active, delivered: this.delivered, canRetry: Boolean(this.checkpoint),
    });
  }

  /* ---------- Player intents ---------- */
  steer(direction) { if (PLAYING.has(this.state) && this.sleigh.steer(direction)) this.sound.noise({ d: 0.12, v: 0.08, f: 1400 }); }
  hop() { if (PLAYING.has(this.state) && this.sleigh.hop()) this.sound.hop(); }

  unleash() {
    if (this.state === 'finisher' || (PLAYING.has(this.state) && this.spirit >= SPIRIT.max)) {
      const finisher = this.state === 'finisher';
      this.special = { t: 0, finisher, resume: this.state, x: this.boss.active ? this.boss.x : 0, z: this.boss.active ? BOSS.z + 9 : -22, hit: false };
      this.state = 'special';
      this.spirit = 0;
      this.sound.charge();
      this.hud.prompt('');
      this.hud.cutIn('smash');
    }
  }

  selectGift(index) {
    if (!this.rules.wishes || index === this.gift) return;
    this.gift = index;
    this.sound.select();
  }

  cycleGift(direction) { this.selectGift((this.gift + direction + WISHES.length) % WISHES.length); }

  /* ---------- Rules ---------- */
  randomWish() { return Math.floor(Math.random() * WISHES.length); }

  addHouse() {
    const house = this.houses.spawn(-150);
    if (house) this.world.makeRoom(house);
  }

  deliver(house) {
    this.houses.deliver(house);
    this.delivered++;
    this.score += DELIVERY.score;
    this.gainXp(DELIVERY.xp);
    this.gainSpirit(SPIRIT.perDelivery);
    this.sound.deliver();
    this.effects.burst(house.x, 5, house.z, FESTIVE, 34, 11);
    this.popup(`Delivered! +${DELIVERY.score}`, house.x, 8, house.z);
  }

  gainXp(amount) {
    const before = levelForXp(this.xp);
    this.xp += amount;
    const after = levelForXp(this.xp);
    if (after > before) {
      this.sound.level();
      this.hud.banner(LEVELS[after].name, `Level ${after + 1}`);
      this.effects.ring(this.sleigh.x, 0, 0xffd45c, 9);
    }
  }

  gainSpirit(amount) {
    const before = this.spirit;
    this.spirit = Math.min(SPIRIT.max, this.spirit + amount);
    if (before < SPIRIT.max && this.spirit >= SPIRIT.max) {
      this.sound.ready();
      this.hud.hint(this.input?.touch ? 'Christmas spirit full! Tap the star' : 'Christmas spirit full! Press E for the tree');
    }
  }

  hurt() {
    if (this.sleigh.invulnerable > 0 || !PLAYING.has(this.state)) return;
    this.hearts--;
    this.streak = 0;
    this.sleigh.invulnerable = PLAYER.invulnerable;
    this.effects.shake = 0.8;
    this.effects.burst(this.sleigh.x, 2, -3, ICY, 22, 11);
    this.sound.hurt();
    this.hud.hurt();
    if (this.hearts <= 0) this.finish(false);
  }

  addSnowman(kind, x, z = RUN.spawnZ) {
    let snowman = this.snowmen.find((s) => !s.active && s.kind === kind);
    if (!snowman) this.snowmen.push(snowman = new Snowman(kind, this.scene));
    const wish = Math.random() < 0.8 ? this.patternWish : this.randomWish();
    snowman.spawn(ENEMIES[kind], x, z, this.rules.wishes ? wish : null);
    snowman.hp *= 1 + this.journey * RUN.hardening;
    this.met++;
  }

  hitSnowman(snowman, damage) {
    if (snowman.thawed || !snowman.active) return;
    snowman.hp -= damage;
    snowman.hit = 1;
    if (snowman.hp > 0) { this.sound.hit(); return; }
    const place = this.allies[this.saved];
    snowman.thaw(place ? { x: place.position.x, z: place.position.z, aboard: false } : { x: this.sleigh.x, z: 1.2, aboard: true });
    this.saved++;
    this.streak++;
    const multiplier = comboMultiplier(this.streak);
    const points = snowman.stats.score * multiplier;
    this.score += points;
    this.gainXp(snowman.stats.xp);
    this.gainSpirit(SPIRIT.perThaw);
    this.sound.thaw(multiplier);
    this.effects.burst(snowman.x, 2, snowman.z, FESTIVE, 24, 10);
    this.effects.chunks(snowman.x, 1.6, snowman.z, 9);
    if (this.time > (this.nextFreeze ?? 0) && !this.calmMotion) { this.freeze = 0.05; this.nextFreeze = this.time + 0.45; }
    this.popup(`+${points}`, snowman.x, 4, snowman.z);
  }

  popup(text, x, y, z) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(this.camera.matrixWorldInverse);
    v.y -= v.z * v.z * BEND;
    v.applyMatrix4(this.camera.projectionMatrix);
    this.hud.popup(text, (v.x + 1) / 2, (1 - v.y) / 2);
  }

  /* ---------- Shooting ---------- */
  screenPoint(x, y, z) {
    const v = new THREE.Vector3(x, y, z).applyMatrix4(this.camera.matrixWorldInverse);
    v.y -= v.z * v.z * BEND;
    return v.applyMatrix4(this.camera.projectionMatrix);
  }

  /**
   * Targets ordered by what the player most likely means: nearest the cursor when clicking,
   * nearest in the sleigh's own lane otherwise. `locked` marks targets the first gift may home in on;
   * extra gifts from later weapon tiers may seek the rest.
   */
  findTargets() {
    const list = [];
    for (const s of this.snowmen) {
      if (s.active && !s.thawed && s.z < -5 && s.z > -GIFT.aimRange) list.push({ x: s.x, y: 1.7, z: s.z, point: () => (s.active && !s.thawed && s.z < 0 ? new THREE.Vector3(s.x, 1.7, s.z) : null) });
    }
    for (const b of this.road.items) {
      if (b.type === 'ball' && b.z < -9) list.push({ x: b.x, y: 1, z: b.z, point: () => (b.dead ? null : new THREE.Vector3(b.x, 1, b.z)) });
    }
    for (const h of this.houses.pool) {
      if (h.open) list.push({ x: h.x, y: 3, z: h.z, house: true, point: () => (h.open ? new THREE.Vector3(h.x, 3, h.z) : null) });
    }
    if (this.boss.active && !this.boss.stunned) list.push({ x: this.boss.x, y: 6, z: BOSS.z, boss: true, point: () => new THREE.Vector3(this.boss.x, 6, BOSS.z + 1) });
    const byCursor = this.input.pointerFire && !this.input.keyFire;
    for (const t of list) {
      if (byCursor) {
        const p = this.screenPoint(t.x, t.y, t.z);
        t.rank = Math.hypot((p.x - this.input.pointer.x) * this.camera.aspect, p.y - this.input.pointer.y) - (t.boss ? 0.3 : 0);
        t.locked = t.rank < (t.house ? Math.max(GIFT.cursorReach, 5 / Math.abs(t.z)) : GIFT.cursorReach);
      } else {
        // From an outer lane, spare gifts fly to the houses on that side.
        t.locked = t.boss || Math.abs(t.x - this.sleigh.x) < (t.house ? 11 : GIFT.laneReach);
        t.rank = Math.abs(t.x - this.sleigh.x) * 5 + Math.abs(t.z) * (t.boss ? 1.6 : 1) + (t.locked ? 0 : 500) + (t.house ? 60 : 0);
      }
    }
    return list.sort((a, b) => a.rank - b.rank);
  }

  shoot() {
    const level = LEVELS[levelForXp(this.xp)];
    const boosted = this.rapid > 0;
    this.fireIn = GIFT.fireInterval / (level.rate * (boosted ? 1.8 : 1));
    const targets = this.findTargets();
    const muzzle = this.sleigh.muzzle(new THREE.Vector3());
    const forward = new THREE.Vector3(0, -0.01, -1);
    const locked = Boolean(targets[0]?.locked);
    if (!locked && this.input.pointerFire && !this.input.keyFire) {
      forward.set(this.input.pointer.x, this.input.pointer.y, 0.5).unproject(this.camera).sub(this.camera.position).normalize();
      forward.y = Math.max(-0.02, forward.y * 0.3);
      forward.normalize();
    }
    const shots = level.shots + (boosted ? 1 : 0);
    for (let i = 0; i < shots; i++) {
      const target = i ? targets[locked ? i % targets.length : i - 1] ?? null : locked ? targets[0] : null;
      const from = muzzle.clone();
      from.x += (i - (shots - 1) / 2) * 0.8;
      const direction = target ? new THREE.Vector3(target.x, target.y, target.z).sub(from).normalize() : forward;
      this.gifts.fire(from, direction, target, this.rules.wishes ? this.gift : this.randomWish());
      if (!i) this.sleigh.aimYaw = Math.max(-0.9, Math.min(0.9, Math.atan2(-direction.x, -direction.z)));
    }
    this.sleigh.recoil = 1;
    this.sound.shoot();
  }

  giftMoved(gift) {
    const p = gift.position;
    const level = LEVELS[levelForXp(this.xp)];
    for (const s of this.snowmen) {
      if (!s.active || s.thawed || Math.abs(s.z - p.z) > 2.2 || Math.abs(s.x - p.x) > 1.3) continue;
      this.gifts.retire(gift);
      this.giveGift(s, gift.wish);
      this.effects.burst(p.x, p.y, p.z, FESTIVE, 6, 5);
      if (level.splash) for (const other of this.snowmen) if (other !== s && other.active && Math.hypot(other.x - s.x, other.z - s.z) < level.splash) this.giveGift(other, gift.wish, 0.5, true);
      return;
    }
    for (const h of this.houses.pool) {
      if (!h.active || h.done || Math.abs(h.z - p.z) > 3 || Math.abs(h.x - p.x) > 3) continue;
      this.gifts.retire(gift);
      this.deliver(h);
      return;
    }
    for (const b of this.road.items) {
      if (b.type !== 'ball' || b.dead || Math.abs(b.z - p.z) > 2.6 || Math.abs(b.x - p.x) > 1.3) continue;
      b.dead = true;
      this.gifts.retire(gift);
      this.effects.burst(b.x, 1.2, b.z, ICY, 14, 7);
      this.sound.hit();
      return;
    }
    if (this.boss.active && !this.boss.stunned && p.z < BOSS.z + 3.2 && Math.abs(p.x - this.boss.x) < 4) {
      this.gifts.retire(gift);
      if (this.fits(this.boss.wish, gift.wish)) {
        this.hitBoss(GIFT.damage);
        this.effects.chunks(p.x, p.y, p.z + 1, 1, true);
      } else { this.refuse(this.boss.wish); return; }
      this.gainSpirit(SPIRIT.perBossHit);
      this.effects.burst(p.x, p.y, p.z + 1, FESTIVE, 5, 6);
    }
  }

  /** On Easy any present will do. On Hard it has to be the one he wished for. */
  fits(wanted, given) { return !this.rules.wishes || wanted === given; }

  giveGift(snowman, wish, share = 1, splash = false) {
    if (this.fits(snowman.wish, wish)) {
      this.hitSnowman(snowman, GIFT.damage * share * (this.rules.wishes ? MATCH : this.rules.giftPower));
    } else if (!splash && !snowman.thawed) {
      snowman.wrong = 1;
      this.refuse(snowman.wish);
    }
  }

  /** Wrong present: a dull thud, and now and then a reminder of what was wanted. */
  refuse(wish) {
    if (this.time > (this.nextThud ?? 0)) { this.nextThud = this.time + 0.15; this.sound.wrong(); }
    if (this.time < this.wrongHintAt) return;
    this.wrongHintAt = this.time + 7;
    const label = WISHES[wish].label.toLowerCase();
    this.hud.hint(this.input.touch ? `Wrong gift! Tap the ${label}` : `Wrong gift! Press ${wish + 1} for the ${label}`);
  }

  startRage() {
    this.boss.rage();
    this.road.clear();
    this.effects.shake = 1.4;
    this.effects.chunks(this.boss.x, 9, BOSS.z, 40, true);
    this.effects.ring(this.boss.x, BOSS.z, 0xff5a5a, 30, 1);
    this.sound.roar();
    this.sound.rate = 1.16;
    this.hud.banner('Hats off', 'Lord Frostbite is furious');
  }

  hitBoss(damage) {
    this.boss.damage(damage);
    this.score += damage * 2;
    if (this.boss.readyToRage) { if (this.state === 'boss') this.startRage(); return; }
    if (this.boss.stunned && this.state === 'boss') {
      this.state = 'finisher';
      this.road.clear();
      this.snowmen.forEach((s) => { if (s.active && !s.thawed) this.hitSnowman(s, 999); });
      this.effects.shake = 0.8;
      this.sound.roar();
      this.hud.prompt(this.input.touch ? 'Tap to swing the tree!' : 'Press E to swing the tree!');
    }
  }

  /* ---------- Frame update ---------- */
  step(realDt) {
    let dt = realDt;
    this.time += dt;
    if (this.freeze > 0) { this.freeze -= dt; dt *= 0.08; }                                   // punch on every thaw
    if (this.special && this.special.t > 1.62 && this.special.t < 1.86) dt *= 0.28;           // slow motion as the tree lands
    let worldSpeed = this.speed;
    if (this.state === 'title') worldSpeed = 11;
    if (this.state === 'lost') worldSpeed = this.speed = damp(this.speed, 0, 2, dt);
    if (this.state === 'special') worldSpeed *= 0.15;
    if (this.state === 'finisher') worldSpeed *= 0.45;

    if (this.state === 'run') this.updateRun(dt);
    if (this.state === 'bossIntro') {
      this.introTime += dt;
      this.world.bossBlend = clamp01(this.introTime / 2);
      this.world.blend(1);
      this.speed = damp(this.speed, RUN.bossSpeed, 2, dt);
      if (this.introTime > 3.2) { this.state = 'boss'; this.hud.hint(this.saved ? `The ${this.saved} snowmen you saved are here to help!` : 'Dodge the red lanes. Jump the ice wave.'); }
    }
    if (this.state === 'boss') { this.fightTime += dt; this.throwSnowballs(dt); }
    if (this.boss.active && this.boss.raging && this.world.rage < 1 && !this.boss.thawed) {
      this.world.rage = Math.min(1, this.world.rage + dt * 0.6);
      this.world.blend(1);
    } else if (this.boss.thawed && this.world.rage > 0) {
      this.world.rage = Math.max(0, this.world.rage - dt * 0.7);
      this.world.blend(1);
    }
    this.updateAllies(dt);
    if (this.boss.active) this.boss.update(dt * (this.state === 'special' ? 0.3 : 1), this, this.state === 'boss');
    if (this.state === 'special') this.updateSpecial(dt);
    if (PLAYING.has(this.state)) this.updateCombat(dt);

    this.updateActors(dt, worldSpeed);
    this.effects.update(dt, worldSpeed);
    this.world.update(dt, worldSpeed, this.camera);
    this.updateCamera(dt);
    if (this.state !== 'title') this.hud.update(this);
  }

  updateRun(dt) {
    this.runTime += dt;
    const progress = Math.min(1, this.runTime / RUN.duration);
    this.speed = RUN.startSpeed + (RUN.endSpeed - RUN.startSpeed) * progress;
    this.score += this.speed * dt * 0.5;
    if (progress < 1) {
      if (this.world.blend(progress)) {
        this.hud.banner(STAGES[this.world.stage].name, CHAPTERS[this.world.stage]);
        this.sound.play(SONGS[this.world.stage]);
        this.saveCheckpoint();
        this.world.raiseGate(-90);
      }
      if (this.runTime < RUN.duration - 5) this.spawner.update(dt, this.runTime, progress, this.world.stage, this);
      const touch = this.input.touch;
      const { wishes } = this.rules;
      const hints = [
        [0.6, touch ? 'Swipe left or right to change lanes' : 'Press ← and → to change lanes'],
        [4.2, wishes
          ? (touch ? 'Tap the gift shown above his head' : 'Pick the gift above his head with 1, 2, 3, then hold click to fire')
          : (touch ? 'Gifts fire by themselves. Thaw those frozen hearts!' : 'Hold click (or F) to fire gifts. Thaw those frozen hearts!')],
        [9.4, touch ? 'Swipe up to jump over the ice' : 'Press Space to jump over the ice'],
        [12, 'Candy canes give rapid fire'],
        [21.5, touch ? 'Golden house! Drive on that side to deliver' : 'Golden house! Click it for bonus points'],
      ];
      if (this.hintIndex < hints.length && this.runTime > hints[this.hintIndex][0]) this.hud.hint(hints[this.hintIndex++][1]);
    } else this.startBoss();
  }

  updateCombat(dt) {
    this.rapid = Math.max(0, this.rapid - dt);
    this.fireIn -= dt;
    if (this.input.firing && this.fireIn <= 0) this.shoot();
    if (!this.input.firing) this.sleigh.aimYaw = 0;
  }

  updateActors(dt, speed) {
    this.sleigh.update(dt, speed);
    if (this.state === 'special') this.sleigh.root.visible = true;
    this.houses.update(dt, speed, () => this.sound.select());
    this.gifts.update(dt, (gift) => this.giftMoved(gift));
    this.road.update(dt, speed, this.sleigh, {
      locked: !PLAYING.has(this.state),
      collect: (item) => this.collect(item),
      crash: () => this.hurt(),
    });
    for (const s of this.snowmen) {
      if (!s.active) continue;
      s.update(dt, speed);
      if (!s.thawed) {
        if (s.stats.weaves && s.z > -90 && s.z < -16) {
          s.weaveIn -= dt;
          if (s.weaveIn <= 0) { s.weaveIn = 1.1; s.targetX = pick([-3.7, 0, 3.7]); }
        }
        if (s.stats.throws && s.z > -78 && s.z < -26) {
          s.throwIn -= dt;
          if (s.throwIn <= 0) { s.throwIn = 1.5; this.road.add('ball', s.x, s.z + 2, { velocity: 17 }); this.sound.warn(); }
        }
        if (s.z > -7 && s.z < 1.5 && Math.abs(s.x - this.sleigh.x) < 1.9 && this.sleigh.y < 2.1 && !s.struck) { s.struck = true; this.hurt(); }
        if (s.z > 3 && !s.missed) { s.missed = true; this.streak = 0; }
      }
      if (s.thawed && s.leap >= 1) {
        this.effects.burst(s.x, s.seat.aboard ? 3.5 : 1.5, s.z, FESTIVE, 8, 5);
        s.retire();
      }
      if (s.z > RUN.despawnZ) s.retire();
    }
  }

  collect(item) {
    if (item.type === 'cookie') {
      this.cookies++;
      this.score += 20;
      this.gainXp(4);
      this.gainSpirit(SPIRIT.perCookie);
      this.sound.cookie();
      this.effects.burst(item.x, item.y + 0.4, item.z, [0xffd98a, 0xffb55c], 5, 4);
      if (this.cookies % PLAYER.cookiesPerHeart === 0 && this.hearts < PLAYER.maxHearts) {
        this.hearts++;
        this.sound.ready();
        this.hud.hint('Warm and full: one heart restored');
      }
    } else {
      this.rapid = PLAYER.rapidFireTime;
      this.score += 150;
      this.gainSpirit(SPIRIT.perCane);
      this.sound.cane();
      this.effects.burst(item.x, item.y, item.z, [0xff5a6a, 0xffffff], 20, 9);
      this.popup('Rapid fire!', item.x, 5, item.z);
    }
  }

  /** Rescued snowmen hop along beside the sleigh for the rest of the ride. */
  updateAllies(dt) {
    const leaping = this.snowmen.filter((s) => s.active && s.thawed && !s.seat.aboard).length;
    this.allies.forEach((ally, i) => {
      ally.visible = this.state !== 'title' && i < this.saved - leaping;
      if (!ally.visible) return;
      ally.position.y = Math.abs(Math.sin(this.time * 6 + i * 1.3)) * 0.9;
    });
  }

  /** In the boss fight everyone you saved pelts Lord Frostbite together. */
  throwSnowballs(dt) {
    const helpers = Math.min(BOSS.allyCap, this.saved);
    this.boss.allies -= dt;
    if (helpers && this.boss.allies <= 0) {
      this.boss.allies = BOSS.allyInterval;
      for (let i = 0; i < helpers; i++) {
        const from = this.allies[i % this.allies.length].position;
        Object.assign(this.allyBalls[i], { t: -i * 0.06, x: from.x, z: from.z });
      }
    }
    for (const b of this.allyBalls) {
      if (b.t < -0.99 && !b.ball.visible) continue;
      if (b.x === undefined || b.t >= 1) continue;
      b.t += dt * 1.6;
      b.ball.visible = b.t > 0 && b.t < 1;
      b.ball.position.set(b.x + (this.boss.x - b.x) * b.t, 2.5 + Math.sin(b.t * Math.PI) * 6 + b.t * 2, b.z + (BOSS.z + 1 - b.z) * b.t);
      if (b.t >= 1) {
        b.ball.visible = false;
        this.effects.burst(this.boss.x, 5, BOSS.z + 3, ICY, 4, 6);
        if (this.state === 'boss') this.hitBoss(BOSS.allyDamage);
      }
    }
  }

  /** Buff Santa leaps from the sleigh and brings the Christmas tree down. */
  updateSpecial(dt) {
    const s = this.special;
    s.t += dt;
    this.world.clearView(s.t > 0.8 && s.t < 3.2);
    const t = s.t;
    this.allyBalls.forEach((b) => { b.ball.visible = false; });
    this.sleigh.santa.visible = t < 0.85 || t > 3.2;
    this.buff.visible = t >= 0.85 && t <= 3.2;
    const leap = ease((t - 0.95) / 0.75);
    const back = ease((t - 2.85) / 0.35);
    const size = (0.9 + ease((t - 0.85) / 0.5) * (this.boss.active ? 1.75 : 1.1)) * (1 - back * 0.6);
    this.buff.scale.setScalar(size);
    this.buff.position.set(
      this.sleigh.x + (s.x - this.sleigh.x) * leap,
      1.6 * (1 - leap) + Math.sin(leap * Math.PI) * 7,
      -0.5 + (s.z + 0.5) * leap);
    const windup = ease((t - 0.95) / 0.6), slam = ease((t - 1.62) / 0.2);
    this.buff.userData.arms.rotation.x = windup * 0.95 - slam * 2.35;
    if (t > 1.8 && !s.hit) {
      s.hit = true;
      const z = s.z - 5;
      this.sound.smash();
      this.effects.shake = 1.5;
      this.hud.flash();
      this.effects.ring(s.x, z, 0xffe08a, 34, 0.9);
      this.effects.ring(s.x, z, 0xff6a6a, 22, 0.7);
      this.effects.burst(s.x, 3, z, FESTIVE, 150, 26);
      this.snowmen.forEach((m) => { if (m.active && !m.thawed) this.hitSnowman(m, 999); });
      this.road.items.forEach((i) => { if (['ball', 'wall', 'pillar'].includes(i.type)) { i.dead = true; this.effects.burst(i.x, 1.5, i.z, ICY, 8, 9); } });
      this.boss.cancel();
      if (s.finisher) { this.boss.thaw(); this.score += 5000; }
      else if (this.boss.active) this.boss.damage(BOSS.treeDamage);
      this.effects.chunks(s.x, 3, z, 45, this.boss.active);
    }
    if (t > (s.finisher ? 5.4 : 3.2)) {
      this.special = null;
      this.buff.visible = false;
      this.sleigh.santa.visible = true;
      if (s.finisher) return this.finish(true);
      this.state = s.resume;
      this.sleigh.invulnerable = 1.2;
      if (this.boss.active) this.hitBoss(0); // may trigger the second phase or the finale
    }
  }

  updateCamera(dt) {
    const portrait = this.camera.aspect < 0.85;
    const position = new THREE.Vector3(), look = new THREE.Vector3();
    let sharpness = 7;
    if (this.state === 'title') {
      const sway = Math.sin(this.time * 0.25);
      position.set(portrait ? -6.5 : -8 + sway, 3.1, portrait ? -20 : -14.5);
      look.set(portrait ? 0 : 5.2, portrait ? -0.6 : 2.7, portrait ? -2 : -5.5);
      sharpness = 3;
    } else if (this.state === 'special' && this.special.t > 0.8 && this.special.t < 3) {
      const { x, z } = this.special;
      position.set(x + (portrait ? 30 : 23), 9, z + (portrait ? 6 : 5));
      look.set(x, this.boss.active ? 6.2 : 4, z - (this.boss.active ? 4 : 1));
      sharpness = 6;
    } else if (this.state === 'won' || (this.state === 'special' && this.special.finisher)) {
      position.set(-5 + Math.sin(this.time * 0.4) * 2, 5.5, BOSS.z + (portrait ? 27 : 21));
      look.set(portrait ? 0 : 3.5, 6, BOSS.z);
      sharpness = 2.5;
    } else {
      const bossView = this.boss.active;
      position.set(this.sleigh.x * 0.62, (bossView ? 7.6 : 9) + this.sleigh.y * 0.2 + (portrait ? 2.2 : 0), portrait ? 15.5 : 11.8);
      look.set(this.sleigh.x * 0.75, bossView ? 2.6 : 1.4, -15);
    }
    if (this.snapCamera) { this.camera.position.copy(position); this.lookAt.copy(look); this.snapCamera = false; }
    for (const axis of ['x', 'y', 'z']) {
      this.camera.position[axis] = damp(this.camera.position[axis], position[axis], sharpness, dt);
      this.lookAt[axis] = damp(this.lookAt[axis], look[axis], sharpness, dt);
    }
    this.camera.lookAt(this.lookAt);
    if (this.effects.shake > 0 && !this.calmMotion) {
      const k = this.effects.shake ** 2 * 0.35;
      this.camera.position.x += (Math.random() - 0.5) * k;
      this.camera.position.y += (Math.random() - 0.5) * k;
    }
    this.camera.updateMatrixWorld();
  }

  resize(aspect) {
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.85 ? 68 : 58;
    this.camera.updateProjectionMatrix();
  }

  get journey() { return Math.min(1, this.runTime / RUN.duration); }
  get level() { return levelForXp(this.xp); }
  get levelFill() { return levelProgress(this.xp); }
}
