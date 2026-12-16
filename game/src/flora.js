// flora.js — every plant and creature, painted procedurally on canvas.
// One painter per kind; each takes the item (position, size, colours,
// flip, pattern, bloom count) so the right-hand house can betray a
// difference by changing exactly one of those fields.

function ellipse(ctx, x, y, rx, ry, rot, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function leaf(ctx, x, y, len, ang, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.35, -len * 0.32, len, 0);
  ctx.quadraticCurveTo(len * 0.35, len * 0.32, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function petalFlower(ctx, x, y, r, colour, centre) {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.4, a, colour);
  }
  ellipse(ctx, x, y, r * 0.42, r * 0.42, 0, centre);
}

function pot(ctx, it, w) {
  const { x, y, s } = it;
  ctx.fillStyle = it.pot;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y - s * 0.34);
  ctx.lineTo(x + w / 2, y - s * 0.34);
  ctx.lineTo(x + w * 0.38, y);
  ctx.lineTo(x - w * 0.38, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = shade(it.pot, -28);
  ctx.fillRect(x - w / 2 - 3, y - s * 0.42, w + 6, s * 0.1);
  if (it.pattern) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -1; i <= 1; i++) {
      ellipse(ctx, x + i * w * 0.28, y - s * 0.17, 4.5, 4.5, 0, 'rgba(255,255,255,0.85)');
    }
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.44, y - s * 0.17);
    ctx.lineTo(x + w * 0.44, y - s * 0.17);
    ctx.stroke();
  }
  ellipse(ctx, x, y - s * 0.4, w * 0.46, s * 0.05, 0, '#4a3520');
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, (n >> 16) + amt));
  const g = Math.max(0, Math.min(255, ((n >> 8) & 255) + amt));
  const b = Math.max(0, Math.min(255, (n & 255) + amt));
  return `rgb(${r},${g},${b})`;
}

const GREEN = '#3e9e57';
const GREEN_D = '#2c7a42';
const GREEN_L = '#63c47a';

function drawFern(ctx, it) {
  pot(ctx, it, it.s * 0.62);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = it.s * (0.78 - Math.abs(i - 4) * 0.07);
    leaf(ctx, it.x, it.y - it.s * 0.4, len, a, i % 2 ? GREEN : GREEN_L);
    leaf(ctx, it.x, it.y - it.s * 0.4, len * 0.7, a + 0.16, GREEN_D);
  }
}

function drawHerb(ctx, it) {
  pot(ctx, it, it.s * 0.58);
  for (let i = 0; i < 7; i++) {
    const dx = (i - 3) * it.s * 0.09;
    ctx.strokeStyle = GREEN_D;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(it.x + dx * 0.4, it.y - it.s * 0.4);
    ctx.quadraticCurveTo(it.x + dx, it.y - it.s * 0.72, it.x + dx * 1.25, it.y - it.s * (0.82 + (i % 3) * 0.07));
    ctx.stroke();
    leaf(ctx, it.x + dx * 1.25, it.y - it.s * (0.82 + (i % 3) * 0.07), it.s * 0.2, -0.9 + (i % 3) * 0.5, i % 2 ? GREEN_L : GREEN);
  }
  const n = it.count;
  for (let i = 0; i < n; i++) {
    petalFlower(ctx, it.x + (i - (n - 1) / 2) * it.s * 0.24, it.y - it.s * (0.78 + (i % 2) * 0.14), it.s * 0.11, it.c1, '#fff3b0');
  }
}

