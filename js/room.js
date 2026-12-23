// Rumskompositören: ritar ett rum i Kvistgården av tapet, golv och möbler (ROOMS[i].pieces i data.js) och lägger ut
// föremålen på ytorna (hyllplan, bord, golv). Varje föremål får en exakt klickruta (sin sprites ram + marginal).
// Bakgrunden med möbler, pynt och lockföremål ritas en gång till en egen canvas; föremålen i listan ritas ovanpå varje
// bildruta (så att de kan försvinna, glöda vid ledtråd o.s.v.).
import { rect, rnd, rng, hash, mix, sprite, sprSize, BAYER, PAL } from './gfx.js';
import { roomAt, OBJ_IDS, RW, RH, FLOOR_Y } from './data.js';
// Julvindens fönster (rummets koordinater), så att scenen kan låta det snöa där
export const season = { win: null };

const K = '#2a1d1a', K0 = '#160f0d';
let g = null, SURF = [], R = null, seedR = null;
const r = (x, y, w, h, c) => rect(g, x, y, w, h, c);
const dk = (c, u = 0.3) => mix(c, K0, u), lt = (c, u = 0.25) => mix(c, '#fff6e0', u);
function box(x, y, w, h, c, edge = K) { r(x, y, w, h, edge); r(x + 1, y + 1, w - 2, h - 2, c); r(x + 1, y + 1, w - 2, 1, lt(c, 0.18)); r(x + 1, y + h - 2, w - 2, 1, dk(c, 0.2)); }
const surf = (x0, x1, y, deco = 'generic') => SURF.push({ x0: Math.round(x0), x1: Math.round(x1), y: Math.round(y), deco });
function dither(x, y, w, h, c, d) { g.fillStyle = c; for (let py = y; py < y + h; py++) for (let px = x; px < x + w; px++) if (d * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5) g.fillRect(px, py, 1, 1); }

// ---------- vägg och golv ----------
function wall(room) {
  const [a, b, pan] = room.wall;
  r(0, 0, RW, FLOOR_Y, a);
  const P = room.pat;
  if (P === 'stripe') for (let x = 3; x < RW; x += 9) { r(x, 0, 2, FLOOR_Y, b); r(x + 5, 0, 1, FLOOR_Y, lt(a, 0.08)); }
  else if (P === 'damask') for (let y = 6; y < FLOOR_Y; y += 14) for (let x = (y / 14) % 2 ? 4 : 11; x < RW; x += 14) { r(x, y, 1, 1, b); r(x - 1, y + 1, 3, 1, b); r(x - 2, y + 2, 5, 1, b); r(x - 1, y + 3, 3, 1, b); r(x, y + 4, 1, 1, b); }
  else if (P === 'tile') { for (let y = 0; y < FLOOR_Y; y += 10) for (let x = 0; x < RW; x += 10) { r(x, y, 10, 1, b); r(x, y, 1, 10, b); if (rnd(x * 7 + y) < 0.12) r(x + 3, y + 3, 4, 4, room.wall[2]); } }
  else if (P === 'plank') for (let y = 0; y < FLOOR_Y; y += 9) { r(0, y, RW, 1, dk(a, 0.25)); for (let x = (y / 9) % 2 ? 20 : 50; x < RW; x += 60) r(x, y, 1, 9, dk(a, 0.25)); if (rnd(y) < 0.5) r(rnd(y * 3) * RW, y + 4, 2, 1, dk(a, 0.3)); }
  else if (P === 'glass') {
    for (let y = 0; y < FLOOR_Y; y++) r(0, y, RW, 1, mix('#cfe8f0', a, y / FLOOR_Y));
    for (let x = 0; x < RW; x += 36) r(x, 0, 2, FLOOR_Y, '#e8f4f0');
    for (let y = 30; y < FLOOR_Y; y += 40) r(0, y, RW, 2, '#e8f4f0');
    for (let x = 0; x < RW; x += 36) r(x + 2, 0, 1, FLOOR_Y, '#7aa89c');
  } else if (P === 'flower') for (let y = 8; y < FLOOR_Y; y += 16) for (let x = (y / 16) % 2 ? 2 : 10; x < RW; x += 16) { r(x, y, 3, 1, b); r(x + 1, y - 1, 1, 3, b); r(x + 1, y, 1, 1, lt(a, 0.4)); }
  else if (P === 'stars') for (let i = 0; i < 70; i++) { const sx = rnd(i * 3 + 1) * RW, sy = rnd(i * 5 + 2) * (FLOOR_Y - 30); r(sx, sy, 1, 1, i % 5 ? b : '#c8d0e8'); if (i % 9 === 0) { r(sx - 1, sy, 3, 1, '#8890b8'); r(sx, sy - 1, 1, 3, '#8890b8'); } }
  else if (P === 'dots') for (let y = 6; y < FLOOR_Y; y += 12) for (let x = (y / 12) % 2 ? 2 : 8; x < RW; x += 12) r(x, y, 2, 2, b);
  // takkrona
  r(0, 0, RW, 3, dk(pan, 0.1)); r(0, 3, RW, 1, lt(pan, 0.2));
  // boasering
  const wy = FLOOR_Y - 26;
  r(0, wy, RW, 26, pan); r(0, wy, RW, 2, lt(pan, 0.25)); r(0, wy + 2, RW, 1, dk(pan, 0.3));
  for (let x = 4; x < RW; x += 30) { r(x, wy + 6, 24, 15, dk(pan, 0.15)); r(x + 1, wy + 7, 22, 13, pan); r(x + 1, wy + 7, 22, 1, lt(pan, 0.15)); }
  r(0, FLOOR_Y - 3, RW, 3, dk(pan, 0.35));
}
function floor(room) {
  const [a, b] = room.floor;
  for (let y = FLOOR_Y, i = 0; y < RH; y += 6, i++) {
    r(0, y, RW, 6, i % 2 ? a : mix(a, b, 0.35));
    r(0, y, RW, 1, dk(a, 0.3));
    for (let x = (i * 37) % 48; x < RW; x += 48) r(x, y, 1, 6, dk(a, 0.3));
    if (rnd(i * 11) < 0.6) r(rnd(i * 13) * RW, y + 3, 3, 1, lt(a, 0.12));
  }
  // mörkare mot väggen
  dither(0, FLOOR_Y, RW, 8, 'rgba(22,15,13,0.5)', 0.5);
}

