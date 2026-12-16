// input.js — mouse, touch and keyboard.
// Click either house to mark; arrows or WASD move a mirrored lens over
// both houses and Enter marks, so the whole hunt plays keyboard-only.

import { LEVELS } from './levels.js';
import { startLevel, markAt, useHint } from './game-state.js';
import { PANELS, BUTTONS, OVERLAY_BUTTONS, cardRect, PANEL_W, PANEL_H, VIEW_W, VIEW_H } from './render.js';
import { setMuted, isMuted } from './sound.js';

function inside(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

function panelAt(x, y) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      return { panel: i, x: x - p.x, y: y - p.y };
    }
  }
  return null;
}

function overlayAction(game, which) {
  const last = game.levelIndex === LEVELS.length - 1;
  if (game.screen === 'won') {
    if (which === 'primary') startLevel(game, game.levelIndex + 1);
    else if (which === 'secondary') startLevel(game, game.levelIndex);
    else game.screen = 'title';
  } else if (game.screen === 'complete') {
    if (which === 'primary') startLevel(game, 0, false);
    else if (which === 'secondary') startLevel(game, game.levelIndex);
    else game.screen = 'title';
  } else if (game.screen === 'lost') {
    if (which === 'primary' || which === 'tertiary') startLevel(game, game.levelIndex);
    else game.screen = 'title';
    void last;
  } else if (game.screen === 'paused') {
    if (which === 'primary') game.screen = 'play';
    else if (which === 'secondary') startLevel(game, game.levelIndex);
    else game.screen = 'title';
  }
}

export function attachInput(canvas, game) {
  function toGameCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (VIEW_W / rect.width),
      y: (event.clientY - rect.top) * (VIEW_H / rect.height),
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    const { x, y } = toGameCoords(event);
    if (game.screen === 'title') {
      for (let i = 0; i < LEVELS.length; i++) {
        if (inside(x, y, cardRect(i))) {
          startLevel(game, i, i !== 0);
          if (i === 0) game.totalScore = 0;
          return;
        }
      }
      return;
    }
    if (['won', 'lost', 'paused', 'complete'].includes(game.screen)) {
      for (const which of ['primary', 'secondary', 'tertiary']) {
        if (inside(x, y, OVERLAY_BUTTONS[which])) {
          overlayAction(game, which);
          return;
        }
      }
      return;
    }
    if (inside(x, y, BUTTONS.hint)) { useHint(game); return; }
    if (inside(x, y, BUTTONS.pause)) { game.screen = 'paused'; return; }
    if (inside(x, y, BUTTONS.houses)) { game.screen = 'title'; return; }
    const hit = panelAt(x, y);
    if (hit) {
      game.crosshair = { panel: hit.panel, x: hit.x, y: hit.y, active: false };
      markAt(game, hit.x, hit.y);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (game.screen === 'title') {
      const n = parseInt(key, 10);
      if (n >= 1 && n <= LEVELS.length) startLevel(game, n - 1, n !== 1);
      return;
    }
    if (['won', 'lost', 'complete'].includes(game.screen)) {
      if (key === 'enter' || key === ' ') overlayAction(game, 'primary');
      if (key === 'escape') game.screen = 'title';
      return;
    }
    if (game.screen === 'paused') {
      if (key === 'p' || key === 'escape' || key === 'enter') game.screen = 'play';
      return;
    }
    const step = event.shiftKey ? 42 : 18;
    const lens = game.crosshair;
    if (key === 'arrowleft' || key === 'a') { lens.x = Math.max(16, lens.x - step); lens.active = true; }
    else if (key === 'arrowright' || key === 'd') { lens.x = Math.min(PANEL_W - 16, lens.x + step); lens.active = true; }
    else if (key === 'arrowup' || key === 'w') { lens.y = Math.max(16, lens.y - step); lens.active = true; }
    else if (key === 'arrowdown' || key === 's') { lens.y = Math.min(PANEL_H - 16, lens.y + step); lens.active = true; }
    else if (key === 'tab') { lens.panel = 1 - lens.panel; lens.active = true; }
    else if (key === 'enter' || key === ' ') { lens.active = true; markAt(game, lens.x, lens.y); }
    else if (key === 'h') useHint(game);
    else if (key === 'r') startLevel(game, game.levelIndex);
    else if (key === 'p') game.screen = 'paused';
    else if (key === 'm') setMuted(!isMuted());
    else if (key === 'escape') game.screen = 'title';
    else return;
    event.preventDefault();
  });
}