function drawTulip(ctx, it) {
  pot(ctx, it, it.s * 0.58);
  leaf(ctx, it.x - 4, it.y - it.s * 0.38, it.s * 0.55, -2.2, GREEN);
  leaf(ctx, it.x + 4, it.y - it.s * 0.38, it.s * 0.55, -0.95, GREEN_L);
  const n = it.count;
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * it.s * 0.26;
    const top = it.y - it.s * (0.86 + (i % 2) * 0.1);
    ctx.strokeStyle = GREEN_D;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(it.x + dx * 0.3, it.y - it.s * 0.4);
    ctx.lineTo(it.x + dx, top + it.s * 0.16);
    ctx.stroke();
    ctx.fillStyle = it.c1;
    ctx.beginPath();
    ctx.moveTo(it.x + dx - it.s * 0.11, top);
    ctx.quadraticCurveTo(it.x + dx - it.s * 0.12, top + it.s * 0.2, it.x + dx, top + it.s * 0.22);
    ctx.quadraticCurveTo(it.x + dx + it.s * 0.12, top + it.s * 0.2, it.x + dx + it.s * 0.11, top);
    ctx.lineTo(it.x + dx + it.s * 0.05, top + it.s * 0.07);
    ctx.lineTo(it.x + dx, top - it.s * 0.03);
    ctx.lineTo(it.x + dx - it.s * 0.05, top + it.s * 0.07);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = shade(it.c1.startsWith('#') ? it.c1 : '#e75480', -34);
    ctx.fillRect(it.x + dx - 2, top + 3, 4, it.s * 0.16);
  }
}

function drawSunflower(ctx, it) {
  pot(ctx, it, it.s * 0.6);
  ctx.strokeStyle = GREEN_D;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(it.x, it.y - it.s * 0.4);
  ctx.quadraticCurveTo(it.x + 6, it.y - it.s * 0.7, it.x, it.y - it.s * 0.92);
  ctx.stroke();
  leaf(ctx, it.x, it.y - it.s * 0.58, it.s * 0.42, -0.5, GREEN);
  leaf(ctx, it.x, it.y - it.s * 0.68, it.s * 0.42, Math.PI + 0.5, GREEN_L);
  const cy = it.y - it.s * 1.02;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ellipse(ctx, it.x + Math.cos(a) * it.s * 0.21, cy + Math.sin(a) * it.s * 0.21, it.s * 0.13, it.s * 0.055, a, '#f7b731');
  }
  ellipse(ctx, it.x, cy, it.s * 0.17, it.s * 0.17, 0, '#6b4423');
  const seeds = it.count * 3;
  for (let i = 0; i < seeds; i++) {
    const a = i * 2.4;
    const rr = it.s * 0.05 + (i % 4) * it.s * 0.03;
    ellipse(ctx, it.x + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.6, 2.6, 0, '#4a2e15');
  }
}

function drawCactus(ctx, it) {
  pot(ctx, it, it.s * 0.62);
  const body = '#3f9e63';
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(it.x - it.s * 0.14, it.y - it.s * 1.02, it.s * 0.28, it.s * 0.66, it.s * 0.14);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(it.x - it.s * 0.34, it.y - it.s * 0.82, it.s * 0.15, it.s * 0.34, it.s * 0.075);
  ctx.roundRect(it.x + it.s * 0.19, it.y - it.s * 0.92, it.s * 0.15, it.s * 0.4, it.s * 0.075);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(it.x + i * it.s * 0.08, it.y - it.s * 0.98);
    ctx.lineTo(it.x + i * it.s * 0.08, it.y - it.s * 0.44);
    ctx.stroke();
  }
  petalFlower(ctx, it.x, it.y - it.s * 1.08, it.s * 0.13, it.c1, '#fff3b0');
  petalFlower(ctx, it.x - it.s * 0.27, it.y - it.s * 0.86, it.s * 0.08, it.c1, '#fff3b0');
}

function drawSucculent(ctx, it) {
  pot(ctx, it, it.s * 0.66);
  for (let ring = 0; ring < 3; ring++) {
    const n = 8 - ring * 2;
    const rr = it.s * (0.3 - ring * 0.09);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + ring * 0.4;
      leaf(ctx, it.x, it.y - it.s * (0.44 + ring * 0.09), rr, a - Math.PI / 2 + Math.PI / 2, ring % 2 ? '#5fb8a6' : '#7fd1b9');
    }
  }
  ellipse(ctx, it.x, it.y - it.s * 0.62, it.s * 0.09, it.s * 0.09, 0, it.c1);
}

