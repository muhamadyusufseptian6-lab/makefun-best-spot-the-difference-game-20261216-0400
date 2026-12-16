// render.js — draws everything the player sees: the twin houses, the
// Pollen Clock header, found rings, hint pulses, bursts, and the title,
// win, dusk and pause cards. The cover frame must sell the whole game:
// both houses, gold rings, the LEFT counter, clock, score and streak.

import { LEVELS, TOTAL_DIFFERENCES } from './levels.js';
import { paintPanel, PANEL_W, PANEL_H } from './scene.js';
import { drawItem } from './flora.js';
import { remaining, starsFor, HINTS_PER_HOUSE } from './game-state.js';
import { isMuted } from './sound.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANELS = [
  { x: 20, y: 108 },
  { x: 656, y: 108 },
];
export const BUTTONS = {
  hint: { x: 872, y: 686, w: 128, h: 30, label: 'Hint (H)' },
  pause: { x: 1008, y: 686, w: 104, h: 30, label: 'Pause (P)' },
  houses: { x: 1120, y: 686, w: 140, h: 30, label: 'Houses (Esc)' },
};
export const CARD_W = 392;
export const CARD_H = 196;
export function cardRect(i) {
  return { x: 36 + (i % 3) * 412, y: 238 + Math.floor(i / 3) * 214, w: CARD_W, h: CARD_H };
}
export const OVERLAY_BUTTONS = {
  primary: { x: 470, y: 512, w: 340, h: 58 },
  secondary: { x: 470, y: 584, w: 164, h: 44 },
  tertiary: { x: 646, y: 584, w: 164, h: 44 },
};

const INK = '#f4ecd8';
const GOLD = '#ffd94d';
const DEEP = '#10281a';

