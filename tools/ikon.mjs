// Ritar appikonen (assets/ui/appicon.png, 1024×1024) och startbilden (assets/ui/splash.png, 2732×2732) i Node.
// app/build.mjs kopierar dem till app/ios/App/App/Assets.xcassets. RGB utan alfakanal (Apple vill ha det så).
// Ikonen: vinden under takbjälkarna, ljuset från det runda fönstret, och ett förstoringsglas som visar en gyllene nyckel.
import { Canvas, png } from './nodcanvas.mjs';
const { Pix, R, noise } = await import('../js/kit.js'), { art } = await import('../js/art.js'), { logo } = await import('../js/ram.js'), { rnd } = await import('../js/gfx.js');
const { gold: Go, oak: Oa, wal: Wa, glass: Gl, cream: Cr, red: Re } = R;
// förstoringsglaset: r = linsens radie
function glas(P, cx, cy, r) {
  const s = Math.SQRT1_2, a = r * 0.98;
  P.c(cx + a * s, cy + a * s, cx + (a + r * 0.34) * s, cy + (a + r * 0.34) * s, r * 0.13, Go);
  P.c(cx + (a + r * 0.36) * s, cy + (a + r * 0.36) * s, cx + (a + r * 1.12) * s, cy + (a + r * 1.12) * s, r * 0.17, Wa, r * 0.22);
  P.c(cx + (a + r * 0.34) * s, cy + (a + r * 0.34) * s, cx + (a + r * 0.42) * s, cy + (a + r * 0.42) * s, r * 0.2, Go);
  P.e(cx, cy, r, r, Go).e(cx, cy, r * 0.88, r * 0.88, Go[4]).e(cx, cy, r * 0.84, r * 0.84, '#8cc0cc').e(cx - r * 0.03, cy - r * 0.03, r * 0.79, r * 0.79, '#bfe3e4').e(cx - r * 0.1, cy - r * 0.12, r * 0.66, r * 0.66, '#dcf2ec').e(cx - r * 0.18, cy - r * 0.2, r * 0.46, r * 0.46, '#f2fbf4');
}
function glans(P, cx, cy, r) { for (let y = -r; y < 0; y++) for (let x = -r; x < 0; x++) { const d = Math.hypot(x, y) / r, v = Math.atan2(-y, -x); if (d > 0.66 && d < 0.75 && v > 0.45 && v < 1.05) P.dot(cx + x, cy + y, '#ffffff'); if (d > 0.66 && d < 0.75 && v > 1.14 && v < 1.24) P.dot(cx + x, cy + y, '#ffffff'); } }
const klistra = (P, L) => { for (let i = 0; i < P.d.length; i++) if (L.d[i]) P.d[i] = L.d[i]; };
{
  const S = 128, P = new Pix(S, S), q = ['#a8714c', '#825440', '#653f35', '#4d2f2c', '#362024'];
  for (let x = 0, i = 0; x < S; x += 14, i++) P.wood(x, 0, 14, S, q, noise(i, 4) < 0.4 ? 3 : 2, true, i * 3).r(x + 13, 0, 1, S, q[4]);
  // ljuset från fönstret i platta steg
  for (const [b, f] of [[30, 1.16], [20, 1.18], [10, 1.16]]) for (let k = 0; k < S; k++) P.sh(18 + k * 0.86 - b * (0.5 + k / 190), 18 + k, b * (1 + k / 95), 1, f);
  // golvet
  for (let y = 104, i = 0; y < S; y += 8, i++) for (let x = -((i * 23) % 50); x < S; x += 50) P.wood(x, y, 50, 8, Oa, i ? 2 : 3, false, i + x).r(x, y + 7, 50, 1, Oa[4]).r(x + 49, y, 1, 8, Oa[4]); P.r(0, 102, S, 2, q[4]);
  // takstolarna
  { const L = new Pix(S, S); for (const s of [0, 1]) { const X = (v) => (s ? S - v : v); L.p([[X(0), 66], [X(0), 52], [X(52), -6], [X(64), -6]], Oa, s ? 3 : 2).l(X(0), 52, X(52), -6, Oa[s ? 2 : 0]).l(X(0), 53, X(53), -6, Oa[s ? 2 : 1]).l(X(0), 65, X(63), -6, Oa[4]); } L.outline(); klistra(P, L); }
  // fönstret
  { const L = new Pix(S, S); L.e(23, 23, 17, 17, Oa).e(23, 23, 13.5, 13.5, Oa[4]).e(23, 23, 12.6, 12.6, '#ffe9a8').e(20, 20, 8.6, 8.6, '#fffbe2').r(21.5, 10.4, 3, 25.2, Oa[1]).r(24, 10.4, 1, 25.2, Oa[3]).r(10.4, 21.5, 25.2, 3, Oa[1]).r(10.4, 24, 25.2, 1, Oa[3]); L.outline(); klistra(P, L); }
  for (let i = 0; i < 30; i++) { const u = rnd(i * 7 + 1), v = rnd(i * 13 + 5), x = 30 + u * 88 + (v - 0.5) * 40, y = 26 + u * 80 + (0.5 - v) * 30; if (i % 5 === 0) P.r(x - 1, y, 3, 1, '#ffe9a8').r(x, y - 1, 1, 3, '#ffe9a8').dot(x, y, '#ffffff'); else P.dot(x, y, i % 2 ? '#fff3cf' : '#f2c878'); }
  // glaset med skugga och nyckel
  const cx = 61, cy = 66, r = 38, L = new Pix(S, S); glas(L, cx, cy, r); L.outline(0.3);
  for (let y = 0; y < S - 4; y++) for (let x = 0; x < S - 3; x++) if (L.d[y * S + x] && !L.d[(y + 4) * S + x + 3]) P.sh(x + 3, y + 4, 1, 1, 0.55);
  klistra(P, L);
  const ut = new Canvas(S, S), c = ut.getContext('2d'); c.drawImage(P.canvas(), 0, 0);
  const n = art('key', 3.7); c.globalAlpha = 0.22; c.drawImage(art('key', 3.7, 0, '#2a4a5c'), Math.round(cx - n.width / 2) + 2, Math.round(cy - n.height / 2) + 3); c.globalAlpha = 1; c.drawImage(n, Math.round(cx - n.width / 2), Math.round(cy - n.height / 2));
  const G = new Pix(S, S); glans(G, cx, cy, r); c.drawImage(G.canvas(), 0, 0);
  png(ut, 'assets/ui/appicon.png', 8);
}
{
  // startbilden: glaset och logotypen på mörk ek, 8 skärmbildpunkter per bildpunkt (2736 → 2732)
  const S = 342, P = new Pix(S, S); P.r(0, 0, S, S, '#33211d'); for (const [r, f] of [[74, 1.14], [56, 1.16], [40, 1.18]]) for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y)); P.sh(171 - w, 156 + y, w * 2, 1, f); }
  const L = new Pix(S, S); glas(L, 164, 148, 26); L.outline(0.3); klistra(P, L);
  const ut = new Canvas(S, S), c = ut.getContext('2d'); c.drawImage(P.canvas(), 0, 0); const n = art('key', 2.5); c.drawImage(n, Math.round(164 - n.width / 2), Math.round(148 - n.height / 2)); const G = new Pix(S, S); glans(G, 164, 148, 26); c.drawImage(G.canvas(), 0, 0);
  const a = logo('DUSTMOTE'), b = logo('ATTIC'); c.drawImage(a, 171 - (a.width >> 1), 204); c.drawImage(b, 171 - (b.width >> 1), 223);
  png(ut, 'assets/ui/splash.png', 8, 2732, 2732);
}
void Cr; void Re; void Gl;
console.log('✓ appicon.png 1024×1024 och splash.png 2732×2732');
