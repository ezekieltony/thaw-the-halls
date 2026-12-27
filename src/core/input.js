/** Keyboard, mouse and touch, translated into game intents. */
export class Input {
  /** @param {HTMLElement} surface @param {{lane,hop,gift,cycle,special,pause,mute}} on callbacks */
  constructor(surface, on) {
    this.on = on;
    this.keyFire = false;
    this.pointerFire = false;
    this.touch = matchMedia('(pointer: coarse)').matches;
    this.pointer = { x: 0, y: 0 };
    this.swipe = null;

    addEventListener('keydown', (e) => this.key(e));
    addEventListener('keyup', (e) => { if (e.code === 'KeyF') this.keyFire = false; });
    addEventListener('blur', () => this.release());
    addEventListener('contextmenu', (e) => { if (e.target === surface) e.preventDefault(); });
    surface.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (e.timeStamp - (this.wheelAt ?? 0) < 140) return; // one notch, one gift
      this.wheelAt = e.timeStamp;
      this.on.cycle(Math.sign(e.deltaY) || 1);
    }, { passive: false });
    surface.addEventListener('pointerdown', (e) => this.down(e));
    addEventListener('pointermove', (e) => this.move(e));
    for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { this.pointerFire = false; this.swipe = null; });
  }

  get firing() { return this.keyFire || this.pointerFire || this.touch; }

  release() { this.keyFire = this.pointerFire = false; }

  key(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const actions = {
      ArrowLeft: () => this.on.lane(-1), KeyA: () => this.on.lane(-1),
      ArrowRight: () => this.on.lane(1), KeyD: () => this.on.lane(1),
      ArrowUp: () => this.on.hop(), KeyW: () => this.on.hop(),
      Digit1: () => this.on.gift(0), Digit2: () => this.on.gift(1), Digit3: () => this.on.gift(2), KeyQ: () => this.on.cycle(1),
      KeyE: () => this.on.special(), KeyP: () => this.on.pause(), Escape: () => this.on.pause(), KeyM: () => this.on.mute(),
    };
    if (e.code === 'Space') {
      if (e.target instanceof HTMLButtonElement) return; // let Space press focused buttons
      if (!e.repeat) this.on.hop();
      e.preventDefault();
    } else if (e.code === 'KeyF') {
      this.keyFire = true;
    } else if (actions[e.code]) {
      if (!e.repeat) actions[e.code]();
      if (e.code.startsWith('Arrow')) e.preventDefault();
    }
  }

  setPointer(e) {
    this.pointer.x = (e.clientX / innerWidth) * 2 - 1;
    this.pointer.y = -(e.clientY / innerHeight) * 2 + 1;
  }

  down(e) {
    this.touch = e.pointerType === 'touch';
    this.setPointer(e);
    if (this.touch) this.swipe = { x: e.clientX, y: e.clientY };
    else this.pointerFire = true;
  }

  move(e) {
    if (e.pointerType !== 'touch') { this.setPointer(e); return; }
    if (!this.swipe) return;
    const dx = e.clientX - this.swipe.x, dy = e.clientY - this.swipe.y;
    if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) this.on.lane(Math.sign(dx));
    else if (dy < -34) this.on.hop();
    else return;
    this.swipe = { x: e.clientX, y: e.clientY };
  }
}