// ---------- pynt som fyller tomma platser (inga lockföremål, inget man letar efter) ----------
const BOOKC = ['#7a3e3a', '#4a6488', '#55722f', '#8f5f1e', '#5e4478', '#3f7f79', '#9a2f2a', '#6b4f3a', '#c48a32'];
function books(x, y, w) {
  let bx = x;
  while (bx < x + w - 2) {
    const bw = 2 + Math.floor(seedR() * 3), bh = 8 + Math.floor(seedR() * 6), c = BOOKC[Math.floor(seedR() * BOOKC.length)];
    if (bx + bw > x + w) break;
    if (seedR() < 0.12 && bx + bh < x + w) { r(bx, y - bw - 1, bh, bw + 1, K); r(bx + 1, y - bw, bh - 2, bw - 1, c); bx += bh + 1; continue; }
    r(bx, y - bh, bw + 1, bh, K); r(bx + 1, y - bh + 1, bw - 1, bh - 1, c); r(bx + 1, y - bh + 3, bw - 1, 1, lt(c, 0.4));
    bx += bw + 1;
  }
}
function decor(kind, x, y) {
  const v = seedR();
  if (kind === 'books') { books(x - 6, y, 13); return; }
  if (kind === 'kitchen') {
    if (v < 0.35) { r(x - 4, y - 9, 9, 9, K); r(x - 3, y - 8, 7, 7, '#d8eeee'); r(x - 3, y - 5, 7, 4, ['#c9463d', '#e8b55a', '#7fa14a'][Math.floor(seedR() * 3)]); r(x - 4, y - 10, 9, 2, '#8f5f1e'); }
    else if (v < 0.65) { r(x - 5, y - 2, 11, 2, K); r(x - 4, y - 3, 9, 1, '#e6e2dc'); r(x - 5, y - 4, 11, 1, K); }
    else { r(x - 3, y - 11, 7, 11, K); r(x - 2, y - 10, 5, 10, '#a88360'); r(x - 2, y - 7, 5, 2, '#f2e2c0'); }
    return;
  }
  if (kind === 'plants') { r(x - 3, y - 5, 7, 5, K); r(x - 2, y - 4, 5, 4, '#b06a40'); r(x - 4, y - 11, 3, 6, '#55722f'); r(x - 1, y - 13, 3, 8, '#7fa14a'); r(x + 2, y - 10, 3, 5, '#55722f'); return; }
  if (kind === 'tools') { if (v < 0.5) { r(x - 4, y - 7, 9, 7, K); r(x - 3, y - 6, 7, 5, '#7c7672'); r(x - 3, y - 6, 7, 1, '#b8b4b0'); } else { r(x - 1, y - 10, 3, 10, K); r(x, y - 9, 1, 8, '#a88360'); } return; }
  if (kind === 'toys') { const c = ['#c9463d', '#4a6488', '#e8b55a', '#7fa14a'][Math.floor(v * 4)]; r(x - 4, y - 8, 8, 8, K); r(x - 3, y - 7, 6, 6, c); r(x - 1, y - 5, 2, 2, lt(c, 0.5)); return; }
  // allmänt: burk, låda, pappershög, vas med torkade blommor
  if (v < 0.25) { r(x - 4, y - 8, 9, 8, K); r(x - 3, y - 7, 7, 7, '#a88360'); r(x - 3, y - 7, 7, 1, '#c9a27a'); r(x, y - 5, 1, 2, '#6b4f3a'); }
  else if (v < 0.5) { r(x - 5, y - 3, 11, 3, K); r(x - 4, y - 2, 9, 1, '#f2e2c0'); r(x - 5, y - 5, 10, 2, K); r(x - 4, y - 4, 8, 1, '#e0c99c'); }
  else if (v < 0.75) { r(x - 2, y - 8, 5, 8, K); r(x - 1, y - 7, 3, 7, '#5fa8a0'); r(x - 3, y - 13, 1, 5, '#8f5f1e'); r(x + 1, y - 14, 1, 6, '#8f5f1e'); r(x - 3, y - 14, 2, 1, '#c9463d'); r(x + 1, y - 15, 2, 1, '#e8b55a'); }
  else books(x - 5, y, 11);
}