function drawOrchid(ctx, it) {
  pot(ctx, it, it.s * 0.56);
  leaf(ctx, it.x, it.y - it.s * 0.4, it.s * 0.5, -2.5, GREEN_D);
  leaf(ctx, it.x, it.y - it.s * 0.4, it.s * 0.5, -0.65, GREEN);
  ctx.strokeStyle = GREEN_D;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(it.x, it.y - it.s * 0.42);
  ctx.quadraticCurveTo(it.x - it.s * 0.1, it.y - it.s * 0.85, it.x + it.s * 0.22, it.y - it.s * 1.02);
  ctx.stroke();
  const n = it.count + 2;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const fx = it.x + it.s * (-0.02 + t * 0.3);
    const fy = it.y - it.s * (0.72 + t * 0.34) + Math.sin(t * 5) * 4;
    petalFlower(ctx, fx, fy, it.s * (0.15 - t * 0.035), it.c1, '#7a1f4d');
  }
}

function drawMushroom(ctx, it) {
  ellipse(ctx, it.x, it.y - 2, it.s * 0.42, it.s * 0.09, 0, 'rgba(0,0,0,0.25)');
  const caps = [[0, 1.0, 0.34], [-0.3, 0.62, 0.22], [0.3, 0.72, 0.25]];
  for (const [dx, h, r] of caps) {
    const cx = it.x + dx * it.s;
    ctx.fillStyle = '#f2e6cf';
    ctx.beginPath();
    ctx.roundRect(cx - it.s * 0.07, it.y - it.s * h * 0.62, it.s * 0.14, it.s * h * 0.62, 6);
    ctx.fill();
    ctx.fillStyle = it.c1;
    ctx.beginPath();
    ctx.arc(cx, it.y - it.s * h * 0.62, it.s * r, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    const spots = it.pattern ? 2 : 5;
    for (let i = 0; i < spots; i++) {
      const a = Math.PI + (i + 0.5) / spots * Math.PI;
      ellipse(ctx, cx + Math.cos(a) * it.s * r * 0.62, it.y - it.s * h * 0.62 + Math.sin(a) * it.s * r * 0.62,
        it.s * 0.045, it.s * 0.045, 0, 'rgba(255,255,255,0.92)');
    }
    ellipse(ctx, cx, it.y - it.s * h * 0.62, it.s * r, it.s * 0.045, 0, 'rgba(255,240,200,0.75)');
  }
}

function drawBonsai(ctx, it) {
  ctx.fillStyle = it.pot;
  ctx.beginPath();
  ctx.roundRect(it.x - it.s * 0.4, it.y - it.s * 0.2, it.s * 0.8, it.s * 0.2, 6);
  ctx.fill();
  if (it.pattern) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = -2; i <= 2; i++) ellipse(ctx, it.x + i * it.s * 0.15, it.y - it.s * 0.1, 3.6, 3.6, 0, 'rgba(255,255,255,0.85)');
  }
  ctx.strokeStyle = '#5a4030';
  ctx.lineWidth = it.s * 0.09;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(it.x - it.s * 0.08, it.y - it.s * 0.18);
  ctx.quadraticCurveTo(it.x + it.s * 0.16, it.y - it.s * 0.48, it.x - it.s * 0.05, it.y - it.s * 0.72);
  ctx.stroke();
  ctx.lineWidth = it.s * 0.05;
  ctx.beginPath();
  ctx.moveTo(it.x + it.s * 0.05, it.y - it.s * 0.5);
  ctx.quadraticCurveTo(it.x + it.s * 0.34, it.y - it.s * 0.56, it.x + it.s * 0.4, it.y - it.s * 0.72);
  ctx.moveTo(it.x - it.s * 0.02, it.y - it.s * 0.62);
  ctx.quadraticCurveTo(it.x - it.s * 0.32, it.y - it.s * 0.66, it.x - it.s * 0.38, it.y - it.s * 0.82);
  ctx.stroke();
  const pads = [[-0.38, 0.88, 0.3], [0.4, 0.78, 0.27], [-0.05, 1.02, 0.34]];
  for (const [dx, h, r] of pads) {
    ellipse(ctx, it.x + dx * it.s, it.y - it.s * h, it.s * r, it.s * r * 0.52, 0, GREEN_D);
    ellipse(ctx, it.x + dx * it.s - 6, it.y - it.s * h - 7, it.s * r * 0.78, it.s * r * 0.42, 0, GREEN);
    ellipse(ctx, it.x + dx * it.s + 8, it.y - it.s * h - 12, it.s * r * 0.45, it.s * r * 0.3, 0, GREEN_L);
  }
  petalFlower(ctx, it.x + it.s * 0.3, it.y - it.s * 0.9, it.s * 0.07, it.c1, '#fff3b0');
}

