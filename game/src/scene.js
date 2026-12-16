// scene.js — builds a glasshouse twice: the honest left house and the
// right house with its lies applied, then paints either one.
// Panel space is 604 x 572; items sit on four rows so every difference
// is a fair, findable change to one named plant or creature.

import { drawItem, itemCentre, shade } from './flora.js';

export const PANEL_W = 604;
export const PANEL_H = 572;

const ROWS = [
  { key: 'hanging', y: 152, size: 62, xs: [95, 235, 375, 515] },
  { key: 'shelfA', y: 294, size: 98, xs: [70, 182, 302, 422, 534] },
  { key: 'shelfB', y: 434, size: 98, xs: [70, 182, 302, 422, 534] },
  { key: 'floorRow', y: 550, size: 104, xs: [70, 182, 302, 422, 534] },
];
// Every house stands differently: shelf heights, hanging depth and floor
// line shift per house, so the six scenes never share one template grid.
const LAYOUTS = [
  { hanging: 152, shelfA: 294, shelfB: 434, floorRow: 550 },
  { hanging: 140, shelfA: 270, shelfB: 452, floorRow: 552 },
  { hanging: 168, shelfA: 318, shelfB: 448, floorRow: 550 },
  { hanging: 146, shelfA: 280, shelfB: 418, floorRow: 548 },
  { hanging: 158, shelfA: 286, shelfB: 424, floorRow: 536 },
  { hanging: 144, shelfA: 306, shelfB: 458, floorRow: 552 },
];
const CRITTER_SPOTS = [{ x: 148, y: 228 }, { x: 462, y: 368 }];
const POTS = ['#b5654a', '#4a7d8c', '#8c5a7d', '#5d7d4a', '#c98a3c', '#7d4a4a'];

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildScene(level, levelIndex) {
  const rng = seededRandom(1000 + levelIndex * 77);
  const items = [];
  for (const row of ROWS) {
    level[row.key].forEach((kind, i) => {
      items.push({
        kind,
        // seeded jitter breaks the shelf grid: no two houses line up alike,
        // yet both twins share the exact same placement
        x: row.xs[i] + (rng() - 0.5) * 30,
        y: LAYOUTS[levelIndex][row.key] + (row.key === 'hanging' ? (rng() - 0.5) * 22 : 0),
        s: row.size * (0.86 + rng() * 0.3),
        c1: level.blooms[Math.floor(rng() * level.blooms.length)],
        pot: POTS[Math.floor(rng() * POTS.length)],
        flip: rng() > 0.5,
        pattern: rng() > 0.5,
        count: 3 + Math.floor(rng() * 3),
        seed: rng() * 10,
      });
    });
  }
  level.critters.forEach((kind, i) => {
    items.push({
      kind,
      x: CRITTER_SPOTS[i].x + (rng() - 0.5) * 70,
      y: CRITTER_SPOTS[i].y + (rng() - 0.5) * 46,
      s: 50 + rng() * 14,
      c1: level.blooms[Math.floor(rng() * level.blooms.length)],
      pot: POTS[0], flip: i === 1, pattern: false, count: 3, seed: rng() * 10,
    });
  });

  const left = items.map((it) => ({ ...it }));
  const right = items.map((it) => ({ ...it }));
  const differences = level.lies.map((lie, id) => {
    const matches = items.map((it, idx) => [it, idx]).filter(([it]) => it.kind === lie.kind);
    const [, idx] = matches[lie.nth % matches.length];
    const target = right[idx];
    if (lie.type === 'recolour') target.c1 = lie.to;
    if (lie.type === 'missing') target.gone = true;
    if (lie.type === 'added') left[idx].gone = true;
    if (lie.type === 'moved') target.x += lie.dx;
    if (lie.type === 'resized') target.s *= lie.to;
    if (lie.type === 'pattern') target.pattern = !target.pattern;
    if (lie.type === 'flipped') target.flip = !target.flip;
    if (lie.type === 'count') target.count = Math.max(1, target.count - 2);
    const c = itemCentre(items[idx]);
    const movedCentre = lie.type === 'moved' ? { ...c, x: c.x + lie.dx / 2 } : c;
    return { id, kind: lie.kind, type: lie.type, ...movedCentre, r: c.r + (lie.type === 'moved' ? 26 : 0) };
  });

  return { level, levelIndex, left, right, differences };
}

