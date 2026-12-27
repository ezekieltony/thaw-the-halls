/** Decides what the road throws at the player. Opens with a scripted lesson, then mixes patterns by stage. */
import { DELIVERY, LANES, RUN } from '../config.js';
import { pickHazardLanes } from '../core/progression.js';
import { pick, rand } from '../core/toolkit.js';

const PATTERNS = {
  cookieTrail: (g) => g.road.cookies(pick(LANES), RUN.spawnZ, 6),
  lone: (g) => g.addSnowman('grunt', pick(LANES)),
  trio: (g) => LANES.forEach((x, i) => g.addSnowman('grunt', x, RUN.spawnZ - i * 7)),
  runner: (g) => { g.addSnowman('runner', pick(LANES)); g.road.cookies(pick(LANES), RUN.spawnZ - 12, 4); },
  guard: (g) => { const x = pick(LANES); g.addSnowman('pothead', x); g.road.cookies(x, RUN.spawnZ - 8, 4); },
  thrower: (g) => g.addSnowman('thrower', pick(LANES)),
  hopWall: (g) => { LANES.forEach((x) => g.road.add('wall', x, RUN.spawnZ)); g.road.cookies(pick(LANES), RUN.spawnZ + 8, 6, true); },
  slalom: (g) => {
    const { blocked, free } = pickHazardLanes(2);
    blocked.forEach((lane) => g.road.add('pillar', LANES[lane], RUN.spawnZ));
    g.road.cookies(LANES[free[0]], RUN.spawnZ + 6, 5);
  },
  ambush: (g) => {
    const { blocked, free } = pickHazardLanes(1);
    g.road.add('pillar', LANES[blocked[0]], RUN.spawnZ);
    free.forEach((lane, i) => g.addSnowman(i ? 'runner' : 'grunt', LANES[lane], RUN.spawnZ - 14 * i));
  },
  convoy: (g) => [1, 0, 2].forEach((lane, i) => g.addSnowman('runner', LANES[lane], RUN.spawnZ - i * 11)),
  zigzag: (g) => {
    const first = Math.random() < 0.5 ? [0, 1] : [1, 2];
    first.forEach((lane) => g.road.add('pillar', LANES[lane], RUN.spawnZ));
    g.road.add('pillar', LANES[first[0] ? 0 : 2], RUN.spawnZ - 34);
    g.road.cookies(LANES[first[0] ? 0 : 2], RUN.spawnZ + 4, 4);
    g.road.cookies(LANES[1], RUN.spawnZ - 28, 4);
  },
  squad: (g) => { g.addSnowman('pothead', LANES[1]); g.addSnowman('runner', LANES[0], RUN.spawnZ - 10); g.addSnowman('runner', LANES[2], RUN.spawnZ - 18); },
};

const BY_STAGE = [
  ['lone', 'trio', 'cookieTrail', 'slalom', 'hopWall', 'runner', 'trio'],
  ['trio', 'runner', 'guard', 'thrower', 'slalom', 'hopWall', 'ambush', 'runner'],
  ['trio', 'convoy', 'zigzag', 'guard', 'thrower', 'hopWall', 'ambush', 'cookieTrail'],
  ['squad', 'thrower', 'ambush', 'hopWall', 'zigzag', 'guard', 'convoy', 'squad'],
];

const LESSON = [
  [0.2, (g) => { g.road.cookies(LANES[0], -75, 4); g.road.cookies(LANES[2], -95, 4); }],
  [3.6, (g) => { g.addSnowman('grunt', LANES[1], -95); g.addSnowman('grunt', LANES[0], -108); }],
  [7.6, PATTERNS.hopWall],
  [10.6, (g) => g.road.add('cane', LANES[1], RUN.spawnZ)],
];

export class Spawner {
  reset() {
    this.lesson = 0;
    this.wait = 12.4;
    this.caneIn = 20;
    this.houseIn = 17;
    this.last = '';
  }

  /** Resume from a checkpoint without repeating the lesson. */
  skipLesson() { this.lesson = LESSON.length; this.wait = 1; }

  update(dt, time, progress, stage, game) {
    this.houseIn -= dt;
    if (this.houseIn <= 0) {
      this.houseIn = rand(...DELIVERY.every);
      game.addHouse();
    }
    while (this.lesson < LESSON.length && time >= LESSON[this.lesson][0]) LESSON[this.lesson++][1](game);
    this.wait -= dt;
    this.caneIn -= dt;
    if (this.caneIn <= 0) {
      this.caneIn = rand(13, 18);
      game.road.add('cane', pick(LANES), RUN.spawnZ - 22);
    }
    if (this.wait > 0) return;
    this.wait = (2.1 - progress * 0.8) * game.rules.spawnGap;
    let name;
    do name = pick(BY_STAGE[Math.min(stage, BY_STAGE.length - 1)]); while (name === this.last);
    this.last = name;
    game.patternWish = game.randomWish();
    PATTERNS[name](game);
  }
}
