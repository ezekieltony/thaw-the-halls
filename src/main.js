/** Entry point: renderer, wiring between input, UI and game, and the frame loop. */
import * as THREE from 'three';
import { Game } from './core/game.js';
import { Input } from './core/input.js';
import { Sound } from './core/audio.js';
import { Hud } from './ui/hud.js';

const $ = (id) => document.getElementById(id);
const canvas = $('scene');
const params = new URLSearchParams(location.search);

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch {
  $('no-webgl').hidden = false;
  throw new Error('WebGL is not available');
}

const coarse = matchMedia('(pointer: coarse)').matches;
renderer.shadowMap.enabled = !coarse;
renderer.shadowMap.type = THREE.PCFShadowMap;

const hud = new Hud();
const sound = new Sound();
const game = new Game({ hud, sound, shadows: !coarse, calmMotion: matchMedia('(prefers-reduced-motion: reduce)').matches });
let paused = false;
let storyIndex = 0;

function setPaused(value) {
  if (value === paused || (value && !['run', 'boss', 'bossIntro', 'special', 'finisher'].includes(game.state))) return;
  paused = value;
  hud.show(paused ? 'paused' : 'play');
  sound.pause(paused);
  game.input.release();
}

/** Rules and difficulty, shown before every ride. */
function brief() { hud.show('brief'); $('ride').focus({ preventScroll: true }); }

function play() { paused = false; sound.unlock(); sound.pause(false); game.startRun(); }

game.input = new Input(canvas, {
  lane: (d) => { if (!paused) game.steer(d); },
  hop: () => { if (!paused) game.hop(); },
  gift: (i) => { if (!paused) game.selectGift(i); },
  cycle: (d) => { if (!paused) game.cycleGift(d); },
  special: () => { if (!paused) game.unleash(); },
  pause: () => setPaused(!paused),
  mute: () => { const muted = sound.toggleMute(); hud.setMuted(muted); hud.hint(muted ? 'Sound off. Press M to turn it on' : 'Sound on'); },
});

function chooseDifficulty(name) {
  game.setDifficulty(name);
  hud.setDifficulty(name);
  try { localStorage.setItem('thaw-difficulty', name); } catch { /* storage unavailable */ }
}
let remembered = 'easy';
try { if (localStorage.getItem('thaw-difficulty') === 'hard') remembered = 'hard'; } catch { /* storage unavailable */ }
chooseDifficulty(remembered);

const clicks = {
  start: () => { sound.unlock(); sound.play('ride'); storyIndex = 0; hud.show('story'); hud.storyPage(0); },
  'story-next': () => { if (!hud.storyPage(++storyIndex)) brief(); },
  'story-skip': brief,
  ride: play,
  'mode-easy': () => chooseDifficulty('easy'),
  'mode-hard': () => chooseDifficulty('hard'),
  'open-help': () => hud.show('help'),
  'close-help': () => hud.show('title'),
  'pause-button': () => setPaused(true),
  resume: () => setPaused(false),
  restart: play,
  quit: () => { paused = false; sound.pause(false); sound.play('ride'); game.toTitle(); },
  again: brief,
  retry: () => { sound.unlock(); game.retry(); },
  star: () => { game.unleash(); $('star').blur(); },
  prompt: () => game.unleash(),
};
for (const [id, handler] of Object.entries(clicks)) $(id).addEventListener('click', handler);
document.querySelectorAll('[data-mute]').forEach((b) => b.addEventListener('click', () => hud.setMuted(sound.toggleMute())));
hud.gifts.forEach((b, i) => b.addEventListener('click', () => { game.selectGift(i); b.blur(); }));
hud.setMuted(sound.muted);
addEventListener('blur', () => setPaused(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) setPaused(true); });

let pixelRatio = Math.min(devicePixelRatio, coarse ? 1.5 : 2);
function resize() {
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(innerWidth, innerHeight, false);
  game.resize(innerWidth / innerHeight);
}
addEventListener('resize', resize);
resize();
game.snapCamera = true;

/** Lower the resolution, then drop shadows, if the device cannot keep up. */
let slowFrames = 0;
function adaptQuality(ms) {
  slowFrames = ms > 25 ? slowFrames + 1 : Math.max(0, slowFrames - 0.5);
  if (slowFrames < 45) return;
  slowFrames = 0;
  if (pixelRatio > 0.8) { pixelRatio = Math.max(0.75, pixelRatio * 0.75); resize(); } else game.world.sun.castShadow = false;
}

let last = performance.now();
function frame(now) {
  const ms = now - last;
  last = now;
  if (!paused) {
    if (ms < 250) adaptQuality(ms);
    game.step(Math.min(ms / 1000, 0.05));
  }
  renderer.render(game.scene, game.camera);
}

// ?debug exposes the game for automated play-testing instead of running in real time.
if (params.has('debug')) window.__thaw = { game, renderer, hud };
else renderer.setAnimationLoop(frame);
$('loading').remove();