export const LIE_LABELS = {
  recolour: 'changed colour', missing: 'vanished', added: 'appeared from nowhere',
  moved: 'shuffled sideways', resized: 'changed size', pattern: 'swapped its pattern',
  flipped: 'turned around', count: 'lost some blooms',
};

function paintSky(ctx, level, levelIndex) {
  const grad = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  grad.addColorStop(0, level.sky[0]);
  grad.addColorStop(1, level.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  const rng = seededRandom(500 + levelIndex * 31);
  if (level.night) {
    for (let i = 0; i < 70; i++) {
      const x = rng() * PANEL_W;
      const y = rng() * 300;
      ctx.fillStyle = `rgba(255,255,240,${0.35 + rng() * 0.6})`;
      ctx.beginPath();
      ctx.arc(x, y, rng() * 1.8 + 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // sun or moon, top right behind the glass
  const glow = ctx.createRadialGradient(528, 66, 6, 528, 66, 110);
  glow.addColorStop(0, 'rgba(255,240,190,0.75)');
  glow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(400, 0, 204, 190);
  ctx.fillStyle = level.sun;
  ctx.beginPath();
  ctx.arc(528, 66, level.night ? 27 : 34, 0, Math.PI * 2);
  ctx.fill();
  if (level.night) {
    ctx.fillStyle = level.sky[0];
    ctx.beginPath();
    ctx.arc(540, 58, 23, 0, Math.PI * 2);
    ctx.fill();
  }
  // far hills through the glass
  ctx.fillStyle = level.hill;
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.quadraticCurveTo(140, 380, 300, 448);
  ctx.quadraticCurveTo(460, 510, PANEL_W, 430);
  ctx.lineTo(PANEL_W, PANEL_H);
  ctx.lineTo(0, PANEL_H);
  ctx.closePath();
  ctx.globalAlpha = 0.55;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function paintGlass(ctx, level) {
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 3;
  for (let x = 100; x < PANEL_W; x += 101) {
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x, 486);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 486);
  ctx.lineTo(PANEL_W, 486);
  ctx.stroke();
  // arched roof panes
  ctx.strokeStyle = level.frame;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(2, 120);
  ctx.quadraticCurveTo(PANEL_W / 2, -58, PANEL_W - 2, 120);
  ctx.stroke();
  ctx.lineWidth = 4;
  for (const t of [0.22, 0.5, 0.78]) {
    const x = PANEL_W * t;
    ctx.beginPath();
    ctx.moveTo(x, 8 + Math.abs(t - 0.5) * 130);
    ctx.lineTo(x, 120);
    ctx.stroke();
  }
  ctx.fillStyle = level.frame;
  ctx.fillRect(0, 0, PANEL_W, 10);
}

function paintShelvesAndFloor(ctx, level, levelIndex) {
  // floor
  ctx.fillStyle = level.floor;
  ctx.fillRect(0, 486, PANEL_W, PANEL_H - 486);
  const rng = seededRandom(900 + levelIndex * 13);
  if (level.name.includes('Lotus')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const x = rng() * PANEL_W;
      const y = 500 + rng() * 62;
      ctx.beginPath();
      ctx.ellipse(x, y, 22 + rng() * 26, 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else {
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= PANEL_W; x += 86) {
      ctx.beginPath();
      ctx.moveTo(x, 486);
      ctx.lineTo(x - 26, PANEL_H);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 528);
    ctx.lineTo(PANEL_W, 528);
    ctx.stroke();
    // scattered petals and grass tufts, identical in both houses
    for (let i = 0; i < 26; i++) {
      const x = rng() * PANEL_W;
      const y = 496 + rng() * 66;
      ctx.fillStyle = level.blooms[Math.floor(rng() * level.blooms.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, 5, 3, rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // two wooden shelves with brackets
  for (const y of [LAYOUTS[levelIndex].shelfA, LAYOUTS[levelIndex].shelfB]) {
    ctx.fillStyle = level.shelf;
    ctx.fillRect(14, y, PANEL_W - 28, 13);
    ctx.fillStyle = shade(level.shelf, 26);
    ctx.fillRect(14, y, PANEL_W - 28, 4);
    ctx.fillStyle = shade(level.shelf, -30);
    for (const x of [60, 290, 520]) {
      ctx.beginPath();
      ctx.moveTo(x, y + 13);
      ctx.lineTo(x + 22, y + 13);
      ctx.lineTo(x, y + 38);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function paintForeground(ctx, level, levelIndex) {
  // dark leaf silhouettes framing the bottom corners, plus two hanging
  // planters that overlap the scene edge — depth the eye must look past
  ctx.fillStyle = 'rgba(16,42,26,0.88)';
  for (const [cx, dir] of [[-10, 1], [PANEL_W + 10, -1]]) {
    for (let i = 0; i < 6; i++) {
      ctx.save();
      ctx.translate(cx, PANEL_H + 6);
      ctx.rotate(dir * (0.42 + i * 0.32));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(dir * 44, -68, dir * 128, -82);
      ctx.quadraticCurveTo(dir * 52, -22, 0, 0);
      ctx.fill();
      ctx.restore();
    }
  }
  const rng = seededRandom(1100 + levelIndex * 23);
  for (const sideX of [6, PANEL_W - 6]) {
    const dropY = 190 + rng() * 130;
    ctx.strokeStyle = 'rgba(30,24,16,0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(sideX, 0);
    ctx.lineTo(sideX, dropY);
    ctx.stroke();
    ctx.fillStyle = 'rgba(20,52,34,0.95)';
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(sideX + Math.cos(a) * 26, dropY + 16 + Math.sin(a) * 15, 30, 13, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = level.blooms[levelIndex % level.blooms.length];
    ctx.beginPath();
    ctx.arc(sideX, dropY + 12, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Each house gets its own backdrop motif so the six places feel like
// places, not rearranged slots: monstera shade, desert mesas, orchid
// curtains, giant glowcaps, pond reeds, pine branches under the moon.
function paintBackdropMotif(ctx, level, levelIndex) {
  const rng = seededRandom(300 + levelIndex * 41);
  ctx.save();
  if (levelIndex === 0) {
    ctx.fillStyle = 'rgba(24,84,48,0.4)';
    for (const [x, y, r, a] of [[30, 200, 120, 0.6], [580, 170, 105, -0.7], [60, 430, 90, 1.1], [555, 450, 95, -1.2]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (levelIndex === 1) {
    ctx.fillStyle = 'rgba(178,106,52,0.45)';
    ctx.fillRect(-10, 356, 190, 130);
    ctx.fillRect(440, 330, 180, 156);
    ctx.fillStyle = 'rgba(150,84,40,0.45)';
    ctx.fillRect(120, 404, 150, 82);
    ctx.strokeStyle = 'rgba(255,170,60,0.35)';
    ctx.lineWidth = 10;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(528, 66);
      ctx.lineTo(180 + i * 90, 486);
      ctx.stroke();
    }
  } else if (levelIndex === 2) {
    ctx.fillStyle = 'rgba(74,32,84,0.55)';
    for (const dir of [0, 1]) {
      ctx.beginPath();
      const x0 = dir ? PANEL_W : 0;
      ctx.moveTo(x0, 0);
      ctx.quadraticCurveTo(x0 + (dir ? -150 : 150), 60, x0 + (dir ? -96 : 96), 250);
      ctx.quadraticCurveTo(x0 + (dir ? -40 : 40), 130, x0, 190);
      ctx.closePath();
      ctx.fill();
    }
  } else if (levelIndex === 3) {
    ctx.fillStyle = 'rgba(10,44,52,0.65)';
    for (const [x, h, r] of [[52, 300, 86], [556, 340, 98], [300, 210, 60]]) {
      ctx.fillRect(x - 13, 486 - h, 26, h);
      ctx.beginPath();
      ctx.arc(x, 486 - h, r, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }
    for (let i = 0; i < 34; i++) {
      const x = rng() * PANEL_W;
      const y = 60 + rng() * 400;
      const glow = ctx.createRadialGradient(x, y, 1, x, y, 13);
      glow.addColorStop(0, 'rgba(190,255,190,0.9)');
      glow.addColorStop(1, 'rgba(190,255,190,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 13, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (levelIndex === 4) {
    ctx.strokeStyle = 'rgba(38,110,84,0.65)';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (const baseX of [26, 52, 552, 580]) {
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(baseX + (i - 2) * 9, 500);
        ctx.quadraticCurveTo(baseX + (i - 2) * 16, 380, baseX + (i - 2) * 26, 268 + (i % 3) * 36);
        ctx.stroke();
      }
    }
  } else {
    ctx.strokeStyle = 'rgba(16,24,52,0.8)';
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    for (const [x, dir] of [[-6, 1], [PANEL_W + 6, -1]]) {
      ctx.beginPath();
      ctx.moveTo(x, 40);
      ctx.quadraticCurveTo(x + dir * 130, 84, x + dir * 205, 150);
      ctx.stroke();
      ctx.fillStyle = 'rgba(24,58,64,0.85)';
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.ellipse(x + dir * (70 + i * 42), 74 + i * 26, 52, 20, dir * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
  void level;
}

// Dressing that is identical in both houses: a flower garland under the
// arch, trellis diamonds on the wall, sprigs between the pots and a rug.
// It makes the eye work — decoys to scan past on the way to a lie.
function paintDressing(ctx, level, levelIndex) {
  const rng = seededRandom(700 + levelIndex * 19);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 2;
  for (let x = -PANEL_H; x < PANEL_W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 486);
    ctx.lineTo(x + 486, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 486, 486);
    ctx.stroke();
  }
  // garland swags
  for (const [x0, x1] of [[8, 206], [206, 404], [404, 596]]) {
    ctx.strokeStyle = 'rgba(44,92,62,0.9)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x0, 34);
    ctx.quadraticCurveTo((x0 + x1) / 2, 96, x1, 34);
    ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const gx = x0 + (x1 - x0) * t;
      const gy = 34 + Math.sin(t * Math.PI) * 44;
      ctx.fillStyle = level.blooms[i % level.blooms.length];
      ctx.beginPath();
      ctx.arc(gx, gy, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath();
      ctx.arc(gx, gy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // sprigs and tiny pots between the shelf plants
  for (const shelfY of [LAYOUTS[levelIndex].shelfA, LAYOUTS[levelIndex].shelfB]) {
    for (let i = 0; i < 9; i++) {
      const x = 34 + i * 66 + rng() * 22;
      ctx.strokeStyle = 'rgba(46,122,66,0.95)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, shelfY);
      ctx.quadraticCurveTo(x + 5, shelfY - 22, x + (rng() - 0.5) * 18, shelfY - 36 - rng() * 14);
      ctx.stroke();
      ctx.fillStyle = level.blooms[Math.floor(rng() * level.blooms.length)];
      ctx.beginPath();
      ctx.arc(x + (rng() - 0.5) * 18, shelfY - 40 - rng() * 14, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // woven rug on the floor
  ctx.fillStyle = 'rgba(122,44,62,0.5)';
  ctx.beginPath();
  ctx.ellipse(PANEL_W / 2, 540, 196, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,77,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(PANEL_W / 2, 540, 168, 20, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function paintPanel(ctx, scene, side, timeMs) {
  const { level, levelIndex } = scene;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(0, 0, PANEL_W, PANEL_H, 16);
  ctx.clip();
  paintSky(ctx, level, levelIndex);
  paintBackdropMotif(ctx, level, levelIndex);
  paintGlass(ctx, level);
  paintShelvesAndFloor(ctx, level, levelIndex);
  paintDressing(ctx, level, levelIndex);
  const items = side === 'left' ? scene.left : scene.right;
  // gentle sway for hanging things and critters, same phase both sides
  for (const item of items) {
    if (item.gone) continue;
    const swayKind = ['lantern', 'vine', 'butterfly', 'bee'].includes(item.kind);
    const dx = swayKind ? Math.sin(timeMs / 900 + item.seed * 3) * 3 : 0;
    const dy = ['butterfly', 'bee'].includes(item.kind) ? Math.cos(timeMs / 700 + item.seed * 5) * 4 : 0;
    drawItem(ctx, { ...item, x: item.x + dx, y: item.y + dy });
  }
  paintForeground(ctx, level, levelIndex);
  ctx.restore();
  ctx.strokeStyle = level.frame;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(2, 2, PANEL_W - 4, PANEL_H - 4, 16);
  ctx.stroke();
}
