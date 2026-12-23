// Gränssnittets ytor: ramar, papper, mässing, knappar, medaljonger, etiketter och logotypen, ritade med js/kit.js.
// Varje platta ritas en gång per storlek och cachas.
import { rect } from './gfx.js';
import { Pix, R as RA, INK, noise } from './kit.js';
import { text, textW } from './font.js';

const SKUGGA = 'rgba(26,12,16,0.4)';
const plates = new Map();
export function plate(key, w, h, rita) {
  key += '|' + w + '|' + h; let k = plates.get(key);
  if (!k) { const P = new Pix(w, h); rita(P, w, h); k = P.canvas(); if (plates.size > 400) plates.clear(); plates.set(key, k); }
  return k;
}
// rundade hörn: ta bort bildpunkterna utanför bågen
const HORN = { 1: [1], 2: [2, 1], 3: [3, 1, 1], 4: [4, 2, 1, 1] };
export function runda(P, r) { (HORN[r] || []).forEach((n, y) => { for (let x = 0; x < n; x++) for (const [a, b] of [[x, y], [P.w - 1 - x, y], [x, P.h - 1 - y], [P.w - 1 - x, P.h - 1 - y]]) P.d[b * P.w + a] = 0; }); return P; }
// kanten: en bildpunkt i mörk ton runt den rundade formen
export function kant(P, col) {
  const { w, h, d } = P, o = [], tom = (x, y) => x < 0 || y < 0 || x >= w || y >= h || !d[y * w + x];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x] && (tom(x - 1, y) || tom(x + 1, y) || tom(x, y - 1) || tom(x, y + 1))) o.push([x, y]);
  for (const [x, y] of o) P.dot(x, y, col); return P;
}