function drawLotus(ctx, it) {
  ellipse(ctx, it.x, it.y - it.s * 0.06, it.s * 0.46, it.s * 0.13, 0, '#2e7d6b');
  ctx.beginPath();
  ctx.moveTo(it.x, it.y - it.s * 0.06);
  ctx.lineTo(it.x + it.s * 0.46, it.y - it.s * 0.12);
  ctx.lineTo(it.x + it.s * 0.2, it.y - it.s * 0.02);
  ctx.closePath();
  ctx.fillStyle = '#3e9e8a';
  ctx.fill();
  const n = it.count;
  for (let i = 0; i < n; i++) {
    const dx = (i - (n - 1) / 2) * it.s * 0.3;
    const fy = it.y - it.s * (0.34 + (i % 2) * 0.12);
    for (let p = -2; p <= 2; p++) {
      leaf(ctx, it.x + dx, fy + it.s * 0.1, it.s * 0.2, -Math.PI / 2 + p * 0.55, p === 0 ? it.c1 : shade(it.c1.startsWith('#') ? it.c1 : '#ff8fb3', -18));
    }
    ellipse(ctx, it.x + dx, fy + it.s * 0.06, it.s * 0.05, it.s * 0.07, 0, '#f7d154');
  }
  leaf(ctx, it.x - it.s * 0.3, it.y - it.s * 0.14, it.s * 0.26, -2.6, GREEN_L);
}

function drawLantern(ctx, it) {
  ctx.strokeStyle = 'rgba(40,30,20,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(it.x, it.y - it.s * 1.5);
  ctx.lineTo(it.x, it.y - it.s * 0.98);
  ctx.stroke();
  const glow = ctx.createRadialGradient(it.x, it.y - it.s * 0.62, 4, it.x, it.y - it.s * 0.62, it.s * 0.72);
  glow.addColorStop(0, 'rgba(255,214,120,0.55)');
  glow.addColorStop(1, 'rgba(255,214,120,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(it.x, it.y - it.s * 0.62, it.s * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2c1c';
  ctx.fillRect(it.x - it.s * 0.2, it.y - it.s * 1.0, it.s * 0.4, it.s * 0.08);
  ctx.fillRect(it.x - it.s * 0.2, it.y - it.s * 0.3, it.s * 0.4, it.s * 0.08);
  ctx.fillStyle = it.pattern ? '#ff9d5c' : '#ffd98a';
  ctx.beginPath();
  ctx.roundRect(it.x - it.s * 0.17, it.y - it.s * 0.92, it.s * 0.34, it.s * 0.62, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 3;
  ctx.strokeRect(it.x - it.s * 0.17, it.y - it.s * 0.92, it.s * 0.34, it.s * 0.62);
  if (it.pattern) {
    ctx.fillStyle = '#7a2e1d';
    for (let i = 0; i < 3; i++) ellipse(ctx, it.x, it.y - it.s * (0.8 - i * 0.19), 4, 4, 0, '#7a2e1d');
  } else {
    ellipse(ctx, it.x, it.y - it.s * 0.61, it.s * 0.07, it.s * 0.13, 0, '#fff3c4');
  }
}

function drawVine(ctx, it) {
  ctx.strokeStyle = GREEN_D;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(it.x, it.y - it.s * 1.5);
  ctx.bezierCurveTo(it.x + it.s * 0.3, it.y - it.s * 1.1, it.x - it.s * 0.3, it.y - it.s * 0.7, it.x + it.s * 0.08, it.y - it.s * 0.32);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const t = i / 7;
    const vx = it.x + Math.sin(t * 6.2) * it.s * 0.2;
    const vy = it.y - it.s * (1.42 - t * 1.05);
    leaf(ctx, vx, vy, it.s * 0.3, i % 2 ? -0.4 : Math.PI + 0.4, i % 2 ? GREEN : GREEN_L);
    if (i % 3 === 1) petalFlower(ctx, vx + it.s * 0.14, vy + 8, it.s * 0.08, it.c1, '#fff3b0');
  }
}

function drawWateringCan(ctx, it) {
  const dir = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(dir, 1);
  ctx.fillStyle = it.c1;
  ctx.beginPath();
  ctx.roundRect(-it.s * 0.26, -it.s * 0.52, it.s * 0.52, it.s * 0.52, 8);
  ctx.fill();
  ctx.strokeStyle = shade(it.c1.startsWith('#') ? it.c1 : '#4a90d9', -30);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(it.s * 0.24, -it.s * 0.42);
  ctx.lineTo(it.s * 0.52, -it.s * 0.72);
  ctx.stroke();
  ellipse(ctx, it.s * 0.56, -it.s * 0.76, it.s * 0.1, it.s * 0.07, -0.7, shade(it.c1.startsWith('#') ? it.c1 : '#4a90d9', -30));
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-it.s * 0.3, -it.s * 0.34, it.s * 0.17, Math.PI * 0.5, Math.PI * 1.6);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -it.s * 0.52, it.s * 0.2, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ellipse(ctx, -it.s * 0.1, -it.s * 0.3, it.s * 0.07, it.s * 0.07, 0, 'rgba(255,255,255,0.75)');
  ctx.restore();
}

