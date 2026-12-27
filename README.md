# Thaw the Halls

A 3D Christmas runner-shooter that runs in the browser. You ride Santa's sleigh, fire presents at frozen snowmen to thaw them out, and take on a giant snowman called Lord Frostbite at the end.

**Play it here: https://ezekieltony.github.io/thaw-the-halls/**

Nothing to install. It works on a laptop and on a phone.

![Gameplay](docs/screenshots/gameplay.gif)

## About the project

This is my entry for Round 2 (Festival-Based Game Development) of the Unstop Igniters Club competition at SRM University-AP.

I had three goals:

- use Christmas in the actual gameplay and not only in the visuals
- make a full game with a start, a middle and a boss fight, not a demo
- have it open from a link with no setup

## Festival theme

The festival is Christmas, and the game happens on Christmas Eve. Lord Frostbite has frozen the hearts of all the snowmen and they are trying to stop the sleigh. Santa fixes that the only way he knows, by giving everyone presents.

| Christmas | In the game |
|---|---|
| Presents | Your ammo. They thaw snowmen, they don't hurt them |
| Sleigh and reindeer | What you drive |
| Presents for every home | Houses turn gold when you can deliver to them |
| Cookies | XP, and 15 of them give a heart back |
| Candy canes | Rapid fire for 7 seconds |
| Christmas tree | Santa's special move |
| Carols | Each chapter has a different one |

## What's different about it

You don't kill anyone. When a snowman thaws he puts on a Santa hat and jumps over to run beside your sleigh. Everyone you saved is there for the boss fight and throws snowballs with you, so saving more of them makes the ending easier. Even the boss gets thawed and not destroyed.

On Hard, each snowman wants a certain gift (a scarf, cocoa or a teddy) and only that one works on him. So you're dodging ice and picking the right gift at the same time. The boss does the same thing and keeps changing his mind.

## Controls

| | Keyboard and mouse | Phone |
|---|---|---|
| Change lane | `A` `D` or `←` `→` | Swipe left / right |
| Jump | `Space`, `W` or `↑` | Swipe up |
| Fire | Hold click to aim, or hold `F` for your own lane | Automatic |
| Pick a gift (Hard) | `1` `2` `3`, `Q` or mouse wheel | Tap it |
| Tree smash | `E` when the star is full | Tap the star |
| Pause / mute | `P` or `Esc` / `M` | Pause button |

## Features

- Easy and Hard modes. Easy has one gift that works on everyone
- Four chapters with their own look and music: Candlewick Village, The Whispering Pines, Lantern Lake and Shiverglass Pass
- Four types of snowmen: a normal one, a fast one that switches lanes, a tough one wearing a pot, and one that throws ice
- Five weapon levels that you unlock with XP
- Golden houses to click for 300 extra points
- Tannenbaum Smash: Santa gets huge and swings a Christmas tree
- A boss fight with two phases
- Checkpoints at each chapter and at the boss
- Streak multiplier, final rank and a saved best score
- Lowers its own graphics quality on slow devices

A full run takes about four to five minutes.

## Screenshots

| | |
|---|---|
| ![Title screen](docs/screenshots/01-title.jpg) | ![Candlewick Village](docs/screenshots/02-village.jpg) |
| ![The Whispering Pines](docs/screenshots/03-pines.jpg) | ![Lantern Lake](docs/screenshots/04-lake.jpg) |
| ![Boss fight](docs/screenshots/05-boss.jpg) | ![Boss phase two](docs/screenshots/06-fury.jpg) |
| ![Tannenbaum Smash](docs/screenshots/07-tree-smash.jpg) | ![Special move](docs/screenshots/08-cut-in.jpg) |

## Tech used

- **JavaScript** (ES modules, no build step)
- **Three.js** r188 for the 3D
- **GLSL** for the sky and the curved road
- **Web Audio API** for all the music and sound effects, so there are no audio files
- **HTML and CSS** for the menus and HUD
- **Node's test runner** for the unit tests
- **GitHub Pages** for hosting

The 3D models are built in code out of basic shapes, with toon shading and black outlines to match the character art.

## How it's put together

`game.js` runs everything. It keeps track of the current state (title, run, boss, special move and so on) and updates the other parts every frame. Those parts mostly don't know about each other.

```mermaid
flowchart LR
  Input --> Game
  Game --> Entities[Sleigh, Santa, Snowmen, Boss]
  Game --> Systems[Gifts, Houses, Road, Spawner, Effects]
  Game --> World
  Game --> HUD
  Game --> Sound
```

```
thaw-the-halls/
├── index.html
├── css/style.css
├── src/
│   ├── main.js              starts the game, main loop
│   ├── config.js            speeds, health, damage, colours
│   ├── core/
│   │   ├── game.js          game states and rules
│   │   ├── progression.js   XP, streaks, ranks
│   │   ├── wishes.js        the three gifts and their icons
│   │   ├── toolkit.js       helpers for building the 3D models
│   │   ├── input.js         keyboard, mouse, touch
│   │   └── audio.js         music and sound effects
│   ├── entities/            santa, sleigh, snowmen, boss
│   ├── systems/             gifts, houses, road items, spawner, particles
│   ├── ui/hud.js            menus and HUD
│   └── world/world.js       sky, road, scenery, snow
├── assets/                  character art and guide pictures
├── vendor/                  Three.js and fonts
├── tests/
└── docs/
```

There's more in [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Running it locally

There is nothing to build, but it needs a local server because browsers don't load ES modules straight from a file.

```bash
git clone https://github.com/ezekieltony/thaw-the-halls.git
cd thaw-the-halls
python3 -m http.server 8080
```

Then open http://localhost:8080

To host your own copy, push it to GitHub and turn on Pages for the `main` branch.

## Tests

```bash
npm test
```

These check the XP levels, streaks, ranks, and that obstacles never block all three lanes.

## Credits

- Game idea and design: Ezekiel Tony
- Character images: made with an AI image generator
- [Three.js](https://threejs.org) (MIT)
- Fonts: Grenze Gotisch and Alegreya Sans (SIL Open Font License), from [Fontsource](https://fontsource.org)
- Music: chiptune versions of Jingle Bells (J. L. Pierpont, 1857), We Wish You a Merry Christmas, Deck the Halls and God Rest Ye Merry, Gentlemen (traditional), and Shchedryk / Carol of the Bells (M. Leontovych, 1916). All of these tunes are in the public domain

## License

[MIT](LICENSE). The files in `vendor/` keep their own licenses.
