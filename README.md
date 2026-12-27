# Thaw the Halls

**A 3D Christmas runner-shooter where you win by being kind, very quickly, with a cannon.**

Lord Frostbite has frozen every snowman's heart. Ride Santa's sleigh through four snowbound chapters, give each frozen snowman a present, and bring everyone you rescued to the final battle.

### [Play it in your browser](https://ezekieltony.github.io/thaw-the-halls/)

No install and no sign-in. Works on desktop and mobile.

![Gameplay](docs/screenshots/gameplay.gif)

## Contents

- [Overview and objectives](#overview-and-objectives)
- [Festival theme](#festival-theme)
- [What makes it different](#what-makes-it-different)
- [How to play](#how-to-play)
- [Features and mechanics](#features-and-mechanics)
- [Screenshots](#screenshots)
- [Technology](#technology)
- [Architecture and project structure](#architecture-and-project-structure)
- [Run it locally](#run-it-locally)
- [Testing](#testing)
- [Credits](#credits)
- [Licence](#licence)

## Overview and objectives

Thaw the Halls was made for Round 2 (Festival-Based Game Development) of the Unstop Igniters Club challenge, SRM University-AP. It set out to:

1. Turn Christmas into **mechanics**, not only decoration. Giving presents is the attack, warmth is the health system, and a Christmas tree is the ultimate weapon.
2. Be complete in one sitting: story, tutorial, four chapters, a two-phase boss and an ending in about four to five minutes.
3. Open instantly from a link, on any modern device.

## Festival theme

The game takes place on **Christmas Eve**.

| Christmas tradition | In the game |
|---|---|
| Giving presents | Gifts are your ammunition, and the right gift matters more than the number you throw |
| Delivering presents to homes | Houses along the road turn to gold when they are waiting for a delivery |
| Santa's sleigh and reindeer | The vehicle: a four-reindeer team that gallops, hops and leans into turns |
| Milk and cookies for Santa | Cookies give XP, and every 15 restore a heart |
| Candy canes | Seven seconds of rapid fire |
| Building snowmen | Four kinds of enemy, who become friends |
| The Christmas tree | The Tannenbaum Smash, Santa's special move |
| Carols | A different carol for every chapter, and the *Carol of the Bells* melody for the boss |

## What makes it different

**You win by noticing what people need.** On Hard, every frozen snowman has a wish above his head: a scarf, a hot cocoa or a teddy bear. Only that present will thaw him, and the boss is no exception, so you dodge and read hearts at the same time.

**Every enemy you beat becomes an ally.** Once a snowman's heart thaws, he puts on a Santa hat and leaps straight into the parade beside your sleigh. In the final battle everyone you rescued pelts Lord Frostbite with snowballs. The better you treated people on the way, the easier the ending is.

**The boss is not destroyed either.** The final blow thaws him, and he goes home happy.

## How to play

| Action | Keyboard and mouse | Touch |
|---|---|---|
| Change lane | `←` `→` or `A` `D` | Swipe sideways |
| Jump | `Space`, `↑` or `W` | Swipe up |
| Fire gifts | Hold click to aim anywhere, or hold `F` (own lane) | Automatic |
| Choose gift (Hard) | `1` `2` `3`, `Q` or mouse wheel | Tap a gift |
| Tannenbaum Smash | `E` when the star is full | Tap the star |
| Pause / mute | `P` or `Esc` / `M` | Pause button |

## Features and mechanics

- **Two ways to play:** Easy has one sack of gifts that thaw anyone. Hard has three gifts, and only the right one works.
- **A picture briefing** before every ride explains the rules of the chosen difficulty.
- **Four chapters**, each with its own sky, scenery and enemy mix: Candlewick Village, The Whispering Pines, Lantern Lake and Shiverglass Pass.
- **Golden houses:** a house glows gold for exactly as long as you can reach it. Click it for 300 points.
- **A growing parade** of rescued snowmen beside the sleigh.
- **Four snowmen:** the walker, the weaving runner, the armoured pothead and the ice-throwing brute.
- **Five weapon tiers** unlocked with XP, from the single Gift Blaster to the triple-shot, splash-thawing Sack of Plenty.
- **Christmas spirit meter:** thaws, cookies and candy canes fill the star that powers the special move.
- **Tannenbaum Smash:** Santa buffs up, leaps from the sleigh and swings a whole Christmas tree.
- **Two-phase boss battle:** ice volley, ground wave, sweeping frost breath and reinforcements, then the hat comes off and icicles start to fall. On Hard he keeps changing his mind about the present he wants.
- **Checkpoints** at every chapter and at the boss.
- **Streak multiplier up to x5**, end-of-run rank and a saved best score.
- **Accessibility:** full keyboard play, reduced-motion support, mute, and danger shown by position and sound as well as colour.
- **Adaptive quality:** lowers resolution, then shadows, on slower devices.

## Screenshots

| | |
|---|---|
| ![Title screen](docs/screenshots/01-title.jpg) | ![Candlewick Village](docs/screenshots/02-village.jpg) |
| ![The Whispering Pines](docs/screenshots/03-pines.jpg) | ![Lantern Lake](docs/screenshots/04-lake.jpg) |
| ![Boss battle with rescued allies](docs/screenshots/05-boss.jpg) | ![The second phase](docs/screenshots/06-fury.jpg) |
| ![Tannenbaum Smash](docs/screenshots/07-tree-smash.jpg) | ![Special move cut-in](docs/screenshots/08-cut-in.jpg) |

## Technology

| Area | Choice | Why |
|---|---|---|
| Language | JavaScript (ES modules) | Runs natively, with no build step |
| 3D | [Three.js](https://threejs.org) r188 (WebGL) | Small, fast to load, works everywhere |
| Models | Built in code from primitives | Consistent style and no model downloads |
| Look | Toon ramp, ink outlines and a curved-world vertex shader | Matches the hand-painted concept art |
| Sky | Custom GLSL shader | Stars, moon, aurora and mountains in one draw call |
| Audio | Web Audio API synthesis | No audio files |
| Interface | HTML and CSS | Sharp text, accessible controls |
| Tests | Node's built-in test runner | No dependencies |
| Hosting | GitHub Pages | Served straight from the repository |

## Architecture and project structure

`Game` is the director. It owns the state machine and rules, and connects systems that do not know about each other. Input produces intents, and the interface only reads state.

```mermaid
flowchart LR
  Input -->|intents| Game
  Game --> Entities[Sleigh, Santa, Snowmen, Boss]
  Game --> Systems[Gifts, Houses, Road, Spawner, Effects]
  Game --> World
  Game -->|state| HUD
  Game --> Sound
  Config[(config.js)] --> Game
  Rules[(progression.js)] --> Game
```

```
thaw-the-halls/
├── index.html              Page shell, menus and HUD markup
├── css/style.css           Interface styling
├── src/
│   ├── main.js             Entry point, wiring, frame loop, adaptive quality
│   ├── config.js           All balance values in one place
│   ├── core/
│   │   ├── game.js         State machine and game rules
│   │   ├── wishes.js       The three gifts, their icons and speech bubbles
│   │   ├── progression.js  Pure rules: XP, streaks, ranks (unit tested)
│   │   ├── toolkit.js      Modelling toolkit, toon materials, curved world
│   │   ├── input.js        Keyboard, mouse and touch
│   │   └── audio.js        Synthesised music and effects
│   ├── entities/           Santa, sleigh, snowmen, boss
│   ├── systems/            Gifts, houses, road items, spawner, particles
│   ├── ui/hud.js           DOM interface
│   └── world/world.js      Sky, road, scenery, snowfall, lighting
├── assets/                 Icon and concept art
├── vendor/                 Three.js and fonts, with their licences
├── tests/                  Unit tests
└── docs/                   Design and architecture notes, screenshots
```

More detail: [Game design](docs/GAME_DESIGN.md) and [Architecture](docs/ARCHITECTURE.md).

## Run it locally

You need a static file server, because browsers block ES modules opened directly from disk. There is nothing to install or build.

```bash
git clone https://github.com/ezekieltony/thaw-the-halls.git
cd thaw-the-halls
python3 -m http.server 8080
```

Open <http://localhost:8080>. Any other static server works too, for example `npx serve`.

**Deploying:** push to GitHub, then choose *Settings → Pages → Deploy from a branch → main / root*.

## Testing

```bash
npm test
```

The tests cover level thresholds, streak multipliers, ranks, and the guarantee that hazards never block every lane. Adding `?debug` to the address stops the frame loop and exposes the game as `window.__thaw`, so scripts can step it.

## Credits

- **Concept and game design:** Ezekiel Tony
- **Character concept art:** supplied by Ezekiel Tony, made with an AI image generator
- **Development assistance:** built with Claude (Anthropic); AI tools are permitted by the challenge rules
- **Three.js:** MIT licence, [threejs.org](https://threejs.org)
- **Fonts:** Grenze Gotisch and Alegreya Sans, SIL Open Font Licence, via [Fontsource](https://fontsource.org)
- **Melodies:** *Jingle Bells* (James Lord Pierpont, 1857), *We Wish You a Merry Christmas*, *Deck the Halls* and *God Rest Ye Merry, Gentlemen* (traditional), and *Shchedryk* (Mykola Leontovych, 1916), all in the public domain and arranged in code for this game

## Licence

Source code is released under the [MIT Licence](LICENSE). Bundled third-party files keep their own licences in [`vendor/`](vendor).
