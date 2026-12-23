// Huset Kvistgården i genomskärning: kvällshimlen, trädgården, taket och fasaden, och ett litet eget rum per cell.
// Rummen i huset är ritade i sin rätta storlek (1 bildpunkt = 1 bildpunkt), inte förminskade bilder av rummen.
import { rnd, mix } from './gfx.js';
import { Pix, R, INK, noise } from './kit.js';
import { plate } from './ram.js';
import { ramp, wall, floor, golvfarg } from './mobler.js';
import { star, flame } from './art.js';
import { roomAt, TAPETER, RW, RH, FLOOR_Y } from './data.js';
const { gold: Go, iron: Ir, steel: St, oak: Oa, wal: Wa, red: Re, teal: Te, leaf: Le, blue: Bl, purple: Pu, cream: Cr, white: Wh, orange: Or, black: Bk, glass: Gl, clay: Cl, pink: Pi, plum: Pl } = R;
const BOKF = [Re, Bl, Le, Go, Pu, Te, Pl, Oa, Cl];

// ---------- små saker till de små rummen ----------
const bocker = (P, x, y, w, s = 0, hog = 6) => { let a = x, i = 0; while (a < x + w - 1) { const b = noise(i, s, 1) < 0.35 ? 2 : 1, h = hog - Math.floor(noise(i, s, 2) * 3), q = BOKF[Math.floor(noise(i, s, 3) * 9)]; P.r(a, y - h, b, h, q[noise(i, s, 5) < 0.5 ? 1 : 2]).dot(a, y - h + 1, Go[1]); a += b; i++; } };
const hylla = (P, x, y, w, s = 0, tom = false) => { P.r(x, y, w, 1, Oa[1]).r(x, y + 1, w, 1, Oa[3]); if (tom) return; for (let i = 1; i < w - 3; i += 4) { const v = Math.floor(noise(i, s, 9) * 6), a = x + i; if (v === 0) P.r(a, y - 3, 2, 3, Te[1]).dot(a, y - 3, Te[0]); else if (v === 1) P.r(a, y - 4, 1, 4, Cr[0]).dot(a, y - 5, Or[1]); else if (v === 2) P.r(a, y - 2, 3, 2, Re[1]).dot(a, y - 2, Re[0]); else if (v === 3) P.r(a, y - 4, 2, 4, Bl[1]).dot(a, y - 4, Bl[0]); else if (v === 4) P.r(a, y - 3, 2, 3, Go[1]).dot(a, y - 3, Go[0]); else P.r(a, y - 3, 3, 3, Oa[2]).r(a, y - 3, 3, 1, Oa[0]); } };
function fonster(P, x, y, w, h, natt = false) {
  P.r(x - 1, y - 1, w + 2, h + 2, Oa[2]).r(x - 1, y - 1, w + 2, 1, Oa[0]); const q = natt ? ['#33407a', '#5a6cae'] : ['#b9dcee', '#e8ecd2']; P.r(x, y, w, h, q[0]).r(x, y + Math.round(h * 0.55), w, h - Math.round(h * 0.55), q[1]); if (!natt) P.r(x, y + h - 2, w, 2, Le[1]).r(x + 1, y + h - 3, 3, 1, Le[2]);
  P.r(x + (w >> 1), y, 1, h, Oa[1]).r(x, y + (h >> 1), w, 1, Oa[1]).r(x - 2, y + h + 1, w + 4, 1, Oa[1]);
  if (!natt) P.r(x - 3, y - 2, w + 6, 1, Go[1]).r(x - 3, y - 1, 2, h, Re[1]).r(x - 2, y - 1, 1, h, Re[2]).r(x + w + 1, y - 1, 2, h, Re[1]).r(x + w + 2, y - 1, 1, h, Re[2]);
}
const bord = (P, x, y, w, h) => { P.r(x + 1, y, 2, h, Wa[2]).r(x + w - 3, y, 2, h, Wa[2]).r(x, y, w, 2, Oa[1]).r(x, y + 1, w, 1, Oa[3]); };
const matta = (P, x, y, w) => { P.r(x, y, w, 3, Re[2]).r(x, y, w, 1, Re[3]).r(x, y + 2, w, 1, Re[3]); for (let i = 2; i < w - 2; i += 4) P.r(x + i, y + 1, 2, 1, Go[1]); };