// ---------- möblerna ----------
function shelfPlank(x, y, w, deco) { r(x, y, w, 3, K); r(x + 1, y, w - 2, 2, '#8a6a4f'); r(x + 1, y, w - 2, 1, '#a88360'); r(x + 3, y + 3, 2, 4, K); r(x + w - 5, y + 3, 2, 4, K); surf(x + 2, x + w - 2, y, deco); }
function legs(x, y, w, toY, c) { r(x + 2, y, 3, toY - y, K); r(x + 3, y, 1, toY - y, c); r(x + w - 5, y, 3, toY - y, K); r(x + w - 4, y, 1, toY - y, c); }
const P = {
  window(x, y, w, h) {
    r(x - 3, y - 3, w + 6, h + 6, K); r(x - 2, y - 2, w + 4, h + 4, '#a88360');
    for (let yy = 0; yy < h; yy++) r(x, y + yy, w, 1, mix('#bfe0f0', '#f2e2c0', yy / h));
    r(x + 4, y + h - 14, 10, 14, '#7fa14a'); r(x + w - 18, y + h - 10, 14, 10, '#55722f');
    r(x + w / 2 - 1, y, 2, h, '#8a6a4f'); r(x, y + h / 2 - 1, w, 2, '#8a6a4f');
    r(x + 2, y + 2, 1, 6, '#fff6e0'); r(x + w / 2 + 3, y + 2, 1, 5, '#fff6e0');
    // gardiner och fönsterbräda
    r(x - 6, y - 5, 7, h + 4, K); r(x - 5, y - 4, 5, h + 2, '#c9463d'); r(x - 4, y - 4, 1, h + 2, '#e8796b');
    r(x + w - 1, y - 5, 7, h + 4, K); r(x, y - 4 + 0, 0, 0, K); r(x + w, y - 4, 5, h + 2, '#c9463d'); r(x + w + 1, y - 4, 1, h + 2, '#e8796b');
    r(x - 8, y - 7, w + 16, 3, K); r(x - 7, y - 6, w + 14, 1, '#c48a32');
    r(x - 5, y + h + 3, w + 10, 4, K); r(x - 4, y + h + 3, w + 8, 2, '#c9a27a');
    surf(x - 2, x + w + 2, y + h + 3, 'generic');
    // ljusstråle snett ned över golvet
    g.save(); g.globalAlpha = 0.12; dither(x + 4, y + h + 8, w, FLOOR_Y + 40 - y - h, '#fff6e0', 0.5); g.restore();
  },
  roundwin(x, y) {
    const R0 = 22; for (let yy = -R0 - 3; yy <= R0 + 3; yy++) for (let xx = -R0 - 3; xx <= R0 + 3; xx++) { const d = Math.hypot(xx, yy); if (d <= R0 + 3) r(x + R0 + xx, y + R0 + yy, 1, 1, d > R0 + 1.5 ? K : d > R0 ? '#a88360' : mix('#2e3a6a', '#5a6aa0', (yy + R0) / (2 * R0))); }
    for (let i = 0; i < 14; i++) r(x + R0 - 15 + rnd(i * 7 + x) * 30, y + R0 - 15 + rnd(i * 3 + y) * 30, 1, 1, '#fff6e0');
    r(x + R0 - 1, y, 2, 2 * R0, '#8a6a4f'); r(x, y + R0 - 1, 2 * R0, 2, '#8a6a4f');
  },
  portrait(x, y) {
    const k = sprite('ottilia'); r(x - 1, y - 1, k.width + 2, k.height + 2, 'rgba(0,0,0,0)'); g.drawImage(k, x, y);
    r(x + 8, y - 5, 1, 5, K); r(x + 6, y - 6, 5, 1, K);
  },
  frame(x, y, w, h) { box(x, y, w, h, '#c48a32'); r(x + 3, y + 3, w - 6, h - 6, '#7fa1b8'); r(x + 3, y + h - 12, w - 6, 9, '#55722f'); r(x + 8, y + 8, 6, 4, '#fff6e0'); for (let i = 0; i < 4; i++) r(x + 6 + i * 8, y + h - 16 + (i % 2) * 2, 4, 6, '#3d5a2a'); },
  coatrack(x, y) {
    r(x, y, 3, FLOOR_Y + 12 - y, K); r(x + 1, y, 1, FLOOR_Y + 12 - y, '#a88360'); r(x - 8, FLOOR_Y + 10, 19, 3, K);
    for (const [dx, dy] of [[-6, 4], [6, 4], [-5, 14], [5, 14]]) r(x + 1 + dx, y + dy, Math.abs(dx), 2, K);
    // en kappa och en halsduk
    r(x - 14, y + 8, 12, 34, K); r(x - 13, y + 9, 10, 32, '#4a6488'); r(x - 11, y + 12, 1, 26, '#6f8fb8'); for (let i = 0; i < 3; i++) r(x - 7, y + 16 + i * 7, 2, 2, '#e8b55a');
    r(x + 4, y + 18, 5, 24, K); r(x + 5, y + 19, 3, 22, '#c9463d'); for (let i = 0; i < 4; i++) r(x + 5, y + 22 + i * 5, 3, 1, '#f2e2c0');
  },
  shelf(x, y, w) { shelfPlank(x, y, w, 'generic'); },
  bench(x, y, w) { r(x, y, w, 4, K); r(x + 1, y, w - 2, 3, '#8a6a4f'); r(x + 1, y, w - 2, 1, '#c9a27a'); legs(x, y + 4, w, FLOOR_Y + 14, '#6b4f3a'); r(x, y - 22, w, 3, K); r(x + 1, y - 22, w - 2, 2, '#8a6a4f'); for (let i = 6; i < w - 4; i += 10) r(x + i, y - 20, 2, 20, '#6b4f3a'); surf(x + 3, x + w - 3, y, 'generic'); },
  stand(x, y) { r(x, y, 18, FLOOR_Y + 14 - y, K); r(x + 1, y + 1, 16, FLOOR_Y + 12 - y, '#3f7f79'); r(x + 1, y + 1, 16, 2, '#5fa8a0'); for (let i = 0; i < 3; i++) r(x + 2, y + 8 + i * 8, 14, 1, '#28524f'); r(x + 4, y - 16, 2, 16, '#8f5f1e'); r(x + 10, y - 20, 2, 20, K); r(x + 9, y - 22, 4, 3, '#6b4f3a'); },
  chest(x, y, w, h) { box(x, y, w, h, '#8a5a32'); r(x + 1, y + 6, w - 2, 2, '#5c3c12'); r(x + w / 2 - 3, y + 6, 6, 7, K); r(x + w / 2 - 2, y + 7, 4, 5, '#e8b55a'); r(x + 4, y + 1, 2, h - 2, '#5c3c12'); r(x + w - 6, y + 1, 2, h - 2, '#5c3c12'); surf(x + 3, x + w - 3, y, 'generic'); },
  trunk(x, y, w, h) { P.chest(x, y, w, h); r(x, y - 6, w, 7, K); r(x + 1, y - 5, w - 2, 5, '#7a4a2a'); r(x + 1, y - 5, w - 2, 1, '#a86a3a'); SURF.pop(); surf(x + 3, x + w - 3, y - 6, 'generic'); },
  rug(x, y, w, h) {
    r(x, y, w, h, '#5e1c1a'); r(x + 2, y + 2, w - 4, h - 4, '#9a2f2a'); r(x + 5, y + 4, w - 10, h - 8, '#c9463d');
    for (let i = x + 8; i < x + w - 8; i += 6) { r(i, y + h / 2 - 1, 3, 2, '#e8b55a'); }
    for (let i = x; i < x + w; i += 3) { r(i, y - 1, 1, 1, '#f2e2c0'); r(i, y + h, 1, 1, '#f2e2c0'); }
  },
  bookcase(x, y, w, h, n) {
    box(x, y, w, h, '#6b4f3a'); r(x + 3, y + 3, w - 6, h - 6, '#3d2b25');
    const sh = Math.floor((h - 6) / n);
    for (let i = 1; i <= n; i++) { const yy = y + 3 + i * sh - 3; r(x + 3, yy, w - 6, 3, '#8a6a4f'); r(x + 3, yy, w - 6, 1, '#a88360'); surf(x + 5, x + w - 5, yy, 'books'); }
    r(x - 2, y - 3, w + 4, 4, K); r(x - 1, y - 2, w + 2, 2, '#8a6a4f');
  },
  toyshelf(x, y, w, h, n) { P.bookcase(x, y, w, h, n); for (const s of SURF.slice(-n)) s.deco = 'toys'; },
  lamp(x, y) { r(x, y, 2, 14, K); r(x - 6, y + 14, 14, 9, K); r(x - 5, y + 15, 12, 7, '#e8b55a'); r(x - 5, y + 15, 12, 2, '#ffe7a3'); g.save(); g.globalAlpha = 0.18; dither(x - 20, y + 20, 42, 30, '#ffd68a', 0.45); g.restore(); },
  table(x, y, w) { r(x, y, w, 5, K); r(x + 1, y + 1, w - 2, 3, '#8a6a4f'); r(x + 1, y + 1, w - 2, 1, '#c9a27a'); legs(x + 2, y + 5, w - 4, Math.min(RH - 6, y + 34), '#6b4f3a'); r(x + 4, y + 5, w - 8, 2, '#4d3829'); surf(x + 3, x + w - 3, y + 1, 'generic'); },
  desk(x, y, w, h) { box(x, y, w, h, '#7a5c44'); for (let i = 0; i < 3; i++) { r(x + w - 30, y + 6 + i * 14, 26, 11, K); r(x + w - 29, y + 7 + i * 14, 24, 9, '#8a6a4f'); r(x + w - 19, y + 10 + i * 14, 4, 2, '#e8b55a'); } r(x - 2, y - 3, w + 4, 4, K); r(x - 1, y - 2, w + 2, 2, '#a88360'); surf(x + 2, x + w - 2, y - 2, 'generic'); },
  dresser(x, y, w, h) { P.desk(x, y, w, h); r(x + 4, y - 30, w - 8, 26, K); r(x + 5, y - 29, w - 10, 24, '#c8dce0'); r(x + 7, y - 27, 2, 8, '#fff6e0'); SURF.pop(); surf(x + 2, x + 6, y - 2); surf(x + w - 6, x + w - 2, y - 2); },
  globe(x, y) { const R0 = 9; for (let yy = -R0; yy <= R0; yy++) for (let xx = -R0; xx <= R0; xx++) { const d = Math.hypot(xx, yy); if (d <= R0) r(x + xx, y + yy, 1, 1, d > R0 - 1 ? K : (rnd((xx + 20) * 41 + yy * 7) < 0.35 + 0.2 * Math.sin(xx * 0.5) ? '#7fa14a' : '#4a6488')); } r(x - R0 - 2, y - 1, 2, 2, '#c48a32'); r(x + R0, y - 1, 2, 2, '#c48a32'); r(x - 1, y + R0, 3, 14, K); r(x - 6, y + R0 + 13, 13, 3, K); },
  stove(x, y) { box(x, y, 64, FLOOR_Y + 8 - y, '#3d3a38'); r(x + 6, y + 18, 24, 20, K); r(x + 7, y + 19, 22, 18, '#160f0d'); g.save(); g.globalAlpha = 0.8; r(x + 10, y + 30, 16, 6, '#e07a3a'); r(x + 13, y + 27, 10, 4, '#e8b55a'); g.restore(); r(x + 36, y + 18, 22, 16, '#5a5552'); r(x - 2, y - 3, 68, 4, K); r(x - 1, y - 2, 66, 2, '#7c7672'); r(x + 40, y - 40, 8, 37, K); r(x + 41, y - 40, 6, 37, '#4a4644'); surf(x + 2, x + 36, y - 2, 'kitchen'); },
  cupboard(x, y, w, h) { box(x, y, w, h, '#5f7a5e'); r(x + 3, y + 3, w / 2 - 4, h - 6, '#4d6a4c'); r(x + w / 2 + 1, y + 3, w / 2 - 4, h - 6, '#4d6a4c'); r(x + w / 2 - 4, y + h / 2, 2, 4, '#e8b55a'); r(x + w / 2 + 2, y + h / 2, 2, 4, '#e8b55a'); r(x - 2, y - 3, w + 4, 4, K); r(x - 1, y - 2, w + 2, 2, '#8a6a4f'); surf(x + 1, x + w - 1, y - 2, 'kitchen'); },
  pegboard(x, y, w, h) {
    box(x, y, w, h, '#a88360'); for (let yy = y + 4; yy < y + h - 2; yy += 6) for (let xx = x + 4; xx < x + w - 2; xx += 6) r(xx, yy, 1, 1, '#6b4f3a');
    // verktyg som hänger (pynt)
    r(x + 8, y + 8, 2, 20, K); r(x + 6, y + 6, 6, 4, '#7c7672'); r(x + w - 14, y + 10, 8, 3, K); r(x + w - 11, y + 13, 2, 16, '#a88360');
    shelfPlank(x + 18, y + 24, w - 40, 'tools'); shelfPlank(x + 4, y + h - 8, w - 8, 'tools');
  },
  workbench(x, y, w) { r(x, y, w, 6, K); r(x + 1, y + 1, w - 2, 4, '#a88360'); r(x + 1, y + 1, w - 2, 1, '#c9a27a'); legs(x + 2, y + 6, w - 4, Math.min(RH - 4, FLOOR_Y + 16), '#6b4f3a'); r(x + 6, y + 30, w - 12, 3, K); r(x + 7, y + 30, w - 14, 2, '#8a6a4f'); r(x + w - 18, y - 9, 12, 9, K); r(x + w - 17, y - 8, 10, 7, '#7c7672'); surf(x + 3, x + w - 22, y + 1, 'tools'); surf(x + 8, x + w - 8, y + 30, 'tools'); },
  crate(x, y, w, h) { box(x, y, w, h, '#b08a5a'); for (let i = y + 6; i < y + h - 2; i += 6) r(x + 1, i, w - 2, 1, '#8a6a3a'); r(x + 1, y + 1, 2, h - 2, '#8a6a3a'); r(x + w - 3, y + 1, 2, h - 2, '#8a6a3a'); surf(x + 2, x + w - 2, y, 'generic'); },
  plants(x, y) {
    for (let i = 0; i < 16; i++) { const px = rnd(i * 7 + 3) * RW, py = 10 + rnd(i * 5 + 1) * 40, c = i % 2 ? '#55722f' : '#7fa14a'; for (let k = 0; k < 6; k++) r(px + k * 2 - 6, py + Math.abs(k - 3) * 2, 3, 2, c); }
    for (let i = 0; i < 8; i++) { const px = 8 + i * 28; r(px, 0, 1, 18 + (i % 3) * 8, '#55722f'); r(px - 2, 14 + (i % 3) * 8, 5, 4, '#7fa14a'); }
  },
  pots(x, y) { for (let i = 0; i < 4; i++) { const px = x + i * 16; r(px, y, 12, 10, K); r(px + 1, y + 1, 10, 9, '#b06a40'); r(px + 1, y + 1, 10, 2, '#c8845a'); r(px + 3, y - 10, 2, 10, '#55722f'); r(px + 6, y - 14, 3, 14, '#7fa14a'); r(px + 9, y - 8, 2, 8, '#55722f'); } surf(x + 64, x + 96, y + 10, 'plants'); },
  cage(x, y) { r(x + 9, y - 8, 1, 8, K); for (let xx = 0; xx <= 18; xx += 3) r(x + xx, y + 4 - (xx > 3 && xx < 15 ? 3 : 0), 1, 22, '#c48a32'); r(x - 1, y, 21, 2, K); r(x - 1, y + 25, 21, 3, K); r(x, y + 26, 19, 1, '#e8b55a'); r(x + 3, y + 14, 13, 1, '#8f5f1e'); surf(x + 1, x + 18, y + 25, 'none'); },
  piano(x, y) {
    box(x, y, 92, FLOOR_Y + 10 - y, '#2a1d1a'); r(x + 3, y + 3, 86, 22, '#3d2b25'); r(x + 4, y + 26, 84, 8, '#fff6e0');
    for (let i = 0; i < 14; i++) { r(x + 4 + i * 6, y + 26, 1, 8, '#a89c88'); if (i % 7 !== 2 && i % 7 !== 6) r(x + 7 + i * 6, y + 26, 2, 5, K0); }
    r(x + 30, y + 6, 30, 12, '#f2e2c0'); for (let i = 0; i < 4; i++) r(x + 32, y + 8 + i * 3, 26, 1, '#8a6a4f');
    r(x - 2, y - 3, 96, 4, K); r(x - 1, y - 2, 94, 2, '#5a4036'); surf(x + 2, x + 90, y - 2, 'generic');
    r(x + 6, y + 44, 3, FLOOR_Y + 10 - y - 44, '#c48a32'); r(x + 82, y + 44, 3, FLOOR_Y + 10 - y - 44, '#c48a32');
  },
  gramophone(x, y) { box(x, y + 26, 34, 28, '#7a4a2a'); r(x + 2, y + 23, 30, 3, K); r(x + 6, y + 22, 22, 2, '#160f0d'); r(x + 20, y + 4, 3, 20, '#c48a32'); for (let i = 0; i < 12; i++) r(x + 22 + i, y + 4 - i, 3, 4 + i * 2, i % 2 ? '#e8b55a' : '#c48a32'); legs(x, y + 54, 34, FLOOR_Y + 16, '#4d3829'); surf(x + 2, x + 18, y + 26, 'generic'); },
  stool(x, y) { r(x, y, 26, 6, K); r(x + 1, y + 1, 24, 4, '#9a2f2a'); r(x + 1, y + 1, 24, 1, '#c9463d'); legs(x + 2, y + 6, 22, y + 24, '#4d3829'); surf(x + 3, x + 23, y + 1, 'none'); },
  bed(x, y) {
    r(x, y - 30, 6, FLOOR_Y + 14 - y + 30, K); r(x + 1, y - 29, 4, FLOOR_Y + 12 - y + 30, '#8a5a32');
    box(x + 4, y + 10, 76, 22, '#a88360'); r(x + 6, y, 72, 14, K); r(x + 7, y + 1, 70, 12, '#f2e2c0');
    for (let i = 0; i < 6; i++) r(x + 26 + i * 9, y + 2, 5, 10, '#c9463d');
    r(x + 8, y - 6, 18, 9, K); r(x + 9, y - 5, 16, 7, '#fff6e0'); legs(x + 4, y + 32, 76, FLOOR_Y + 14, '#6b4f3a');
    surf(x + 28, x + 76, y, 'none'); surf(x + 8, x + 74, FLOOR_Y + 18, 'none');
  },
  wardrobe(x, y, w, h) { box(x, y, w, h, '#7a4a2a'); r(x + 3, y + 3, w / 2 - 4, h - 20, '#6a3e22'); r(x + w / 2 + 1, y + 3, w / 2 - 4, h - 20, '#6a3e22'); r(x + w / 2 - 3, y + h / 2 - 10, 2, 6, '#e8b55a'); r(x + w / 2 + 1, y + h / 2 - 10, 2, 6, '#e8b55a'); r(x + 3, y + h - 14, w - 6, 10, '#5c3c22'); r(x - 2, y - 3, w + 4, 4, K); r(x - 1, y - 2, w + 2, 2, '#a86a3a'); surf(x + 1, x + w - 1, y - 2, 'generic'); },
  telescope(x, y) { for (let i = 0; i < 50; i++) r(x + i, y - i * 0.9, 7, 7 + Math.floor(i / 25) * 2, i < 2 || i > 47 ? K : i % 16 === 0 ? '#e8b55a' : '#c48a32'); r(x + 18, y - 10, 2, 60, K); r(x + 4, y + 48, 32, 3, K); r(x + 19, y + 30, 2, 20, K); },
  charts(x, y, w, h) { box(x, y, w, h, '#f2e2c0', '#8a6a4f'); for (let i = 0; i < 18; i++) r(x + 4 + rnd(i * 3 + 9) * (w - 8), y + 4 + rnd(i * 7 + 3) * (h - 8), 1, 1, '#4a6488'); g.strokeStyle = '#8f9bb8'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 8.5, y + 10.5); g.lineTo(x + 24.5, y + 20.5); g.lineTo(x + 40.5, y + 14.5); g.lineTo(x + 56.5, y + 30.5); g.stroke(); },
  fabric(x, y, w, h) { box(x, y, w, h, '#6b4f3a'); const cols = ['#c9463d', '#5fa8a0', '#e8b55a', '#8d6aa8', '#7fa14a', '#6f8fb8', '#e8a0b0']; for (let i = 0; i < 2; i++) { const yy = y + 4 + i * 32; for (let k = 0; k < Math.floor((w - 8) / 10); k++) { const c = cols[(k + i * 3) % cols.length]; r(x + 4 + k * 10, yy + 6, 9, 24, K); r(x + 5 + k * 10, yy + 7, 7, 22, c); r(x + 5 + k * 10, yy + 9, 7, 1, lt(c, 0.4)); } r(x + 3, yy + 30, w - 6, 3, '#8a6a4f'); } },
  sewing(x, y) { r(x, y + 30, 80, 5, K); r(x + 1, y + 31, 78, 3, '#8a6a4f'); legs(x + 2, y + 35, 76, FLOOR_Y + 14, '#4d3829'); r(x + 14, y + 6, 40, 24, K); r(x + 15, y + 7, 38, 6, '#2a2a2e'); r(x + 15, y + 7, 6, 22, '#2a2a2e'); r(x + 46, y + 12, 6, 18, '#2a2a2e'); r(x + 20, y + 9, 20, 2, '#e8b55a'); r(x + 48, y + 26, 1, 5, '#b8b4b0'); surf(x + 56, x + 78, y + 31, 'generic'); surf(x + 2, x + 13, y + 31, 'generic'); },
  mannequin(x, y) { r(x + 8, y - 2, 6, 6, '#8f5f1e'); r(x, y + 4, 22, 34, K); r(x + 1, y + 5, 20, 32, '#5fa8a0'); r(x + 3, y + 8, 2, 26, '#3f7f79'); r(x + 2, y + 4, 18, 3, '#e8b55a'); r(x + 10, y + 38, 2, FLOOR_Y + 8 - y - 38, K); r(x + 2, FLOOR_Y + 6, 18, 3, K); },
  basket(x, y) { r(x, y, 30, 14, K); for (let i = 0; i < 6; i++) r(x + 1 + i * 5, y + 1, 4, 12, i % 2 ? '#c9a27a' : '#a88360'); r(x + 4, y - 4, 6, 5, '#c9463d'); r(x + 12, y - 5, 6, 6, '#5fa8a0'); r(x + 20, y - 3, 6, 4, '#e8b55a'); surf(x + 30, x + 62, y + 14, 'generic'); },
  horse(x, y) {
    r(x, y + 34, 50, 3, K); g.fillStyle = K; for (let i = 0; i < 50; i++) g.fillRect(x + i, y + 34 + Math.round(Math.sin(i / 50 * Math.PI) * 4), 1, 2);
    box(x + 8, y + 12, 32, 14, '#f2e2c0'); r(x + 34, y, 10, 16, K); r(x + 35, y + 1, 8, 14, '#f2e2c0'); r(x + 40, y + 4, 2, 2, K); r(x + 32, y + 1, 4, 12, '#c9463d');
    r(x + 6, y + 12, 4, 12, '#c9463d'); for (const lx of [10, 16, 32, 36]) r(x + lx, y + 26, 3, 9, K); r(x + 18, y + 9, 12, 4, '#4a6488');
    surf(x + 12, x + 30, y + 12, 'none');
  },
  blocks(x, y) { const cols = ['#c9463d', '#4a6488', '#e8b55a', '#7fa14a']; [[0, 8], [9, 8], [4, 0]].forEach(([dx, dy], i) => { r(x + dx, y + dy, 9, 9, K); r(x + dx + 1, y + dy + 1, 7, 7, cols[i]); r(x + dx + 3, y + dy + 3, 3, 3, lt(cols[i], 0.5)); }); surf(x + 22, x + 66, y + 17, 'toys'); },
  bigclock(x, y) {
    const R0 = 30; for (let yy = -R0 - 3; yy <= R0 + 3; yy++) for (let xx = -R0 - 3; xx <= R0 + 3; xx++) { const d = Math.hypot(xx, yy); if (d <= R0 + 3) r(x + xx, y + R0 + yy, 1, 1, d > R0 + 1.5 ? K : d > R0 - 1 ? '#c48a32' : '#f2e2c0'); }
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; r(x + Math.sin(a) * (R0 - 5), y + R0 - Math.cos(a) * (R0 - 5), 2, 2, K); }
    g.strokeStyle = K; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y + R0); g.lineTo(x + 12, y + R0 - 14); g.moveTo(x, y + R0); g.lineTo(x - 4, y + R0 + 20); g.stroke();
  },
  gears(x, y) { for (const [gx, gy, gr] of [[24, 30, 14], [52, 50, 9], [186, 36, 16], [160, 66, 8]]) { for (let yy = -gr - 3; yy <= gr + 3; yy++) for (let xx = -gr - 3; xx <= gr + 3; xx++) { const d = Math.hypot(xx, yy), a = Math.atan2(yy, xx); const tooth = Math.cos(a * 8) > 0.3 ? 3 : 0; if (d <= gr + tooth) r(gx + xx, gy + yy, 1, 1, d < gr * 0.35 ? '#3d2b25' : d > gr + tooth - 1 ? K : '#8f5f1e'); } } },
  grandclock(x, y) { box(x, y, 26, FLOOR_Y + 12 - y, '#6a3e22'); r(x + 4, y + 4, 18, 18, K); r(x + 5, y + 5, 16, 16, '#f2e2c0'); r(x + 12, y + 8, 2, 6, K); r(x + 12, y + 12, 5, 2, K); r(x + 7, y + 28, 12, 30, '#3d2b25'); r(x + 12, y + 28, 2, 20, '#c48a32'); r(x + 10, y + 46, 6, 6, '#e8b55a'); r(x - 2, y - 3, 30, 4, K); surf(x, x + 26, y - 2, 'generic'); },
  roof(x, y) { g.fillStyle = '#3d2b25'; for (let yy = 0; yy < 90; yy++) { const w0 = Math.max(0, 70 - yy * 0.8); g.fillRect(0, yy, w0, 1); g.fillRect(RW - w0, yy, w0, 1); } for (let i = 0; i < 5; i++) { r(i * 14, 0, 4, 90 - i * 14, '#5a4036'); r(RW - 4 - i * 14, 0, 4, 90 - i * 14, '#5a4036'); } r(0, 0, RW, 6, '#4d3829'); for (let i = 0; i < 30; i++) r(rnd(i * 9) * RW, 6 + rnd(i * 4) * 140, 2, 1, '#e0c99c'); },
  boxes(x, y) { const B = [[0, 44, 40, 28], [42, 50, 34, 22], [6, 18, 32, 26], [44, 30, 26, 20]]; for (const [bx, by, bw, bh] of B) { box(x + bx, y + by, bw, bh, '#b08a5a'); r(x + bx + bw / 2 - 1, y + by + 1, 2, bh - 2, '#c9a27a'); r(x + bx + 3, y + by + 5, 10, 5, '#f2e2c0'); surf(x + bx + 2, x + bx + bw - 2, y + by, 'generic'); } },
  // ---- Julvinden (s5) ----
  garland(x, y) {
    for (let xx = 0; xx < RW; xx++) { const yy = y + Math.round(Math.abs(Math.sin(xx / 27 * Math.PI)) * 7); r(xx, yy - 1, 1, 4, K); r(xx, yy, 1, 2, xx % 3 ? '#3d5a2a' : '#55722f'); if (xx % 9 === 4) r(xx - 1, yy + 1, 2, 2, xx % 18 === 4 ? '#c9463d' : '#e8b55a'); }
    for (let xx = 0; xx <= RW; xx += 54) { r(xx - 3, y - 2, 7, 4, K); r(xx - 2, y - 1, 2, 2, '#c9463d'); r(xx + 1, y - 1, 2, 2, '#c9463d'); r(xx - 1, y + 2, 1, 5, '#9a2f2a'); r(xx + 1, y + 2, 1, 5, '#9a2f2a'); }
  },
  snowwin(x, y, w, h) {
    r(x - 3, y - 3, w + 6, h + 6, K); r(x - 2, y - 2, w + 4, h + 4, '#a88360');
    for (let yy = 0; yy < h; yy++) r(x, y + yy, w, 1, mix('#1e2a4e', '#4a5a8a', yy / h));
    for (const [tx, th] of [[6, 16], [18, 11], [w - 12, 18]]) for (let k = 0; k < th; k++) { const hw2 = Math.floor(k / 3) + 1; r(x + tx - hw2, y + h - 8 - th + k, hw2 * 2 + 1, 1, '#1e3a2a'); }
    r(x, y + h - 8, w, 8, '#e6eef4'); r(x, y + h - 8, w, 1, '#ffffff');
    r(x + w / 2 - 1, y, 2, h, '#8a6a4f'); r(x, y + h / 2 - 1, w, 2, '#8a6a4f');
    r(x + 1, y + h / 2 + 1, w / 2 - 2, 2, '#ffffff'); r(x + w / 2 + 1, y + h / 2 + 1, w / 2 - 2, 2, '#ffffff');
    r(x - 6, y - 5, 7, h + 4, K); r(x - 5, y - 4, 5, h + 2, '#c9463d'); r(x - 4, y - 4, 1, h + 2, '#e8796b');
    r(x + w - 1, y - 5, 7, h + 4, K); r(x + w, y - 4, 5, h + 2, '#c9463d'); r(x + w + 1, y - 4, 1, h + 2, '#e8796b');
    r(x - 8, y - 7, w + 16, 3, K); r(x - 7, y - 6, w + 14, 1, '#c48a32');
    r(x - 5, y + h + 3, w + 10, 4, K); r(x - 4, y + h + 3, w + 8, 2, '#c9a27a'); r(x - 4, y + h + 2, w + 8, 1, '#ffffff');
    surf(x - 2, x + w + 2, y + h + 3, 'generic');
    season.win = { x, y, w, h: h - 8 };
  },
  hearth(x, y, w) {
    const h = FLOOR_Y + 8 - y;
    box(x, y, w, h, '#8a3a2a'); for (let yy = y + 4; yy < y + h - 2; yy += 5) { r(x + 1, yy, w - 2, 1, '#6a2a20'); for (let xx = x + ((yy - y) % 10 ? 4 : 9); xx < x + w - 2; xx += 10) r(xx, yy - 4, 1, 4, '#6a2a20'); }
    r(x + 12, y + 22, w - 24, h - 22, K); r(x + 13, y + 23, w - 26, h - 23, '#160f0d');
    r(x + 18, y + h - 6, w - 36, 3, '#6b4f3a'); r(x + 20, y + h - 14, 10, 8, '#e07a3a'); r(x + 28, y + h - 18, 10, 12, '#e8b55a'); r(x + 36, y + h - 13, 9, 7, '#e07a3a'); r(x + 30, y + h - 12, 5, 6, '#ffe7a3');
    g.save(); g.globalAlpha = 0.16; dither(x - 10, FLOOR_Y, w + 20, 30, '#ffb060', 0.5); g.restore();
    r(x - 5, y - 4, w + 10, 5, K); r(x - 4, y - 3, w + 8, 3, '#6b4f3a'); r(x - 4, y - 3, w + 8, 1, '#a88360');
    for (let xx = x - 4; xx < x + w + 4; xx++) { const yy = y + 1 + Math.round(Math.abs(Math.sin((xx - x) / 11 * Math.PI)) * 3); r(xx, yy, 1, 2, xx % 2 ? '#3d5a2a' : '#55722f'); }
    surf(x - 2, x + w + 2, y - 3, 'generic');
  },
  xtree(x, y) {
    const cx = x + 28, H = FLOOR_Y + 2 - y;
    r(cx - 3, FLOOR_Y - 4, 7, 10, K); r(cx - 2, FLOOR_Y - 4, 5, 9, '#6b4f3a');
    box(cx - 9, FLOOR_Y + 4, 19, 10, '#c9463d');
    for (const [a0, a1, mw] of [[6, 0.42, 14], [0.3, 0.72, 21], [0.6, 1, 28]]) {
      const y0 = y + (a0 < 1 ? Math.round(a0 * H) : a0), y1 = y + Math.round(a1 * H) - 4;
      for (let yy = y0; yy < y1; yy++) { const hw2 = Math.round(2 + (yy - y0) / (y1 - y0) * mw); r(cx - hw2 - 1, yy, hw2 * 2 + 3, 1, K); r(cx - hw2, yy, hw2 * 2 + 1, 1, '#3d5a2a'); r(cx - hw2, yy, Math.max(1, Math.round(hw2 * 0.6)), 1, '#55722f'); }
      r(cx - mw - 2, y1, mw * 2 + 5, 2, K); surf(cx - mw + 4, cx + mw - 4, y1, 'none');
    }
    for (let i = 0; i < 22; i++) { const t = rnd(i * 13 + 5), yy = y + 10 + Math.round(t * (H - 20)), hw2 = 2 + t * 24, xx = cx + Math.round((rnd(i * 7 + 2) * 2 - 1) * hw2 * 0.8); r(xx, yy, 2, 2, ['#e8b55a', '#c9463d', '#6f8fb8', '#ffe7a3'][i % 4]); }
    const sy = y - 6; r(cx - 1, sy - 4, 3, 11, '#e8b55a'); r(cx - 5, sy, 11, 3, '#e8b55a'); r(cx, sy - 3, 1, 9, '#ffe7a3'); g.save(); g.globalAlpha = 0.25; dither(cx - 10, sy - 8, 21, 18, '#ffe7a3', 0.4); g.restore();
  },
  giftpile(x, y) {
    for (const [bx, by, bw, bh, c] of [[0, 8, 20, 14, '#c9463d'], [18, 0, 16, 22, '#4a6488'], [32, 10, 20, 12, '#55722f']]) {
      box(x + bx, y + by, bw, bh, c); r(x + bx + Math.floor(bw / 2) - 1, y + by + 1, 2, bh - 2, '#e8b55a'); r(x + bx + 1, y + by + Math.floor(bh / 2) - 1, bw - 2, 2, '#e8b55a');
      r(x + bx + bw / 2 - 4, y + by - 3, 3, 3, '#e8b55a'); r(x + bx + bw / 2 + 1, y + by - 3, 3, 3, '#e8b55a');
    }
  },
  mirror(x, y) { r(x, y, 24, 50, K); r(x + 2, y + 2, 20, 46, '#c48a32'); r(x + 4, y + 4, 16, 42, '#c8dce0'); r(x + 6, y + 6, 2, 14, '#fff6e0'); r(x + 2, y + 48, 3, FLOOR_Y + 12 - y - 48, K); r(x + 19, y + 48, 3, FLOOR_Y + 12 - y - 48, K); },
};

