// Väggarna, golven och möblerna i Kvistgårdens rum (omritningen 23 dec 2026), ritade i kod med js/kit.js.
// Varje möbel ritas i ett eget lager (js/room.js lägger kontur och skugga). surf() anmäler ytorna där saker kan ligga.
import { mix, rnd } from './gfx.js';
import { R, noise } from './kit.js';
import { art, star, flame } from './art.js';
import { RW, RH, FLOOR_Y } from './data.js';
const { gold: Go, iron: Ir, steel: St, oak: Oa, wal: Wa, red: Re, teal: Te, leaf: Le, blue: Bl, purple: Pu, cream: Cr, white: Wh, orange: Or, black: Bk, glass: Gl, clay: Cl, pink: Pi, plum: Pl } = R;
const T = Math.PI * 2;
// det som kompositören läser: ytorna, ljuset och Julvindens fönster
export const ctxM = { surf: [], ljus: [], season: { win: null } };
const surf = (x0, x1, y, deco = 'generic') => ctxM.surf.push({ x0: Math.round(x0), x1: Math.round(x1), y: Math.round(y), deco });
export const UTAN_SKUGGA = new Set(['rug', 'roof', 'garland', 'plants']);
// en ramp ur en enda färg: ljuset drar mot gult och skuggan mot blåviolett
export const ramp = (c) => [mix(c, '#fff2cc', 0.42), mix(c, '#fff2cc', 0.18), c, mix(c, '#2a1a34', 0.26), mix(c, '#2a1a34', 0.52)];

// ---------- vägg och golv ----------
export function wall(P, room) {
  const a = ramp(room.wall[0]), b = ramp(mix(room.wall[0], room.wall[1], 1.6)), pan = ramp(room.wall[2]), K = room.pat;
  P.r(0, 0, RW, FLOOR_Y, a[2]);
  if (K === 'stripe') for (let x = 0; x < RW; x += 18) { P.r(x, 0, 9, FLOOR_Y, b[2]).r(x, 0, 1, FLOOR_Y, b[3]).r(x + 9, 0, 1, FLOOR_Y, a[1]); for (let y = 12; y < FLOOR_Y; y += 16) { P.r(x + 13, y, 1, 5, b[3]).r(x + 12, y + 1, 3, 1, b[3]).dot(x + 13, y + 1, a[1]); P.dot(x + 4, y + 8, a[1]); } }
  else if (K === 'damask') for (let y = 4, i = 0; y < FLOOR_Y; y += 15, i++) for (let x = i % 2 ? -4 : 6; x < RW; x += 20) {
    P.p([[x + 5, y], [x + 8, y + 4], [x + 5, y + 11], [x + 2, y + 4]], b[3]).e(x + 1.5, y + 7, 2, 1.6, b[3]).e(x + 8.5, y + 7, 2, 1.6, b[3]); P.l(x + 5, y + 2, x + 5, y + 8, a[1]).dot(x + 1, y + 6, a[1]).dot(x + 8, y + 6, a[1]); }
  else if (K === 'tile') for (let y = 0; y < FLOOR_Y; y += 12) for (let x = (y / 12) % 2 ? -6 : 0; x < RW; x += 12) { P.r(x, y, 12, 12, b[3]).b(x, y, 11, 11, a, 2); if (noise(x, y) < 0.13) P.e(x + 5.5, y + 5.5, 2.6, 2.6, Bl[1]).e(x + 5.5, y + 5.5, 1.2, 1.2, a[1]); else if (noise(x, y, 2) < 0.2) P.r(x + 1, y + 1, 9, 9, a[1]); }
  else if (K === 'plank') for (let y = 0, i = 0; y < FLOOR_Y; y += 12, i++) { P.wood(0, y, RW, 12, a, noise(i, 3) < 0.4 ? 3 : 2, false, i); for (let x = i % 2 ? 34 : 70; x < RW; x += 72) { P.r(x, y, 1, 12, a[4]).r(x + 1, y + 1, 1, 10, a[1]).dot(x - 3, y + 3, a[4]).dot(x + 4, y + 3, a[4]).dot(x - 3, y + 8, a[4]).dot(x + 4, y + 8, a[4]); } }
  else if (K === 'glass') {
    const sky = ['#dff2f2', '#cbe8ea', '#b4dcdc', '#a2cfc8', '#94c2b4', '#84b29c'];
    sky.forEach((c, i) => P.r(0, i * 29, RW, 29, c));
    for (const [x, y, w] of [[18, 20, 26], [92, 34, 34], [160, 12, 30]]) P.e(x + w / 2, y, w / 2, 4, '#f4fbf8').e(x + w * 0.35, y - 3, w / 4, 4, '#f4fbf8');
    for (let x = -10; x < RW; x += 17) { const h = 26 + noise(x, 1) * 24; P.e(x + 8, FLOOR_Y - 20, 15, h, '#8cb890').e(x + 4, FLOOR_Y - 22, 7, h - 8, '#9cc49a'); }
    for (let x = 0; x <= RW; x += 36) P.b(x - 1, 0, 4, FLOOR_Y, Wh, 1).r(x + 2, 0, 1, FLOOR_Y, '#7ca094');
    for (const y of [28, 68, 108]) P.b(0, y, RW, 4, Wh, 1).r(0, y + 3, RW, 1, '#7ca094');
    for (let x = 6; x < RW; x += 36) P.l(x + 4, 46, x + 14, 36, '#f4fbf8').l(x + 7, 48, x + 18, 37, '#f4fbf8');
  } else if (K === 'flower') for (let y = 8, i = 0; y < FLOOR_Y; y += 17, i++) for (let x = i % 2 ? 1 : 12; x < RW; x += 22) { P.l(x + 2, y + 3, x + 4, y + 8, b[4]).dot(x + 5, y + 5, b[4]); for (const [u, v] of [[0, 1], [4, 1], [2, -1], [2, 3]]) P.r(x + u, y + v, 2, 2, a[0]); P.r(x + 2, y + 1, 2, 2, Go[1]); }
  else if (K === 'stars') {
    for (let y = 0; y < 5; y++) P.r(0, y * 30, RW, 30, mix(a[2], '#1c2040', 0.4 - y * 0.08));
    for (let i = 0; i < 80; i++) { const x = rnd(i * 3 + 1) * RW, y = rnd(i * 5 + 2) * (FLOOR_Y - 30); P.dot(x, y, i % 3 ? '#8a92c0' : '#f4ecd0'); if (i % 9 === 0) P.p(star(x, y, 3.6, 1.2, 4), '#f0d890'); }
    let px = null; for (const [x, y] of [[100, 60], [114, 52], [124, 66], [140, 74], [148, 90]]) { if (px) P.l(px[0], px[1], x, y, '#5c689c'); px = [x, y]; } for (const [x, y] of [[100, 60], [114, 52], [124, 66], [140, 74], [148, 90]]) P.r(x - 1, y - 1, 2, 2, '#fff6d8');
  } else if (K === 'dots') for (let y = 4, i = 0; y < FLOOR_Y; y += 14, i++) for (let x = i % 2 ? 3 : 12; x < RW; x += 18) { const c = [Re[1], Te[1], Wh[0], Bl[1]][(i + ((x / 18) | 0)) % 4]; P.p(star(x + 3, y + 3, 3.4, 1.5), c); }
  // ljuset faller från taket: två platta skuggband överst
  P.sh(0, 0, RW, 22, 0.86).sh(0, 0, RW, 13, 0.88);
  // taklisten
  P.r(0, 0, RW, 5, pan[2]).r(0, 1, RW, 1, pan[1]).r(0, 5, RW, 2, pan[3]).r(0, 7, RW, 1, pan[4]); for (let x = 2; x < RW; x += 6) P.r(x, 3, 3, 2, pan[1]);
  // bröstpanelen med speglar och golvsockel
  const wy = FLOOR_Y - 27;
  P.r(0, wy, RW, 27, pan[2]).r(0, wy - 1, RW, 1, pan[4]).r(0, wy, RW, 1, pan[0]).r(0, wy + 1, RW, 2, pan[1]).r(0, wy + 3, RW, 1, pan[4]);
  for (let x = -14; x < RW; x += 32) { P.b(x + 3, wy + 6, 26, 14, pan, 3); P.r(x + 4, wy + 7, 24, 1, pan[4]).r(x + 4, wy + 7, 1, 12, pan[4]); P.wood(x + 6, wy + 9, 20, 9, pan, 2, false, x); }
  P.r(0, FLOOR_Y - 5, RW, 5, pan[3]).r(0, FLOOR_Y - 5, RW, 1, pan[1]).r(0, FLOOR_Y - 1, RW, 1, pan[4]);
}
// brunt trä får en varmare ton, grått och målat golv behåller sin färg
export const golvfarg = (f) => { const v = parseInt(f.slice(1), 16), kall = (v >> 16) - (v & 255) < 22; return kall ? f : mix(f, '#a8683a', 0.22); };
export function floor(P, room) {
  const a = ramp(golvfarg(room.floor[0]));
  let y = FLOOR_Y, i = 0;
  for (const h of [6, 7, 8, 9, 10, 11, 12]) {   // bredare plankor närmare spelaren
    for (let x = -((i * 41) % 66), k = 0; x < RW; x += 66, k++) { P.wood(x, y, 66, h, a, noise(i, k, 4) < 0.35 ? 3 : 2, false, i * 7 + k); P.r(x, y + h - 1, 66, 1, a[4]).r(x + 65, y, 1, h, a[4]); P.dot(x + 2, y + (h >> 1), a[4]).dot(x + 62, y + (h >> 1), a[4]); }
    y += h; i++;
  }
  P.sh(0, FLOOR_Y, RW, 3, 0.7).sh(0, FLOOR_Y + 3, RW, 4, 0.86);
}