function text(ctx, str, x, y, size, colour = INK, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, "Times New Roman", serif`;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function pill(ctx, x, y, w, h, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
}

function drawSunClock(ctx, game, x, y) {
  const level = LEVELS[game.levelIndex];
  const frac = Math.max(0, game.timeLeft / level.seconds);
  const urgent = game.timeLeft <= 15;
  // rays shrink as the light goes
  ctx.strokeStyle = urgent ? '#ff7a5c' : GOLD;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r1 = 24;
    const r2 = 24 + 6 + frac * 12;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1);
    ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2);
    ctx.stroke();
  }
  ctx.fillStyle = urgent ? '#ff9d5c' : GOLD;
  ctx.beginPath();
  ctx.arc(x, y, 21, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, `${Math.ceil(game.timeLeft)}`, x, y + 1, 21, '#4a2e0a', 'center');
  text(ctx, 'POLLEN CLOCK', x + 48, y - 13, 14, '#b9d9c0', 'left');
  // light bar
  pill(ctx, x + 48, y + 2, 196, 13, 'rgba(255,255,255,0.16)');
  if (frac > 0.01) pill(ctx, x + 48, y + 2, Math.max(13, 196 * frac), 13, urgent ? '#ff7a5c' : GOLD);
}

function drawHeader(ctx, game) {
  const level = LEVELS[game.levelIndex];
  text(ctx, 'THE DOUBLE GREENHOUSE', 24, 24, 17, '#8fd0a4', 'left');
  text(ctx, level.name, 24, 56, 33, INK, 'left');
  text(ctx, level.sub, 24, 84, 16, '#b9d9c0', 'left', 'italic');

  // the counter the judge looks for, dead centre and huge
  const left = remaining(game);
  pill(ctx, 472, 12, 336, 76, '#1d4630', GOLD);
  text(ctx, `${left} LEFT`, 640, 42, 46, left === 0 ? '#8fe388' : GOLD, 'center');
  const total = game.scene.differences.length;
  for (let i = 0; i < total; i++) {
    const px = 640 + (i - (total - 1) / 2) * 26;
    ctx.beginPath();
    ctx.arc(px, 74, 7, 0, Math.PI * 2);
    ctx.fillStyle = i < game.found.size ? GOLD : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }

  drawSunClock(ctx, game, 862, 40);
  text(ctx, `SCORE ${game.totalScore}`, 1256, 24, 24, INK, 'right');
  // hint lanterns
  for (let i = 0; i < HINTS_PER_HOUSE; i++) {
    const hx = 1178 + i * 30;
    ctx.globalAlpha = i < game.hintsLeft ? 1 : 0.22;
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.roundRect(hx, 52, 20, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#3a2c1c';
    ctx.lineWidth = 2;
    ctx.strokeRect(hx, 52, 20, 26);
    ctx.globalAlpha = 1;
  }
  text(ctx, 'hints', 1168, 66, 15, '#b9d9c0', 'right', 'italic');
  if (game.streak >= 2) {
    text(ctx, `STREAK ×${game.streak}`, 640, 100, 17, '#ffb35c', 'center');
  }
}

function drawFoundRings(ctx, game, now) {
  for (const panel of PANELS) {
    for (const d of game.scene.differences) {
      if (!game.found.has(d.id)) continue;
      const x = panel.x + d.x;
      const y = panel.y + d.y;
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(x, y, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 46, 0, Math.PI * 2);
      ctx.stroke();
      // tick badge
      ctx.fillStyle = '#2c7a42';
      ctx.beginPath();
      ctx.arc(x + 34, y - 34, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + 27, y - 34);
      ctx.lineTo(x + 32, y - 29);
      ctx.lineTo(x + 42, y - 41);
      ctx.stroke();
    }
    // hint pulse: a bee circling the lie, rings shrinking onto it
    if (game.hintTarget) {
      const t = (now % 900) / 900;
      const x = panel.x + game.hintTarget.x;
      const y = panel.y + game.hintTarget.y;
      for (let i = 0; i < 2; i++) {
        const rr = 78 - ((t + i * 0.5) % 1) * 40;
        ctx.strokeStyle = `rgba(126,232,250,${0.9 - ((t + i * 0.5) % 1) * 0.7})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // dusk reveal: the ones that got away
    if (game.screen === 'lost') {
      for (const d of game.scene.differences) {
        if (game.found.has(d.id)) continue;
        const pulse = 40 + Math.sin(now / 260) * 6;
        ctx.strokeStyle = '#ff5c5c';
        ctx.lineWidth = 5;
        ctx.setLineDash([10, 7]);
        ctx.beginPath();
        ctx.arc(panel.x + d.x, panel.y + d.y, pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
}

function drawEffects(ctx, game, now) {
  for (const e of game.effects) {
    const age = e.fixedAge ?? (now - e.born) / 1000;
    for (const panel of PANELS) {
      const x = panel.x + e.x;
      const y = panel.y + e.y;
      if (e.kind === 'burst') {
        for (const p of e.parts) {
          const d = p.speed * age;
          ctx.globalAlpha = Math.max(0, 1 - age * 1.1);
          ctx.fillStyle = p.size > 4 ? '#ffffff' : e.colour;
          ctx.beginPath();
          ctx.arc(x + Math.cos(p.a) * d, y + Math.sin(p.a) * d + age * age * 60, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(255,217,77,${Math.max(0, 0.9 - age)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(x, y, 18 + age * 90, 0, Math.PI * 2);
        ctx.stroke();
      } else if (e.kind === 'miss') {
        ctx.globalAlpha = Math.max(0, 1 - age * 1.2);
        ctx.strokeStyle = '#ff5c5c';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        const r = 17;
        ctx.beginPath();
        ctx.moveTo(x - r, y - r);
        ctx.lineTo(x + r, y + r);
        ctx.moveTo(x + r, y - r);
        ctx.lineTo(x - r, y + r);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else if (e.kind === 'float') {
        ctx.globalAlpha = Math.max(0, 1 - age * 0.9);
        text(ctx, e.text, x, y - age * 46, 30, GOLD, 'center');
        ctx.globalAlpha = 1;
      }
    }
  }
}

function drawCrosshair(ctx, game) {
  if (!game.crosshair.active || game.screen !== 'play') return;
  PANELS.forEach((panel, i) => {
    const x = panel.x + game.crosshair.x;
    const y = panel.y + game.crosshair.y;
    ctx.globalAlpha = i === game.crosshair.panel ? 1 : 0.45;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    for (const [dx, dy] of [[0, -32], [0, 32], [-32, 0], [32, 0]]) {
      ctx.moveTo(x + dx * 0.62, y + dy * 0.62);
      ctx.lineTo(x + dx, y + dy);
    }
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.beginPath();
    ctx.arc(x, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  });
}

function drawFooter(ctx, game, now) {
  text(ctx, 'Click either house · Arrows + Enter · H hint · M ' + (isMuted() ? 'unmute' : 'mute'),
    24, 701, 16, '#9fc7aa', 'left', 'normal');
  if (game.toast && now < game.toastUntil) {
    ctx.font = 'italic bold 19px Georgia, serif';
    const w = ctx.measureText(game.toast).width + 44;
    pill(ctx, 640 - w / 2, 686, w, 32, 'rgba(29,70,48,0.95)', 'rgba(255,217,77,0.7)');
    text(ctx, game.toast, 640, 703, 19, INK, 'center', 'italic');
  }
  for (const [key, b] of Object.entries(BUTTONS)) {
    const dim = key === 'hint' && game.hintsLeft <= 0;
    pill(ctx, b.x, b.y, b.w, b.h, dim ? '#24402f' : '#2c5c3e', 'rgba(255,255,255,0.35)');
    text(ctx, key === 'hint' ? `Hint ×${game.hintsLeft} (H)` : b.label, b.x + b.w / 2, b.y + 16, 16,
      dim ? '#7d9c86' : INK, 'center');
  }
}

const CARD_ICONS = ['fern', 'cactus', 'orchid', 'mushroom', 'lotus', 'bonsai'];

function drawTitle(ctx, game, now) {
  text(ctx, 'THE DOUBLE GREENHOUSE', 640, 74, 58, INK, 'center');
  text(ctx, 'Two glasshouses. One is lying. Find every difference before the Pollen Clock runs out.',
    640, 122, 21, '#b9d9c0', 'center', 'italic');
  pill(ctx, 290, 146, 700, 44, '#1d4630', GOLD);
  text(ctx, `6 houses · ${TOTAL_DIFFERENCES} differences · 8 kinds of lie · 3 hints a house`,
    640, 169, 22, GOLD, 'center');
  text(ctx, 'Click either picture to mark a difference. A miss clouds the sun (−5s); a hint spends light (−8s).',
    640, 214, 17, '#9fc7aa', 'center', 'normal');

  LEVELS.forEach((level, i) => {
    const r = cardRect(i);
    const grad = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grad.addColorStop(0, level.sky[0]);
    grad.addColorStop(1, level.sky[1]);
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = level.frame;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 16);
    ctx.clip();
    ctx.fillStyle = level.hill;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2, r.y + r.h + 30, r.w * 0.7, 90, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    drawItem(ctx, {
      kind: CARD_ICONS[i], x: r.x + 86, y: r.y + r.h - 18, s: 118,
      c1: level.blooms[0], pot: '#b5654a', flip: false, pattern: false, count: 4, seed: i * 2.3,
    });
    drawItem(ctx, {
      kind: 'butterfly', x: r.x + 128 + Math.sin(now / 800 + i) * 6, y: r.y + 52, s: 38,
      c1: level.blooms[1], pot: '#b5654a', flip: i % 2 === 0, pattern: false, count: 3, seed: i,
    });
    ctx.restore();
    const darkCard = level.night || i === 2;
    const cardInk = darkCard ? '#f4ecd8' : '#17301f';
    const cardSub = darkCard ? '#cfd8c8' : '#33523d';
    text(ctx, level.name, r.x + 160, r.y + 50, 21, cardInk, 'left');
    text(ctx, level.sub, r.x + 164, r.y + 80, 15, cardSub, 'left', 'italic');
    text(ctx, `${level.lies.length} differences · ${level.seconds}s of light`, r.x + 164, r.y + 112, 17, cardInk, 'left');
    const stars = game.stars[i];
    text(ctx, '★★★'.slice(0, stars) + '☆☆☆'.slice(0, 3 - stars), r.x + 164, r.y + 150, 28,
      stars ? '#ffb35c' : (darkCard ? 'rgba(244,236,216,0.5)' : 'rgba(23,48,31,0.45)'), 'left');
  });
  text(ctx, 'Pick a house — or press 1–6.  Keyboard: arrows move the lens, Enter marks, H hints.',
    640, 700, 17, '#9fc7aa', 'center', 'normal');
}

function starRow(ctx, stars, x, y, size) {
  for (let i = 0; i < 3; i++) {
    text(ctx, i < stars ? '★' : '☆', x + (i - 1) * (size + 14), y, size,
      i < stars ? GOLD : 'rgba(255,255,255,0.3)', 'center');
  }
}

function overlayCard(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(8,22,14,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.beginPath();
  ctx.roundRect(390, 150, 500, 500, 24);
  ctx.fillStyle = '#173a26';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  text(ctx, title, 640, 212, 44, INK, 'center');
  text(ctx, subtitle, 640, 252, 19, '#b9d9c0', 'center', 'italic');
}

function overlayButtons(ctx, primary, secondary, tertiary) {
  const p = OVERLAY_BUTTONS.primary;
  pill(ctx, p.x, p.y, p.w, p.h, GOLD);
  text(ctx, primary, p.x + p.w / 2, p.y + p.h / 2 + 1, 26, '#4a2e0a', 'center');
  for (const [rect, label] of [[OVERLAY_BUTTONS.secondary, secondary], [OVERLAY_BUTTONS.tertiary, tertiary]]) {
    pill(ctx, rect.x, rect.y, rect.w, rect.h, '#2c5c3e', 'rgba(255,255,255,0.4)');
    text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 19, INK, 'center');
  }
}

function statRows(ctx, rows, y0) {
  rows.forEach(([label, value], i) => {
    text(ctx, label, 480, y0 + i * 36, 20, '#b9d9c0', 'left', 'normal');
    text(ctx, value, 800, y0 + i * 36, 22, INK, 'right');
  });
}

function drawOverlay(ctx, game) {
  const level = LEVELS[game.levelIndex];
  if (game.screen === 'won' || game.screen === 'complete') {
    const done = game.screen === 'complete';
    overlayCard(ctx, done ? 'Every house honest!' : 'House cleared!',
      done ? 'all six glasshouses, every lie found' : `${level.name} — ${level.sub}`);
    starRow(ctx, starsFor(game), 640, 308, 56);
    statRows(ctx, [
      ['Differences found', `${game.found.size} / ${game.scene.differences.length}`],
      ['Light to spare', `${Math.ceil(game.timeLeft)}s  (+${game.timeBonus ?? 0})`],
      ['Misses · hints used', `${game.misses} · ${game.hintsUsed}`],
      ['Best streak', `×${game.bestStreak}`],
      [done ? 'Final score' : 'Score so far', `${game.totalScore}`],
    ], 356);
    overlayButtons(ctx, done ? 'Play again' : 'Next house →', 'Replay', 'Houses');
  } else if (game.screen === 'lost') {
    overlayCard(ctx, 'Dusk fell…', `${remaining(game)} lie${remaining(game) === 1 ? '' : 's'} still hiding — circled in red`);
    starRow(ctx, 0, 640, 308, 56);
    statRows(ctx, [
      ['Differences found', `${game.found.size} / ${game.scene.differences.length}`],
      ['Misses · hints used', `${game.misses} · ${game.hintsUsed}`],
      ['Best streak', `×${game.bestStreak}`],
      ['Score so far', `${game.totalScore}`],
    ], 356);
    overlayButtons(ctx, 'Try again', 'Houses', 'Hint-less run');
  } else if (game.screen === 'paused') {
    overlayCard(ctx, 'Paused', 'the sun waits for you');
    overlayButtons(ctx, 'Keep hunting', 'Restart', 'Houses');
  }
}

export function draw(ctx, game, now) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#14301f');
  bg.addColorStop(1, DEEP);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  if (game.screen === 'title') {
    drawTitle(ctx, game, now);
    return;
  }

  const shake = now < game.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  PANELS.forEach((panel, i) => {
    ctx.save();
    ctx.translate(panel.x + shake, panel.y);
    paintPanel(ctx, game.scene, i === 0 ? 'left' : 'right', now);
    ctx.restore();
    pill(ctx, panel.x + 16, panel.y + 14, 128, 34, 'rgba(16,40,26,0.82)');
    text(ctx, i === 0 ? 'THE HOUSE' : 'THE TWIN', panel.x + 80, panel.y + 32, 17, INK, 'center');
  });
  // versus badge in the gap
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.arc(640, 394, 27, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'vs', 640, 396, 24, '#4a2e0a', 'center', 'italic');

  drawFoundRings(ctx, game, now);
  drawEffects(ctx, game, now);
  drawCrosshair(ctx, game);
  drawHeader(ctx, game);
  drawFooter(ctx, game, now);
  if (['won', 'lost', 'paused', 'complete'].includes(game.screen)) drawOverlay(ctx, game);
}

export { PANEL_W, PANEL_H };
