/** Central tuning file. Every gameplay number a designer may want to change lives here. */
export const LANES = [-3.7, 0, 3.7];

export const RUN = {
  duration: 168,         // seconds before the boss arrives
  startSpeed: 21,        // world units per second
  endSpeed: 34,
  bossSpeed: 25,
  spawnZ: -125,
  hardening: 1.3,        // extra snowman health by the end of the ride (1.3 = +130%)
  despawnZ: 16,
};

export const PLAYER = {
  maxHearts: 5,
  laneSharpness: 11,     // higher = snappier lane change
  hopVelocity: 13.5,
  gravity: 34,
  hopClearance: 1.25,    // height needed to clear low hazards
  invulnerable: 1.5,
  cookiesPerHeart: 15,
  rapidFireTime: 7,
};

export const GIFT = { speed: 92, fireInterval: 0.26, damage: 10, aimRange: 66, laneReach: 2.3, cursorReach: 0.2 };

/** Damage multiplier for a gift that matches the wish above a snowman's head. The wrong gift does nothing. */
export const MATCH = 5;

/**
 * Easy: one endless sack of gifts, and any of them thaws anyone.
 * Hard: three kinds of gift, and only the one a snowman wishes for will thaw him. The boss is no exception.
 */
export const DIFFICULTY = {
  easy: { label: 'Easy', wishes: false, giftPower: 1.6, spawnGap: 1.1, bossHealth: 0.8,  bossGap: 1.25 },
  hard: { label: 'Hard', wishes: true,  giftPower: 1,   spawnGap: 1.1, bossHealth: 0.85, bossGap: 1 },
};

export const DELIVERY = { score: 300, xp: 25, every: [5.5, 8.5], range: 95 };

/** Weapon tiers unlocked by XP. `xp` is the total needed to reach the tier. */
export const LEVELS = [
  { xp: 0,    name: 'Gift Blaster',     shots: 1, rate: 1,    splash: 0 },
  { xp: 220,  name: 'Quick Wrapping',   shots: 1, rate: 1.35, splash: 0 },
  { xp: 650,  name: 'Twin Presents',    shots: 2, rate: 1.35, splash: 0 },
  { xp: 1350, name: 'Party Poppers',    shots: 2, rate: 1.45, splash: 4 },
  { xp: 2300, name: 'Sack of Plenty',   shots: 3, rate: 1.6,  splash: 5 },
];

export const SPIRIT = { max: 100, perThaw: 4.5, perCookie: 0.8, perCane: 12, perDelivery: 6, perBossHit: 0.13 };

export const ENEMIES = {
  grunt:   { hp: 10, walk: 3,  xp: 20, score: 100, scale: 1.0 },
  runner:  { hp: 20, walk: 11, xp: 30, score: 180, scale: 0.95, weaves: true },
  pothead: { hp: 50, walk: 2,  xp: 45, score: 300, scale: 1.2 },
  thrower: { hp: 20, walk: 0,  xp: 40, score: 240, scale: 1.05, throws: true },
};

export const BOSS = {
  hp: 10000,
  rageAt: 0.5,           // share of health at which the second phase begins
  rageTime: 2.6,         // seconds of invulnerable transformation
  wishTime: 7,           // seconds before he changes his mind about the gift he wants
  z: -29,
  attackGap: [2.5, 1.5], // seconds between attacks at full / zero health
  treeDamage: 1500,
  allyInterval: 3.4,
  allyDamage: 9,         // per rescued snowman, capped by allyCap
  allyCap: 14,
};

export const STAGES = [
  { name: 'Candlewick Village', at: 0,
    top: 0x1c1b4a, mid: 0x8d4a78, low: 0xf0a070, fog: 0xa86f86, ground: 0xc9c4ea, sun: 0xffd2a0, amb: 0x8f86d8, aurora: 0.0 },
  { name: 'The Whispering Pines', at: 0.25,
    top: 0x071a33, mid: 0x13566b, low: 0x53b7a4, fog: 0x2f7480, ground: 0x7fb4c4, sun: 0xd8fff0, amb: 0x4f8fb0, aurora: 1.0 },
  { name: 'Lantern Lake', at: 0.5,
    top: 0x140f38, mid: 0x4a2f7c, low: 0xf2a65a, fog: 0x6b4d8c, ground: 0x7a78c0, sun: 0xffd9a8, amb: 0x7a68c4, aurora: 0.0 },
  { name: 'Shiverglass Pass', at: 0.75,
    top: 0x16254f, mid: 0x4d79b8, low: 0xc4e2f7, fog: 0x86aed6, ground: 0x9dbde4, sun: 0xeaf4ff, amb: 0x6f94cf, aurora: 0.35 },
  { name: "Frostbite's Hollow", at: 1.0,
    top: 0x0a0d1e, mid: 0x27344f, low: 0x5d87a6, fog: 0x36495f, ground: 0x6f8cb0, sun: 0xb8e4ff, amb: 0x56709a, aurora: 0.6 },
];

/** Colours the arena takes on in the boss's second phase. */
export const RAGE = {
  top: 0x0a0410, mid: 0x3a1238, low: 0xa03a4a, fog: 0x3b2340, ground: 0x6a6c9a, sun: 0xffb0a8, amb: 0x5a4a80, aurora: 0.15,
};
