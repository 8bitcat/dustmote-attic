// En liten canvas i ren Node, så att spelets grafik kan ritas och granskas utan webbläsare (snabbt, även när datorn är
// belastad). Klarar det spelet använder: fillRect, drawImage utan utjämning, klippning, alfa och blandningslägen.
// Importera den här filen FÖRE spelets moduler. png(canvas, fil, skala) sparar en bild.
import zlib from 'node:zlib';
import fs from 'node:fs';
const kol = new Map();
function farg(s) {
  let v = kol.get(s); if (v) return v;
  if (s[0] === '#') { const h = s.length === 4 ? [...s.slice(1)].map((c) => c + c).join('') : s.slice(1); v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), h.length > 6 ? parseInt(h.slice(6, 8), 16) / 255 : 1]; }
  else { const m = s.match(/[\d.]+/g)?.map(Number); if (!m) throw new Error('okänd färg ' + s); v = [m[0], m[1], m[2], m[3] ?? 1]; }
  if (v.some(Number.isNaN)) throw new Error('trasig färg ' + s);
  kol.set(s, v); return v;
}
class Ctx {
  constructor(cv) { this.canvas = cv; this.st = []; this.globalAlpha = 1; this.globalCompositeOperation = 'source-over'; this.fillStyle = '#000000'; this.imageSmoothingEnabled = false; this.k = null; this.p = null; }
  save() { this.st.push([this.globalAlpha, this.globalCompositeOperation, this.fillStyle, this.k]); }
  restore() { const s = this.st.pop(); if (s) [this.globalAlpha, this.globalCompositeOperation, this.fillStyle, this.k] = s; }
  beginPath() { this.p = null; }
  rect(x, y, w, h) { this.p = [x, y, x + w, y + h]; }
  clip() { const p = this.p.map(Math.round), k = this.k; this.k = k ? [Math.max(k[0], p[0]), Math.max(k[1], p[1]), Math.min(k[2], p[2]), Math.min(k[3], p[3])] : p; }
  arc() { throw new Error('arc: rundade linjer ska ritas med ringC() i gfx.js'); }
  gr(x0, y0, x1, y1) { const k = this.k, c = this.canvas; return [Math.max(0, x0, k ? k[0] : 0), Math.max(0, y0, k ? k[1] : 0), Math.min(c.width, x1, k ? k[2] : 1e9), Math.min(c.height, y1, k ? k[3] : 1e9)]; }
  blend(i, r, g, b, a) {
    const d = this.canvas.data, o = this.globalCompositeOperation; if (a <= 0) return;
    if (o === 'destination-out') { d[i + 3] *= 1 - a; return; }
    if (o === 'lighter') { d[i] = Math.min(255, d[i] + r * a); d[i + 1] = Math.min(255, d[i + 1] + g * a); d[i + 2] = Math.min(255, d[i + 2] + b * a); d[i + 3] = Math.min(255, d[i + 3] + a * 255); return; }
    if (a >= 1) { d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255; return; }
    const da = d[i + 3] / 255, ut = a + da * (1 - a);
    d[i] = (r * a + d[i] * da * (1 - a)) / ut; d[i + 1] = (g * a + d[i + 1] * da * (1 - a)) / ut; d[i + 2] = (b * a + d[i + 2] * da * (1 - a)) / ut; d[i + 3] = ut * 255;
  }
  fillRect(x, y, w, h) { const [r, g, b, a] = farg(this.fillStyle), W = this.canvas.width, A = a * this.globalAlpha, [x0, y0, x1, y1] = this.gr(Math.round(x), Math.round(y), Math.round(x + w), Math.round(y + h)); for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) this.blend((yy * W + xx) * 4, r, g, b, A); }
  clearRect(x, y, w, h) { const W = this.canvas.width; for (let yy = Math.max(0, y); yy < Math.min(this.canvas.height, y + h); yy++) this.canvas.data.fill(0, (yy * W + Math.max(0, x)) * 4, (yy * W + Math.min(W, x + w)) * 4); }
  drawImage(im, ...a) {
    if (!im?.data) return;
    const [sx, sy, sw, sh, dx, dy, dw, dh] = a.length === 8 ? a : [0, 0, im.width, im.height, a[0], a[1], a[2] ?? im.width, a[3] ?? im.height], W = this.canvas.width, s = im.data, A = this.globalAlpha;
    const [x0, y0, x1, y1] = this.gr(Math.round(dx), Math.round(dy), Math.round(dx + dw), Math.round(dy + dh));
    for (let y = y0; y < y1; y++) { const v = Math.floor(sy + (y + 0.5 - dy) * sh / dh); if (v < 0 || v >= im.height) continue; for (let x = x0; x < x1; x++) { const u = Math.floor(sx + (x + 0.5 - dx) * sw / dw); if (u < 0 || u >= im.width) continue; const j = (v * im.width + u) * 4; if (s[j + 3]) this.blend((y * W + x) * 4, s[j], s[j + 1], s[j + 2], s[j + 3] / 255 * A); } }
  }
  createImageData(w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; }
  putImageData(im, x, y) { const W = this.canvas.width; for (let yy = 0; yy < im.height; yy++) this.canvas.data.set(im.data.subarray(yy * im.width * 4, (yy + 1) * im.width * 4), ((yy + y) * W + x) * 4); }
}
export class Canvas {
  constructor(w = 300, h = 150) { this._w = w; this._h = h; this.style = {}; this.ny(); }
  ny() { this.data = new Uint8ClampedArray(this._w * this._h * 4); }
  get width() { return this._w; } set width(v) { this._w = v | 0; this.ny(); }
  get height() { return this._h; } set height(v) { this._h = v | 0; this.ny(); }
  getContext() { return (this.c ||= new Ctx(this)); }
  addEventListener() {} getBoundingClientRect() { return { left: 0, top: 0, width: this._w, height: this._h }; }
}
const spelet = new Canvas(), lager = new Map();
const def = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
def('document', { createElement: (t) => (t === 'canvas' ? new Canvas() : { style: {} }), getElementById: () => spelet, body: { appendChild() {} }, addEventListener() {}, documentElement: {}, visibilityState: 'visible' });
def('window', globalThis); def('location', { search: globalThis.__fraga || '?lang=sv&notch=1', hostname: 'localhost', href: '' });
def('localStorage', { getItem: (k) => lager.get(k) ?? null, setItem: (k, v) => lager.set(k, String(v)), removeItem: (k) => lager.delete(k) });
def('getComputedStyle', () => ({ paddingTop: '0', paddingBottom: '0' })); def('addEventListener', () => {}); def('removeEventListener', () => {}); def('requestAnimationFrame', () => 0);
def('innerWidth', +(process.env.W || 390)); def('innerHeight', +(process.env.H || 844)); def('devicePixelRatio', +(process.env.D || 3));
def('Image', class { set src(v) { setTimeout(() => this.onerror?.(), 0); } }); def('Audio', class { play() { return Promise.resolve(); } pause() {} });
def('fetch', () => Promise.reject(new Error('inget nät')));
const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (b) => { let c = 0xffffffff; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const del = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
// RGB utan alfakanal (Apple vill ha det så)
// bw, bh: bildens exakta mått (det som sticker ut till höger och nedåt klipps)
export function png(cv, fil, S = 1, bw = cv.width * S, bh = cv.height * S) {
  const ut = [];
  for (let y = 0; y < bh; y++) {
    if (y % S && y) { ut.push(ut[ut.length - 1]); continue; }
    const rad = Buffer.alloc(1 + bw * 3), v = Math.floor(y / S) * cv.width;
    for (let x = 0; x < bw; x++) { const j = (v + Math.floor(x / S)) * 4; rad[1 + x * 3] = cv.data[j]; rad[2 + x * 3] = cv.data[j + 1]; rad[3 + x * 3] = cv.data[j + 2]; }
    ut.push(rad);
  }
  const h = Buffer.alloc(13); h.writeUInt32BE(bw, 0); h.writeUInt32BE(bh, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(fil, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), del('IHDR', h), del('IDAT', zlib.deflateSync(Buffer.concat(ut), { level: 6 })), del('IEND', Buffer.alloc(0))]));
}
