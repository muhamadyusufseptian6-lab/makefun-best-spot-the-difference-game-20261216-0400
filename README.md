# The Double Greenhouse

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/muhamadyusufseptian6-lab/makefun-best-spot-the-difference-game-20261216-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/muhamadyusufseptian6-lab/makefun-best-spot-the-difference-game-20261216-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two glasshouses. One is lying.

**The Double Greenhouse** is a spot-the-difference hunt across **6 glasshouses**
— Dawn Fernery, Cactus Court, Orchid Loft, Glowcap Hollow, Lotus Conservatory
and the Starlight Bonsai Roof — hiding **42 differences** in **8 kinds of lie**:
recolour, missing, added, moved, resized, pattern, flipped and lost blooms.
Every plant, lantern, snail and bee is painted procedurally on canvas, so the
twin houses are identical except exactly where one of them lies.

The **Pollen Clock** is the pressure: sunlight is time. A wrong click clouds
the sun (−5s), a hint spends light (−8s, three per house), and finds bank
points plus a climbing streak bonus before dusk. Clear a house for up to
three stars; clear all six for the final score.

## Play

Open `game/index.html` in a desktop browser, or run `node serve.ts` and visit
http://localhost:8080. No network, no build step, no dependencies.

- **Mouse / touch** — click either house to mark a difference
- **Arrows / WASD + Enter** — move the mirrored lens, mark with Enter
- **H** hint · **R** restart · **P** pause · **M** mute · **Esc** houses · **1–6** pick a house

## Layout

- `game/src/levels.js` — the six houses and their lies
- `game/src/flora.js` — procedural painters for every plant and creature
- `game/src/scene.js` — builds the honest house and the lying twin
- `game/src/game-state.js` — Pollen Clock, scoring, streaks, hints, stars
- `game/src/render.js` — header, rings, pulses, cards
- `game/src/input.js` — mouse, touch, keyboard lens
- `game/src/sound.js` — procedural chimes, no audio files
- `main.ts` — hands `game/` + `screenshots/` in with a dossier

Built for the [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
"best spot the difference game" bounty. MIT licensed.

---
New to make.fun? Join with referral code `515temp1`.