// ---------- paneler: 'wood' (ekram med mässingshörn), 'paper', 'brass' (plåt med nitar), 'dark' (mörk ek), 'teal' (emalj) ----------
const nit = (P, x, y) => P.r(x, y, 2, 2, RA.gold[3]).dot(x, y, RA.gold[0]).dot(x + 1, y, RA.gold[1]);
const PLATE = {
  wood(P, w, h, deco) {
    const q = RA.wal; P.r(0, 0, w, h, q[1]);
    for (let y = 1, i = 0; y < h - 1; y += 9, i++) P.wood(0, y, w, Math.min(9, h - y), q, 1, false, i * 5 + 2);
    P.r(1, 1, w - 2, 1, RA.oak[1]).r(1, 1, 1, h - 2, q[0]).r(1, h - 3, w - 2, 2, q[3]).r(w - 2, 2, 1, h - 3, q[3]);
    if (deco) for (const [x, y, a, b] of [[1, 1, 1, 1], [w - 2, 1, -1, 1], [1, h - 2, 1, -1], [w - 2, h - 2, -1, -1]]) {
      for (let k = 0; k < 6; k++) for (let j = 0; j < 6 - k; j++) P.dot(x + k * a, y + j * b, RA.gold[k + j > 4 ? 3 : b > 0 && j === 0 ? 0 : 2]);
      P.dot(x + 2 * a, y + 2 * b, RA.gold[4]);
    }
    runda(P, 2); kant(P, q[4]);
  },
  paper(P, w, h) {
    const q = RA.cream; P.r(0, 0, w, h, q[1]).r(1, 1, w - 2, 1, q[0]).r(1, 1, 1, h - 2, q[0]).r(1, h - 3, w - 2, 2, q[2]).r(w - 2, 2, 1, h - 3, q[2]);
    for (let i = 0; i < Math.floor(w * h / 700); i++) P.r(3 + noise(i, w, 1) * (w - 9), 3 + noise(i, h, 2) * (h - 7), 2 + noise(i, 3) * 3, 1, '#f1dfbd');
    runda(P, 2); kant(P, RA.oak[4]);
  },
  brass(P, w, h, deco) {
    const q = RA.gold; P.r(0, 0, w, h, q[2]).r(1, 1, w - 2, 1, q[0]).r(1, 2, w - 2, 1, q[1]).r(1, 1, 1, h - 2, q[1]).r(1, h - 3, w - 2, 2, q[3]).r(w - 2, 2, 1, h - 3, q[3]);
    if (h > 24 && w > 60) for (let x = 9; x < w - 9; x++) P.dot(x, 4, q[3]).dot(x, 5, q[1]).dot(x, h - 6, q[3]).dot(x, h - 5, q[1]);
    if (deco) for (const [x, y] of [[3, 3], [w - 5, 3], [3, h - 6], [w - 5, h - 6]]) nit(P, x, y);
    runda(P, 2); kant(P, q[4]);
  },
  dark(P, w, h) {
    const q = [RA.wal[2], RA.wal[3], '#3d2822', '#33201d', '#281818']; P.wood(0, 0, w, h, q, 2, false, 3);
    P.r(1, 1, w - 2, 2, q[4]).r(1, 1, 1, h - 2, q[4]).r(1, h - 2, w - 2, 1, q[1]); runda(P, 2); kant(P, INK);
  },
  teal(P, w, h) { const q = RA.teal; P.r(0, 0, w, h, q[2]).r(1, 1, w - 2, 1, q[0]).r(1, 1, 1, h - 2, q[1]).r(1, h - 3, w - 2, 2, q[3]); runda(P, 2); kant(P, q[4]); },
};
export function panel(c, x, y, w, h, kind = 'wood', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); if (w < 2 || h < 2) return;
  rect(c, x + 2, y + h, w - 3, 2, SKUGGA);
  const f = PLATE[kind] || PLATE.wood;
  c.drawImage(plate(kind + (deco ? 1 : 0), w, h, (P) => f(P, w, h, deco)), x, y);
}
// en nedsänkt yta med gräddpapper (innehållet i rutorna): skugga uppe och till vänster
export function inset(c, x, y, w, h) {
  c.drawImage(plate('inset', Math.round(w), Math.round(h), (P, w, h) => {
    const q = RA.cream; P.r(0, 0, w, h, q[1]).r(1, 1, w - 2, 2, q[3]).r(1, 3, w - 2, 1, q[2]).r(1, 1, 1, h - 2, q[3]).r(1, h - 2, w - 2, 1, q[0]);
    for (let i = 0; i < Math.floor(w * h / 900); i++) P.r(4 + noise(i, w, 4) * (w - 12), 6 + noise(i, h, 5) * (h - 10), 2 + noise(i, 6) * 4, 1, i % 3 ? '#f2e0c0' : q[0]);
    runda(P, 1); kant(P, RA.wal[4]);
  }), Math.round(x), Math.round(y));
}
// en vägg av mörk ek bakom allt (rumsskärmen)
export function ekvagg(c, w, h) {
  c.drawImage(plate('ekvagg', w, h, (P) => {
    const q = ['#5a3c30', '#4a3028', '#3b2722', '#30201e', '#241719'];
    for (let y = 0, i = 0; y < h; y += 13, i++) for (let x = -((i * 47) % 90); x < w; x += 90) P.wood(x, y, 90, 13, q, noise(i, x, 7) < 0.4 ? 3 : 2, false, i * 3 + x).r(x, y + 12, 90, 1, q[4]).dot(x + 3, y + 6, q[4]).dot(x + 86, y + 6, q[4]);
  }), 0, 0);
}
// tavelramen runt rummet: valnöt med en mässingslist innerst. (x,y,w,h) är hålet
export function ram(c, x, y, w, h) {
  const b = 3; c.drawImage(plate('ram', w + b * 2, h + b * 2, (P, W, H) => {
    const q = RA.wal; P.r(0, 0, W, H, q[1]).r(0, 1, W, 1, RA.oak[1]).r(0, H - 2, W, 1, q[3]).r(1, 0, 1, H, q[0]).r(W - 2, 0, 1, H, q[3]); kant(P, q[4]);
    P.r(2, 2, W - 4, H - 4, RA.gold[2]).r(2, 2, W - 4, 1, RA.gold[3]).r(2, H - 3, W - 4, 1, RA.gold[1]);
    for (let yy = b; yy < H - b; yy++) for (let xx = b; xx < W - b; xx++) P.d[yy * W + xx] = 0;
  }), x - b, y - b);
}
export function rivet(c, x, y) { rect(c, x, y, 2, 2, RA.gold[3]); rect(c, x, y, 1, 1, RA.gold[0]); }
// en pappersetikett som hänger i två snören (rubriker på rutorna)
export function tag(c, cx, y, label) {
  const tw = textW(label) + 26, x = Math.round(cx - tw / 2);
  rect(c, x + 6, y - 6, 1, 10, RA.oak[1]); rect(c, x + tw - 7, y - 6, 1, 10, RA.oak[1]);
  rect(c, x + 3, y + 16, tw - 5, 2, SKUGGA);
  c.drawImage(plate('tag', tw, 16, (P, w, h) => {
    const q = RA.cream; P.r(0, 0, w, h, q[1]).r(1, 1, w - 2, 1, q[0]).r(1, h - 3, w - 2, 2, q[2]); runda(P, 4); kant(P, RA.oak[4]);
    for (const a of [5, w - 8]) P.r(a, 5, 3, 3, RA.gold[2]).r(a, 5, 3, 1, RA.gold[1]).dot(a + 1, 6, RA.oak[4]);
  }), x, y);
  text(c, label, cx, y + 3, { align: 'c', color: RA.red[3] });
}