function grund(P, i, w, h, stil) {
  const RUM = { ...roomAt(i), ...stil }, a = ramp(RUM.wall[0]), b = ramp(RUM.wall[2]), g = ramp(golvfarg(RUM.floor[0])), F = h - 6, K = RUM.pat;
  P.r(0, 0, w, F, a[2]);
  if (K === 'stripe') for (let x = 0; x < w; x += 6) P.r(x, 0, 3, F, a[3]).r(x + 3, 0, 1, F, a[1]);
  else if (K === 'damask' || K === 'flower') for (let y = 2, r = 0; y < F; y += 5, r++) for (let x = r % 2 ? 1 : 4; x < w; x += 7) P.r(x, y, 1, 3, a[K === 'flower' ? 1 : 3]).r(x - 1, y + 1, 3, 1, a[K === 'flower' ? 1 : 3]);
  else if (K === 'tile') for (let y = 0; y < F; y += 5) { P.r(0, y, w, 1, a[3]); for (let x = (y / 5) % 2 ? 3 : 0; x < w; x += 6) P.r(x, y, 1, 5, a[3]).dot(x + 1, y + 1, a[0]); }
  else if (K === 'plank') for (let y = 0, r = 0; y < F; y += 5, r++) { P.r(0, y, w, 1, a[1]).r(0, y + 4, w, 1, a[4]); for (let x = r % 2 ? 9 : 22; x < w; x += 27) P.r(x, y, 1, 5, a[4]); }
  else if (K === 'dots') for (let y = 2, r = 0; y < F; y += 5, r++) for (let x = r % 2 ? 2 : 6; x < w; x += 8) P.r(x, y, 2, 2, [Re[1], Te[1], Wh[0]][(x + r) % 3]);
  else if (K === 'stars') { P.r(0, 0, w, 8, a[3]); for (let k = 0; k < 22; k++) P.dot(rnd(k * 3 + 1) * w, rnd(k * 7 + 5) * (F - 4), k % 3 ? '#8a92c0' : '#fff0c8'); }
  if (K === 'glass') {
    ['#def2f0', '#c4e4e4', '#a4d0c4', '#8cba98'].forEach((c, k) => P.r(0, Math.round(k * F / 4), w, F, c)); for (let x = 2; x < w; x += 9) P.e(x, F - 2, 6, 5 + noise(x, 1) * 5, '#7cab82');
    for (let x = 0; x < w; x += 11) P.r(x, 0, 1, F, Wh[0]).r(x + 1, 0, 1, F, '#7ca094'); P.r(0, 9, w, 1, Wh[0]).r(0, 20, w, 1, Wh[0]); P.r(0, F - 5, w, 5, b[2]).r(0, F - 5, w, 1, b[0]);
  } else { P.r(0, F - 7, w, 7, b[2]).r(0, F - 7, w, 1, b[0]).r(0, F - 1, w, 1, b[4]); for (let x = 2; x < w; x += 9) P.r(x, F - 5, 7, 3, b[3]).r(x, F - 5, 7, 1, b[4]); }
  P.r(0, F, w, 6, g[2]).r(0, F, w, 1, g[4]).r(0, F + 3, w, 1, g[3]); for (let x = 7; x < w; x += 19) P.r(x, F + 1, 1, 2, g[3]).r(x + 9, F + 4, 1, 2, g[3]);
  for (let x = 1; x < w; x += 5) P.r(x, F + 1 + (noise(x, i) < 0.5 ? 0 : 3), 3, 1, g[1]);
}
// möblerna: L(f) ritar ett lager med kontur. B = golvlinjen där möblerna står
const RUMMEN = [
  (L, w, h, B) => {   // farstun
    L((P) => fonster(P, 5, 5, 11, 11)); L((P) => { const x = Math.round(w * 0.48); P.e(x, 9, 4, 5, Go).e(x, 9, 2.6, 3.6, '#4e6a66').e(x, 9.5, 1.6, 2, Cr).e(x, 7.5, 2, 1.2, Wh).r(x - 1.5, 11, 3, 1.4, Pu[1]); });
    L((P) => { const x = w - 14; P.r(x, 5, 1, B - 5, Wa[1]).r(x - 3, B - 1, 7, 1, Wa[2]).r(x - 4, 6, 9, 1, Wa[1]); P.p([[x - 4, 7], [x - 1, 7], [x, 10], [x, 19], [x - 6, 19], [x - 6, 10]], Bl, 2).r(x - 5, 8, 1, 11, Bl[1]).dot(x - 2, 11, Go[1]).dot(x - 2, 14, Go[1]); P.r(x + 3, 7, 2, 9, Re[1]).r(x + 3, 9, 2, 1, Cr[0]).r(x + 3, 13, 2, 1, Cr[0]); });
    L((P) => { P.r(3, B - 11, 20, 2, Oa[1]).r(4, B - 9, 1, 4, Oa[2]).r(9, B - 9, 1, 4, Oa[2]).r(14, B - 9, 1, 4, Oa[2]).r(20, B - 9, 1, 4, Oa[2]).r(3, B - 5, 20, 2, Oa[1]).r(4, B - 3, 2, 3, Wa[2]).r(20, B - 3, 2, 3, Wa[2]); });
    L((P) => { P.b(w - 8, B - 9, 6, 9, Te, 1).r(w - 8, B - 9, 6, 1, Go[1]).l(w - 7, B - 14, w - 7, B - 10, Oa[1]).l(w - 4, B - 16, w - 4, B - 10, Re[1]); });
  },
  (L, w, h, B) => {   // biblioteket
    const bw = Math.floor(w * 0.36); for (const x of [2, w - bw - 2]) L((P) => { P.r(x, 2, bw, B - 2, Wa[1]).r(x, 2, bw, 1, Wa[0]).r(x + 1, 4, bw - 2, B - 6, '#33201f'); const n = Math.floor((B - 5) / 8), s = (B - 5) / n; for (let k = 1; k <= n; k++) { const y = Math.round(4 + k * s) - 1; bocker(P, x + 2, y, bw - 4, k * 7 + x, 6); P.r(x + 1, y, bw - 2, 1, Oa[1]); } });
    const m = w >> 1; L((P) => { P.r(m, 0, 1, 6, Go[3]).p([[m - 2, 6], [m + 3, 6], [m + 5, 11], [m - 4, 11]], ['#fff2c0', '#ffdf94', '#f0b85c'], 1).r(m - 1, 11, 3, 1, '#fffbe0'); });
    L((P) => { bord(P, m - 8, B - 7, 17, 7); P.r(m - 5, B - 9, 5, 2, Re[1]).r(m + 2, B - 11, 1, 4, Cr[0]).dot(m + 2, B - 12, Or[1]); });
  },
  (L, w, h, B) => {   // köket
    L((P) => { P.r(13, 0, 4, B - 16, St[1]).r(13, 0, 1, B - 16, St[0]).r(3, B - 16, 18, 14, St[2]).r(2, B - 17, 20, 2, St[1]).r(4, B - 2, 2, 2, Bk[2]).r(18, B - 2, 2, 2, Bk[2]).b(5, B - 11, 9, 7, Go, 3).r(6, B - 10, 7, 5, '#3a1c18').r(16, B - 12, 4, 3, St[1]).r(16, B - 7, 4, 3, St[1]); flame(P, 9.5, B - 7, 0.9); P.e(6.5, B - 19, 2.4, 2, Te).dot(9, B - 20, Te[1]); });
    L((P) => fonster(P, Math.round(w * 0.5) - 1, 5, 10, 10)); L((P) => hylla(P, w - 14, 9, 13, 2));
    L((P) => { const x = w - 19; P.r(x, B - 14, 17, 14, Le[2]).r(x, B - 14, 1, 14, Le[1]).b(x + 2, B - 11, 6, 9, Le, 1).b(x + 9, B - 11, 6, 9, Le, 1).dot(x + 7, B - 7, Go[1]).dot(x + 9, B - 7, Go[1]).r(x - 1, B - 15, 19, 2, Oa[1]); P.r(x + 3, B - 18, 2, 3, Cr[0]).r(x + 7, B - 19, 3, 4, Gl[2]).r(x + 7, B - 17, 3, 2, Re[1]).r(x + 12, B - 17, 4, 2, Wh[1]); });
  },
  (L, w, h, B) => {   // verkstaden
    const pw = Math.round(w * 0.56); L((P) => { P.b(3, 3, pw, 14, Oa, 1); for (let y = 6; y < 16; y += 3) for (let x = 6; x < pw; x += 3) P.dot(x, y, Oa[3]); P.r(6, 5, 1, 9, Oa[3]).r(5, 5, 3, 2, Ir[1]).p([[11, 5], [14, 5], [12, 14], [11, 14]], Ir, 1).r(17, 6, 1, 8, Re[1]).r(16, 5, 3, 2, Ir[0]).r(22, 5, 4, 4, Go[1]).r(23, 6, 2, 2, Oa[3]); if (pw > 32) P.r(28, 5, 2, 9, Bl[1]); });
    L((P) => fonster(P, w - 15, 5, 9, 10));
    L((P) => { bord(P, 3, B - 11, w - 24, 11); P.r(5, B - 4, w - 28, 1, Oa[2]).r(8, B - 7, 4, 3, Re[1]).r(8, B - 7, 4, 1, Re[0]).b(w - 30, B - 15, 6, 4, St, 1).r(7, B - 14, 4, 3, Te[1]).r(14, B - 13, 5, 2, Go[1]); });
    L((P) => { P.r(w - 17, B - 9, 13, 9, Oa[2]).r(w - 17, B - 9, 13, 2, Oa[1]).r(w - 17, B - 5, 13, 1, Oa[4]).r(w - 17, B - 9, 2, 9, Oa[1]).r(w - 6, B - 9, 2, 9, Oa[3]); });
  },
  (L, w, h, B) => {   // växthuset
    L((P) => { for (let x = 2, k = 0; x < w; x += 8, k++) { const n = 4 + (k * 5) % 4 * 2; P.l(x + 2, 0, x + 2, n, Le[3]); for (let y = 0; y < n; y += 3) P.r(x, y, 2, 2, Le[1]).r(x + 3, y + 1, 2, 2, Le[2]); if (k % 3 === 1) P.r(x + 1, n, 3, 2, Pi[1]); } });
    L((P) => hylla(P, 4, 18, Math.round(w * 0.36), 4)); L((P) => hylla(P, w - 5 - Math.round(w * 0.36), 16, Math.round(w * 0.36), 7));
    L((P) => { for (let k = 0; k < 4; k++) { const x = 4 + k * 9, q = [Le, Pi, Le, Go][k]; P.p([[x, B - 5], [x + 7, B - 5], [x + 6, B], [x + 1, B]], Cl, 2).r(x - 0.4, B - 6, 8, 2, Cl[1]); if (k % 2 === 0) P.p([[x + 3, B - 6], [x - 1, B - 12], [x + 2, B - 11]], Le, 1).p([[x + 3, B - 6], [x + 3, B - 15], [x + 5, B - 13]], Le, 2).p([[x + 4, B - 6], [x + 8, B - 11], [x + 6, B - 12]], Le, 1); else P.l(x + 3, B - 7, x + 3, B - 12, Le[3]).e(x + 3.5, B - 12, 2.4, 2.4, q).dot(x + 3, B - 12, Cr[0]); } });
    L((P) => { const x = w - 13; P.r(x, B - 1, 10, 1, Go[1]); for (let a = 0; a < 10; a += 2) P.r(x + a, B - 10 + Math.abs(a - 4) * 0.5, 1, 9, Go[1]); P.r(x + 1, B - 11, 8, 1, Go[2]).r(x + 4, B - 13, 1, 2, Go[1]).e(x + 5, B - 4, 1.6, 1.6, Bl); });
  },
  (L, w, h, B) => {   // musikrummet
    L((P) => fonster(P, w - 15, 4, 10, 12)); L((P) => { P.b(5, 4, 13, 9, Go, 1).r(7, 6, 9, 5, '#a8cfe4').r(7, 9, 9, 2, Le[1]).p([[10, 10], [12, 7], [15, 10]], Bl, 2); });
    L((P) => { P.r(3, B - 17, 28, 17, Bk[2]).r(2, B - 18, 30, 2, Bk[1]).r(2, B - 18, 30, 1, Bk[0]).r(12, B - 16, 9, 5, Cr[0]).r(13, B - 14, 7, 1, Cr[3]).r(2, B - 10, 30, 1, Bk[1]).r(3, B - 9, 28, 3, Wh[0]); for (let x = 5; x < 30; x += 3) P.r(x, B - 9, 1, 2, Bk[3]); P.r(2, B - 6, 30, 1, Bk[1]).r(7, B - 4, 19, 2, Bk[3]).dot(15, B - 2, Go[1]).dot(18, B - 2, Go[1]); });
    L((P) => { const x = w - 14; P.p([[x + 3, B - 10], [x + 5, B - 11], [x + 11, B - 20], [x + 1, B - 19]], Go, 1).e(x + 6, B - 19.5, 6, 2.6, Go).e(x + 6, B - 19.5, 4, 1.4, '#5c3014').r(x, B - 10, 11, 2, Wa[0]).r(x + 1, B - 8, 9, 5, Wa[1]).r(x + 4, B - 6, 3, 1, Go[1]).r(x + 1, B - 3, 1, 3, Wa[2]).r(x + 9, B - 3, 1, 3, Wa[2]); });
  },
  (L, w, h, B) => {   // sovrummet
    L((P) => fonster(P, Math.round(w * 0.42), 4, 10, 11));
    L((P) => { const b = Math.round(w * 0.6); P.r(2, B - 17, 2, 17, Wa[1]).e(3, B - 18, 1.6, 1.6, Go).r(b, B - 11, 2, 11, Wa[1]).e(b + 1, B - 12, 1.6, 1.6, Go).r(4, B - 4, b - 4, 3, Wa[1]).r(4, B - 9, b - 4, 5, Cr[1]).r(4, B - 12, 8, 4, Wh[0]).r(4, B - 9, 8, 1, Wh[2]); for (let x = 13, k = 0; x < b; x += 4, k++) for (let y = 0; y < 2; y++) P.r(x, B - 11 + y * 4, Math.min(4, b - x), 4, [Re, Go, Bl, Te, Pi][(k + y * 2) % 5][1]); P.r(12, B - 11, 1, 8, Cr[0]); });
    L((P) => { const x = w - 17; P.r(x, 4, 14, B - 4, Wa[1]).r(x - 1, 3, 16, 2, Wa[0]).b(x + 1, 6, 5.6, B - 14, Wa, 2).b(x + 7, 6, 5.6, B - 14, Wa, 2).dot(x + 6, 15, Go[1]).dot(x + 8, 15, Go[1]).r(x + 1, B - 6, 12, 4, Wa[2]).dot(x + 6, B - 4, Go[1]).dot(x + 7, B - 4, Go[1]); });
  },
  (L, w, h, B) => {   // observatoriet
    L((P) => { P.b(4, 4, 18, 11, Cr, 2).r(5, 5, 16, 9, '#33407a').l(7, 11, 10, 8, '#8a96cc').l(10, 8, 14, 9, '#8a96cc').l(14, 9, 18, 7, '#8a96cc'); for (const [a, b] of [[7, 11], [10, 8], [14, 9], [18, 7]]) P.dot(a, b, '#fff0b0'); });
    L((P) => { const x = Math.round(w * 0.58); P.e(x, 9, 6.6, 6.6, Oa).e(x, 9, 5, 5, '#4a5a9c').e(x + 1.6, 7.6, 2, 2, Cr[0]).r(x, 4, 1, 10, Oa[1]).r(x - 5, 9, 10, 1, Oa[1]); });
    L((P) => { P.r(3, B - 11, 24, 11, Wa[1]).r(5, B - 9, 11, 9, '#2b1a1a').r(2, B - 12, 26, 2, Oa[1]); for (let k = 0; k < 3; k++) P.r(18, B - 9 + k * 3, 8, 2, Wa[2]).r(21, B - 9 + k * 3, 2, 1, Go[1]); P.r(6, B - 15, 5, 3, Cr[0]).r(14, B - 17, 1, 5, Go[1]).r(13, B - 18, 3, 2, Te[1]); });
    L((P) => { const x = w - 16; P.c(x + 4, B - 12, x + 1, B, 0.8, Wa).c(x + 4, B - 12, x + 8, B, 0.8, Wa).c(x + 4, B - 12, x + 4, B, 0.7, Wa).c(x - 2, B - 8, x + 3, B - 13, 1.1, Go).c(x + 2, B - 12, x + 8, B - 18, 2, Te).c(x + 7, B - 17, x + 12, B - 22, 2.8, Te).c(x + 11.5, B - 21.5, x + 12.6, B - 22.6, 3.2, Go); });
  },
  (L, w, h, B) => {   // syrummet
    L((P) => fonster(P, 6, 5, 11, 12)); L((P) => { const x = Math.round(w * 0.34), b = w - x - 5; P.r(x, 3, b, 17, Wa[1]).r(x + 1, 4, b - 2, 15, '#33201f'); const q = [Re, Te, Go, Pu, Le, Bl, Pi, Cl]; for (let r = 0; r < 2; r++) { for (let a = x + 2, k = 0; a < x + b - 4; a += 4, k++) { const c = q[(k * 3 + r * 5) % 8]; P.r(a, 5 + r * 8, 3, 6, c[1]).r(a + 2, 5 + r * 8, 1, 6, c[2]).r(a, 5 + r * 8, 3, 1, c[0]); } P.r(x + 1, 11 + r * 8, b - 2, 1, Oa[1]); } });
    L((P) => { bord(P, 5, B - 9, 28, 9); P.ring(19, B - 4, 3, St[1]).r(11, B - 11, 14, 2, Wa[1]).r(21, B - 16, 3, 5, Bk[2]).r(11, B - 17, 13, 2, Bk[1]).r(11, B - 15, 2, 3, Bk[2]).dot(12, B - 12, Ir[0]).r(25, B - 16, 2, 3, Ir[1]).r(15, B - 16, 5, 1, Go[1]).r(17, B - 19, 2, 2, Re[1]); });
    L((P) => { const x = Math.round(w * 0.56); P.p([[x, B - 6], [x + 13, B - 6], [x + 11, B], [x + 2, B]], Oa, 1).r(x, B - 3, 13, 1, Oa[3]).e(x + 3, B - 7, 2.2, 2.2, Re).e(x + 7, B - 7.4, 2.4, 2.4, Te).e(x + 11, B - 7, 2, 2, Go); });
    L((P) => { const x = w - 11; P.r(x + 3, B - 5, 1, 5, Wa[1]).r(x + 1, B - 1, 5, 1, Wa[1]).p([[x + 1, B - 20], [x + 6, B - 20], [x + 7, B - 17], [x + 5, B - 13], [x + 9, B - 4], [x - 2, B - 4], [x + 2, B - 13], [x, B - 17]], Pl, 1).r(x + 2, B - 13, 3, 1, Go[1]).r(x + 5, B - 12, 2, 8, Pl[2]).r(x + 3, B - 22, 2, 2, Oa[1]).r(x - 2, B - 4, 11, 1, Cr[0]); });
  },
  (L, w, h, B) => {   // leksaksrummet
    const b = Math.round(w * 0.5); L((P) => { P.r(3, 3, b, B - 3, Te[1]).r(3, 3, b, 1, Te[0]).r(5, 5, b - 4, B - 7, Cr[1]); const n = Math.floor((B - 6) / 8), s = (B - 6) / n; for (let k = 1; k <= n; k++) { const y = Math.round(5 + k * s) - 1; for (let a = 7, j = 0; a < b - 1; a += 6, j++) { const v = (j * 2 + k * 3) % 5; if (v === 0) P.b(a, y - 4, 4, 4, Re, 1).dot(a + 1, y - 3, Cr[0]); else if (v === 1) P.e(a + 2, y - 2.2, 2.2, 2.2, Bl).r(a, y - 3, 4, 1, Cr[0]); else if (v === 2) P.r(a, y - 3, 3, 3, Re[1]).r(a, y - 5, 3, 2, '#f6caa4').r(a, y - 7, 3, 2, Bk[2]); else if (v === 3) P.b(a, y - 4, 4, 4, Go, 1); else P.e(a + 2, y - 2.4, 2, 2.4, Le); } P.r(5, y, b - 4, 1, Te[1]).r(5, y + 1, b - 4, 1, Te[3]); } });
    L((P) => fonster(P, w - 18, 5, 11, 11));
    L((P) => { const x = w - 26; for (let k = 0; k < 20; k++) P.r(x + k, B - 2 - Math.pow(Math.abs(k - 9.5) / 9.5, 2) * 3, 1, 2, Re[1]); P.c(x + 6, B - 8, x + 5, B - 3, 0.9, Cr).c(x + 13, B - 8, x + 14, B - 3, 0.9, Cr).c(x + 6, B - 9, x + 13, B - 9, 2.6, Cr).c(x + 13, B - 10, x + 15, B - 15, 1.8, Cr).c(x + 15, B - 15.6, x + 18, B - 14, 1.5, Cr).c(x + 3, B - 10, x + 1.6, B - 5, 1, Or).c(x + 13, B - 17, x + 11.6, B - 11, 1.1, Or).dot(x + 16, B - 16, INK).r(x + 7, B - 12, 5, 3, Bl[1]).r(x + 7, B - 12, 5, 1, Go[1]); });
  },
  (L, w, h, B) => {   // klockloftet
    const m = Math.round(w * 0.46), r = Math.min(11, Math.floor((B - 9) / 2)); L((P) => { hj(P, m - r - 9, 9, 6.6, Go); hj(P, m + r + 9, 8, 5.6, Or); hj(P, m + r + 17, 15, 4.6, St); });
    L((P) => { P.e(m, r + 2, r, r, Go).e(m, r + 2, r - 2, r - 2, Cr[1]); for (let k = 0; k < 12; k++) P.dot(m + Math.sin(k * Math.PI / 6) * (r - 3.4), r + 2 - Math.cos(k * Math.PI / 6) * (r - 3.4), k % 3 ? Bk[2] : Re[2]); P.l(m, r + 2, m + 3, r - 2, Bk[3]).l(m, r + 2, m - 1, r + 7, Bk[3]).r(m - 1, r + 1, 2, 2, Go[2]); });
    L((P) => { P.p([[4, B - 21], [9, B - 25], [14, B - 21]], Wa, 1).r(4, B - 21, 10, 21, Wa[1]).r(3, B - 2, 12, 2, Wa[0]).r(3, B - 21, 12, 1, Wa[0]).e(9, B - 16.6, 3.4, 3.4, Cr[0]).l(9, B - 17, 9, B - 19, Bk[3]).l(9, B - 17, 10, B - 16, Bk[3]).r(6, B - 11, 6, 8, '#2b1a1c').r(9, B - 11, 1, 5, Go[1]).e(9, B - 5.6, 1.6, 1.6, Go); });
    L((P) => { const x = w - 33; bord(P, x, B - 9, 29, 9); P.e(x + 6, B - 11.4, 2.4, 2.4, Go).dot(x + 5.6, B - 12, Oa[4]).r(x + 12, B - 13, 4, 4, Re[1]).r(x + 12, B - 13, 4, 1, Re[0]).r(x + 20, B - 12, 5, 3, St[1]); });
  },
  (L, w, h, B) => {   // vinden
    L((P) => { for (const s of [0, 1]) { const X = (v) => (s ? w - v : v); P.p([[X(0), 0], [X(15), 0], [X(0), 17]], Wa, 3).p([[X(12), 0], [X(16), 0], [X(0), 18], [X(0), 14]], Oa, 2); } P.r(0, 0, w, 2, Oa[2]).r(0, 0, w, 1, Oa[1]); });
    L((P) => { const m = w >> 1; P.e(m, 8.5, 5.4, 5.4, Oa).e(m, 8.5, 4, 4, '#4a5a9c').dot(m + 1, 6, '#fff6d8').dot(m - 2, 9, '#fff6d8').r(m - 0.5, 4, 1, 9, Oa[1]).r(m - 4, 8, 8, 1, Oa[1]); });
    L((P) => { for (const [x, y, a, b] of [[5, B - 9, 12, 9], [18, B - 7, 9, 7], [8, B - 15, 9, 6]]) P.b(x, y, a, b, Cl, 1).r(x, y + 2, a, 1, Cl[3]).r(x + (a >> 1), y, 2, b, Cr[2]); });
    L((P) => { const x = w - 33; P.b(x, B - 9, 18, 9, Wa, 1).r(x - 1, B - 11, 20, 3, Wa[0]).r(x + 3, B - 11, 2, 11, Oa[1]).r(x + 13, B - 11, 2, 11, Oa[1]).r(x + 8, B - 8, 3, 3, Go[1]); });
    L((P) => { P.e(w - 9, B - 8, 4, 7.6, Go).e(w - 9, B - 8, 2.8, 6.2, Gl[1]).l(w - 11, B - 7, w - 8, B - 12, '#ffffff').r(w - 13, B - 1, 9, 1, Wa[1]); });
  },
];
function hj(P, x, y, r, q) { const n = 8; for (let i = 0; i < n; i++) { const a = i * Math.PI / 4; P.c(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, 1, q); } P.e(x, y, r - 1.4, r - 1.4, q).e(x, y, r * 0.42, r * 0.42, q[4]).e(x, y, 1, 1, q[1]); }