// ---------- pynt som fyller tomma platser (inga lockföremål, inget man letar efter) ----------
const BOKF = [Re, Bl, Le, Go, Pu, Te, Pl, Oa, Cl];
function books(P, x, y, w, rn) {
  let bx = x;
  while (bx < x + w - 2) {
    const bw = 3 + Math.floor(rn() * 3), bh = 11 + Math.floor(rn() * 7), q = BOKF[Math.floor(rn() * BOKF.length)], v = rn();
    if (bx + bw > x + w) break;
    if (v < 0.1 && bx + 13 < x + w) { P.b(bx, y - 4, 13, 4, q, 3).r(bx + 2, y - 3, 1, 2, Go[1]); P.b(bx + 1, y - 7, 11, 3, BOKF[Math.floor(rn() * 9)], 2); bx += 14; continue; }
    P.r(bx, y - bh, bw, bh, q[2]).r(bx, y - bh, 1, bh, q[1]).r(bx + bw - 1, y - bh, 1, bh, q[3]).r(bx, y - bh, bw, 1, q[0]);
    P.r(bx, y - bh + 3, bw, 1, Go[1]).r(bx, y - 3, bw, 1, Go[2]); if (bw > 3 && v > 0.5) P.r(bx + 1, y - bh + 5, bw - 2, 3, Cr[2]);
    bx += bw; if (v > 0.86) bx += 1;
  }
}
function burk(P, x, y, inne) { P.b(x - 4, y - 10, 9, 10, Gl, 2).r(x - 3, y - 6, 7, 5, inne[2]).r(x - 3, y - 6, 7, 1, inne[1]).r(x - 3, y - 9, 1, 7, '#ffffff').b(x - 4, y - 12, 9, 3, Oa, 1); }
export function decor(P, kind, x, y, rn) {
  const v = rn();
  if (kind === 'books') { books(P, x - 7, y, 15, rn); return; }
  if (kind === 'kitchen') {
    if (v < 0.4) burk(P, x, y, [Re, Go, Le][Math.floor(rn() * 3)]);
    else if (v < 0.65) for (let i = 0; i < 4; i++) P.r(x - 6 + (i > 2 ? 1 : 0), y - 2 - i * 2, 13 - (i > 2 ? 2 : 0), 2, Wh[i % 2 ? 3 : 1]).r(x - 6, y - 1 - i * 2, 13, 1, i === 1 ? Bl[2] : Wh[3]);
    else { P.b(x - 4, y - 13, 9, 13, Cl, 2).r(x - 4, y - 9, 9, 4, Cr[1]).r(x - 2, y - 8, 5, 1, Cr[4]).r(x - 2, y - 6, 4, 1, Cr[4]).b(x - 3, y - 15, 7, 3, Cl, 1); }
    return;
  }
  if (kind === 'plants') { P.p([[x - 5, y - 7], [x + 6, y - 7], [x + 4, y], [x - 3, y]], Cl, 2).r(x - 5, y - 8, 11, 3, Cl[1]).r(x + 3, y - 5, 1, 5, Cl[3]); for (const [a, h] of [[-5, 12], [-2, 16], [1, 17], [4, 13]]) P.p([[x, y - 8], [x + a - 1.6, y - h], [x + a + 1.8, y - h + 1]], Le, a < 0 ? 1 : 2); return; }
  if (kind === 'tools') {
    if (v < 0.5) { P.b(x - 5, y - 8, 11, 8, Re, 2).r(x - 5, y - 5, 11, 1, Re[4]).r(x - 1, y - 6, 3, 3, Go[1]).r(x - 3, y - 11, 7, 1, Ir[2]).r(x - 3, y - 11, 1, 3, Ir[2]).r(x + 3, y - 11, 1, 3, Ir[3]); }
    else { P.b(x - 4, y - 9, 9, 9, Ir, 2).r(x - 4, y - 7, 9, 1, Ir[4]); for (const [a, h, q] of [[-3, 15, Oa], [0, 17, Re], [3, 14, Oa]]) P.r(x + a, y - h, 1.6, h - 9, q[1]).r(x + a, y - h, 1, 2, Ir[0]); }
    return;
  }
  if (kind === 'toys') {
    if (v < 0.55) { const q = [Re, Bl, Go, Le][Math.floor(v * 7.2)]; P.b(x - 5, y - 9, 10, 9, q, 2).b(x - 3, y - 7, 6, 5, q, 1).r(x - 1, y - 6, 2, 3, Cr[0]); }
    else { P.e(x, y - 6, 5.6, 5.6, Re); P.on(() => { P.p([[x - 6, y - 8], [x + 6, y - 6], [x + 6, y - 3], [x - 6, y - 5]], Cr, 1); }); }
    return;
  }
  // allmänt: låda, brevbunt, vas med torkade blommor, burk med knappar
  if (v < 0.25) { P.wood(x - 6, y - 8, 13, 8, Oa, 2).r(x - 6, y - 6, 13, 1, Oa[4]).r(x - 1, y - 7, 3, 3, Go[1]); }
  else if (v < 0.45) { P.r(x - 6, y - 5, 13, 5, Cr[2]).r(x - 6, y - 5, 13, 1, Cr[0]).r(x - 6, y - 3, 13, 1, Cr[3]).r(x - 1, y - 6, 2, 6, Re[2]).r(x - 2, y - 7, 4, 1, Re[1]); }
  else if (v < 0.75) { P.e(x, y - 4, 3.6, 4, Bl).r(x - 1.5, y - 9, 3, 3, Bl[2]).r(x - 2, y - 9, 4, 1, Bl[1]); for (const [a, b, q] of [[-4, 15, Pi], [0, 17, Go], [4, 14, Pl]]) { P.l(x, y - 9, x + a, y - b, Le[3]); P.e(x + a, y - b, 1.7, 1.6, q); } }
  else burk(P, x, y, Pu);
}

// ---------- byggdelar ----------
const plank = (P, x, y, w, q = Oa) => { P.wood(x, y, w, 4, q, 2).r(x, y, w, 1, q[1]); };
const konsol = (P, x, y, q = Wa) => P.p([[x, y], [x + 4, y], [x + 4, y + 2], [x + 1, y + 7], [x, y + 7]], q, 2).r(x, y, 1, 7, q[1]);
const ben = (P, x, y, h, q = Wa, w = 4) => { P.b(x, y, w, h, q, 2); P.r(x - 1, y + h - 3, w + 2, 3, q[3]); };
function shelfPlank(P, x, y, w, deco) { konsol(P, x + 5, y + 4); konsol(P, x + w - 9, y + 4); plank(P, x, y, w); surf(x + 1, x + w - 1, y, deco); }
const beam = (x, y, w, h, c = '#ffe9b0') => ctxM.ljus.push((g) => { g.save(); g.fillStyle = c; for (const [a, i] of [[0.1, 0], [0.09, 5]]) { g.globalAlpha = a; for (let yy = 0; yy < h; yy++) { const u = yy / h; g.fillRect(Math.round(x + yy * 0.42 + i - u * 6), y + yy, Math.round(w - i * 2 + u * 14), 1); } } g.restore(); });
const sken = (cx, cy, r, c = '#ffd68a', a = 0.1) => ctxM.ljus.push((g) => { g.save(); g.fillStyle = c; for (const q of [1, 0.7, 0.42]) { g.globalAlpha = a; const R0 = r * q; for (let y = -Math.floor(R0); y <= R0; y++) { const w = Math.floor(Math.sqrt(R0 * R0 - y * y)); g.fillRect(cx - w, cy + y, w * 2 + 1, 1); } } g.restore(); });
function gardin(P, x, y, w, h) {
  for (const s of [0, 1]) {
    const gx = s ? x + w - 3 : x - 7;
    for (let i = 0; i < 10; i++) { const top = 1, knyt = Math.round(h * 0.66), t = [2, 1, 1, 2, 3, 2, 1, 2, 3, 3][i]; P.r(gx + i, y - 5 + top, 1, knyt, Re[t]); const u = s ? 9 - i : i; if (u < 7) P.r(gx + i, y + knyt - 4, 1, h - knyt + 6 + (i % 3 === 1 ? 1 : 0), Re[t]); }
    P.r(gx + (s ? 1 : 0), y + Math.round(h * 0.66) - 5, 9, 2, Go[1]).r(gx + (s ? 1 : 0), y + Math.round(h * 0.66) - 4, 9, 1, Go[3]);
  }
  P.b(x - 11, y - 8, w + 22, 3, Go, 2).e(x - 11.5, y - 6.5, 2.4, 2.4, Go).e(x + w + 11.5, y - 6.5, 2.4, 2.4, Go);
  for (let i = x - 7; i < x + w + 7; i += 5) P.r(i, y - 5, 5, 4 + ((i >> 2) % 2), Re[2]).r(i, y - 5, 1, 4, Re[1]).r(i + 4, y - 5, 1, 4, Re[3]);
}
function karm(P, x, y, w, h) {
  P.b(x - 3, y - 3, w + 6, 3, Oa, 1).b(x - 3, y, 3, h, Oa, 1).b(x + w, y, 3, h, Oa, 2);
  P.b(x + Math.round(w / 2) - 1, y, 3, h, Oa, 1).b(x, y + Math.round(h / 2) - 1, w, 3, Oa, 1);
}
const bradan = (P, x, y, w, h) => { P.b(x - 7, y + h, w + 14, 5, Oa, 1).r(x - 6, y + h + 4, w + 12, 1, Oa[3]); surf(x - 4, x + w + 4, y + h, 'none'); };
function hjul(P, x, y, r, q = Go) {
  const n = Math.max(8, Math.round(r * 0.9)); for (let i = 0; i < n; i++) { const a = i * T / n; P.c(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1.6, q); }
  P.e(x, y, r - 1, r - 1, q); P.e(x, y, r * 0.72, r * 0.72, q[3]);
  for (let i = 0; i < 5; i++) { const a = i * T / 5 + 0.3; P.c(x, y, x + Math.cos(a) * r * 0.74, y + Math.sin(a) * r * 0.74, Math.max(1, r * 0.1), q); }
  P.e(x, y, r * 0.26, r * 0.26, q).e(x, y, r * 0.1, r * 0.1, q[4]);
}
const paneldorr = (P, x, y, w, h, q) => { P.b(x, y, w, h, q, 3); P.wood(x + 2, y + 2, w - 4, h - 4, q, 2, true, x); };

