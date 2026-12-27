import { LEVELS } from '../config.js';

export function levelForXp(xp) {
  let level = 0;
  while (level + 1 < LEVELS.length && xp >= LEVELS[level + 1].xp) level++;
  return level;
}

export function levelProgress(xp) {
  const level = levelForXp(xp);
  if (level === LEVELS.length - 1) return 1;
  const from = LEVELS[level].xp;
  return (xp - from) / (LEVELS[level + 1].xp - from);
}

export function comboMultiplier(streak) {
  return Math.min(5, 1 + Math.floor(streak / 5));
}

export function rankFor({ saved, met, hearts }) {
  const ratio = met ? saved / met : 0;
  if (ratio >= 0.85 && hearts >= 4) return 'Legend of the North';
  if (ratio >= 0.65) return 'Keeper of the Flame';
  if (ratio >= 0.4) return 'Trusted Sleigh-Hand';
  return 'Apprentice Elf';
}

// always leaves at least one lane open
export function pickHazardLanes(count, random = Math.random) {
  const lanes = [0, 1, 2];
  const blocked = [];
  for (let i = 0; i < Math.min(count, 2); i++) {
    blocked.push(lanes.splice(Math.floor(random() * lanes.length), 1)[0]);
  }
  return { blocked, free: lanes };
}
