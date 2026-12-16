// main.js — boot The Double Greenhouse and run its frame loop.
// Six glasshouses, 42 differences, 8 kinds of lie, one Pollen Clock:
// two near-identical houses side by side, click either to mark a lie.

import { createGame, tickClock, pruneEffects } from './game-state.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const game = createGame();

const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(game, shot);

attachInput(canvas, game);

let previous = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - previous) / 1000);
  previous = now;
  tickClock(game, dt);
  if (!game.frozen) pruneEffects(game, now);
  draw(ctx, game, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