// ---------- knapparna ----------
// q = rampen, t = ytans ton, ink = textfärgen. Knappen har en ljus överkant, en platt yta och en tjock nederkant.
const DK = ['#6a4c40', '#543a32', '#432e28', '#33221f', '#241719'], PAP = ['#ffffff', RA.cream[0], RA.cream[2], RA.cream[3], RA.cream[4]];
export const KINDS = {
  red: { q: RA.red, t: 1, ink: '#fffbee', gloss: true }, brass: { q: RA.gold, t: 1, ink: '#3c2418', nit: true }, teal: { q: RA.teal, t: 1, ink: '#1c3a40', gloss: true },
  wood: { q: RA.wal, t: 1, ink: '#fffbee', wood: true, nit: true }, paper: { q: PAP, t: 1, ink: '#33211d' }, green: { q: RA.green, t: 1, ink: '#22341e', gloss: true }, dark: { q: DK, t: 2, ink: '#b08c70' },
};
export function knapp(kind, w, h, deco) {
  const K = KINDS[kind];
  return plate('kn-' + kind + (deco ? 1 : 0), w, h, (P) => {
    const { q, t } = K, hi = q[Math.max(0, t - 1)], lip = h >= 22 ? 3 : 2, fald = Math.round(h * 0.22);
    if (K.wood) P.wood(0, 0, w, h, q, t, false, 4); else P.r(0, 0, w, h, q[t]);
    if (!K.wood && kind !== 'paper' && h >= 18) P.r(1, h - 1 - lip - fald, w - 2, fald, q[t + 1]);
    P.r(1, 1, w - 2, 1, hi).r(1, 1, 1, h - 2, hi).r(w - 2, 2, 1, h - 3, q[t + 1]).r(1, h - 1 - lip, w - 2, lip, q[Math.min(4, t + 2)]);
    if (K.gloss && w > 20) { const g = Math.max(3, Math.round(w * 0.14)); P.r(4, 3, g, 1, '#fffbee').r(5 + g, 3, 2, 1, '#fffbee'); }
    if (deco && K.nit && h >= 18) for (const x of [3, w - 5]) P.r(x, 3, 2, 2, RA.gold[3]).dot(x, 3, RA.gold[0]);
    runda(P, 2); kant(P, kind === 'paper' ? RA.oak[4] : kind === 'dark' ? INK : q[4]);
  });
}
// rund ikonknapp: en mässingsram med emalj, ek eller mässing i mitten. typ: red, wal, gold
export const medaljong = (typ, s) => plate('ib-' + typ, s, s - 1, (P, w, h) => {
  const g = RA.gold, q = typ === 'red' ? RA.red : typ === 'wal' ? RA.wal : ['#fff2b4', '#f7d98c', '#e6b554', '#a16a26', '#6a411c'];
  P.r(0, 0, w, h, g[2]).r(0, 1, w, 1, g[0]).r(1, 0, 1, h, g[1]).r(0, h - 3, w, 2, g[3]);
  const I = new Pix(w - 4, h - 5); I.r(0, 0, w, h, q[1]).r(0, 0, w, 1, q[3]).r(0, 1, 1, h, q[2]).r(0, Math.round(I.h * 0.66), w, h, q[2]); runda(I, 3);
  for (let y = 0; y < I.h; y++) for (let x = 0; x < I.w; x++) if (I.d[y * I.w + x]) P.px(x + 2, y + 2, I.d[y * I.w + x]);
  runda(P, 4); kant(P, g[4]);
});
export const prick = () => plate('dot', 8, 8, (P) => { P.e(4, 4, 3, 3, RA.red); P.outline(); });
// strömbrytaren i inställningarna
export const brytare = (on) => plate('br' + (on ? 1 : 0), 30, 14, (P) => {
  const q = on ? RA.green : RA.cream; P.r(0, 0, 30, 14, q[on ? 2 : 3]).r(1, 1, 28, 2, q[on ? 3 : 4]).r(1, 11, 28, 1, q[on ? 1 : 2]); runda(P, 4); kant(P, on ? RA.green[4] : RA.oak[4]);
  const x = on ? 17 : 1, B = new Pix(12, 12); B.r(0, 0, 12, 12, RA.cream[1]).r(1, 1, 10, 1, '#ffffff').r(1, 8, 10, 3, RA.cream[2]); for (const a of [4, 6, 8]) B.r(a - 1, 4, 1, 4, RA.cream[3]); runda(B, 3); kant(B, RA.oak[4]);
  for (let y = 0; y < 12; y++) for (let i = 0; i < 12; i++) if (B.d[y * 12 + i]) P.px(x + i, y + 1, B.d[y * 12 + i]);
});

