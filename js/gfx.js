// Ritytan och grafiken för Dustmote Attic. Canvas i heltalsskala, logisk bredd 216–264 px, stående.
// All grafik är handpixlad i koden (js/sprites.js) – inga bildfiler behövs, så spelet startar direkt och utan nät.
// Formspråket: sten och mässing, nitade mässingsskyltar, tygvimplar som i en drake, vind som streck.
import { text, textW } from './font.js';
import { SPR } from './sprites.js';

// konceptets palett (#22263b #6b7fa3 #f4ecd6 #f2b134 #d9483b) med toner runt omkring
export const PAL = {
  ink0: '#14162a', ink1: '#22263b', ink2: '#30364f', ink3: '#454d6b', ink4: '#6b7fa3',
  st0: '#d4dbe8', st1: '#b0bbd0', st2: '#8e9cb9', st3: '#6b7fa3', st4: '#525f82', st5: '#3c4664',
  cream: '#f4ecd6', cream0: '#fffaf0', cream2: '#e3d6b4', cream3: '#c7b48c',
  gold0: '#ffe9a8', gold1: '#f2b134', gold2: '#c98a1e', gold3: '#8a5a12', gold4: '#5a3a0c',
  red0: '#f28c7a', red1: '#d9483b', red2: '#a5302a', red3: '#6b1f1f',
  grn0: '#bfe08f', grn1: '#73ae50', grn2: '#4a7d37', grn3: '#2d4f27',
  sky0: '#9fc4e8', lamp: '#ffd27a', white: '#ffffff', violet: '#8f6bd6',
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
const hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
export const hash = hashStr;
export const rnd = (n) => { let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return (x >>> 0) / 4294967296; };
export const mix = (a, b, u) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join(''); };

// ---------- sprites: teckenrader + palett, förrenderade ----------
const sprCache = new Map();
function build(name, fi, swap, flip) {
  const s = SPR[name]; if (!s) return null;
  const fr = s.f[Math.max(0, Math.min(fi | 0, s.f.length - 1))];
  if (!fr) return null;
  const h = fr.length, w = Math.max(...fr.map((r) => r.length));
  const k = document.createElement('canvas'); k.width = w; k.height = h;
  const g = k.getContext('2d');
  for (let y = 0; y < h; y++) for (let x = 0; x < fr[y].length; x++) {
    const ch = fr[y][x]; if (ch === '.' || ch === ' ') continue;
    const col = (swap && swap[ch]) || s.p[ch];
    if (!col) continue;
    g.fillStyle = col; g.fillRect(flip ? w - 1 - x : x, y, 1, 1);
  }
  return k;
}
export function sprite(name, fi = 0, swap = null, flip = false) {
  const key = name + '|' + fi + '|' + (swap ? JSON.stringify(swap) : '') + '|' + (flip ? 1 : 0);
  let k = sprCache.get(key);
  if (k === undefined) { k = build(name, fi, swap, flip); sprCache.set(key, k); }
  return k;
}
export const frames = (name) => SPR[name]?.f.length || 0;
export function spr(c, name, x, y, o = {}) {
  const k = sprite(name, o.f | 0, o.swap || null, !!o.flip);
  if (!k) return;
  if (o.alpha != null) { c.save(); c.globalAlpha = o.alpha; }
  c.drawImage(k, Math.round(o.center ? x - k.width / 2 : x), Math.round(o.center ? y - k.height / 2 : y));
  if (o.alpha != null) c.restore();
}
export const sprSize = (name) => { const k = sprite(name); return k ? { w: k.width, h: k.height } : { w: 0, h: 0 }; };

// ---------- pixelcirklar (förrenderade masker) ----------
const discs = new Map();
export function disc(c, cx, cy, r, col) {
  const key = r + col;
  let k = discs.get(key);
  if (!k) {
    const d = Math.ceil(r * 2) + 1; k = document.createElement('canvas'); k.width = k.height = d;
    const g = k.getContext('2d'); g.fillStyle = col;
    const m = d / 2;
    for (let y = 0; y < d; y++) for (let x = 0; x < d; x++) if ((x + 0.5 - m) ** 2 + (y + 0.5 - m) ** 2 <= r * r) g.fillRect(x, y, 1, 1);
    discs.set(key, k);
  }
  c.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2));
}

// rastrerat ljussken (ingen mjuk gradient): cachas per radie och färg
const glows = new Map();
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export function glow(c, x, y, r, color = PAL.lamp, strength = 1) {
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
  c.save(); c.globalAlpha = 0.22 * strength; c.globalCompositeOperation = 'lighter';
  c.drawImage(g, Math.round(x - r), Math.round(y - r)); c.restore();
}

// himmel i rastrerade band (tre färger uppifrån och ned), cachas per storlek
const skies = new Map();
export function sky(c, x, y, w, h, cols) {
  const key = w + 'x' + h + cols.join();
  let k = skies.get(key);
  if (!k) {
    k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d');
    for (let py = 0; py < h; py++) {
      const u = py / Math.max(1, h - 1), seg = u < 0.5 ? 0 : 1, v = (u - seg * 0.5) * 2;
      for (let px = 0; px < w; px++) { const pick = v * 16 > BAYER[(px & 3) + (py & 3) * 4] + 0.5 ? cols[seg + 1] : cols[seg]; g.fillStyle = pick; g.fillRect(px, py, 1, 1); }
    }
    skies.set(key, k);
  }
  c.drawImage(k, Math.round(x), Math.round(y));
}