function drawButterfly(ctx, it) {
  const dir = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y - it.s * 0.5);
  ctx.scale(dir, 1);
  const flap = 0.82 + Math.sin(it.seed * 7) * 0.14;
  for (const side of [-1, 1]) {
    ellipse(ctx, side * it.s * 0.24 * flap, -it.s * 0.14, it.s * 0.26, it.s * 0.17, side * -0.6, it.c1);
    ellipse(ctx, side * it.s * 0.2 * flap, it.s * 0.14, it.s * 0.2, it.s * 0.13, side * 0.7, shade(it.c1.startsWith('#') ? it.c1 : '#c86dd7', -26));
    ellipse(ctx, side * it.s * 0.26 * flap, -it.s * 0.16, it.s * 0.07, it.s * 0.07, 0, 'rgba(255,255,255,0.85)');
  }
  ellipse(ctx, 0, 0, it.s * 0.06, it.s * 0.26, 0, '#33241c');
  ellipse(ctx, 0, -it.s * 0.3, it.s * 0.09, it.s * 0.09, 0, '#33241c');
  ctx.strokeStyle = '#33241c';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -it.s * 0.36);
  ctx.quadraticCurveTo(it.s * 0.16, -it.s * 0.55, it.s * 0.26, -it.s * 0.52);
  ctx.moveTo(0, -it.s * 0.36);
  ctx.quadraticCurveTo(-it.s * 0.16, -it.s * 0.55, -it.s * 0.26, -it.s * 0.52);
  ctx.stroke();
  ctx.restore();
}

