/** DOM layer: menus, heads-up display, banners and cut-ins. Knows nothing about 3D. */
import { LEVELS, PLAYER, SPIRIT } from '../config.js';
import { WISHES, wishIcon } from '../core/wishes.js';
import { comboMultiplier } from '../core/progression.js';

const $ = (id) => document.getElementById(id);
const HEART = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 21 2.6 11.7C-1 8 .9 1.2 6.4 1.2c2.5 0 4.4 1.4 5.6 3.4 1.2-2 3.1-3.4 5.6-3.4 5.5 0 7.4 6.8 3.8 10.5z"/></svg>';

const STORY = [
  { image: 'sleigh', title: 'Christmas Eve', text: 'The sleigh is packed, the bells are on, and every chimney in the valley is waiting.' },
  { image: 'snowmen', title: 'Something is wrong with the snowmen', text: 'A bitter cold has frozen their hearts. They mean to stop the sleigh before it reaches a single door.' },
  { image: 'frostbite', title: 'Lord Frostbite', text: 'He waits past the mountains, where no gift has ever arrived. So bring him one. A present can thaw anybody.' },
];

export class Hud {
  constructor() {
    this.hearts = $('hearts');
    this.hearts.innerHTML = HEART.repeat(PLAYER.maxHearts);
    this.popups = Array.from({ length: 12 }, () => {
      const el = document.createElement('div');
      el.className = 'popup';
      $('popups').append(el);
      return el;
    });
    this.gifts = WISHES.map(({ label }, i) => {
      const button = document.createElement('button');
      button.innerHTML = `<img src="${wishIcon(i)}" alt=""><kbd>${i + 1}</kbd>`;
      button.setAttribute('aria-label', label);
      $('gifts').append(button);
      return button;
    });
    this.popupIndex = 0;
    this.cache = {};
  }

  show(screen) {
    for (const id of ['title', 'story', 'brief', 'result', 'paused', 'help']) $(id).hidden = id !== screen;
    $('play').hidden = !['play', 'paused'].includes(screen);
    if (screen === 'title') {
      let best = 0;
      try { best = Number(localStorage.getItem('thaw-best')) || 0; } catch { /* storage unavailable */ }
      $('best').textContent = best ? `Best score ${best.toLocaleString()}` : '';
    }
    if (screen === 'play') { this.prompt(''); this.cache = {}; }
    // No autofocus on the result screen: a held fire key would press the button straight away.
    if (['play', 'result'].includes(screen)) document.activeElement?.blur();
    else $(screen)?.querySelector('button')?.focus({ preventScroll: true });
  }

