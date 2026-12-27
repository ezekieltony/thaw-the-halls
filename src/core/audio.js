/**
 * All sound is synthesised with the Web Audio API, so the game ships no audio files.
 * Music: original chiptune arrangements of public-domain melodies. "Jingle Bells" (Pierpont, 1857) and
 * the traditional carols "We Wish You a Merry Christmas", "Deck the Halls" and "God Rest Ye Merry, Gentlemen",
 * one per chapter, then "Shchedryk" (Leontovych, 1916) for the boss.
 */
const midi = (n) => 440 * 2 ** ((n - 69) / 12);

const VOLUME = { master: 1.7, music: 0.8 };

// [midi note, length in eighth notes]
const RIDE = {
  tempo: 196,
  lead: [[76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
    [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
    [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4]],
  bass: [48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 53, 48, 53, 48, 48, 55, 48, 55, 50, 57, 50, 57, 43, 50, 43, 50,
    48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 48, 55, 53, 48, 53, 48, 48, 55, 48, 55, 43, 50, 43, 50, 48, 55, 48, 55],
  bassStep: 1, wave: 'triangle',
};
const bar = (chords) => chords.flatMap((root) => [root, root + 7, root, root + 7]);
const [C, F, G, D] = [48, 53, 43, 50];
const VERSE = [[79, 3], [77, 1], [76, 2], [74, 2], [72, 2], [74, 2], [76, 2], [72, 2]];
const DECK = {
  tempo: 236,
  lead: [
    ...[1, 2].flatMap(() => [...VERSE, [74, 1], [76, 1], [77, 1], [74, 1], [76, 3], [74, 1], [72, 2], [71, 2], [72, 4]]),
    [74, 3], [76, 1], [77, 2], [74, 2], [76, 3], [77, 1], [79, 2], [74, 2], [76, 1], [78, 1], [79, 2], [81, 1], [83, 1], [84, 2], [83, 2], [81, 2], [79, 4],
    ...VERSE, [81, 1], [81, 1], [81, 1], [81, 1], [79, 3], [77, 1], [76, 2], [74, 2], [72, 4]],
  bass: [...bar([C, C, C, C, G, C, G, C]), ...bar([C, C, C, C, G, C, G, C]), ...bar([G, G, C, G, C, C, D, G]), ...bar([C, C, C, C, F, C, G, C])],
  bassStep: 1, wave: 'triangle',
};
const waltz = (roots) => roots.flatMap((root) => [root, null, root + 7, null, root + 7, null]);
const [A, E] = [45, 52];
const WISH = {
  tempo: 300,
  lead: [
    [72, 2], [72, 1], [74, 1], [72, 1], [71, 1], [69, 2], [69, 2], [69, 2], [74, 2], [74, 1], [76, 1], [74, 1], [72, 1], [71, 2], [67, 2], [67, 2],
    [76, 2], [76, 1], [77, 1], [76, 1], [74, 1], [72, 2], [69, 2], [67, 1], [67, 1], [69, 2], [74, 2], [71, 2], [72, 4], [67, 2],
    [72, 2], [72, 2], [72, 2], [71, 4], [71, 2], [72, 2], [71, 2], [69, 2], [67, 4], [74, 2],
    [76, 2], [74, 2], [72, 2], [79, 2], [67, 2], [67, 1], [67, 1], [69, 2], [74, 2], [71, 2], [72, 4], [67, 2]],
  bass: waltz([C, F, D, G, E, A, F, C, C, G, D, G, C, C, F, C]),
  bassStep: 1, wave: 'triangle',
};
const REST_YE = [[69, 2], [76, 2], [76, 2], [74, 2], [72, 2], [71, 2], [69, 2], [67, 2], [69, 2], [71, 2], [72, 2], [74, 2], [76, 6]];
const MERRY = {
  tempo: 262,
  lead: [
    ...REST_YE, [69, 2], ...REST_YE, [76, 2],
    [77, 2], [74, 2], [76, 2], [77, 2], [79, 2], [81, 2], [76, 2], [74, 2], [72, 2], [69, 2], [71, 2], [72, 2], [74, 4], [72, 2], [74, 2],
    [76, 4], [77, 2], [76, 2], [76, 2], [74, 2], [72, 2], [71, 2], [69, 4], [72, 1], [71, 1], [69, 2], [74, 4], [72, 2], [74, 2],
    [76, 2], [77, 2], [79, 2], [81, 2], [76, 2], [74, 2], [72, 2], [71, 2], [69, 6], [69, 2]],
  bass: bar([A, A, F, E, A, D, E, E, A, A, F, E, A, D, E, E, D, D, C, A, F, A, G, G, C, F, A, E, A, A, G, G, C, G, A, E, A, A]),
  bassStep: 1, wave: 'triangle',
};
/**
 * Shchedryk in full: the famous four-note bell figure, its answer a third higher, the big falling chorus
 * and the rising run. The bell figure keeps ringing underneath (`counter`) whenever the lead moves on.
 */
const bell = (p, q, r, s) => [[p, 2], [q, 1], [r, 1], [s, 2]];
const times = (n, list) => Array.from({ length: n }, () => list).flat();
const BELL = bell(70, 69, 70, 67);
const CHORUS = [...bell(79, 79, 77, 75), ...bell(74, 74, 72, 70), ...bell(72, 72, 74, 72), ...bell(67, 67, 67, 67)];
const CLIMB = [[62, 1], [64, 1], [66, 1], [67, 1], [69, 1], [70, 1], [69, 2], [67, 2], [62, 2]];
const FALL = [43, 41, 39, 38];
const DUEL = {
  tempo: 330,
  lead: [
    ...times(4, BELL), ...times(4, bell(74, 72, 74, 70)),
    ...times(2, CHORUS), ...times(2, CLIMB),
    ...times(4, bell(82, 81, 82, 79)), ...times(2, CHORUS), ...times(2, CLIMB)],
  counter: [[null, 24], ...times(20, BELL), ...times(12, BELL)],
  bass: [...FALL, ...FALL, ...times(2, [48, 43, 41, 43]), 38, 43, 38, 43, ...FALL, ...times(2, [48, 43, 41, 43]), 38, 43, 38, 43],
  bassStep: 6, wave: 'square',
};
const SONGS = { ride: RIDE, wish: WISH, deck: DECK, merry: MERRY, duel: DUEL };

export class Sound {
  constructor() {
    this.muted = false; // every visit starts with sound on
  }

  /** Must be called from a user gesture. */
  unlock() {
    if (this.context) { this.context.resume(); return; }
    const Context = window.AudioContext ?? window.webkitAudioContext;
    if (!Context) return;
    this.context = new Context();
    this.master = this.context.createGain();
    this.master.gain.value = this.muted ? 0 : VOLUME.master;
    const limiter = this.context.createDynamicsCompressor();
    const output = this.context.createGain();
    output.gain.value = 0.82; // headroom above the limiter, so big hits do not clip
    this.master.connect(limiter).connect(output).connect(this.context.destination);
    this.musicBus = this.context.createGain();
    this.musicBus.gain.value = VOLUME.music;
    this.musicBus.connect(this.master);
    const length = this.context.sampleRate;
    this.noiseBuffer = this.context.createBuffer(1, length, length);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    this.timer = setInterval(() => this.schedule(), 60);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : VOLUME.master;
    return this.muted;
  }

  pause(paused) { if (this.context) paused ? this.context.suspend() : this.context.resume(); }

  play(song) {
    this.song = SONGS[song] ?? null;
    this.rate = 1;
    if (!this.context) return;
    this.leadIndex = this.bassIndex = this.counterIndex = 0;
    this.leadTime = this.bassTime = this.counterTime = this.context.currentTime + 0.1;
  }

  schedule() {
    if (!this.song || this.context.state !== 'running') return;
    const { lead, counter, bass, tempo, bassStep, wave } = this.song;
    const beat = 60 / (tempo * this.rate);
    const now = this.context.currentTime;
    if (this.leadTime === undefined) this.play(Object.keys(SONGS).find((k) => SONGS[k] === this.song));
    if (this.leadTime < now - 1) this.leadTime = this.bassTime = this.counterTime = now; // tab was asleep
    while (this.leadTime < now + 0.25) {
      const [note, length] = lead[this.leadIndex++ % lead.length];
      this.tone({ f: midi(note), at: this.leadTime, d: length * beat * 1.1, v: 0.26, type: wave, bus: this.musicBus });
      this.tone({ f: midi(note + 12), at: this.leadTime, d: 0.4, v: 0.13, type: 'sine', bus: this.musicBus });
      this.leadTime += length * beat;
    }
    while (counter && this.counterTime < now + 0.25) {
      const [note, length] = counter[this.counterIndex++ % counter.length];
      if (note !== null) this.tone({ f: midi(note), at: this.counterTime, d: length * beat, v: 0.13, type: 'triangle', bus: this.musicBus });
      this.counterTime += length * beat;
    }
    while (this.bassTime < now + 0.25) {
      const index = this.bassIndex++;
      const root = bass[index % bass.length];
      if (root !== null) this.tone({ f: midi(root), at: this.bassTime, d: bassStep * beat, v: 0.32, type: bassStep > 1 ? 'sawtooth' : 'triangle', bus: this.musicBus, cut: 700 });
      if (bassStep === 1) this.noise({ at: this.bassTime, d: 0.05, v: index % 2 ? 0.1 : 0.05, f: 7500, bus: this.musicBus }); // sleigh bells
      else for (let k = 0; k < 6; k += 2) this.noise({ at: this.bassTime + k * beat, d: k ? 0.06 : 0.16, v: k ? 0.1 : 0.3, f: k ? 5000 : 130, bus: this.musicBus });
      this.bassTime += bassStep * beat;
    }
  }

  tone({ f, to, at, d = 0.15, v = 0.2, type = 'sine', bus = this.master, cut }) {
    if (!this.context) return;
    const t = at ?? this.context.currentTime;
    const osc = this.context.createOscillator(), gain = this.context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f, t);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(v, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    let node = osc;
    if (cut) { const filter = this.context.createBiquadFilter(); filter.frequency.value = cut; node = osc.connect(filter); }
    node.connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + d + 0.03);
  }

  noise({ at, d = 0.2, v = 0.2, f = 1200, to, bus = this.master }) {
    if (!this.context) return;
    const t = at ?? this.context.currentTime;
    const source = this.context.createBufferSource(), filter = this.context.createBiquadFilter(), gain = this.context.createGain();
    source.buffer = this.noiseBuffer;
    filter.type = f > 3000 ? 'highpass' : 'lowpass';
    filter.frequency.setValueAtTime(f, t);
    if (to) filter.frequency.exponentialRampToValueAtTime(to, t + d);
    gain.gain.setValueAtTime(v, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + d);
    source.connect(filter).connect(gain).connect(bus);
    source.start(t, Math.random() * 0.5, d + 0.05);
  }

  shoot() { this.tone({ f: 520, to: 210, d: 0.09, v: 0.08, type: 'triangle' }); this.noise({ d: 0.05, v: 0.06, f: 2600 }); }
  hit() { this.noise({ d: 0.07, v: 0.14, f: 1800 }); }
  thaw(combo = 1) { [0, 4, 7].forEach((n, i) => this.tone({ f: midi(72 + n + combo * 2), at: this.now(i * 0.05), d: 0.22, v: 0.13 })); }
  cookie() { this.tone({ f: 880, to: 1320, d: 0.08, v: 0.09, type: 'triangle' }); }
  cane() { [0, 5, 9, 12].forEach((n, i) => this.tone({ f: midi(74 + n), at: this.now(i * 0.06), d: 0.2, v: 0.13, type: 'triangle' })); }
  hurt() { this.tone({ f: 220, to: 70, d: 0.35, v: 0.3, type: 'sawtooth', cut: 900 }); this.noise({ d: 0.3, v: 0.35, f: 900 }); }
  wrong() { this.tone({ f: 170, to: 95, d: 0.16, v: 0.2, type: 'square', cut: 700 }); }
  select() { this.tone({ f: 660, to: 990, d: 0.07, v: 0.09, type: 'triangle' }); }
  deliver() { [0, 4, 7, 12].forEach((n, i) => this.tone({ f: midi(84 + n), at: this.now(i * 0.06), d: 0.5, v: 0.11 })); this.noise({ d: 0.2, v: 0.1, f: 400 }); }
  hop() { this.tone({ f: 260, to: 560, d: 0.2, v: 0.1 }); }
  level() { [0, 4, 7, 12, 16].forEach((n, i) => this.tone({ f: midi(67 + n), at: this.now(i * 0.08), d: 0.35, v: 0.14, type: 'triangle' })); }
  roar() { this.tone({ f: 95, to: 38, d: 1.4, v: 0.5, type: 'sawtooth', cut: 420 }); this.noise({ d: 1.3, v: 0.4, f: 500, to: 90 }); }
  warn() { this.tone({ f: 330, d: 0.12, v: 0.1, type: 'square', cut: 1500 }); }
  charge() { this.tone({ f: 110, to: 880, d: 1, v: 0.2, type: 'sawtooth', cut: 1600 }); this.ready(); }
  ready() { [0, 7, 12].forEach((n, i) => this.tone({ f: midi(79 + n), at: this.now(i * 0.07), d: 0.4, v: 0.1 })); }
  smash() { this.tone({ f: 130, to: 26, d: 1.1, v: 0.7, type: 'sine' }); this.noise({ d: 1, v: 0.7, f: 2200, to: 80 }); this.thaw(2); }
  now(offset = 0) { return (this.context?.currentTime ?? 0) + offset; }
}