// ---------- möblerna ----------
export const P = {
  window(P, x, y, w, h) {
    ['#a8d4ec', '#bfe0ee', '#d8ecea', '#f0ecd4'].forEach((c, i) => P.r(x, y + Math.round(i * h / 4), w, Math.ceil(h / 4) + 1, c));
    P.on(() => { P.e(x + w - 12, y + 11, 5, 5, '#fff8d8'); P.e(x + 11, y + 12, 8, 3, '#ffffff').e(x + 15, y + 9, 5, 3.4, '#ffffff'); P.e(x + 8, y + h + 3, 24, 15, '#a9c486').e(x + w, y + h + 2, 22, 18, '#8fb274').e(x + w * 0.35, y + h + 6, 18, 13, '#769e5c');
      for (const [a, b, r] of [[8, 12, 5], [w - 11, 14, 6]]) { P.r(x + a - 1, y + h - b + 2, 2, 10, Wa[2]); P.e(x + a, y + h - b, r, r, Le); } });
    P.l(x + 4, y + 14, x + 12, y + 4, '#ffffff').l(x + 4, y + 17, x + 14, y + 5, '#ffffff');
    karm(P, x, y, w, h); gardin(P, x, y, w, h); bradan(P, x, y, w, h);
    beam(x + 2, y + h + 6, w - 4, FLOOR_Y + 46 - y - h);
  },
  roundwin(P, x, y) {
    const c = 22; P.e(x + c, y + c, 26, 26, Oa).e(x + c, y + c, 23, 23, Oa[4]);
    ['#26305c', '#33407a', '#45549a', '#6272b0'].forEach((q, i) => { for (let yy = -21 + i * 11; yy < -21 + (i + 1) * 11 && yy <= 21; yy++) { const w = Math.floor(Math.sqrt(484 - yy * yy)); P.r(x + c - w, y + c + yy, w * 2, 1, q); } });
    P.e(x + c + 8, y + c - 8, 6, 6, Cr).e(x + c + 11, y + c - 10, 5, 5, '#33407a');
    for (let i = 0; i < 12; i++) P.dot(x + c - 14 + rnd(i * 7 + x) * 28, y + c - 12 + rnd(i * 3 + y) * 24, '#fff6d8');
    P.b(x + c - 1, y, 3, 44, Oa, 1).b(x, y + c - 1, 44, 3, Oa, 1); for (let i = 0; i < 8; i++) P.e(x + c + Math.cos(i * T / 8 + 0.4) * 24.4, y + c + Math.sin(i * T / 8 + 0.4) * 24.4, 1.2, 1.2, Go);
    beam(x + 8, y + 50, 28, FLOOR_Y + 30 - y - 50, '#cfe0ff');
  },
  portrait(P, x, y) { P.l(x + 16, y - 7, x + 9, y + 1, Go[2]).l(x + 16, y - 7, x + 23, y + 1, Go[2]).e(x + 16, y - 7, 1.6, 1.6, Go); ctxM.ljus.unshift((g) => g.drawImage(art('ottilia'), x, y)); },
  frame(P, x, y, w, h) {
    P.b(x, y, w, h, Go, 1).b(x + 2, y + 2, w - 4, h - 4, Go, 3).r(x + 4, y + 4, w - 8, h - 8, '#a8cfe4').r(x + 4, y + 10, w - 8, 5, '#cfe4e4');
    P.on(() => { P.e(x + 12, y + 9, 3, 3, '#fff4c4'); P.p([[x + 4, y + h - 9], [x + 15, y + 11], [x + 25, y + h - 9]], Bl, 2).p([[x + 15, y + 11], [x + 25, y + h - 9], [x + 17, y + h - 9]], Bl, 3); });
    P.r(x + 4, y + h - 11, w - 8, 7, Le[2]).r(x + 4, y + h - 11, w - 8, 1, Le[1]).r(x + 24, y + h - 14, 6, 5, Re[2]).p([[x + 23, y + h - 14], [x + 27, y + h - 18], [x + 31, y + h - 14]], Wa, 2);
    for (const [a, b] of [[0, 0], [w - 4, 0], [0, h - 4], [w - 4, h - 4]]) P.e(x + a + 2, y + b + 2, 2.4, 2.4, Go);
  },
  coatrack(P, x, y) {
    const by = FLOOR_Y + 12; for (const s of [-1, 1]) P.c(x + 1.5, by - 8, x + 1.5 + s * 10, by, 1.6, Wa); P.c(x + 1.5, y, x + 1.5, by, 2, Wa); P.e(x + 1.5, y - 2, 3, 3, Go);
    for (const [s, h] of [[-1, 6], [1, 6], [-1, 15], [1, 15]]) { P.c(x + 1.5, y + h, x + 1.5 + s * 8, y + h - 2, 1, Wa); P.e(x + 1.5 + s * 9, y + h - 3, 1.6, 1.6, Go); }
    // kappan
    P.p([[x - 9, y + 8], [x - 4, y + 9], [x - 1, y + 20], [x - 1, y + 48], [x - 18, y + 48], [x - 17, y + 20], [x - 13, y + 9]], Bl, 3).p([[x - 9, y + 8], [x - 13, y + 9], [x - 17, y + 20], [x - 18, y + 48], [x - 12, y + 48], [x - 10, y + 16]], Bl, 2);
    P.r(x - 9, y + 16, 1, 32, Bl[4]).r(x - 15, y + 22, 1, 24, Bl[1]).p([[x - 13, y + 9], [x - 9, y + 8], [x - 4, y + 9], [x - 8, y + 15]], Bl, 1); for (let i = 0; i < 4; i++) P.r(x - 7, y + 19 + i * 7, 2, 2, Go[1]); P.r(x - 6, y + 38, 4, 1, Bl[4]);
    // halsduken
    P.r(x + 7, y + 6, 6, 32, Re[2]).r(x + 7, y + 6, 1, 32, Re[1]).r(x + 12, y + 6, 1, 32, Re[3]); for (let i = 0; i < 4; i++) P.r(x + 7, y + 12 + i * 7, 6, 2, Cr[1]); for (let i = 0; i < 6; i += 2) P.r(x + 7 + i, y + 38, 1, 3, Cr[2]);
  },
  shelf(P, x, y, w) { shelfPlank(P, x, y, w, 'generic'); },
  bench(P, x, y, w) {
    ben(P, x + 1, y - 22, FLOOR_Y + 14 - y + 22); ben(P, x + w - 5, y - 22, FLOOR_Y + 14 - y + 22);
    for (let i = 9; i < w - 8; i += 9) P.b(x + i, y - 18, 4, 18, Oa, 2); P.wood(x - 1, y - 24, w + 2, 6, Oa, 1); P.e(x + 3, y - 25, 2.4, 2, Oa).e(x + w - 3, y - 25, 2.4, 2, Oa);
    P.wood(x - 2, y, w + 4, 5, Oa, 1); P.r(x + 5, y + 5, w - 10, 4, Oa[3]).r(x + 5, y + 5, w - 10, 1, Oa[4]); surf(x, x + w, y, 'generic');
  },
  stand(P, x, y) {
    const h = FLOOR_Y + 14 - y;
    // käpparna i paraplystället
    P.c(x + 5, y + 2, x + 4, y - 16, 1.1, Oa).c(x + 4, y - 16, x + 1, y - 17, 1.2, Oa); P.c(x + 13, y + 2, x + 14, y - 20, 1.1, Wa); P.e(x + 14, y - 21, 2.4, 2.4, Go); P.c(x + 9, y + 2, x + 9, y - 10, 1.8, Re); P.r(x + 8, y - 13, 2, 4, Go[2]);
    P.p([[x - 1, y], [x + 19, y], [x + 17, y + h], [x + 1, y + h]], Te, 2).p([[x - 1, y], [x + 4, y], [x + 5, y + h], [x + 1, y + h]], Te, 1).p([[x + 14, y], [x + 19, y], [x + 17, y + h], [x + 13, y + h]], Te, 3);
    P.b(x - 2, y, 22, 4, Go, 1).b(x, y + h - 4, 18, 4, Go, 2); P.p(star(x + 9, y + h / 2 + 1, 5, 2.2, 4), Cr, 1); P.e(x + 9, y + h / 2 + 1, 1.3, 1.3, Go);
  },
  chest(P, x, y, w, h) {
    P.wood(x, y, w, h, Wa, 1); P.r(x, y + 7, w, 1, Wa[4]).r(x, y + 8, w, 1, Wa[0]);
    for (const a of [4, w - 8]) { P.b(x + a, y, 4, h, Go, 2); P.dot(x + a + 1, y + 3, Go[0]).dot(x + a + 1, y + h - 5, Go[0]); }
    P.b(x - 1, y + h - 3, w + 2, 3, Wa, 3); P.b(x + w / 2 - 4, y + 5, 8, 8, Go, 1).r(x + w / 2 - 1, y + 8, 2, 3, Wa[4]); P.r(x + 1, y, w - 2, 1, Wa[0]); surf(x, x + w, y, 'generic');
  },
  trunk(P, x, y, w, h) {
    P.wood(x, y, w, h, Wa, 1); P.p([[x - 1, y + 1], [x + 1, y - 7], [x + w - 1, y - 7], [x + w + 1, y + 1]], Wa, 1).r(x + 1, y - 7, w - 2, 1, Wa[0]).r(x - 1, y, w + 2, 2, Wa[3]);
    for (const a of [6, w / 2 - 2, w - 10]) P.b(x + a, y - 7, 4, h + 7, Oa, 2); P.b(x + w / 2 - 5, y - 2, 10, 9, Go, 1).r(x + w / 2 - 1, y + 2, 2, 3, Wa[4]);
    P.p([[x + 14, y + 13], [x + 25, y + 11], [x + 26, y + 20], [x + 15, y + 22]], Cr, 1).l(x + 17, y + 15, x + 23, y + 14, Re[2]).l(x + 17, y + 18, x + 22, y + 17, Cr[4]); P.e(x + w - 17, y + 18, 5, 5, Re[2]).e(x + w - 17, y + 18, 3, 3, Cr[1]);
    for (const [a, b] of [[0, 0], [w - 5, 0], [0, h - 5], [w - 5, h - 5]]) P.b(x + a, y + b, 5, 5, Go, 2); surf(x + 1, x + w - 1, y - 7, 'generic');
  },
  rug(P, x, y, w, h) {
    P.p([[x + 3, y], [x + w - 3, y], [x + w, y + h], [x, y + h]], Re, 4); P.p([[x + 6, y + 2], [x + w - 6, y + 2], [x + w - 4, y + h - 2], [x + 4, y + h - 2]], Re, 2);
    P.on(() => {
      const m = y + h / 2; P.r(x + 8, y + 3, w - 16, 1, Go[2]).r(x + 7, y + h - 4, w - 14, 1, Go[2]);
      for (let i = x + 16, k = 0; i < x + w - 10; i += 17, k++) { P.p([[i, m - h * 0.28], [i + 7, m], [i, m + h * 0.28], [i - 7, m]], k % 2 ? Bl : Go, 2).p([[i, m - h * 0.14], [i + 3.4, m], [i, m + h * 0.14], [i - 3.4, m]], Cr, 1); P.r(i + 8, m - 1, 2, 2, Go[1]); }
      for (let i = x; i < x + w; i += 2) if (noise(i, y) < 0.3) P.dot(i, y + 2 + noise(i, 2) * (h - 4), Re[3]);
    });
    for (let i = x + 1; i < x + w; i += 3) P.r(i, y + h, 1, 2, Cr[2]);
  },
  bookcase(P, x, y, w, h, n) {
    P.b(x, y, w, h, Wa, 1).r(x + 4, y + 3, w - 8, h - 6, '#33201f').r(x + 4, y + 3, 3, h - 6, '#26171a'); for (let i = x + 12; i < x + w - 6; i += 11) P.r(i, y + 3, 1, h - 6, '#3e2826');
    P.wood(x, y, 4, h, Wa, 1, true).wood(x + w - 4, y, 4, h, Wa, 2, true); const sh = Math.floor((h - 6) / n);
    for (let i = 1; i <= n; i++) { const yy = y + 3 + i * sh - 3; P.r(x + 4, yy - sh + 4, w - 8, 3, '#1f1317'); P.b(x + 4, yy, w - 8, 4, Oa, 2).r(x + 4, yy, w - 8, 1, Oa[1]); surf(x + 5, x + w - 5, yy, 'books'); }
    P.b(x - 2, y - 4, w + 4, 5, Wa, 0).r(x - 2, y, w + 4, 1, Wa[3]); for (let i = x + 2; i < x + w - 2; i += 6) P.r(i, y - 2, 3, 1, Go[2]); P.b(x - 2, y + h - 3, w + 4, 5, Wa, 1); P.e(x + w / 2, y - 5, 6, 3, Wa).e(x + w / 2, y - 5, 2, 1.6, Go);
  },
  toyshelf(P, x, y, w, h, n) {
    P.b(x, y, w, h, Te, 1).r(x + 4, y + 3, w - 8, h - 6, Cr[2]); for (let i = x + 9; i < x + w - 6; i += 10) P.r(i, y + 3, 1, h - 6, Cr[3]); P.r(x + 4, y + 3, 3, h - 6, Cr[3]); const sh = Math.floor((h - 6) / n);
    for (let i = 1; i <= n; i++) { const yy = y + 3 + i * sh - 3; P.r(x + 4, yy - sh + 4, w - 8, 3, Cr[3]); P.b(x + 4, yy, w - 8, 4, Te, 1).r(x + 4, yy, w - 8, 1, Te[0]); surf(x + 5, x + w - 5, yy, 'toys'); }
    P.b(x - 2, y - 4, w + 4, 5, Te, 1); for (let i = x + 4, k = 0; i < x + w - 4; i += 10, k++) P.p(star(i + 3, y - 2, 3, 1.3), [Go, Re, Cr][k % 3], 1); P.b(x - 2, y + h - 3, w + 4, 5, Te, 2);
  },
  lamp(P, x, y) {
    P.r(x, 7, 1, y + 6 - 7, Go[3]); P.e(x + 0.5, y + 8, 2.6, 2, Go); P.p([[x - 3, y + 8], [x + 4, y + 8], [x + 10, y + 19], [x - 9, y + 19]], ['#fff2c0', '#ffdf94', '#f0b85c', '#c8843c', '#8c5426'], 1).p([[x + 2, y + 8], [x + 4, y + 8], [x + 10, y + 19], [x + 5, y + 19]], ['#fff2c0', '#ffdf94', '#f0b85c', '#c8843c', '#8c5426'], 2);
    P.r(x - 9, y + 18, 19, 2, Go[1]); for (let i = -8; i < 10; i += 3) P.r(x + i, y + 20, 1, 3, Go[2]); P.e(x + 0.5, y + 21, 2, 1.6, '#fffbe0'); sken(x, y + 22, 40);
  },
  table(P, x, y, w) {
    const h = Math.min(RH - 6, y + 34) - y - 5; ben(P, x + 5, y + 5, h, Wa, 5); ben(P, x + w - 10, y + 5, h, Wa, 5); P.r(x + 6, y + 6, w - 12, 6, Wa[2]).r(x + 6, y + 6, w - 12, 2, Wa[4]); P.r(x + w / 2 - 6, y + 8, 12, 3, Wa[3]).e(x + w / 2, y + 9.4, 1.2, 1.2, Go);
    P.wood(x - 1, y + 1, w + 2, 5, Oa, 1).r(x - 1, y + 5, w + 2, 1, Oa[4]); surf(x + 1, x + w - 1, y + 1, 'generic');
  },
  desk(P, x, y, w, h) {
    P.b(x, y, w, h, Wa, 1); P.r(x + 4, y + 4, w - 38, h - 4, '#2b1a1a').r(x + 4, y + 4, w - 38, 3, '#1e1216'); P.wood(x, y, 4, h, Wa, 1, true);
    for (let i = 0; i < 3; i++) { P.wood(x + w - 31, y + 4 + i * 15, 27, 13, Wa, 1, false, i); P.r(x + w - 31, y + 16 + i * 15, 27, 1, Wa[4]).b(x + w - 21, y + 9 + i * 15, 7, 3, Go, 1); }
    P.wood(x - 3, y - 2, w + 6, 5, Oa, 1); surf(x - 1, x + w + 1, y - 2, 'generic');
  },
  dresser(P, x, y, w, h) {
    // spegeln
    P.e(x + w / 2, y - 20, w / 2 - 6, 19, Go).e(x + w / 2, y - 20, w / 2 - 9, 16, Gl[2]); P.on(() => { P.l(x + 14, y - 16, x + 26, y - 32, '#ffffff').l(x + 17, y - 14, x + 30, y - 32, '#ffffff').l(x + 18, y - 14, x + 31, y - 32, Gl[1]); }); P.e(x + w / 2, y - 39, 3, 2.4, Go);
    P.b(x, y, w, h - 4, Pi, 2); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { P.b(x + 3 + k * (w / 2 - 2), y + 5 + i * 17, w / 2 - 5, 14, Pi, 1); P.e(x + 3 + k * (w / 2 - 2) + w / 4 - 2, y + 12 + i * 17, 1.7, 1.7, Go); }
    ben(P, x + 2, y + h - 4, 5, Pi); ben(P, x + w - 6, y + h - 4, 5, Pi); P.b(x - 2, y - 3, w + 4, 4, Pi, 1); surf(x - 1, x + 11, y - 3, 'none'); surf(x + w - 11, x + w + 1, y - 3, 'none');
  },
  globe(P, x, y) {
    P.c(x, y + 11, x, y + 22, 1.4, Wa); P.e(x, y + 24, 9, 2.4, Wa); P.ring(x, y, 13, Go[2], 2); P.e(x, y, 10.6, 10.6, Bl);
    P.on(() => { P.p([[x - 8, y - 5], [x - 2, y - 8], [x + 1, y - 4], [x - 3, y + 1], [x - 7, y]], Le, 1).p([[x + 2, y - 1], [x + 8, y - 4], [x + 8, y + 4], [x + 3, y + 7], [x, y + 3]], Le, 2).p([[x - 5, y + 5], [x - 1, y + 5], [x - 2, y + 9]], Le, 2); }); P.e(x, y - 13, 1.6, 1.6, Go).e(x, y + 12.6, 1.6, 1.6, Go);
  },
  stove(P, x, y) {
    const h = FLOOR_Y + 8 - y; P.b(x + 42, y - 72, 10, 70, St, 2).r(x + 44, y - 72, 2, 70, St[1]); for (const a of [-60, -30]) P.b(x + 40, y + a, 14, 3, St, 1);
    ben(P, x + 3, y + h - 6, 6, Bk, 5); ben(P, x + 56, y + h - 6, 6, Bk, 5); P.b(x, y, 64, h - 4, St, 2);
    P.b(x + 5, y + 15, 28, 26, St, 1).b(x + 8, y + 19, 22, 15, Go, 3).r(x + 9, y + 20, 20, 13, '#3a1c18'); P.e(x + 19, y + 34, 10, 4, Or[3]); for (const [a, s] of [[13, 1.4], [19, 2.2], [25, 1.5]]) flame(P, x + a, y + 31, s); for (let i = 13; i < 28; i += 5) P.r(x + i, y + 20, 1, 13, Bk[3]);
    P.r(x + 8, y + 37, 22, 2, Go[1]); P.b(x + 37, y + 15, 23, 16, St, 1).e(x + 48.5, y + 23, 2.4, 2.4, Go); P.b(x + 37, y + 34, 23, 14, St, 1).e(x + 48.5, y + 41, 2.4, 2.4, Go); for (let i = 0; i < 4; i++) P.e(x + 8 + i * 6, y + 8.5, 2, 2, Go); P.r(x + 34, y + 8, 26, 1, St[4]);
    P.b(x - 3, y - 3, 70, 5, Bk, 1).r(x - 3, y - 3, 70, 1, St[0]); surf(x, x + 40, y - 3, 'kitchen'); sken(x + 19, y + 30, 26, '#ff9a4a', 0.09);
  },
  cupboard(P, x, y, w, h) {
    P.b(x, y, w, h, Le, 2); const d = Math.floor(w / 2) - 4; for (const a of [3, w / 2 + 1]) { P.b(x + a, y + 4, d, h - 9, Le, 1); P.b(x + a + 3, y + 7, d - 6, h - 15, Le, 3); P.p(star(x + a + d / 2, y + h / 2, 5, 2, 4), Cr, 2); } P.e(x + w / 2 - 3, y + h / 2, 1.5, 1.5, Go).e(x + w / 2 + 3, y + h / 2, 1.5, 1.5, Go);
    P.b(x - 1, y + h - 3, w + 2, 4, Le, 3); P.wood(x - 3, y - 3, w + 6, 5, Oa, 1); surf(x - 1, x + w + 1, y - 3, 'kitchen');
  },
  pegboard(P, x, y, w, h) {
    P.b(x, y, w, h, Oa, 1); for (let yy = y + 5; yy < y + h - 3; yy += 6) for (let xx = x + 5; xx < x + w - 3; xx += 6) P.dot(xx, yy, Oa[3]);
    P.b(x, y, w, 3, Wa, 1).b(x, y + h - 3, w, 3, Wa, 2).b(x, y, 3, h, Wa, 1).b(x + w - 3, y, 3, h, Wa, 2);
    // såg och hammare som hänger (pynt)
    P.p([[x + 6, y + 8], [x + 10, y + 7], [x + 14, y + 33], [x + 9, y + 34]], Ir, 1).l(x + 9, y + 33, x + 6, y + 9, Ir[3]); P.b(x + 5, y + 4, 8, 6, Re, 2);
    P.c(x + w - 10, y + 11, x + w - 10, y + 32, 1.3, Oa).b(x + w - 16, y + 6, 11, 6, Ir, 1);
    shelfPlank(P, x + 20, y + 23, w - 42, 'tools'); shelfPlank(P, x + 6, y + h - 9, w - 12, 'tools');
  },
  workbench(P, x, y, w) {
    const b = Math.min(RH - 4, FLOOR_Y + 16); ben(P, x + 3, y + 6, b - y - 6, Oa, 6); ben(P, x + w - 9, y + 6, b - y - 6, Oa, 6); P.wood(x + 8, y + 30, w - 16, 4, Oa, 2); surf(x + 10, x + w - 10, y + 30, 'tools'); P.r(x + 9, y + 7, w - 18, 5, Oa[3]).r(x + 9, y + 7, w - 18, 2, Oa[4]);
    P.wood(x - 2, y + 1, w + 4, 6, Oa, 1).r(x - 2, y + 6, w + 4, 1, Oa[4]);
    // skruvstädet
    P.b(x + w - 20, y - 4, 14, 5, St, 2).b(x + w - 19, y - 11, 5, 7, St, 1).b(x + w - 11, y - 11, 5, 7, St, 1).r(x + w - 24, y - 7, 6, 2, Ir[1]).r(x + w - 25, y - 10, 1, 8, Ir[2]); surf(x, x + w - 26, y + 1, 'tools');
  },
  crate(P, x, y, w, h) {
    P.r(x, y, w, h, Oa[4]); for (let yy = y, i = 0; yy < y + h - 1; yy += 7, i++) P.wood(x, yy, w, Math.min(6, y + h - yy), Oa, 1, false, i); P.p([[x + 4, y + h], [x + 9, y + h], [x + w - 4, y], [x + w - 9, y]], Oa, 2).l(x + 4, y + h - 1, x + w - 10, y, Oa[0]);
    P.b(x, y, 5, h, Oa, 1).b(x + w - 5, y, 5, h, Oa, 2); for (const [a, b] of [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]]) P.dot(x + a, y + b, Ir[4]); surf(x, x + w, y, 'generic');
  },
  plants(P) {
    for (let i = 0; i < 9; i++) { const x = 6 + i * 25, L0 = 14 + (i * 7) % 5 * 5; for (let k = 0; k < L0; k += 4) { const u = Math.sin(k * 0.3 + i) * 2; P.l(x + u, k, x + Math.sin((k + 4) * 0.3 + i) * 2, k + 4, Le[3]); P.p([[x + u, k + 2], [x + u - 6, k + 1], [x + u - 4, k + 5]], Le, 1).p([[x + u, k + 3], [x + u + 6, k + 3], [x + u + 4, k + 7]], Le, 2); } if (i % 3 === 1) P.e(x, L0 + 3, 3, 3, Pi).e(x, L0 + 3, 1, 1, Go[0]); }
    for (let i = 0; i < 6; i++) { const x = i * 43 + 8; P.p([[x - 14, 6], [x, 0], [x + 16, 8], [x + 2, 12]], Le, i % 2 ? 2 : 3).l(x - 12, 6, x + 13, 7, Le[4]); }
  },
  pots(P, x, y) {
    for (let i = 0; i < 4; i++) { const a = x + i * 16; P.p([[a, y + 2], [a + 13, y + 2], [a + 11, y + 14], [a + 2, y + 14]], Cl, 2).r(a - 1, y, 15, 4, Cl[1]).p([[a + 10, y + 4], [a + 13, y + 4], [a + 11, y + 14], [a + 9, y + 14]], Cl, 3);
      if (i % 2) { for (const [u, v] of [[-5, 13], [0, 18], [5, 12]]) P.p([[a + 6.5, y], [a + 5 + u, y - v], [a + 8.5 + u, y - v + 2]], Le, u > 0 ? 2 : 1); } else { P.l(a + 6, y, a + 6, y - 12, Le[3]).l(a + 6, y - 4, a + 2, y - 8, Le[3]).l(a + 6, y - 3, a + 11, y - 8, Le[3]); for (const [u, v] of [[6, 14], [2, 9], [11, 9]]) P.e(a + u, y - v, 2.8, 2.8, i ? Pi : Go).e(a + u, y - v, 1, 1, i ? Go[0] : Cl[2]); } }
    surf(x + 66, x + 98, y + 14, 'none');
  },
  cage(P, x, y) {
    const c = x + 9.5; P.ring(c, y - 13, 2.6, Go[2]); P.b(x - 3, y + 23, 25, 4, Go, 1); for (const a of [-9, -6, -3, 0, 3, 6, 9]) { P.r(c + a, y + Math.abs(a) * 0.4, 1, 24 - Math.abs(a) * 0.4, Go[a < 0 ? 1 : 2]); P.l(c + a, y + Math.abs(a) * 0.4, c, y - 9, Go[a < 0 ? 1 : 2]); } P.r(x - 1, y + 9, 21, 1, Go[2]); P.r(x + 3, y + 17, 13, 1, Wa[1]); P.e(c, y - 9, 2, 1.6, Go); surf(x - 2, x + 21, y + 23, 'none');
  },
  piano(P, x, y) {
    const b = FLOOR_Y + 10; P.b(x, y, 92, b - y - 3, Bk, 2); P.r(x + 2, y + 2, 88, 1, Bk[0]).b(x + 4, y + 4, 26, 18, Bk, 1).b(x + 62, y + 4, 26, 18, Bk, 1); P.p(star(x + 17, y + 13, 5, 2, 4), Go, 2).p(star(x + 75, y + 13, 5, 2, 4), Go, 2);
    P.b(x + 32, y + 3, 28, 19, Cr, 1).r(x + 46, y + 3, 1, 19, Cr[3]); for (let i = 0; i < 4; i++) for (const a of [34, 48]) P.r(x + a, y + 6 + i * 4, 10, 1, Cr[3]).dot(x + a + 2 + (i * 3) % 7, y + 5 + i * 4, Bk[2]).dot(x + a + 6, y + 6 + i * 4, Bk[2]);
    P.b(x - 2, y + 25, 96, 4, Bk, 1).r(x + 1, y + 29, 90, 9, Wh[1]).r(x + 1, y + 36, 90, 2, Wh[3]); for (let i = 0; i < 15; i++) { P.r(x + 1 + i * 6, y + 29, 1, 9, Wh[4]); if (i % 7 !== 2 && i % 7 !== 6 && i < 14) P.r(x + 5 + i * 6, y + 29, 3, 5, Bk[3]); }
    P.b(x - 2, y + 38, 96, 4, Bk, 2); P.b(x + 8, y + 46, 76, b - y - 54, Bk, 3); for (const a of [38, 46, 54]) P.r(x + a, b - 7, 3, 3, Go[1]); ben(P, x - 1, y + 42, b - y - 42, Bk, 5); ben(P, x + 88, y + 42, b - y - 42, Bk, 5);
    P.b(x - 3, y - 3, 98, 5, Bk, 1).r(x - 3, y - 3, 98, 1, Bk[0]); surf(x, x + 92, y - 3, 'generic');
  },
  gramophone(P, x, y) {
    // tratten
    P.p([[x + 21, y + 16], [x + 27, y + 14], [x + 44, y - 14], [x + 12, y - 12]], Go, 1).p([[x + 24, y + 15], [x + 27, y + 14], [x + 44, y - 14], [x + 30, y - 13]], Go, 2); P.e(x + 28, y - 13, 17, 6.6, Go).e(x + 28, y - 13, 14, 4.6, Go[4]).e(x + 30, y - 12, 8, 2.4, '#3c2014'); for (const a of [20, 27, 35]) P.l(x + a, y - 7, x + 24, y + 14, Go[3]);
    P.c(x + 24, y + 14, x + 24, y + 20, 1.8, Go).c(x + 24, y + 20, x + 14, y + 21, 1.4, Go); P.e(x + 12, y + 23, 12, 2.4, Bk[3]).e(x + 12, y + 23, 3, 1, Re[1]);
    P.wood(x - 2, y + 26, 40, 5, Wa, 0); P.wood(x, y + 31, 36, 20, Wa, 1); P.b(x + 5, y + 35, 26, 11, Wa, 3); P.p(star(x + 18, y + 40, 5, 2, 4), Go, 1); P.c(x + 38, y + 40, x + 43, y + 40, 0.9, Ir).c(x + 43, y + 40, x + 43, y + 46, 0.9, Ir); ben(P, x + 1, y + 51, FLOOR_Y + 16 - y - 51, Wa); ben(P, x + 31, y + 51, FLOOR_Y + 16 - y - 51, Wa);
  },
  stool(P, x, y) { ben(P, x + 3, y + 7, 20, Wa); ben(P, x + 20, y + 7, 20, Wa); P.r(x + 6, y + 17, 15, 2, Wa[2]); P.e(x + 13.5, y + 4, 15, 4.6, Re); P.r(x - 1, y + 6, 29, 2, Go[2]); for (let i = 0; i < 28; i += 3) P.r(x + i, y + 8, 1, 2, Go[1]); surf(x + 5, x + 22, y + 2, 'none'); },
  bed(P, x, y) {
    const b = FLOOR_Y + 14;
    P.wood(x, y - 34, 6, b - y + 34, Wa, 1, true).wood(x + 78, y - 8, 6, b - y + 8, Wa, 1, true); P.e(x + 3, y - 36, 4, 4, Go).e(x + 81, y - 10, 4, 4, Go); P.r(x + 6, y - 24, 5, 30, Wa[2]);
    P.b(x + 6, y + 22, 72, 10, Wa, 1); P.b(x + 6, y + 6, 72, 17, Cr, 2); P.p([[x + 7, y + 6], [x + 9, y - 8], [x + 26, y - 9], [x + 30, y + 6]], Wh, 1).r(x + 9, y + 2, 20, 4, Wh[2]).l(x + 12, y - 5, x + 22, y - 6, '#ffffff');
    P.p([[x + 26, y + 26], [x + 26, y + 3], [x + 32, y], [x + 78, y], [x + 78, y + 26]], Bl, 2); P.on(() => { for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) P.b(x + 27 + i * 9, y + 1 + k * 9, 9, 9, [Re, Cr, Bl, Go, Te][(i * 2 + k * 3) % 5], (i + k) % 2 ? 2 : 1); }); P.r(x + 26, y + 2, 4, 24, Cr[1]).r(x + 29, y + 2, 1, 24, Cr[3]).r(x + 32, y, 46, 1, Cr[0]);
    surf(x + 34, x + 77, y, 'none');
  },
  wardrobe(P, x, y, w, h) {
    P.wood(x, y, w, h - 4, Wa, 0, true); const d = Math.floor(w / 2) - 5; for (const a of [4, w / 2 + 1]) { P.b(x + a, y + 5, d, h - 34, Wa, 1); P.wood(x + a + 3, y + 9, d - 6, 42, Wa, 2, true, a); P.wood(x + a + 3, y + 55, d - 6, h - 92, Wa, 2, true, a + 1); } P.b(x + w / 2 - 5, y + 48, 3, 9, Go, 1).b(x + w / 2 + 2, y + 48, 3, 9, Go, 1);
    P.b(x + 4, y + h - 25, w - 8, 16, Wa, 1).b(x + w / 2 - 6, y + h - 19, 12, 3, Go, 1); P.b(x - 2, y + h - 7, w + 4, 5, Wa, 2); ben(P, x + 1, y + h - 2, 5, Wa); ben(P, x + w - 5, y + h - 2, 5, Wa); P.b(x - 3, y - 4, w + 6, 6, Wa, 0).r(x - 3, y + 1, w + 6, 1, Wa[3]); surf(x - 1, x + w + 1, y - 4, 'generic');
  },
  telescope(P, x, y) {
    const b = FLOOR_Y + 30; for (const a of [-16, 0, 16]) P.c(x + 20, y + 2, x + 20 + a, b, 1.5, Wa); P.r(x + 11, y + 36, 19, 2, Go[2]); P.c(x - 2, y + 14, x + 14, y - 1, 3, Go).c(x + 12, y + 1, x + 34, y - 20, 4.6, Te).c(x + 32, y - 18, x + 56, y - 42, 6.4, Te);
    P.c(x + 31, y - 17, x + 33, y - 19, 7.2, Go).c(x + 55, y - 41, x + 58, y - 44, 7.6, Go).c(x + 12, y + 1, x + 14, y - 1, 5.4, Go); P.p([[x + 58, y - 52], [x + 67, y - 43], [x + 65, y - 42], [x + 56, y - 51]], Gl, 1); P.c(x - 4, y + 16, x - 2, y + 14, 3.6, Bk); P.e(x + 20, y + 1, 3.6, 3.6, Go);
  },
  charts(P, x, y, w, h) {
    P.b(x, y, w, h, Cr, 2); P.r(x + 3, y + 3, w - 6, h - 6, '#33407a'); for (let i = 0; i < 24; i++) P.dot(x + 5 + rnd(i * 3 + 9) * (w - 10), y + 5 + rnd(i * 7 + 3) * (h - 10), i % 3 ? '#8a96cc' : '#fff6d8');
    const v = [[9, 28], [18, 17], [30, 21], [40, 12], [52, 18], [60, 32]]; for (let i = 1; i < v.length; i++) P.l(x + v[i - 1][0], y + v[i - 1][1], x + v[i][0], y + v[i][1], '#7c88c0'); for (const [a, c] of v) P.p(star(x + a, y + c, 3, 1.1, 4), '#fff0b0');
    P.ring(x + 48, y + 34, 7, '#7c88c0').e(x + 48, y + 34, 3, 3, Go); P.b(x - 3, y - 3, w + 6, 4, Wa, 0).b(x - 3, y + h - 1, w + 6, 4, Wa, 1).e(x - 4, y - 1, 2, 2, Go).e(x + w + 4, y - 1, 2, 2, Go);
  },
  fabric(P, x, y, w, h) {
    P.b(x, y, w, h, Wa, 1).r(x + 4, y + 4, w - 8, h - 8, '#33201f'); const q = [Re, Te, Go, Pu, Le, Bl, Pi, Cl];
    for (let i = 0; i < 2; i++) { const b = y + 33 + i * 32; for (let k = 0; k < Math.floor((w - 10) / 11); k++) { const c = q[(k * 3 + i * 5) % 8], a = x + 6 + k * 11; P.r(a, b - 24, 10, 24, c[2]).r(a, b - 24, 2, 24, c[1]).r(a + 8, b - 24, 2, 24, c[3]).e(a + 5, b - 24, 5, 2, c[1]).e(a + 5, b - 24, 1.8, 1, Oa[1]); const m = (k + i) % 4; for (let z = 0; z < 4; z++) if (m === 1) P.r(a, b - 20 + z * 5, 10, 1, c[0]); else if (m === 2) P.dot(a + 3, b - 19 + z * 5, c[0]).dot(a + 6, b - 17 + z * 5, c[0]); else if (m === 3) P.r(a + 4, b - 21, 1, 21, c[0]); } P.b(x + 3, b, w - 6, 3, Oa, 1); }
  },
  sewing(P, x, y) {
    const b = FLOOR_Y + 14; ben(P, x + 3, y + 35, b - y - 35, Bk); ben(P, x + 73, y + 35, b - y - 35, Bk); P.r(x + 6, b - 12, 68, 2, Bk[2]); P.ring(x + 40, b - 18, 11, Bk[1], 2); P.l(x + 30, b - 18, x + 50, b - 18, Bk[1]).l(x + 40, b - 28, x + 40, b - 8, Bk[1]);
    P.wood(x - 2, y + 31, 84, 5, Oa, 1).r(x - 2, y + 35, 84, 1, Oa[4]);
    // maskinen
    P.b(x + 14, y + 27, 42, 4, Wa, 1); P.b(x + 45, y + 8, 9, 19, Bk, 2); P.c(x + 20, y + 10, x + 50, y + 9, 4.4, Bk); P.b(x + 16, y + 7, 7, 13, Bk, 2); P.r(x + 19, y + 20, 1, 7, Ir[1]).r(x + 17, y + 25, 5, 1, Ir[1]); P.r(x + 26, y + 9, 16, 1, Go[1]).dot(x + 28, y + 11, Go[2]).dot(x + 33, y + 11, Go[2]).dot(x + 38, y + 11, Go[2]); P.e(x + 57, y + 12, 4.6, 6, Ir).e(x + 57, y + 12, 1.6, 2, Go); P.b(x + 33, y + 1, 4, 5, Re, 1);
    surf(x + 62, x + 81, y + 31, 'none'); surf(x - 1, x + 13, y + 31, 'none');
  },
  mannequin(P, x, y) {
    const b = FLOOR_Y + 9; P.c(x + 11, y + 42, x + 11, b, 1.4, Wa); P.e(x + 11, b, 10, 2, Wa); P.b(x + 9, y - 4, 5, 7, Oa, 1).e(x + 11.5, y - 5, 3, 2, Go);
    P.p([[x + 7, y + 2], [x + 15, y + 2], [x + 21, y + 6], [x + 20, y + 14], [x + 16, y + 21], [x + 24, y + 46], [x - 2, y + 46], [x + 6, y + 21], [x + 2, y + 14], [x + 1, y + 6]], Pl, 1).p([[x + 13, y + 2], [x + 15, y + 2], [x + 21, y + 6], [x + 20, y + 14], [x + 16, y + 21], [x + 24, y + 46], [x + 16, y + 46], [x + 13, y + 21]], Pl, 2);
    P.p([[x + 7, y + 2], [x + 15, y + 2], [x + 11, y + 11]], Cr, 1); P.r(x + 6, y + 19, 11, 3, Go[1]); for (let i = 0; i < 26; i += 4) P.e(x - 0.4 + i, y + 45, 2.4, 2, Cr); P.l(x + 8, y + 24, x + 4, y + 42, Pl[3]).l(x + 14, y + 24, x + 17, y + 42, Pl[3]); P.l(x + 4, y + 4, x + 5, y + 18, Go[1]);
  },
  basket(P, x, y) {
    P.e(x + 7, y - 2, 6, 6, Re).e(x + 17, y - 3, 6, 6, Te).e(x + 26, y - 1, 5, 5, Go); P.on(() => { for (const [a, q] of [[7, Re], [17, Te], [26, Go]]) P.l(x + a - 4, y, x + a + 3, y - 6, q[0]).l(x + a - 4, y - 4, x + a + 4, y + 1, q[3]); }); P.p([[x, y], [x + 32, y], [x + 29, y + 15], [x + 3, y + 15]], Oa, 2);
    P.on(() => { for (let r0 = 0; r0 < 4; r0++) for (let i = r0 % 2 ? 0 : 4; i < 33; i += 8) P.r(x + i, y + 2 + r0 * 4, 4, 3, Oa[1]).r(x + i, y + 5 + r0 * 4, 4, 1, Oa[3]); }); P.b(x - 1, y - 1, 34, 3, Oa, 0); surf(x + 38, x + 68, y + 15, 'none');
  },
  horse(P, x, y) {
    for (let i = 0; i < 62; i++) { const v = y + 47 - Math.pow(Math.abs(i - 31) / 31, 2.2) * 8; P.r(x - 6 + i, v, 1, 4, Re[2]).r(x - 6 + i, v, 1, 1, Re[1]); }
    P.c(x + 14, y + 24, x + 9, y + 43, 2, Cr, 1.6).c(x + 36, y + 24, x + 41, y + 43, 2, Cr, 1.6); P.c(x + 8, y + 17, x + 3, y + 32, 2.4, Or, 1.2); P.c(x + 14, y + 20, x + 34, y + 20, 7.4, Cr, 7); P.c(x + 34, y + 18, x + 40, y + 4, 5, Cr, 3.6).c(x + 40, y + 3, x + 48, y + 8, 3.6, Cr, 2.6);
    P.p([[x + 37, y - 4], [x + 41, y - 1], [x + 38, y + 1]], Cr, 1); for (let i = 0; i < 5; i++) P.e(x + 35 - i * 1.3, y + 1 + i * 4, 2.6, 2.8, Or); P.r(x + 42, y + 2, 2, 2, Bk[3]); P.l(x + 45, y + 5, x + 40, y + 10, Re[2]).l(x + 40, y + 10, x + 30, y + 12, Re[2]); P.p([[x + 17, y + 12], [x + 31, y + 12], [x + 30, y + 20], [x + 18, y + 20]], Bl, 2).r(x + 16, y + 12, 16, 2, Go[1]); P.dot(x + 14, y + 22, Pi[1]).dot(x + 34, y + 23, Pi[1]); surf(x + 15, x + 32, y + 12, 'none');
  },
  blocks(P, x, y) { [[0, 7, Re], [12, 7, Bl], [6, -5, Go]].forEach(([a, b, q]) => { P.b(x + a, y + b, 11, 11, q, 1).b(x + a + 2, y + b + 2, 7, 7, Cr, 1); P.r(x + a + 4, y + b + 4, 1, 4, q[3]).r(x + a + 6, y + b + 4, 1, 4, q[3]).r(x + a + 5, y + b + 5, 1, 1, q[3]).r(x + a + 5, y + b + 3, 1, 1, q[3]); }); surf(x + 26, x + 70, y + 18, 'none'); },
  bigclock(P, x, y) {
    const c = y + 30; P.e(x, c, 34, 34, Go).e(x, c, 30.4, 30.4, Go[4]).e(x, c, 29.4, 29.4, Cr[1]).e(x - 2, c - 2, 25, 25, Cr[0]); P.ring(x, c, 22, Cr[3]);
    for (let i = 0; i < 60; i++) P.dot(x + Math.sin(i * T / 60) * 27.6, c - Math.cos(i * T / 60) * 27.6, Cr[4]); for (let i = 0; i < 12; i++) { const a = i * T / 12; P.c(x + Math.sin(a) * 23.6, c - Math.cos(a) * 23.6, x + Math.sin(a) * 26, c - Math.cos(a) * 26, i % 3 ? 0.9 : 1.6, i % 3 ? Bk[2] : Re[2]); }
    P.ring(x, c, 9, Go[2]); P.c(x, c, x + 12, c - 11, 1.5, Bk[3], 0.8).c(x, c, x - 6, c + 20, 1.2, Bk[3], 0.6); P.e(x + 9, c - 8, 2.4, 2.4, Bk[3]).e(x, c, 3, 3, Go); for (let i = 0; i < 8; i++) P.e(x + Math.cos(i * T / 8 + 0.4) * 32, c + Math.sin(i * T / 8 + 0.4) * 32, 1.2, 1.2, Go[0]);
  },
  gears(P) { hjul(P, 24, 32, 17); hjul(P, 54, 56, 11, Ir); hjul(P, 188, 36, 18); hjul(P, 160, 66, 10, Or); P.c(24, 48, 24, 84, 0.8, Go[3]); P.e(24, 86, 4, 5, Go); },
  grandclock(P, x, y) {
    const b = FLOOR_Y + 12; P.p([[x - 3, y + 2], [x + 13, y - 8], [x + 29, y + 2]], Wa, 1); P.wood(x, y, 26, b - y - 4, Wa, 1, true); P.b(x - 2, y, 30, 4, Wa, 0).b(x - 2, y + 25, 30, 3, Wa, 1).b(x - 3, b - 9, 32, 9, Wa, 1); P.e(x + 13, y + 14, 9.6, 9.6, Go).e(x + 13, y + 14, 7.8, 7.8, Cr[1]); for (let i = 0; i < 12; i++) P.dot(x + 12.6 + Math.sin(i * T / 12) * 6.4, y + 13.6 - Math.cos(i * T / 12) * 6.4, Bk[2]);
    P.l(x + 12.5, y + 14, x + 12.5, y + 9, Bk[3]).l(x + 12.5, y + 14, x + 16, y + 16, Re[2]); P.b(x + 5, y + 30, 16, b - y - 42, Go, 3).r(x + 6, y + 31, 14, b - y - 44, '#2b1a1c'); const L0 = Math.min(18, b - y - 58); P.r(x + 12, y + 31, 2, L0, Go[1]).e(x + 13, y + 31 + L0, 4, 4, Go).l(x + 7, y + 32, x + 7, b - 16, '#6a5450'); P.e(x + 13, y - 8, 2.4, 2.4, Go);
  },
  roof(P) {
    for (const s of [0, 1]) { const X = (v) => (s ? RW - v : v); for (let i = 0; i < 6; i++) P.p([[X(0), i * 17], [X(Math.max(0, 74 - i * 15)), i * 17], [X(Math.max(0, 74 - (i + 1) * 15)), (i + 1) * 17], [X(0), (i + 1) * 17]], Wa, i % 2 ? 2 : 3).p([[X(0), i * 17], [X(Math.max(0, 74 - i * 15)), i * 17], [X(Math.max(0, 72 - i * 15)), i * 17 + 2], [X(0), i * 17 + 2]], Wa, 1); P.p([[X(70), 0], [X(82), 0], [X(0), 98], [X(0), 84]], Oa, 2).p([[X(70), 0], [X(73), 0], [X(0), 88], [X(0), 84]], Oa, 1); }
    P.wood(0, 0, RW, 9, Oa, 2); for (const x of [58, 150]) P.b(x, 0, 8, 12, Oa, 1).e(x + 4, 9, 1.2, 1.2, Ir);
    // spindelväv i hörnet
    for (const a of [0.15, 0.55, 0.95, 1.35]) P.l(RW - 1, 10, RW - 1 - Math.cos(a) * 30, 10 + Math.sin(a) * 30, '#b8a898'); for (const r of [10, 19, 27]) for (let i = 0; i < 3; i++) { const a = 0.15 + i * 0.4; P.l(RW - 1 - Math.cos(a) * r, 10 + Math.sin(a) * r, RW - 1 - Math.cos(a + 0.4) * r, 10 + Math.sin(a + 0.4) * r, '#b8a898'); }
  },
  boxes(P, x, y) {
    for (const [a, b, w, h] of [[6, 18, 32, 26], [44, 30, 26, 20], [0, 44, 40, 28], [42, 50, 34, 22]]) { P.b(x + a, y + b, w, h, Cl, 1).r(x + a, y + b + 1, w, 5, Cl[0]).r(x + a, y + b + 6, w, 1, Cl[3]).r(x + a + w / 2 - 2, y + b, 4, h, Cr[2]).r(x + a + w / 2 + 1, y + b, 1, h, Cr[3]); P.b(x + a + 3, y + b + 10, 10, 6, Cr, 1).r(x + a + 5, y + b + 12, 6, 1, Bk[2]); surf(x + a + 1, x + a + w - 1, y + b, 'none'); }
  },
  // ---- Julvinden (s5) ----
  garland(P, x, y) {
    for (let i = 0; i < RW; i++) { const v = y + 2 + Math.abs(Math.sin(i / 54 * Math.PI)) * 9; if (i % 2 === 0) { P.p([[i, v], [i - 3, v + 4], [i + 1, v + 3]], Le, 2).p([[i, v], [i + 4, v - 2], [i + 3, v + 2]], Le, i % 4 ? 3 : 1); } }
    for (let i = 5, k = 0; i < RW; i += 11, k++) { const v = y + 3 + Math.abs(Math.sin(i / 54 * Math.PI)) * 9; P.e(i, v + 2, 1.8, 1.8, [Re, Go, Bl][k % 3]); }
    for (let i = 0; i <= RW; i += 54) { P.e(i - 4, y + 2, 4, 3, Re).e(i + 4, y + 2, 4, 3, Re).p([[i - 1, y + 3], [i - 5, y + 12], [i - 2, y + 11]], Re, 2).p([[i + 1, y + 3], [i + 5, y + 12], [i + 2, y + 11]], Re, 3).e(i, y + 2, 1.8, 1.8, Go); }
  },
  snowwin(P, x, y, w, h) {
    ['#22305c', '#2e3e74', '#40528c', '#5a6ca4'].forEach((c, i) => P.r(x, y + Math.round(i * h / 4), w, Math.ceil(h / 4) + 1, c)); P.on(() => { P.e(x + w - 9, y + 8, 4, 4, Cr); P.e(x + 8, y + h, 20, 12, '#c8d8ec').e(x + w - 6, y + h + 1, 20, 14, '#e4eef6'); for (const [a, b] of [[7, 20], [17, 15], [w - 11, 22]]) for (let k = 0; k < 3; k++) P.p([[x + a, y + h - b - 4 + k * 4], [x + a - 3 - k, y + h - b + 2 + k * 5], [x + a + 3 + k, y + h - b + 2 + k * 5]], Le, 3).l(x + a, y + h - b - 4 + k * 4, x + a - 2 - k, y + h - b + 1 + k * 5, '#f0f6fa'); P.r(x, y + h - 5, w, 5, '#f4f8fc'); });
    karm(P, x, y, w, h); P.r(x, y + h / 2 - 3, w, 2, '#ffffff').e(x + 3, y + h - 2, 5, 3, '#ffffff').e(x + w - 3, y + h - 2, 6, 4, '#ffffff'); gardin(P, x, y, w, h); bradan(P, x, y, w, h); ctxM.season.win = { x, y, w, h: h - 6 };
  },
  hearth(P, x, y, w) {
    const h = FLOOR_Y + 8 - y; P.r(x, y, w, h, Cl[4]); for (let yy = 0, i = 0; yy < h; yy += 6, i++) for (let xx = i % 2 ? -6 : 0; xx < w; xx += 12) { const a = Math.max(0, xx), b = Math.min(w, xx + 11); if (b > a) P.b(x + a, y + yy, b - a, Math.min(5, h - yy), Cl, noise(xx, yy) < 0.3 ? 3 : 2); }
    P.p([[x + 10, y + h], [x + 10, y + 28], [x + 18, y + 19], [x + w - 18, y + 19], [x + w - 10, y + 28], [x + w - 10, y + h]], Oa, 3).p([[x + 13, y + h], [x + 13, y + 29], [x + 20, y + 22], [x + w - 20, y + 22], [x + w - 13, y + 29], [x + w - 13, y + h]], '#1f1214');
    P.e(x + w / 2, y + h - 8, 17, 9, '#4a1e18'); P.c(x + 19, y + h - 5, x + w - 19, y + h - 4, 2.6, Wa).c(x + 22, y + h - 9, x + w - 21, y + h - 7, 2.4, Wa); for (const [a, s] of [[-10, 2.6], [0, 4], [9, 3]]) flame(P, x + w / 2 + a, y + h - 11, s); sken(x + w / 2, y + h - 10, 46, '#ff9e50', 0.1);
    P.wood(x - 6, y - 4, w + 12, 6, Oa, 1).r(x - 6, y + 1, w + 12, 1, Oa[4]); for (let i = x - 4; i < x + w + 4; i += 2) { const v = y + 3 + Math.abs(Math.sin((i - x) / 22 * Math.PI)) * 5; P.p([[i, v], [i - 3, v + 3], [i + 3, v + 2]], Le, i % 4 ? 2 : 1); if ((i - x) % 11 < 2) P.e(i, v + 2, 1.4, 1.4, Re); } surf(x - 4, x + w + 4, y - 4, 'none');
  },
  xtree(P, x, y) {
    const cx = x + 28; P.b(cx - 4, FLOOR_Y - 6, 8, 12, Wa, 1); P.p([[cx - 12, FLOOR_Y + 3], [cx + 12, FLOOR_Y + 3], [cx + 9, FLOOR_Y + 16], [cx - 9, FLOOR_Y + 16]], Re, 2).r(cx - 12, FLOOR_Y + 3, 24, 3, Go[1]);
    const H = FLOOR_Y - y; for (const [a, b, m] of [[0.56, 1, 31], [0.29, 0.72, 23], [0.02, 0.44, 15]]) {
      const y0 = y + a * H, y1 = y + b * H - 3; P.p([[cx, y0], [cx + m, y1], [cx - m, y1]], Le, 3).p([[cx, y0], [cx + m * 0.25, y1], [cx - m, y1]], Le, 2).p([[cx, y0], [cx - m * 0.45, y1 - 3], [cx - m * 0.94, y1 - 2]], Le, 1);
      for (let i = -m; i < m; i += 6) P.p([[i + cx, y1 - 1], [i + cx + 7, y1 - 1], [i + cx + 3, y1 + 4]], Le, i < 0 ? 2 : 3); for (let r0 = 0; r0 < 5; r0++) for (let i = -m; i < m; i += 7) P.on(() => P.l(cx + i + r0 * 2, y0 + (y1 - y0) * (r0 + 1) / 6, cx + i + r0 * 2 - 2, y0 + (y1 - y0) * (r0 + 1) / 6 + 3, Le[i < 0 ? 0 : 2])); surf(cx - m + 5, cx + m - 5, y1, 'none'); }
    P.on(() => { for (let k = 0; k < 4; k++) for (let i = -32; i < 33; i++) { const v = y + H * (0.26 + k * 0.2) + i * 0.22 + 4 * Math.cos(i / 14); if (i % 3 === 0) P.r(cx + i, v, 2, 1, Go[1]); } }); for (let i = 0; i < 17; i++) { const t = 0.14 + rnd(i * 13 + 5) * 0.78, m = t * 27; P.e(cx + (rnd(i * 7 + 2) * 2 - 1) * m * 0.78, y + t * (H - 6), 2, 2, [Re, Go, Bl, Pi][i % 4]); }
    P.p(star(cx, y - 3, 8, 3.4), Go, 1).p(star(cx, y - 3, 4, 1.7), Go, 0); sken(cx, y - 3, 17, '#ffe9a0', 0.11);
  },
  giftpile(P, x, y) {
    for (const [a, b, w, h, q, s] of [[18, 0, 16, 23, Bl, Cr], [0, 8, 20, 15, Re, Go], [32, 10, 21, 13, Le, Re]]) { P.b(x + a, y + b, w, h, q, 2).r(x + a - 1, y + b, w + 2, 4, q[1]).r(x + a, y + b + 4, w, 1, q[4]); P.r(x + a + w / 2 - 1.5, y + b, 3, h, s[1]).r(x + a + w / 2 + 0.5, y + b, 1, h, s[3]); P.e(x + a + w / 2 - 3, y + b - 2, 3, 2, s).e(x + a + w / 2 + 3, y + b - 2, 3, 2, s); }
  },
  mirror(P, x, y) {
    const b = FLOOR_Y + 12; P.c(x + 4, y + 40, x - 1, b, 1.6, Wa).c(x + 20, y + 40, x + 25, b, 1.6, Wa); P.e(x + 12, y + 26, 14, 28, Go).e(x + 12, y + 26, 11.4, 25.4, Go[4]).e(x + 12, y + 26, 10.6, 24.6, Gl[2]); P.on(() => { P.l(x + 5, y + 26, x + 17, y + 10, '#ffffff').l(x + 5, y + 29, x + 19, y + 11, '#ffffff').l(x + 5, y + 30, x + 19, y + 12, Gl[1]).l(x + 8, y + 42, x + 20, y + 26, Gl[1]); }); P.e(x + 12, y - 3, 3.6, 3, Go);
  },
};
