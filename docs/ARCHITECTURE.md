# How the code works

## Game states

```mermaid
stateDiagram-v2
  [*] --> title
  title --> run
  run --> special: star full
  boss --> special: star full
  special --> run
  special --> boss
  run --> bossIntro: 168 s
  bossIntro --> boss
  boss --> finisher: boss at 0
  finisher --> special
  special --> won: last hit
  run --> lost
  boss --> lost
  lost --> run: retry chapter
  lost --> bossIntro: retry boss
```

`Game.step(dt)` moves the game forward by one frame. It doesn't do any drawing, so a script can play through a whole run quickly for testing (open the page with `?debug`).

## Models

`sculpt()` in `toolkit.js` takes a list of coloured shapes and merges them into one mesh. It adds the outline by drawing a slightly bigger copy inside out. Each model is only built once and then shared.

## Curved road

Three.js uses the same bit of shader code to project every vertex. The game changes that code so things drop lower the further away they are. Shadows still use the original version, or they would come loose from the objects.

## Sky

The gradient, stars, moon, aurora and mountains are all one shader. When the chapter changes, its colours fade together with the fog and lights.

## The road

The sleigh stays in place and the world moves towards it. Trees and houses that go past the camera are sent back to the horizon with a new model. Snowmen, gifts and pickups are reused as well.

## Aiming

With the mouse, gifts go for the target closest to the cursor. With `F` or on a phone, they go for the closest one in your lane. The extra gifts from higher weapon levels can pick other targets.

## Sound

Notes are scheduled a quarter of a second ahead with the Web Audio clock so the music stays in time even if the frame rate drops.
