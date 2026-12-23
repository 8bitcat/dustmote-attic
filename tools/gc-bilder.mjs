// Prestationsbilderna till Game Center: en mässingsmedalj med spelets egen sak i mitten, ritad i 64×64 bildpunkter och
// 8 skärmbildpunkter per bildpunkt → app/store/gc/<id>.png (512×512 RGB). Samma bild på alla språk (ingen text).
// Översikt: tools/out/gc.png.   node tools/gc-bilder.mjs
import fs from 'node:fs';
import { Canvas, png } from './nodcanvas.mjs';
const { Pix, R, noise } = await import('../js/kit.js'), { art, star } = await import('../js/art.js');
// id → [sak, inre ramp, svårighet 1–3 (fler nitar runt kanten)]
const MEDALJ = {
  forsta: ['i_hint', 'teal', 1], tre_rum: ['key', 'teal', 1], alla_rum: ['i_house', 'purple', 3], tre_stjarnor: ['i_star', 'teal', 1],
  natt: ['lantern', 'blue', 2], gata: ['monocle', 'blue', 2], stjarnor_90: ['xstar', 'blue', 2], stjarnor_180: ['crown', 'purple', 3],
  brev_12: ['envelope', 'blue', 2], lucka: ['locket', 'purple', 3], samling: ['seal', 'teal', 1], samlingar: ['medal', 'purple', 3],
  kombo_5: ['watch', 'blue', 2], svit_7: ['i_streak', 'blue', 2], dagens_10: ['i_daily', 'blue', 2], julvinden: ['ornament', 'leaf', 2],
  inred: ['i_hammer', 'teal', 2],
};
const N = 64, G = R.gold, ut = new Canvas(6 * 68, 3 * 68), u = ut.getContext('2d');
fs.mkdirSync('app/store/gc', { recursive: true }); fs.mkdirSync('tools/out', { recursive: true });
Object.entries(MEDALJ).forEach(([id, [sak, ramp, niva]], nr) => {
  const P = new Pix(N, N), q = R[ramp], v = ['#6a4c40', '#543a32', '#432e28', '#33221f', '#241719'];
  for (let y = 0, i = 0; y < N; y += 9, i++) P.wood(-((i * 17) % 30), y, 40, 9, v, 2, false, i).wood(40 - ((i * 17) % 30), y, 60, 9, v, noise(i, 1) < 0.5 ? 3 : 2, false, i + 9);
  const L = new Pix(N, N), nit = [0, 4, 6, 8][niva];
  L.e(32, 32, 29, 29, G).e(32, 32, 24.6, 24.6, G[4]).e(32, 32, 23.6, 23.6, q[4]).e(32, 32, 22.8, 22.8, q[3]).e(31, 30.6, 20.6, 20.6, q[2]).e(29.4, 28.4, 15, 15, q[1]);
  for (let i = 0; i < nit; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / nit, x = 32 + Math.cos(a) * 26.8, y = 32 + Math.sin(a) * 26.8; if (niva === 3) L.p(star(x, y, 2.8, 1.2), G[4]).p(star(x - 0.4, y - 0.4, 2.2, 1), G[0]); else L.e(x, y, 1.6, 1.6, G[4]).r(x - 1, y - 1, 2, 2, G[0]); }
  L.outline(0.3);
  for (let y = 0; y < N - 3; y++) for (let x = 0; x < N - 2; x++) if (L.d[y * N + x]) P.sh(x + 2, y + 3, 1, 1, 1);
  P.on(() => { for (let y = -30; y <= 30; y++) { const w = Math.floor(Math.sqrt(900 - y * y)); P.r(34 - w, 35 + y, w * 2, 1, v[4]); } });
  for (let i = 0; i < P.d.length; i++) if (L.d[i]) P.d[i] = L.d[i];
  const k = new Canvas(N, N), c = k.getContext('2d'); c.drawImage(P.canvas(), 0, 0);
  const s = art(sak, 2), x = Math.round(32 - s.width / 2), y = Math.round(32 - s.height / 2); c.globalAlpha = 0.35; c.drawImage(art(sak, 2, 0, '#241614'), x + 2, y + 2); c.globalAlpha = 1; c.drawImage(s, x, y);
  png(k, `app/store/gc/${id}.png`, 8); u.drawImage(k, (nr % 6) * 68, Math.floor(nr / 6) * 68);
});
png(ut, 'tools/out/gc.png', 3); console.log(Object.keys(MEDALJ).length, 'bilder 512×512');