// ---------- hela rummet ----------
// → { base (canvas med allt utom föremålen i listan), items: [{ id, x, y, w, h, flip }] (listans 8), decoys, surfaces }
// stil = köpt tapet och golv (data.js TAPETER): byter bara färg och mönster, aldrig platserna
export function compose(roomIdx, seedStr, nTargets = 8, nDecoys = 14, stil = null) {
  R = stil ? { ...roomAt(roomIdx), ...(stil.wall && { wall: stil.wall, pat: stil.pat }), ...(stil.floor && { floor: stil.floor }) } : roomAt(roomIdx); season.win = null;
  seedR = rng(hash('rum-' + roomIdx));   // möbler och pynt är alltid desamma i ett rum
  const base = document.createElement('canvas'); base.width = RW; base.height = RH;
  g = base.getContext('2d'); g.imageSmoothingEnabled = false;
  SURF = [];
  wall(R); floor(R);
  for (const [name, ...a] of R.pieces) P[name]?.(...a);
  // platserna: var 14:e pixel längs varje yta, och utspridda på golvet framför möblerna
  const slots = [];
  const fr = rng(hash('golv-' + roomIdx));
  [[FLOOR_Y + 30, 30, 0], [FLOOR_Y + 45, 28, 12], [RH - 3, 30, 4]].forEach(([fy, step, off]) => {
    for (let x = 14 + off; x < RW - 14; x += step) { const s = { x0: x - 6, x1: x + 6, y: fy + Math.round(fr() * 4 - 2), deco: 'floor' }; slots.push({ x: x + Math.round(fr() * 8 - 4), y: s.y, s }); }
  });
  for (const s of SURF) {
    if (s.x1 - s.x0 < 12) { if (s.x1 - s.x0 >= 4) slots.push({ x: Math.round((s.x0 + s.x1) / 2), y: s.y, s }); continue; }
    const n = Math.floor((s.x1 - s.x0) / 14), pad = ((s.x1 - s.x0) - n * 14) / 2;
    for (let i = 0; i < n; i++) slots.push({ x: Math.round(s.x0 + pad + 7 + i * 14), y: s.y, s });
  }
  // valet av föremål och platser beror på fröet (dagens rum, läget, varje nytt försök)
  const sr = rng(hash(seedStr));
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(sr() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const fav = shuffle(R.fav.slice());
  const others = shuffle(OBJ_IDS.filter((id) => !R.fav.includes(id)));
  const targets = fav.slice(0, Math.min(nTargets, fav.length - 2)).concat(others).slice(0, nTargets);
  const decoyIds = shuffle(fav.slice(targets.filter((t) => fav.includes(t)).length).concat(others.filter((o) => !targets.includes(o)))).slice(0, nDecoys);
  const free = shuffle(slots.slice());
  const taken = [];
  const far = (sl, d) => taken.every((t) => Math.abs(t.x - sl.x) >= d || Math.abs(t.y - sl.y) >= 10);
  const place = (id, minD) => {
    const sz = sprSize(id);
    for (let i = 0; i < free.length; i++) {
      const sl = free[i];
      if (sl.s.x1 - sl.s.x0 < sz.w && sl.s.x1 - sl.s.x0 >= 12) continue;
      if (!far(sl, minD)) continue;
      free.splice(i, 1); taken.push(sl);
      const flip = sr() < 0.35;
      return { id, x: Math.round(sl.x - sz.w / 2), y: sl.y - sz.h, w: sz.w, h: sz.h, flip, found: false };
    }
    return null;
  };
  const items = [];
  for (const id of targets) { const it = place(id, 16) || place(id, 13); if (it) items.push(it); }
  const decoys = [];
  for (const id of decoyIds) { const it = place(id, 13); if (it) decoys.push(it); }
  // pynt på resten av platserna (aldrig ovanpå ett föremål)
  for (const sl of free) { if (sl.s.deco === 'none' || sl.s.deco === 'floor') continue; if (far(sl, 13) && seedR() < (sl.s.deco === 'books' ? 0.95 : 0.6)) { decor(sl.s.deco, sl.x, sl.y); taken.push(sl); } }
  // lockföremålen bakas in i bakgrunden
  for (const d of decoys) g.drawImage(sprite(d.id, 0, null, d.flip), d.x, d.y);
  // damm i luften och mörkare hörn
  g.save(); g.globalAlpha = 0.18; dither(0, 0, 14, RH, K0, 0.6); dither(RW - 14, 0, 14, RH, K0, 0.6); dither(0, RH - 10, RW, 10, K0, 0.5); g.restore();
  return { base, items, decoys, slots: slots.length };
}
export { RW, RH };
