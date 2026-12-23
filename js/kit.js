// Ritverktyget för Dustmote Attics grafik (omritningen 23 dec 2026). En pixelbuffert med platta toner ur ramper,
// ljus uppifrån vänster och en kontur i grannfärgens mörka ton (aldrig svart).
// Måtten är i enheter. k = bildpunkter per enhet: samma sak ritas med k=1 i rummet och k=2 i listan, så att
// listans bild är större men har lika små bildpunkter (aldrig en förstorad sprite bredvid fina linjer).
export const R = {   // ljus → mörk; ljuset drar mot gult och skuggan mot blåviolett
  gold: ['#fff2b4', '#f4cb66', '#d59c3a', '#a16a26', '#6a411c'], iron: ['#f2f2ea', '#c9c9c6', '#979a9f', '#696c78', '#454654'],
  steel: ['#a3a7ae', '#757983', '#535661', '#3a3b47', '#272733'], oak: ['#e6bd8c', '#c09060', '#976a43', '#6e4a32', '#4a3026'],
  wal: ['#b07c52', '#8a5a3a', '#68412c', '#4a2d23', '#321e1b'], red: ['#fba288', '#e0604c', '#ba3d3a', '#892a35', '#591c2a'],
  teal: ['#bcebdb', '#7ac2b3', '#4f978f', '#366e70', '#254c55'], green: ['#d9e690', '#a2bd58', '#749843', '#4f7039', '#344b30'],
  leaf: ['#b7d177', '#7fa84c', '#588340', '#3d6237', '#2a442f'], blue: ['#c8dff0', '#8aafd4', '#5e82b4', '#435c8e', '#2e3d66'],
  purple: ['#dcbae6', '#ae86c4', '#815ea0', '#5c427c', '#3d2c58'], cream: ['#fffbee', '#f8eacf', '#e6cfa7', '#c4a67f', '#957657'],
  white: ['#ffffff', '#f6f1e8', '#ded6cd', '#b6acaa', '#887f84'], skin: ['#ffe9d0', '#f6caa4', '#dea47e', '#b6795e', '#845046'],
  orange: ['#ffd692', '#f49e4e', '#d67433', '#a24d29', '#6c3023'], black: ['#857c8a', '#5a525f', '#3f3844', '#2c2631', '#1d1822'],
  glass: ['#fbffff', '#d9f1f2', '#a9d4dd', '#79aabe', '#507a93'], clay: ['#f3b082', '#d08254', '#ab603e', '#7f4430', '#542c26'],
  pink: ['#ffdede', '#f2b0b8', '#d8848f', '#a85c70', '#743e54'], plum: ['#c58a98', '#96586a', '#70404f', '#4f2e3d', '#36202d'],
};
export const INK = '#241614';
const cache = new Map();
export const num = (h) => { let v = cache.get(h); if (v === undefined) { const n = parseInt(h.slice(1), 16); v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; cache.set(h, v); } return v; };
const mul = (v, f) => (0xff000000 | (Math.min(255, ((v >> 16) & 255) * f) << 16) | (Math.min(255, ((v >> 8) & 255) * f) << 8) | Math.min(255, (v & 255) * f)) >>> 0;
const blend = (a, b, u) => { const m = (s) => Math.round(((a >> s) & 255) * (1 - u) + ((b >> s) & 255) * u); return (0xff000000 | (m(16) << 16) | (m(8) << 8) | m(0)) >>> 0; };
const INKN = num(INK);
export const noise = (x, y, s = 0) => { let n = Math.imul((x | 0) + s * 131, 374761393) ^ Math.imul((y | 0) + 7, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

export class Pix {
  constructor(w, h, k = 1, ox = 0, oy = 0) { this.w = w; this.h = h; this.k = k; this.ox = ox; this.oy = oy; this.d = new Uint32Array(w * h); this.atop = false; }
  px(x, y, c) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; if (this.atop && !this.d[i]) return; this.d[i] = c; }
  X(x) { return Math.round((x + this.ox) * this.k); }
  Y(y) { return Math.round((y + this.oy) * this.k); }
  // rektangel i en ton (minst en bildpunkt)
  r(x, y, w, h, c) {
    if (w <= 0 || h <= 0) return this;
    const n = num(c), x0 = this.X(x), y0 = this.Y(y), x1 = Math.max(x0 + 1, this.X(x + w)), y1 = Math.max(y0 + 1, this.Y(y + h));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.px(xx, yy, n);
    return this;
  }
  // platta: ljus kant uppe och till vänster, skugga nere och till höger. t = vilken ton ytan har
  b(x, y, w, h, q, t = 2) {
    const x0 = this.X(x), y0 = this.Y(y), x1 = this.X(x + w), y1 = this.Y(y + h), m = num(q[t]), l = num(q[Math.max(0, t - 1)]), s = num(q[Math.min(4, t + 1)]);
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.px(xx, yy, yy === y0 ? l : yy === y1 - 1 || xx === x1 - 1 ? s : xx === x0 ? l : m);
    return this;
  }
  tone(q, l) { return num(q[l > 0.72 ? 0 : l > 0.38 ? 1 : l > -0.12 ? 2 : l > -0.55 ? 3 : 4]); }
  // klot eller ellips: tonen följer ytans lutning mot ljuset. q = ramp eller en färg
  e(cx, cy, rx, ry, q, bias = 0) {
    const k = this.k, flat = typeof q === 'string' ? num(q) : 0; cx += this.ox; cy += this.oy;
    for (let y = Math.floor((cy - ry) * k); y <= (cy + ry) * k; y++) for (let x = Math.floor((cx - rx) * k); x <= (cx + rx) * k; x++) {
      const u = ((x + 0.5) / k - cx) / rx, v = ((y + 0.5) / k - cy) / ry, d = u * u + v * v;
      if (d <= 1) this.px(x, y, flat || this.tone(q, -(u * 0.62 + v * 0.78) * 1.02 + 0.12 * (1 - d) + bias));
    }
    return this;
  }
  // stav med rund profil från (x0,y0) till (x1,y1), radie r0 → r1
  c(x0, y0, x1, y1, r0, q, r1 = r0) {
    const k = this.k, flat = typeof q === 'string' ? num(q) : 0, o = this.ox, p = this.oy, dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1e-6, m = Math.max(r0, r1);
    for (let y = Math.floor((Math.min(y0, y1) + p - m) * k); y <= (Math.max(y0, y1) + p + m) * k; y++) for (let x = Math.floor((Math.min(x0, x1) + o - m) * k); x <= (Math.max(x0, x1) + o + m) * k; x++) {
      const u = (x + 0.5) / k - o, v = (y + 0.5) / k - p, t = Math.max(0, Math.min(1, ((u - x0) * dx + (v - y0) * dy) / L)), r = r0 + (r1 - r0) * t, a = (u - x0 - dx * t) / r, b = (v - y0 - dy * t) / r;
      if (a * a + b * b <= 1) this.px(x, y, flat || this.tone(q, -(a * 0.62 + b * 0.78) + 0.1));
    }
    return this;
  }
  // månghörning i en ton (färg, eller ramp + ton)
  p(pts, q, t = 2) {
    const k = this.k, xs = pts.map((a) => a[0] + this.ox), ys = pts.map((a) => a[1] + this.oy), n = num(typeof q === 'string' ? q : q[t]);
    for (let y = Math.floor(Math.min(...ys) * k); y <= Math.max(...ys) * k; y++) for (let x = Math.floor(Math.min(...xs) * k); x <= Math.max(...xs) * k; x++) {
      const u = (x + 0.5) / k, v = (y + 0.5) / k; let inn = false;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) if ((ys[i] > v) !== (ys[j] > v) && u < (xs[j] - xs[i]) * (v - ys[i]) / (ys[j] - ys[i]) + xs[i]) inn = !inn;
      if (inn) this.px(x, y, n);
    }
    return this;
  }
  // linje, alltid en bildpunkt bred
  l(x0, y0, x1, y1, c) {
    const n = num(c), a = Math.floor((x0 + this.ox) * this.k), b = Math.floor((y0 + this.oy) * this.k), e = Math.floor((x1 + this.ox) * this.k), f = Math.floor((y1 + this.oy) * this.k), s = Math.max(Math.abs(e - a), Math.abs(f - b)) || 1;
    for (let i = 0; i <= s; i++) this.px(Math.round(a + (e - a) * i / s), Math.round(b + (f - b) * i / s), n);
    return this;
  }
  ring(cx, cy, r, c, w = 1) {
    const n = num(c), k = this.k, X = (cx + this.ox) * k, Y = (cy + this.oy) * k, Q = r * k;
    for (let y = Math.floor(Y - Q); y <= Y + Q; y++) for (let x = Math.floor(X - Q); x <= X + Q; x++) { const d = Math.hypot(x + 0.5 - X, y + 0.5 - Y); if (d <= Q && d > Q - w) this.px(x, y, n); }
    return this;
  }
  dot(x, y, c) { this.px(Math.floor((x + this.ox) * this.k), Math.floor((y + this.oy) * this.k), num(c)); return this; }
  // ett hål genom det ritade (nyckelns grepp, ringen, kugghjulets nav)
  hole(cx, cy, rx, ry) {
    const k = this.k, a = cx + this.ox, b = cy + this.oy;
    for (let y = Math.floor((b - ry) * k); y <= (b + ry) * k; y++) for (let x = Math.floor((a - rx) * k); x <= (a + rx) * k; x++) { const u = ((x + 0.5) / k - a) / rx, v = ((y + 0.5) / k - b) / ry; if (u * u + v * v <= 1 && x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = 0; }
    return this;
  }
  // detaljer som bara får hamna på det som redan är ritat
  on(f) { const a = this.atop; this.atop = true; f(this); this.atop = a; return this; }
  // mörkare eller ljusare fält på det ritade
  sh(x, y, w, h, f) {
    const x0 = Math.max(0, this.X(x)), y0 = Math.max(0, this.Y(y)), x1 = Math.min(this.w, this.X(x + w)), y1 = Math.min(this.h, this.Y(y + h));
    for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { const i = yy * this.w + xx; if (this.d[i]) this.d[i] = mul(this.d[i], f); }
    return this;
  }
  // trä: en platta med ådring åt ena hållet, samma mönster varje gång
  wood(x, y, w, h, q, t = 2, vert = false, seed = 0) {
    this.b(x, y, w, h, q, t);
    const a = num(q[Math.min(4, t + 1)]), l = num(q[Math.max(0, t - 1)]), x0 = this.X(x) + 1, y0 = this.Y(y) + 1, W = this.X(x + w) - x0 - 1, H = this.Y(y + h) - y0 - 1;
    if (W < 3 || H < 3) return this;
    const N = vert ? W : H, M = vert ? H : W;
    for (let i = 1; i < N - 1; i += 2) {
      const z = noise(i + x0, y0, seed + 3); if (z < 0.25) continue;
      const len = Math.floor(M * (0.2 + noise(i, x0, seed) * 0.55)), at = Math.floor(noise(y0, i + x0, seed + 5) * (M - len));
      for (let j = 0; j < len; j++) if (noise(j >> 2, i, seed) >= 0.12) this.px(vert ? x0 + i : x0 + at + j, vert ? y0 + at + j : y0 + i, z > 0.82 ? l : a);
    }
    return this;
  }
  // konturen: en bildpunkt runt allt, i en mörk ton av färgen innanför
  outline(f = 0.36) {
    const { w, h, d } = this, o = new Uint32Array(d);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (d[i]) continue;
      const v = (y + 1 < h && d[i + w]) || (y > 0 && d[i - w]) || (x + 1 < w && d[i + 1]) || (x > 0 && d[i - 1]);
      if (v) o[i] = blend(mul(v, f), INKN, 0.55);
    }
    this.d = o; return this;
  }
  bounds() { let a = this.w, b = this.h, c = -1, e = -1; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.d[y * this.w + x]) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > e) e = y; } return c < 0 ? null : [a, b, c - a + 1, e - b + 1]; }
  // färdig canvas. trim: klipp till det ritade. sil: allt i en färg
  canvas(trim = false, sil = null, flip = false) {
    const [x0, y0, w, h] = trim ? this.bounds() || [0, 0, 1, 1] : [0, 0, this.w, this.h], k = document.createElement('canvas'); k.width = w; k.height = h;
    const g = k.getContext('2d'), im = g.createImageData(w, h), u = new Uint32Array(im.data.buffer), s = sil && num(sil);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = this.d[(y0 + y) * this.w + x0 + x]; u[y * w + (flip ? w - 1 - x : x)] = v && s ? s : v; }
    g.putImageData(im, 0, 0); return k;
  }
}
