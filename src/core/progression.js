/** Pure progression rules (no rendering, no DOM) so they can be unit tested. */
import { LEVELS } from '../config.js';

/** Index of the weapon tier earned with `xp`. */
export function levelForXp(xp) {
  let level = 0;
  while (level + 1 < LEVELS.length && xp >= LEVELS[level + 1].xp) level++;
  return level;
}

/** Progress 0..1 towards the next tier; 1 at the final tier. */
export function levelProgress(xp) {
  const level = levelForXp(xp);
  if (level === LEVELS.length - 1) return 1;
  const from = LEVELS[level].xp;
  return (xp - from) / (LEVELS[level + 1].xp - from);
}

/** Score multiplier for a thaw streak: x1, then +1 for every 5 thaws, up to x5. */
export function comboMultiplier(streak) {
  return Math.min(5, 1 + Math.floor(streak / 5));
}

/** Final rank shown on the victory screen. */
export function rankFor({ saved, met, hearts }) {
  const ratio = met ? saved / met : 0;
  if (ratio >= 0.85 && hearts >= 4) return 'Legend of the North';
  if (ratio >= 0.65) return 'Keeper of the Flame';
  if (ratio >= 0.4) return 'Trusted Sleigh-Hand';
  return 'Apprentice Elf';
}

/** Lanes that stay free when `count` hazards are placed. Always leaves a way through. */
export function pickHazardLanes(count, random = Math.random) {
  const lanes = [0, 1, 2];
  const blocked = [];
  for (let i = 0; i < Math.min(count, 2); i++) {
    blocked.push(lanes.splice(Math.floor(random() * lanes.length), 1)[0]);
  }
  return { blocked, free: lanes };
}