const klistra = (P, L) => { for (let i = 0; i < P.d.length; i++) if (L.d[i]) P.d[i] = L.d[i]; };
// ett öppet rum. md = klarade lägen (0–5): dammet och spindelväven försvinner steg för steg
// tapet och golv = köpta (data.js TAPETER), '' = det gamla
export const minirum = (i, w, h, md, tapet = '', golv = '') => plate(`mini${i}-${Math.min(4, md)}-${tapet}-${golv}`, w, h, (P) => {
  const T = TAPETER[tapet], F = TAPETER[golv]; grund(P, i, w, h, { ...(T && { wall: T.wall, pat: T.pat }), ...(F && { floor: F.floor }) }); const B = h - 2;
  RUMMEN[i]((f) => { const L = new Pix(w, h); f(L); L.outline(); klistra(P, L); }, w, h, B);
  if (i !== 11) matta(P, Math.round(w * 0.3), h - 3, Math.round(w * 0.42));
  P.sh(0, 0, w, 2, 0.72).sh(0, 2, 2, h, 0.82).sh(w - 2, 2, 2, h, 0.82);
  if (md < 4) {   // damm: en grå hinna i platta steg, väv i hörnen och dammtussar på golvet
    const f = [0.5, 0.34, 0.2, 0.1][md], g = [138, 122, 112];
    for (let k = 0; k < P.d.length; k++) { const v = P.d[k]; let ut = 0xff000000; for (let s = 0; s < 3; s++) ut |= Math.round(((v >> (s * 8)) & 255) * (1 - f) + g[s] * f) << (s * 8); P.d[k] = ut >>> 0; }
    if (md < 2) for (const s of md ? [1] : [0, 1]) { const X = (x) => (s ? w - 1 - x : x), q = '#cfc4b8'; P.l(X(0), 0, X(11), 5, q).l(X(0), 0, X(5), 10, q).l(X(0), 0, X(9), 9, q); for (const r of [5, 9]) P.l(X(r), r * 0.45, X(r * 0.8), r * 0.8, q).l(X(r * 0.8), r * 0.8, X(r * 0.45), r, q); }
    if (md < 3) for (let k = 0; k < 4 - md; k++) P.e(5 + rnd(i * 9 + k) * (w - 10), h - 2, 2.6, 1.4, '#c0b2a4');
  }
});
// provbiten i tapetrutan: 19 × 19 bildpunkter ur den riktiga väggen (tapet och panel) eller golvet
export const tapetprov = (rum, golv, id) => plate(`prov${id}-${golv ? 1 : 0}`, 19, 19, (P) => {
  const L = new Pix(RW, RH); (golv ? floor : wall)(L, rum); const x0 = golv ? 56 : 40, y0 = golv ? FLOOR_Y + 21 : FLOOR_Y - 38;
  for (let y = 0; y < 19; y++) for (let x = 0; x < 19; x++) P.d[y * 19 + x] = L.d[(y0 + y) * RW + x0 + x];
});
// en dörr med fyra speglar. nasta = den som går att öppna härnäst
export const dorr = (nasta) => plate('dorr' + (nasta ? 1 : 0), 18, 27, (P) => {
  const q = nasta ? Oa : ['#7a5644', '#5c3f34', '#4a322b', '#392623', '#281a1b']; P.b(0, 0, 18, 27, q, 1); for (const [x, y, h] of [[2, 3, 8], [10, 3, 8], [2, 13, 11], [10, 13, 11]]) P.b(x, y, 6, h, q, 3).r(x + 1, y + 1, 4, h - 2, q[2]); P.e(15.6, 14, 1.4, 1.4, Go); kant(P, q[4]);
});
function kant(P, c) { P.r(0, 0, P.w, 1, c).r(0, P.h - 1, P.w, 1, c).r(0, 0, 1, P.h, c).r(P.w - 1, 0, 1, P.h, c); }
// ett låst rum: en mörk korridorvägg med karmen runt dörren
export const lastrum = (w, h, nasta) => plate('last' + (nasta ? 1 : 0), w, h, (P) => {
  const a = nasta ? ['#7a5a4e', '#62463e', '#513833', '#3f2b2a', '#2c1d1f'] : ['#5a4540', '#483531', '#3a2a29', '#2e2022', '#22171a'];
  P.r(0, 0, w, h, a[2]); for (let x = 0; x < w; x += 8) P.r(x, 0, 4, h, a[3]); P.r(0, h - 11, w, 11, a[3]).r(0, h - 11, w, 1, a[1]).r(0, h - 3, w, 3, a[4]); for (let x = 2; x < w; x += 10) P.r(x, h - 9, 8, 5, a[2]).r(x, h - 9, 8, 1, a[4]);
  const x = Math.round(w / 2 - 9); P.r(x - 3, h - 30, 24, 30, a[1]).r(x - 3, h - 30, 24, 1, a[0]).r(x - 1, h - 28, 20, 28, INK); P.sh(0, 0, w, 3, 0.7);
  if (nasta) P.r(x, h - 1, 18, 1, Go[1]);
});