function drawBee(ctx, it) {
  const dir = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y - it.s * 0.5);
  ctx.scale(dir, 1);
  ellipse(ctx, -it.s * 0.05, -it.s * 0.24, it.s * 0.2, it.s * 0.1, -0.5, 'rgba(220,240,255,0.85)');
  ellipse(ctx, it.s * 0.1, -it.s * 0.22, it.s * 0.16, it.s * 0.09, 0.4, 'rgba(220,240,255,0.7)');
  ellipse(ctx, 0, 0, it.s * 0.3, it.s * 0.22, 0, '#f7c948');
  ctx.fillStyle = '#33241c';
  for (const dx of [-0.14, 0.02, 0.17]) {
    ctx.beginPath();
    ctx.ellipse(dx * it.s, 0, it.s * 0.055, it.s * 0.21, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ellipse(ctx, it.s * 0.3, -it.s * 0.04, it.s * 0.05, it.s * 0.05, 0, '#33241c');
  ctx.restore();
}

function drawSnail(ctx, it) {
  const dir = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(dir, 1);
  ctx.fillStyle = '#b8d98a';
  ctx.beginPath();
  ctx.roundRect(-it.s * 0.38, -it.s * 0.2, it.s * 0.8, it.s * 0.2, it.s * 0.1);
  ctx.fill();
  ellipse(ctx, it.s * 0.36, -it.s * 0.26, it.s * 0.13, it.s * 0.16, 0, '#b8d98a');
  ctx.strokeStyle = '#8fb85e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(it.s * 0.38, -it.s * 0.4);
  ctx.lineTo(it.s * 0.48, -it.s * 0.62);
  ctx.moveTo(it.s * 0.3, -it.s * 0.4);
  ctx.lineTo(it.s * 0.3, -it.s * 0.64);
  ctx.stroke();
  ellipse(ctx, it.s * 0.48, -it.s * 0.64, 5, 5, 0, '#33241c');
  ellipse(ctx, it.s * 0.3, -it.s * 0.66, 5, 5, 0, '#33241c');
  ellipse(ctx, -it.s * 0.1, -it.s * 0.42, it.s * 0.3, it.s * 0.3, 0, it.c1);
  ctx.strokeStyle = shade(it.c1.startsWith('#') ? it.c1 : '#e75480', -40);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-it.s * 0.1, -it.s * 0.42, it.s * 0.19, 0.4, Math.PI * 1.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-it.s * 0.1, -it.s * 0.42, it.s * 0.09, 0.4, Math.PI * 2.1);
  ctx.stroke();
  ctx.restore();
}

function drawFrog(ctx, it) {
  const dir = it.flip ? -1 : 1;
  ctx.save();
  ctx.translate(it.x, it.y);
  ctx.scale(dir, 1);
  ellipse(ctx, 0, -it.s * 0.05, it.s * 0.44, it.s * 0.1, 0, '#2e7d6b');
  ellipse(ctx, -it.s * 0.3, -it.s * 0.14, it.s * 0.17, it.s * 0.11, 0.4, '#4caf50');
  ellipse(ctx, it.s * 0.3, -it.s * 0.14, it.s * 0.17, it.s * 0.11, -0.4, '#4caf50');
  ellipse(ctx, 0, -it.s * 0.3, it.s * 0.3, it.s * 0.26, 0, '#66bb4a');
  ellipse(ctx, 0, -it.s * 0.2, it.s * 0.19, it.s * 0.15, 0, '#d8f2b8');
  for (const dx of [-0.15, 0.15]) {
    ellipse(ctx, dx * it.s, -it.s * 0.54, it.s * 0.1, it.s * 0.1, 0, '#66bb4a');
    ellipse(ctx, dx * it.s, -it.s * 0.55, it.s * 0.065, it.s * 0.065, 0, '#ffffff');
    ellipse(ctx, dx * it.s + 3, -it.s * 0.55, it.s * 0.032, it.s * 0.032, 0, '#1c2b1c');
  }
  ctx.strokeStyle = '#2c5c2e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(it.s * 0.05, -it.s * 0.36, it.s * 0.13, 0.15 * Math.PI, 0.75 * Math.PI);
  ctx.stroke();
  ellipse(ctx, -it.s * 0.2, -it.s * 0.34, it.s * 0.055, it.s * 0.04, 0, 'rgba(255,150,170,0.8)');
  ctx.restore();
}

const PAINTERS = {
  fern: drawFern, herb: drawHerb, tulip: drawTulip, sunflower: drawSunflower,
  cactus: drawCactus, succulent: drawSucculent, orchid: drawOrchid,
  mushroom: drawMushroom, bonsai: drawBonsai, lotus: drawLotus,
  lantern: drawLantern, vine: drawVine, wateringCan: drawWateringCan,
  butterfly: drawButterfly, bee: drawBee, snail: drawSnail, frog: drawFrog,
};

export function drawItem(ctx, item) {
  const painter = PAINTERS[item.kind];
  if (painter) painter(ctx, item);
}

export function itemCentre(item) {
  const lift = { lantern: 0.62, vine: 0.9, butterfly: 0.5, bee: 0.5, sunflower: 0.75 }[item.kind] ?? 0.52;
  return { x: item.x, y: item.y - item.s * lift, r: Math.max(34, item.s * 0.52) };
}