// ---------- logotypen: DUSTMOTE i mässing, ritad bokstav för bokstav ----------
const BOK = {   // [bredd, fyllda rutor, urtag] i ett 14 högt fält
  D: [10, [[0, 0, 9, 14], [9, 2, 1, 10]], [[4, 3, 2, 8]]],
  U: [10, [[0, 0, 4, 12], [6, 0, 4, 12], [1, 12, 8, 1], [2, 13, 6, 1], [4, 11, 2, 1]], []],
  S: [9, [[1, 0, 7, 3], [0, 1, 4, 6], [1, 6, 7, 3], [5, 7, 4, 6], [1, 11, 7, 3], [5, 1, 4, 3], [0, 10, 4, 3]], []],
  T: [10, [[0, 0, 10, 3], [0, 3, 2, 2], [8, 3, 2, 2], [3, 0, 4, 14], [2, 13, 6, 1]], []],
  M: [13, [[0, 0, 4, 14], [9, 0, 4, 14], [4, 2, 1, 5], [5, 3, 1, 6], [6, 5, 1, 6], [7, 3, 1, 6], [8, 2, 1, 5]], []],
  O: [10, [[2, 0, 6, 14], [1, 1, 8, 12], [0, 2, 10, 10]], [[4, 3, 2, 8]]],
  E: [9, [[0, 0, 9, 3], [0, 0, 4, 14], [0, 5, 7, 3], [0, 11, 9, 3], [8, 3, 1, 1], [8, 10, 1, 1]], []],
  A: [10, [[3, 0, 4, 14], [2, 2, 6, 12], [1, 6, 8, 8], [0, 10, 10, 4]], [[4, 4, 2, 3], [4, 10, 2, 4]]],
  I: [4, [[0, 0, 4, 14]], []], C: [9, [[1, 0, 7, 3], [0, 2, 4, 10], [1, 11, 7, 3], [5, 1, 4, 4], [5, 9, 4, 4]], []],
};
const loggor = {};
export function logo(ord = 'DUSTMOTE') {
  if (loggor[ord]) return loggor[ord];
  const w = [...ord].reduce((s, b) => s + (BOK[b]?.[0] ?? 4) + 1, 1), P = new Pix(w + 1, 17); let x = 1;
  for (const b of ord) {
    if (!BOK[b]) { x += 5; continue; }
    const [bw, a, u] = BOK[b], B = new Pix(bw, 14), g = RA.gold; for (const r of a) B.r(...r, '#ffffff');
    for (const [q, y, m, n] of u) for (let yy = y; yy < y + n; yy++) for (let xx = q; xx < q + m; xx++) B.d[yy * bw + xx] = 0;
    for (let y = 0; y < 14; y++) for (let i = 0; i < bw; i++) if (B.d[y * bw + i]) {
      const upp = y === 0 || !B.d[(y - 1) * bw + i], ner = y === 13 || !B.d[(y + 1) * bw + i], hog = i === bw - 1 || !B.d[y * bw + i + 1];
      P.dot(x + i, y + 1, upp ? g[0] : ner || hog ? g[3] : y < 6 ? g[1] : g[2]);
    }
    x += bw + 1;
  }
  P.outline(0.3); for (let i = 1; i < P.w; i++) if (P.d[15 * P.w + i]) P.dot(i, 16, INK);
  return (loggor[ord] = P.canvas());
}