// ---------- kvällen runt huset ----------
// allt som står stilla: himlen, månen, kullarna, marken, huset. o: { W, H, topp, hx, hy, hw, gy, ch, slut }
export const kvallen = (o) => plate('kvall' + Object.values(o).join(','), o.W, o.H, (P) => {
  const { W, H, topp, hx, hy, hw, gy, ch, slut, skylt } = o, m = Math.round(W / 2);
  const sky = ['#2c2647', '#382c52', '#48345c', '#5c3f63', '#744c66', '#905c64', '#ae6f60', '#ca8660', '#e0a068', '#eebb7c'], band = (gy - 6) / sky.length;
  sky.forEach((c, i) => { const y = Math.round(i * band); P.r(0, y, W, gy - y, c); if (i) for (let k = 0; k < 5; k++) { const x = noise(i, k, 11) * W, l = 18 + noise(i, k, 12) * 46; P.r(x - l / 2, y - 1, l, 1, c).r(x - l / 4, y - 2, l / 2, 1, c); } });
  for (let i = 0; i < 46; i++) { const x = rnd(i * 7 + 2) * W, y = rnd(i * 3 + 1) * (gy * 0.5), s = i % 9; P.dot(x, y, s < 5 ? '#a996b4' : '#fff0cc'); if (s === 8) P.dot(x - 1, y, '#c9b2b8').dot(x + 1, y, '#c9b2b8').dot(x, y - 1, '#c9b2b8').dot(x, y + 1, '#c9b2b8'); }
  if (topp < hy - 30) { const x = W - (skylt ? 22 : 30), y = hy + (skylt ? 4 : -30); P.e(x, y, 13, 13, '#7d5468').e(x, y, 10, 10, ['#fffbe6', '#fff0c4', '#f4dca4', '#dcb886', '#c09a78']).e(x - 3, y + 2, 2, 1.6, '#e4c48e').e(x + 3, y - 3, 1.6, 1.4, '#e4c48e').e(x + 3, y + 4, 1.2, 1, '#e4c48e'); }
  for (const [x, y, l, c] of [[W * 0.2, hy - 6, 34, '#8c5a68'], [W * 0.86, hy + 6, 30, '#a4685f'], [W * 0.06, hy + 32, 26, '#c07e64']]) P.e(x, y, l / 2, 3, c).e(x - l * 0.2, y - 2, l * 0.22, 3, c).e(x + l * 0.16, y - 2.6, l * 0.2, 3.4, c);
  // kullar och granar vid horisonten
  for (const [c, d, a, s] of [['#8a5a5c', 34, 9, 0.021], ['#5e4650', 22, 7, 0.034], ['#3f3a3e', 11, 5, 0.05]]) for (let x = 0; x < W; x++) { const y = gy - d - Math.sin(x * s + d) * a - Math.sin(x * s * 2.3) * a * 0.4; P.r(x, y, 1, gy - y, c); }
  for (let i = 0; i < 16; i++) { const x = (i % 2 ? 0 : W) + (i % 2 ? 1 : -1) * rnd(i * 5) * 26, h = 13 + rnd(i * 9) * 16, y = gy - 2; for (let k = 0; k < 4; k++) P.p([[x, y - h + k * h * 0.2], [x + 2 + k * 1.3, y - h + (k + 1.6) * h * 0.24], [x - 2 - k * 1.3, y - h + (k + 1.6) * h * 0.24]], i % 3 ? '#34383a' : '#2c3033'); }
  // gräset: platta band, tuvor och en gång av stenplattor
  const G = ['#6c8c48', '#567640', '#456238', '#364e32', '#2a3b2b', '#21291f'], n = H - gy; G.forEach((c, i) => { const y = gy + [0, 3, 10, 24, 44, 72][i]; if (y < H) P.r(0, y, W, H - y, c); });
  for (let i = 0; i < 110; i++) { const x = rnd(i * 11 + 3) * W, y = gy + 3 + rnd(i * 13 + 1) * Math.min(n, slut - gy + 30), g = G[Math.min(4, y < gy + 10 ? 0 : y < gy + 24 ? 1 : 2)]; P.r(x, y - 2, 1, 2, g).r(x + 2, y - 1, 1, 1, g).dot(x + 1, y, g); if (i % 13 === 0) P.dot(x, y - 3, i % 2 ? '#fff0cc' : '#e8a0a0'); }
  for (let y = gy; y < Math.max(slut, gy + 16) + 6; y++) { const u = (y - gy) / 22, b = 15 + u * 26; P.r(m - b / 2, y, b, 1, '#6e5844'); }
  for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) { const y = gy + 1 + r * 4.4, b = 15 + (y - gy) / 22 * 26, s = b / 3; P.b(m - b / 2 + k * s + (r % 2 ? 1 : 0), y, s - 1.4, 3.4, ['#d8bc98', '#b89a7c', '#98805f', '#7c654c', '#5c4a3a'], noise(r, k) < 0.4 ? 2 : 1); }
  // ---- huset ----
  const y1 = hy + 50, y2 = y1 + 3 * (ch + 4);
  // skorstenen
  const sx = Math.round(m + hw * 0.18); P.b(sx, hy - 8, 13, 26, Cl, 3); for (let y = hy - 6, r = 0; y < hy + 18; y += 4, r++) for (let x = r % 2 ? -3 : 0; x < 13; x += 6) P.on(() => P.b(sx + Math.max(0, x), y, Math.min(5, x + 5, 13 - x), 3, Cl, 2)); P.b(sx - 2, hy - 11, 17, 4, Cl, 1).r(sx - 2, hy - 8, 17, 1, Cl[4]);
  // taket: rader av tegelpannor
  const tb = (k) => hw * (0.36 + k / 46 * 0.68), T = Re, Tr = ['#d8745c', '#b04c44', '#8c3738', '#6c2833', '#4c1f2a'];
  P.p([[m - tb(0) / 2 - 1, hy + 3], [m + tb(0) / 2 + 1, hy + 3], [m + tb(47) / 2 + 2, hy + 51], [m - tb(47) / 2 - 2, hy + 51]], Tr, 4);
  for (let r = 0; r < 9; r++) { const y = hy + 5 + r * 5, b = tb(y - hy - 4); for (let x = Math.floor(-b / 2 / 6) * 6 + (r % 2 ? 3 : 0); x < b / 2; x += 6) { const a = Math.max(-b / 2, x), e = Math.min(b / 2, x + 5.4); if (e - a < 1.5) continue; const t = noise(r, x, 6) < 0.25 ? 1 : 2; P.r(m + a, y, e - a, 4, Tr[t]).r(m + a, y, e - a, 1, Tr[t - 1]).r(m + a, y + 3, e - a, 1, Tr[3]).dot(m + a, y + 3, Tr[4]); } }
  P.b(m - tb(0) / 2 - 2, hy + 1, tb(0) + 4, 4, T, 2).r(m - tb(0) / 2 - 2, hy + 4, tb(0) + 4, 1, Tr[4]); P.b(m - tb(47) / 2 - 3, hy + 48, tb(47) + 6, 4, Oa, 2).r(m - tb(47) / 2 - 3, hy + 51, tb(47) + 6, 1, Wa[4]);
  // gaveln runt vinden
  const gw = 39; P.p([[m, hy - 6], [m + gw + 5, hy + 14], [m + gw, hy + 14], [m + gw, hy + 49], [m - gw, hy + 49], [m - gw, hy + 14], [m - gw - 5, hy + 14]], Wa, 2);
  P.on(() => { for (let y = hy - 2; y < hy + 49; y += 5) P.r(m - gw, y, gw * 2, 1, Wa[3]).r(m - gw, y + 1, gw * 2, 1, Wa[1]); }); for (const s of [-1, 1]) { P.p([[m, hy - 9], [m, hy - 4], [m + s * (gw + 6), hy + 17], [m + s * (gw + 8), hy + 12]], Oa, s < 0 ? 1 : 2); P.l(m, hy - 9, m + s * (gw + 7), hy + 12, s < 0 ? Oa[0] : Oa[1]).l(m, hy - 4, m + s * (gw + 6), hy + 16, Oa[4]); }
  P.r(m - gw, hy + 14, 2, 35, Oa[2]).r(m + gw - 2, hy + 14, 2, 35, Oa[3]);
  // fasaden: hörnstolpar, bjälklag och stengrund
  P.r(hx - 1, y1, hw + 2, y2 - y1 + 2, Wa[3]); for (let y = y1; y < y2; y += 4) P.r(hx, y, hw, 1, Wa[2]);
  P.wood(hx - 2, y1, 4, y2 - y1, Oa, 2, true, 1).wood(hx + hw - 2, y1, 4, y2 - y1, Oa, 3, true, 2); for (let f = 0; f <= 3; f++) P.b(hx - 2, y1 + f * (ch + 4) - 3, hw + 4, 3, Oa, 2);
  P.r(hx - 4, y2, hw + 8, 5, '#5a5058'); for (let x = 0, k = 0; x < hw + 8; x += 9, k++) P.b(hx - 4 + x, y2, Math.min(8, hw + 8 - x), 4, ['#c2b8b4', '#a0969a', '#837a82', '#665e6a', '#48424e'], noise(k, 2) < 0.4 ? 1 : 2);
  // buskar vid knuten
  for (const [bx, s] of [[hx - 4, 1], [hx + hw + 4, -1]]) { const L = new Pix(P.w, P.h); for (const [a, b, r] of [[0, 1, 7], [8, 3, 5], [-7, 4, 5]]) { L.e(bx + a * s, y2 + b, r, r - 1, Le, -0.25); } L.on(() => { for (let k = 0; k < 16; k++) L.r(bx - 10 + rnd(k * 3) * 22, y2 - 5 + rnd(k * 5) * 10, 2, 1, Le[k % 3 ? 2 : 1]); for (let k = 0; k < 5; k++) L.r(bx - 9 + rnd(k * 17) * 18, y2 - 3 + rnd(k * 19) * 7, 2, 2, k % 2 ? Pi[1] : Cr[0]); }); L.outline(); klistra(P, L); }
  P.sh(hx - 6, y2 + 5, hw + 12, 2, 0.7);
});