  storyPage(index) {
    const page = STORY[index];
    if (!page) return false;
    $('story-image').src = `assets/images/${page.image}.webp`;
    $('story-title').textContent = page.title;
    $('story-text').textContent = page.text;
    $('story-next').textContent = 'Next';
    $('story-card').getAnimations().forEach((a) => a.cancel());
    $('story-card').animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.8,.3,1)' });
    return true;
  }

  /** Only touch the DOM when a value changed. */
  set(key, value, apply) {
    if (this.cache[key] === value) return;
    this.cache[key] = value;
    apply(value);
  }

  update(game) {
    this.set('hearts', game.hearts, (n) => {
      [...this.hearts.children].forEach((el, i) => el.classList.toggle('lost', i >= n));
      this.hearts.setAttribute('aria-label', `${n} hearts left`);
    });
    this.set('score', Math.round(game.score), (n) => { $('score').textContent = n.toLocaleString(); });
    this.set('gifts', game.rules.wishes ? game.gift : -1, () => this.gifts.forEach((b, i) => {
      b.hidden = !game.rules.wishes;
      b.classList.toggle('chosen', i === game.gift);
      b.setAttribute('aria-pressed', i === game.gift);
    }));
    this.set('delivered', game.delivered, (n) => { $('delivered').textContent = n ? `${n} delivered` : ''; });
    this.set('saved', game.saved, (n) => { $('saved').textContent = n; });
    this.set('level', game.level, (n) => { $('level').textContent = n + 1; $('weapon').textContent = LEVELS[n].name; });
    this.set('xp', Math.round(game.levelFill * 100), (n) => { $('xp').style.transform = `scaleX(${n / 100})`; });
    this.set('combo', comboMultiplier(game.streak), (n) => { $('combo').textContent = n > 1 ? `x${n} streak` : ''; });
    this.set('spirit', Math.floor((game.spirit / SPIRIT.max) * 100), (n) => {
      $('star').style.setProperty('--fill', `${n}%`);
      $('star').classList.toggle('ready', n >= 100);
      $('star').setAttribute('aria-label', n >= 100 ? 'Tree smash ready' : `Christmas spirit ${n} percent`);
    });
    this.set('rapid', Math.ceil(game.rapid), (n) => { $('rapid').textContent = n ? `Rapid fire ${n}s` : ''; });
    this.set('finisher', game.state === 'finisher', (on) => $('star').classList.toggle('finisher', on));
    this.set('mode', game.boss.active, (on) => { $('journey').hidden = on; $('boss-bar').hidden = !on; });
    this.set('journey', Math.round(game.journey * 200), (n) => { $('journey-fill').style.transform = `scaleX(${n / 200})`; $('journey-sleigh').style.left = `${n / 2}%`; });
    this.set('boss', Math.round((game.boss.health ?? 1) * 300), (n) => { $('boss-fill').style.transform = `scaleX(${n / 300})`; });
  }

  restart(el, className) {
    el.classList.remove(className);
    void el.offsetWidth; // restart the CSS animation
    el.classList.add(className);
  }

  banner(title, kicker) {
    $('banner-title').textContent = title;
    $('banner-kicker').textContent = kicker;
    this.restart($('banner'), 'on');
  }

  hint(text) { $('hint').textContent = text; this.restart($('hint'), 'on'); }
  prompt(text) { $('prompt').textContent = text; $('prompt').hidden = !text; }
  hurt() { this.restart($('hurt'), 'on'); }
  flash() { this.restart($('flash'), 'on'); }
  cutIn(kind) { this.restart($(`cut-${kind}`), 'on'); }

  popup(text, x, y) {
    if (x < 0 || x > 1 || y < 0 || y > 1) return;
    const el = this.popups[this.popupIndex++ % this.popups.length];
    el.textContent = text;
    el.style.left = `${x * 100}%`;
    el.style.top = `${y * 100}%`;
    this.restart(el, 'on');
  }

  result({ won, score, saved, met, best, rank, atBoss, delivered, canRetry }) {
    $('result-image').src = `assets/images/${won ? 'santa' : 'frostbite'}.webp`;
    $('result-title').textContent = won ? 'Christmas is saved' : 'The cold got through';
    $('result-text').textContent = won
      ? 'Lord Frostbite opened his first present ever. He is helping with deliveries now.'
      : atBoss ? 'So close. Your rescued snowmen are regrouping at the Hollow.' : 'The bells have gone quiet, but the night is not over yet.';
    $('result-rank').textContent = won ? rank : '';
    $('result-score').textContent = score.toLocaleString();
    $('result-saved').textContent = `${saved} of ${met}`;
    $('result-delivered').textContent = delivered;
    $('result-best').textContent = score > best ? 'New best!' : best.toLocaleString();
    $('retry').hidden = won || !canRetry;
    $('retry').textContent = atBoss ? 'Face Frostbite again' : 'Retry this chapter';
    $('again').classList.toggle('primary', won || !canRetry);
    setTimeout(() => this.show('result'), won ? 300 : 900);
  }

  /** Show the rules for one difficulty on the briefing screen. */
  setDifficulty(name) {
    const hard = name === 'hard';
    $('brief').dataset.mode = name;
    $('mode-easy').setAttribute('aria-pressed', !hard);
    $('mode-hard').setAttribute('aria-pressed', hard);
    $('brief-snowman').src = `assets/images/guide-${hard ? 'match' : 'thaw'}.webp`;
  }

  setMuted(muted) {
    document.querySelectorAll('[data-mute]').forEach((b) => { b.textContent = muted ? 'Sound: off' : 'Sound: on'; });
  }
}
