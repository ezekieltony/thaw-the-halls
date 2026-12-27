# Architecture

## State machine

```mermaid
stateDiagram-v2
  [*] --> title
  title --> run
  run --> special: spirit full
  boss --> special: spirit full
  special --> run
  special --> boss
  run --> bossIntro: 168 s
  bossIntro --> boss
  boss --> finisher: boss health 0
  finisher --> special
  special --> won: finishing blow
  run --> lost
  boss --> lost
  lost --> run: retry chapter
  lost --> bossIntro: retry boss
```

`Game.step(dt)` advances one frame. It never reads the clock or renders, so automated play-tests can run a full game in seconds.

## Rendering

- **Sculpting.** `sculpt()` in `toolkit.js` merges coloured primitives into one geometry. Each model needs up to three draws: lit surface, ink outline and glowing parts. Geometry is cached and shared between instances.
- **Outlines.** A back-face copy is pushed out along averaged corner normals, stored in a `hull` attribute so hard edges leave no gaps.
- **Curved world.** Three.js's shared projection chunk is patched to lower each vertex by the square of its distance. The shadow pass keeps the original chunk, so shadows stay attached.
- **Sky.** One shader draws the gradient, stars, moon, aurora and two mountain ridges. Chapters blend by interpolating its colours with the fog and lights.

## Endless road

The sleigh stays near the origin and the world moves towards it. Scenery uses a fixed number of slots. When one passes the camera it returns to the horizon with a model suited to the current chapter. Enemies, gifts, houses and road items are pooled.

## Aiming

Targets are ranked by distance from the cursor when clicking, or by lane when using the keyboard or touch. The first gift only homes on targets that qualify as locked. Extra gifts from higher weapon tiers may seek others.

## Audio

Music is scheduled 250 ms ahead on the audio clock, which keeps it steady when frames drop. Effects are short oscillator and noise envelopes.