// ---------- s6: inredningen ----------
const D = {
  flojel: [25, 24, (P, q, f) => { P.r(12, 8, 1, 16, Bk[2]).r(8, 17, 9, 1, Bk[2]); const a = f; P.r(5 + a, 9, 15, 1, q[1]).p([[20 + a, 6], [24 + a, 9.5], [20 + a, 13]], q, 1).p([[4 + a, 7], [7 + a, 9.5], [4 + a, 12]], q, 2); P.e(12 + a, 5.6, 3, 2.6, q).e(14.6 + a, 3, 1.6, 1.6, q).p([[10 + a, 5], [6 + a, 1], [7 + a, 6]], q, 2).r(14 + a, 0.6, 2, 1, Re[1]).r(16 + a, 3, 1, 1, Go[1]); }],
  katt: [17, 15, (P, q, f) => { P.c(12, 12, 15, 9 + f, 1, q).c(15, 9 + f, 14, 5 + f, 1, q); P.e(7.5, 10.5, 4.6, 3.6, q).e(5, 5.6, 3.4, 3, q).p([[2, 4], [2, 0], [4.6, 3]], q, 1).p([[5.6, 3], [8, 0], [8.2, 4]], q, 2).r(3, 5, 1, 1.6, '#ffe084').r(6, 5, 1, 1.6, '#ffe084').dot(5, 7, Pi[2]).r(4, 12.6, 2, 1.4, q[1]).r(8, 12.6, 2, 1.4, q[1]); }],
  krans: [15, 17, (P, q) => { for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7; P.e(7.5 + Math.cos(a) * 5, 7.5 + Math.sin(a) * 5, 1.9, 1.9, Le, a > Math.PI ? 0.1 : -0.3); } for (const a of [0.3, 2.2, 3.6, 5]) P.r(7 + Math.cos(a) * 5, 7 + Math.sin(a) * 5, 1, 1, Re[0]); P.e(5, 12.6, 2, 1.4, q).e(10, 12.6, 2, 1.4, q).r(7, 12, 1.4, 1.4, q[3]).p([[7, 13], [4.6, 16.4], [6.6, 16]], q, 1).p([[8, 13], [10.4, 16.4], [8.4, 16]], q, 2); }],
  lykta: [15, 38, (P, q) => { P.r(6, 12, 2, 23, q[1]).r(7, 12, 1, 23, q[3]).r(4, 33, 6, 2, q[1]).r(3, 35, 8, 2, q[2]).r(5, 22, 4, 1, q[1]); P.p([[3, 4], [11, 4], [10, 12], [4, 12]], '#ffd98a').p([[4.6, 5], [9.4, 5], [8.8, 11], [5.2, 11]], '#fff6d0').l(3, 4, 4, 12, q[1]).l(10, 4, 9, 12, q[3]).r(2, 3, 10, 1.4, q[1]).p([[4, 3], [7, 0], [10, 3]], q, 1).r(3.6, 12, 7, 1, q[2]); }],
  brevlada: [17, 24, (P, q) => { P.r(7, 12, 2, 11, Oa[1]).r(8, 12, 1, 11, Oa[3]); P.r(2, 6, 12, 7, q[2]).e(8, 6, 6, 3, q[1]).r(2, 6, 12, 1, q[1]).r(2, 11, 12, 2, q[3]).r(4, 8, 6, 1, q[4]).r(5, 6, 4, 2, Cr[0]); P.r(13, 1, 1, 7, Oa[2]).r(13, 1, 3, 3, Re[1]); }],
};
export const pynt = (id, col, f = 0) => plate(`pynt${id}${col}${f}`, D[id][0] + 2, D[id][1] + 2, (P) => { P.ox = 1; P.oy = 1; D[id][2](P, ramp(col), f); P.outline(); });
// en rabatt med blommor i vald färg
export const rabatt = (w, col) => plate('rabatt' + col, w, 9, (P) => { const q = ramp(col); P.r(0, 7, w, 2, Wa[3]); for (let x = 0, i = 0; x < w - 3; x += 4, i++) { const y = 2 + (i * 5) % 3; P.r(x + 1, y + 2, 1, 6 - y, Le[2]).r(x, y + 4, 1, 1, Le[1]).r(x + 2, y + 3, 1, 1, Le[1]); const c = i % 4 === 2 ? Cr : q; P.r(x, y, 3, 1, c[1]).r(x + 1, y - 1, 1, 3, c[1]).dot(x, y, c[0]).dot(x + 1, y, Go[1]); } });
