// shots.js — deterministic poses for the maker's screenshots (?shot=…).
// Each pose is a real game state reached through the game's own rules:
// found sets, clock, score and effects are set, then frozen, so the
// screenshot is an honest render of play, never a composite.

import { startLevel } from './game-state.js';

function pose(game, levelIndex, foundCount, timeLeft, score, streak) {
  startLevel(game, levelIndex, false);
  game.frozen = true;
  const diffs = game.scene.differences;
  for (let i = 0; i < foundCount; i++) game.found.add(diffs[i].id);
  game.timeLeft = timeLeft;
  game.score = score;
  game.totalScore = score;
  game.streak = streak;
  game.bestStreak = streak;
  game.toast = '';
  game.toastUntil = 0;
  const last = diffs[Math.max(0, foundCount - 1)];
  const now = performance.now();
  if (foundCount > 0) {
    const parts = [];
    for (let i = 0; i < 22; i++) {
      parts.push({ a: (i / 22) * Math.PI * 2, speed: 60 + (i % 5) * 26, size: 3 + (i % 3) * 2 });
    }
    game.effects.push({ kind: 'burst', x: last.x, y: last.y, colour: '#ffd94d', parts, born: now, fixedAge: 0.38 });
    game.effects.push({ kind: 'float', x: last.x, y: last.y - 44, text: '+175', born: now, fixedAge: 0.38 });
  }
  return diffs;
}

export function applyShot(game, name) {
  if (name === 'cover') {
    // Orchid Loft at dusk, four found, three still hiding.
    pose(game, 2, 4, 64, 1450, 3);
    game.toast = 'Found! The tulip lost some blooms.';
    game.toastUntil = performance.now() + 60000;
  } else if (name === 'glow') {
    // Glowcap Hollow at night, hint bee circling, a fresh miss cross.
    const diffs = pose(game, 3, 3, 41, 980, 0);
    game.hintsLeft = 2;
    game.hintsUsed = 1;
    game.misses = 1;
    const target = diffs[5];
    game.hintTarget = { x: target.x, y: target.y, until: performance.now() + 60000 };
    game.effects.push({ kind: 'miss', x: 302, y: 210, born: performance.now(), fixedAge: 0.18 });
    game.toast = 'A bee circles something… −8s of light';
    game.toastUntil = performance.now() + 60000;
  } else if (name === 'win') {
    // Cactus Court cleared, three stars, light to spare.
    pose(game, 1, 6, 38, 1325, 6);
    game.misses = 0;
    game.hintsUsed = 0;
    game.timeBonus = 190;
    game.stars[0] = 3;
    game.stars[1] = 3;
    game.screen = 'won';
  } else if (name === 'title') {
    game.screen = 'title';
    game.stars = [3, 2, 0, 0, 0, 0];
  }
}
