// Ritytan och grafiken för Dustmote Attic. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är handpixlad i koden (js/sprites.js, js/room.js) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: mörkt ekträ, gulnat papper, mässing och lack, varmt dammigt ljus från en lykta.
import { text, textW } from './font.js';
import { SPR } from './sprites.js';

// konceptets palett (#2a1d1a #8a6a4f #f2e2c0 #c9463d #5fa8a0) med toner runt omkring
export const PAL = {
  ink0: '#160f0d', ink1: '#2a1d1a', ink2: '#3d2b25', ink3: '#5a4036', ink4: '#7a5c4c',
  wd0: '#c9a27a', wd1: '#a88360', wd2: '#8a6a4f', wd3: '#6b4f3a', wd4: '#4d3829',
  pa0: '#fff6e0', pa1: '#f2e2c0', pa2: '#e0c99c', pa3: '#c4a878',
  br0: '#ffe7a3', br1: '#e8b55a', br2: '#c48a32', br3: '#8f5f1e', br4: '#5c3c12',
  re0: '#e8796b', re1: '#c9463d', re2: '#9a2f2a', re3: '#5e1c1a',
  te0: '#9fd6cc', te1: '#5fa8a0', te2: '#3f7f79', te3: '#28524f',
  gr0: '#b5cf7a', gr1: '#7fa14a', gr2: '#55722f',
  bl0: '#a8c4e0', bl1: '#6f8fb8', bl2: '#4a6488',
  lamp: '#ffd68a', dust: '#f7e9c8', white: '#ffffff', night: '#0d0a14',
};

export const cv = document.getElementById('game');
export const ctx = cv.getContext('2d');
// V: logisk storlek, skala, säkra marginaler (notch/hemindikator) och innehållskolumnen (högst 264 bred)
export const V = { W: 216, H: 400, S: 5, top: 0, bot: 0, cx: 0, cw: 216 };

let probe = null;
function insets() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
    document.body.appendChild(probe);
  }
  const cs = getComputedStyle(probe);
  return { top: parseFloat(cs.paddingTop) || 0, bot: parseFloat(cs.paddingBottom) || 0 };
}
export function resize() {
  const dpr = window.devicePixelRatio || 1, iw = window.innerWidth, ih = window.innerHeight;
  const dw = Math.round(iw * dpr), dh = Math.round(ih * dpr);
  const S = Math.max(1, Math.min(Math.floor(dw / 216), Math.floor(dh / 400)));
  V.S = S; V.W = Math.ceil(dw / S); V.H = Math.ceil(dh / S);
  cv.width = V.W; cv.height = V.H;
  cv.style.width = (V.W * S / dpr) + 'px'; cv.style.height = (V.H * S / dpr) + 'px';
  ctx.imageSmoothingEnabled = false;
  const ins = insets();
  let top = ins.top, bot = ins.bot;
  const native = !!window.Capacitor?.isNativePlatform?.();
  if (native && top === 0 && ih / iw > 2) { top = 50; bot = 30; }
  const q = new URLSearchParams(location.search);
  if (q.has('notch')) { top = 59; bot = 34; }
  V.top = Math.ceil(top * dpr / S); V.bot = Math.ceil(bot * dpr / S);
  V.cw = Math.min(V.W, 264); V.cx = Math.floor((V.W - V.cw) / 2);
}

// ---------- små hjälpare ----------
export function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
export const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };

// ---------- sprites: teckenrader + palett, förrenderade ----------
const sprCache = new Map();
function build(name, fi, swap, flip, sil) {
  const s = SPR[name]; if (!s) return null;
  const fr = s.f[Math.max(0, Math.min(fi | 0, s.f.length - 1))];
  if (!fr) return null;
  const h = fr.length, w = Math.max(...fr.map((r) => r.length));
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < fr[y].length; x++) {
    const ch = fr[y][x]; if (ch === '.' || ch === ' ') continue;
    const col = sil || (swap && swap[ch]) || s.p[ch];
    if (!col) continue;
    g.fillStyle = col; g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
  }
  return k;
}
// o.sil = färg: hela spriten i en färg (skuggläget i listan)
export function sprite(name, fi = 0, swap = null, flip = false, sil = null) {
  const key = name + '|' + fi + '|' + (swap ? JSON.stringify(swap) : '') + '|' + (flip ? 1 : 0) + '|' + (sil || '');
  let k = sprCache.get(key);
  if (k === undefined) { k = build(name, fi, swap, flip, sil); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => SPR[name]?.f.length || 0;
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.swap || null, !!o.flip, o.sil || null);
  if (!k) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  const s = o.scale || 1;
  c.drawImage(k, Math.round(o.center ? x - k.width * s / 2 : x), Math.round(o.center ? y - k.height * s / 2 : y), k.width * s, k.height * s);
  if (o.alpha != null) c.restore();
}
export const sprSize = (name) => { const k = sprite(name); return k ? { w: k.width, h: k.height } : { w: 0, h: 0 }; };

// ---------- pixelcirklar (förrenderade masker) ----------
const discs = new Map();
export function discCanvas(r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.ceil(r * 2) + 1; k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  return k;
}
export function disc(c, cx, cy, r, col) { const k = discCanvas(r, col); c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2)); }

// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glowCanvas(r, color) {
  r = Math.max(2, Math.round(r));
  const key = r + color;
  let g = glows.get(key);
  if (!g) {
    g = document.createElement('canvas'); g.width = g.height = r * 2;
    const k = g.getContext('2d'); k.fillStyle = color;
    for (let py = 0; py < r * 2; py++) for (let px = 0; px < r * 2; px++) {
      const d = Math.hypot(px - r + 0.5, py - r + 0.5) / r;
      if (d >= 1) continue;
      const v = (1 - d) * (1 - d) * 1.25;
      if (v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5) k.fillRect(px, py, 1, 1);
    }
    glows.set(key, g);
  }
  return g;
}
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
  const g = glowCanvas(r, color), R = g.width / 2;
  c.save(); c.globalAlpha = 0.22 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - R), Math.round(y - R)); c.restore();
}

// dammkorn som svävar i ljuset (spelets namn: dustmotes)
const motes = Array.from({ length: 34 }, (_, i) => ({ x: rnd(i * 7 + 1), y: rnd(i * 13 + 2), s: 0.3 + rnd(i * 3 + 5) * 0.8, p: rnd(i * 17) * 6.28 }));
export function dust(c, x, y, w, h, t, alpha = 0.7, col = PAL.dust, n = 34) {
  c.save(); c.globalAlpha = alpha;
  for (let i = 0; i < Math.min(n, motes.length); i++) {
    const m = motes[i];
    const fx = x + ((m.x * w + Math.sin(t * 0.4 * m.s + m.p) * 8 + t * 2 * m.s) % w + w) % w;
    const fy = y + ((m.y * h - t * 3 * m.s + Math.cos(t * 0.3 + m.p) * 4) % h + h) % h;
    const tw = Math.sin(t * 2 + m.p) > -0.3;
    if (tw) rect(c, fx, fy, 1, 1, col);
  }
  c.restore();
}

// ---------- ramar och skyltar ----------
// kind: 'wood' (ekram med ådring), 'paper' (gulnat papper), 'brass' (mässingsplåt med nitar), 'dark' (natt), 'teal' (emalj)
const PANEL = {
  wood: { a: PAL.wd3, b: PAL.wd4, edge: PAL.ink1, hi: PAL.wd2, lo: PAL.wd4 },
  paper: { a: PAL.pa1, b: PAL.pa2, edge: PAL.ink3, hi: PAL.pa0, lo: PAL.pa2 },
  brass: { a: PAL.br2, b: PAL.br3, edge: PAL.br4, hi: PAL.br1, lo: PAL.br3 },
  dark: { a: PAL.ink2, b: PAL.ink1, edge: PAL.ink0, hi: PAL.ink3, lo: PAL.ink0 },
  teal: { a: PAL.te2, b: PAL.te3, edge: PAL.ink1, hi: PAL.te1, lo: PAL.te3 },
};
export function panel(c, x, y, w, h, kind = 'wood', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.wood;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(14,8,6,0.45)');
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (kind === 'wood') {   // ådring: långa ljusare och mörkare streck
    for (let py = y + 3; py < y + h - 3; py += 3) {
      const r = rnd(py * 31 + x), len = 6 + Math.floor(r * (w - 14));
      const px = x + 3 + Math.floor(rnd(py * 7 + w) * Math.max(1, w - len - 6));
      rect(c, px, py, len, 1, r < 0.5 ? K.b : PAL.wd2);
    }
  } else if (kind === 'paper') {   // fläckar och veck
    for (let i = 0; i < Math.floor(w * h / 400); i++) { const fx = x + 3 + rnd(i * 5 + x) * (w - 6), fy = y + 3 + rnd(i * 9 + y) * (h - 6); rect(c, fx, fy, 1, 1, PAL.pa2); }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (deco && (kind === 'brass' || kind === 'wood')) { rivet(c, x + 3, y + 3); rivet(c, x + w - 5, y + 3); rivet(c, x + 3, y + h - 5); rivet(c, x + w - 5, y + h - 5); }
}
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.br3); rect(c, x, y, 1, 1, PAL.br0); }
// en pappersetikett som hänger i ett snöre (rubriker på rutorna)
export function tag(c, cx, y, label, col = PAL.pa1) {
  const tw = textW(label) + 18, x = Math.round(cx - tw / 2);
  // snöret
  rect(c, Math.round(cx) - 10, y - 5, 1, 5, PAL.ink3); rect(c, Math.round(cx) + 10, y - 5, 1, 5, PAL.ink3);
  rect(c, x + 2, y + 15, tw - 2, 2, 'rgba(14,8,6,0.45)');
  rect(c, x, y + 1, tw, 13, PAL.ink2); rect(c, x + 1, y, tw - 2, 15, PAL.ink2);
  rect(c, x + 1, y + 1, tw - 2, 13, col);
  rect(c, x + 2, y + 1, tw - 4, 1, PAL.pa0);
  rect(c, x + 1, y + 12, tw - 2, 2, PAL.pa2);
  // hål med mässingsring i vänstra hörnet
  rect(c, x + 4, y + 5, 3, 3, PAL.br2); rect(c, x + 5, y + 6, 1, 1, PAL.ink1);
  rect(c, x + tw - 7, y + 5, 3, 3, PAL.br2); rect(c, x + tw - 6, y + 6, 1, 1, PAL.ink1);
  text(c, label, cx, y + 3, { align: 'c', color: PAL.ink1 });
}

// en ikon ur sprite-arket, centrerad i en 16×16-ruta
export function icon(c, name, x, y, o = {}) {
  const n = SPR['i_' + name] ? 'i_' + name : SPR[name] ? name : null;
  if (n) { const s = sprSize(n); spr(c, n, x + Math.floor((16 - s.w) / 2), y + Math.floor((16 - s.h) / 2), o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.br1 });
}
export { textW };
