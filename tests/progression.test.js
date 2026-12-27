import test from 'node:test';
import assert from 'node:assert/strict';
import { levelForXp, levelProgress, comboMultiplier, rankFor, pickHazardLanes } from '../src/core/progression.js';
import { LEVELS } from '../src/config.js';

test('every tier unlocks exactly at its XP threshold', () => {
  LEVELS.forEach((level, i) => {
    assert.equal(levelForXp(level.xp), i);
    if (i) assert.equal(levelForXp(level.xp - 1), i - 1);
  });
});

test('level progress runs from 0 to 1 and stays full at the top tier', () => {
  assert.equal(levelProgress(0), 0);
  assert.equal(levelProgress(LEVELS[1].xp / 2), 0.5);
  assert.equal(levelProgress(999999), 1);
});

test('streak multiplier grows every five thaws and caps at five', () => {
  assert.deepEqual([0, 4, 5, 12, 500].map(comboMultiplier), [1, 1, 2, 3, 5]);
});

test('hazards always leave at least one free lane', () => {
  for (let count = 0; count <= 5; count++) {
    const { blocked, free } = pickHazardLanes(count);
    assert.ok(free.length >= 1);
    assert.deepEqual([...blocked, ...free].sort(), [0, 1, 2]);
  }
});

test('rank rewards rescues and handles an empty run', () => {
  assert.equal(rankFor({ saved: 9, met: 10, hearts: 5 }), 'Legend of the North');
  assert.equal(rankFor({ saved: 0, met: 0, hearts: 5 }), 'Apprentice Elf');
});
