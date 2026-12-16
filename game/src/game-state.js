// game-state.js — the hunt itself: the Pollen Clock, scoring, streaks,
// three hints a house, stars, and what a click means.
// The Pollen Clock is the named mechanism: sunlight is time. A miss
// clouds the sun for 5 seconds, a hint spends 8 seconds of light, and
// every find banks points plus a streak bonus before dusk falls.

import { LEVELS } from './levels.js';
import { buildScene, LIE_LABELS } from './scene.js';
import * as sound from './sound.js';

export const MISS_COST_SECONDS = 5;
export const HINT_COST_SECONDS = 8;
export const HINTS_PER_HOUSE = 3;

export function createGame() {
  return {
    screen: 'title', // title | play | won | lost | paused | complete
    levelIndex: 0,
    scene: null,
    found: new Set(),
    timeLeft: 0,
    score: 0,
    totalScore: 0,
    streak: 0,
    bestStreak: 0,
    misses: 0,
    hintsLeft: HINTS_PER_HOUSE,
    hintsUsed: 0,
    hintTarget: null, // {x, y, until}
    effects: [], // bursts, miss crosses, floating score text
    toast: '',
    toastUntil: 0,
    stars: LEVELS.map(() => 0),
    crosshair: { panel: 0, x: 302, y: 286, active: false },
    shakeUntil: 0,
    lastTickSecond: -1,
    frozen: false, // screenshot poses stop the clock
  };
}

export function startLevel(game, levelIndex, keepTotal = true) {
  game.levelIndex = levelIndex;
  game.scene = buildScene(LEVELS[levelIndex], levelIndex);
  game.found = new Set();
  game.timeLeft = LEVELS[levelIndex].seconds;
  game.score = 0;
  if (!keepTotal) game.totalScore = 0;
  game.streak = 0;
  game.bestStreak = 0;
  game.misses = 0;
  game.hintsLeft = HINTS_PER_HOUSE;
  game.hintsUsed = 0;
  game.hintTarget = null;
  game.effects = [];
  game.toast = `${LEVELS[levelIndex].name} — ${game.scene.differences.length} lies hide in the right house`;
  game.toastUntil = performance.now() + 3400;
  game.screen = 'play';
  game.lastTickSecond = -1;
}

export function remaining(game) {
  return game.scene.differences.length - game.found.size;
}

function burst(game, x, y, colour) {
  const parts = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    parts.push({ a, speed: 60 + (i % 5) * 26, size: 3 + (i % 3) * 2 });
  }
  game.effects.push({ kind: 'burst', x, y, colour, parts, born: performance.now() });
}

export function markAt(game, panelX, panelY) {
  if (game.screen !== 'play') return;
  const hit = game.scene.differences.find(
    (d) => !game.found.has(d.id) && Math.hypot(d.x - panelX, d.y - panelY) <= d.r,
  );
  const now = performance.now();
  if (hit) {
    game.found.add(hit.id);
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const points = 100 + (game.streak - 1) * 25;
    game.score += points;
    game.totalScore += points;
    burst(game, hit.x, hit.y, '#ffd94d');
    game.effects.push({ kind: 'float', x: hit.x, y: hit.y - 44, text: `+${points}`, born: now });
    game.toast = `Found! The ${hit.kind} ${LIE_LABELS[hit.type]}.`;
    game.toastUntil = now + 2400;
    if (game.hintTarget && Math.hypot(game.hintTarget.x - hit.x, game.hintTarget.y - hit.y) < 4) {
      game.hintTarget = null;
    }
    sound.playFind(game.streak - 1);
    if (remaining(game) === 0) finishLevel(game, true);
  } else {
    game.misses += 1;
    game.streak = 0;
    game.timeLeft = Math.max(0, game.timeLeft - MISS_COST_SECONDS);
    game.shakeUntil = now + 320;
    game.effects.push({ kind: 'miss', x: panelX, y: panelY, born: now });
    game.toast = `Nothing there — the sun clouds over. −${MISS_COST_SECONDS}s`;
    game.toastUntil = now + 2000;
    sound.playMiss();
    if (game.timeLeft <= 0) finishLevel(game, false);
  }
}

export function useHint(game) {
  if (game.screen !== 'play' || game.hintsLeft <= 0) return;
  const left = game.scene.differences.filter((d) => !game.found.has(d.id));
  if (!left.length) return;
  const target = left[Math.floor(Math.random() * left.length)];
  game.hintsLeft -= 1;
  game.hintsUsed += 1;
  game.timeLeft = Math.max(0, game.timeLeft - HINT_COST_SECONDS);
  game.score = Math.max(0, game.score - 40);
  game.hintTarget = { x: target.x, y: target.y, until: performance.now() + 2600 };
  game.toast = `A bee circles something… −${HINT_COST_SECONDS}s of light`;
  game.toastUntil = performance.now() + 2200;
  sound.playHint();
  if (game.timeLeft <= 0) finishLevel(game, false);
}

export function starsFor(game) {
  if (remaining(game) > 0) return 0;
  let stars = 1;
  if (game.misses <= 3 && game.hintsUsed <= 1) stars = 2;
  if (game.misses === 0 && game.hintsUsed === 0 && game.timeLeft >= 25) stars = 3;
  return stars;
}

function finishLevel(game, won) {
  if (won) {
    const bonus = Math.round(game.timeLeft) * 5;
    game.score += bonus;
    game.totalScore += bonus;
    game.timeBonus = bonus;
    game.stars[game.levelIndex] = Math.max(game.stars[game.levelIndex], starsFor(game));
    game.screen = game.levelIndex === LEVELS.length - 1 ? 'complete' : 'won';
    sound.playWin();
  } else {
    game.screen = 'lost';
    sound.playLose();
  }
}

export function tickClock(game, dtSeconds) {
  if (game.screen !== 'play' || game.frozen) return;
  game.timeLeft -= dtSeconds;
  const whole = Math.ceil(game.timeLeft);
  if (whole <= 10 && whole >= 1 && whole !== game.lastTickSecond) {
    game.lastTickSecond = whole;
    sound.playTick();
  }
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    finishLevel(game, false);
  }
}

export function pruneEffects(game, now) {
  game.effects = game.effects.filter((e) => now - e.born < 1100);
  if (game.hintTarget && now > game.hintTarget.until) game.hintTarget = null;
}