// vindstreck som drar förbi (spelets motsvarighet till snöfall)
const streaks = Array.from({ length: 26 }, (_, i) => ({ x: rnd(i * 7 + 1) * 400, y: rnd(i * 13 + 2) * 700, s: 0.5 + rnd(i * 3 + 5) * 1.2, l: 4 + Math.floor(rnd(i * 17) * 9) }));
export function wind(c, x, y, w, h, t, alpha = 0.5, col = PAL.cream0, up = 0) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.globalAlpha = alpha;
  for (const f of streaks) {
    const fx = x + ((((f.x + t * 46 * f.s) % (w + 20)) + w + 20) % (w + 20)) - 10;
    const fy = y + ((((f.y + up) % h) + h) % h);
    rect(c, fx, fy, f.l, 1, col);
  }
  c.restore();
}

// ---------- skyltar och rutor ----------
// kind: 'stone' (huggen sten), 'brass' (mässingsplåt med nitar), 'cream' (pergament), 'dark' (natt)
const PANEL = {
  stone: { a: PAL.st3, b: PAL.st4, edge: PAL.ink1, hi: PAL.st2, lo: PAL.st5 },
  brass: { a: PAL.gold2, b: PAL.gold3, edge: PAL.gold4, hi: PAL.gold1, lo: PAL.gold3 },
  cream: { a: PAL.cream, b: PAL.cream2, edge: PAL.ink2, hi: PAL.cream0, lo: PAL.cream2 },
  dark: { a: PAL.ink2, b: PAL.ink1, edge: PAL.ink0, hi: PAL.ink3, lo: PAL.ink0 },
};
export function panel(c, x, y, w, h, kind = 'stone', deco = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = PANEL[kind] || PANEL.stone;
  rect(c, x + 2, y + h, w - 2, 2, 'rgba(10,12,28,0.45)');
  rect(c, x + 1, y, w - 2, h, K.edge); rect(c, x, y + 1, w, h - 2, K.edge);
  rect(c, x + 1, y + 1, w - 2, h - 2, K.a);
  if (kind === 'stone') {   // stenblock i förband
    for (let py = y + 8, row = 0; py < y + h - 3; py += 8, row++) {
      rect(c, x + 1, py, w - 2, 1, K.b);
      for (let px = x + (row % 2 ? 6 : 16); px < x + w - 4; px += 20) rect(c, px, py - 7, 1, 7, K.b);
    }
  }
  rect(c, x + 2, y + 1, w - 4, 1, K.hi); rect(c, x + 1, y + 2, 1, h - 4, K.hi);
  rect(c, x + 2, y + h - 2, w - 4, 1, K.lo); rect(c, x + w - 2, y + 2, 1, h - 4, K.lo);
  if (deco && (kind === 'brass' || kind === 'stone')) { rivet(c, x + 3, y + 3); rivet(c, x + w - 5, y + 3); rivet(c, x + 3, y + h - 5); rivet(c, x + w - 5, y + h - 5); }
}
export function rivet(c, x, y) { rect(c, x, y, 2, 2, PAL.gold3); rect(c, x, y, 1, 1, PAL.gold0); }
// en tygvimpel (som en drakes svans) med text, t.ex. rubriker
export function pennant(c, cx, y, label, col = PAL.red1) {
  const tw = textW(label) + 20, x = Math.round(cx - tw / 2);
  rect(c, x, y, tw, 14, PAL.ink0);
  rect(c, x + 1, y + 1, tw - 2, 12, col);
  rect(c, x + 1, y + 1, tw - 2, 1, PAL.red0);
  // urklippta ändar
  rect(c, x - 6, y + 3, 7, 10, PAL.ink0); rect(c, x - 5, y + 4, 6, 8, PAL.red2); rect(c, x - 5, y + 7, 2, 2, PAL.ink0);
  rect(c, x + tw - 1, y + 3, 7, 10, PAL.ink0); rect(c, x + tw - 1, y + 4, 6, 8, PAL.red2); rect(c, x + tw + 3, y + 7, 2, 2, PAL.ink0);
  // stygn
  for (let i = x + 4; i < x + tw - 4; i += 4) rect(c, i, y + 11, 2, 1, PAL.red2);
  text(c, label, cx, y + 3, { align: 'c', color: PAL.cream0 });
}

// en ikon ur sprite-arket (16×16)
export function icon(c, name, x, y, o = {}) {
  if (SPR['i_' + name]) { spr(c, 'i_' + name, x, y, o); return; }
  rect(c, x + 2, y + 2, 12, 12, PAL.ink3); text(c, name[0].toUpperCase(), x + 8, y + 4, { align: 'c', color: PAL.gold1 });
}
export { textW };
