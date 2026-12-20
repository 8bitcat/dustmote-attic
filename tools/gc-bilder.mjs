// Prestationsbilderna till Game Center (1.3): en mässingsmedalj med spelets egen sprite i mitten, ritad i 64×64
// bildpunkter och förstorad 8 gånger utan utjämning → app/store/gc/<id>.png (512×512, utan genomskinlighet).
// Samma bild på alla språk (ingen text). En översiktsbild: shots/gc-bilder.png.   node tools/gc-bilder.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
// id → [sprite, inre färg (PAL-nyckel), svårighet 1–3 (fler nitar runt kanten)]
const MEDALJ = {
  forsta: ['i_hint', 'te2', 1], tre_rum: ['key', 'te2', 1], alla_rum: ['i_house', 're2', 3], tre_stjarnor: ['i_star', 'te2', 1],
  natt: ['lantern', 'night', 2], gata: ['monocle', 'bl2', 2], stjarnor_90: ['xstar', 'bl2', 2], stjarnor_180: ['crown', 're2', 3],
  brev_12: ['envelope', 'bl2', 2], lucka: ['locket', 're2', 3], samling: ['seal', 'te2', 1], samlingar: ['medal', 're2', 3],
  kombo_5: ['watch', 'bl2', 2], svit_7: ['i_streak', 'te2', 2], dagens_10: ['i_daily', 'bl2', 2], julvinden: ['ornament', 'gr2', 2],
  inred: ['i_hammer', 'te2', 2],
};
const PORT = 9400 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT);
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 400, height: 800 } });
await pg.route('**/*8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&jul=0`);
await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 30000 });
const bilder = await pg.evaluate(async (MEDALJ) => {
  const { sprite, PAL, discCanvas } = await import('/js/gfx.js');
  const ut = {};
  const N = 64;
  const ring = (g, cx, cy, r, col) => { const k = discCanvas(r, col); g.drawImage(k, Math.round(cx - k.width / 2), Math.round(cy - k.height / 2)); };
  for (const [id, [namn, inre, niva]] of Object.entries(MEDALJ)) {
    const k = document.createElement('canvas'); k.width = N; k.height = N; const g = k.getContext('2d'); g.imageSmoothingEnabled = false;
    // vinden i skymningen: mörkt trä med dammkorn (fast mönster, samma varje gång)
    g.fillStyle = PAL.ink1; g.fillRect(0, 0, N, N);
    g.fillStyle = PAL.ink2; for (let y = 4; y < N; y += 8) g.fillRect(0, y, N, 1);
    g.fillStyle = PAL.ink3; for (const [x, y] of [[6, 9], [55, 7], [9, 54], [57, 52], [31, 3], [3, 33], [60, 30], [28, 60]]) g.fillRect(x, y, 1, 1);
    // medaljen: kontur, mässingsring med ljus uppifrån vänster, inre fält
    ring(g, 32, 32, 30, PAL.ink0);
    ring(g, 32, 32, 29, PAL.br3);
    ring(g, 31, 31, 27, PAL.br1);
    ring(g, 32, 32, 27, PAL.br2);
    ring(g, 32, 32, 23, PAL.ink0);
    const fy = PAL[inre] || PAL.te2;
    ring(g, 32, 32, 22, fy);
    // nitar runt ringen: fler för svårare prestationer
    const nit = niva === 3 ? 8 : niva === 2 ? 6 : 4;
    for (let i = 0; i < nit; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / nit, x = Math.round(32 + Math.cos(a) * 25.5), y = Math.round(32 + Math.sin(a) * 25.5);
      g.fillStyle = PAL.br4; g.fillRect(x - 1, y - 1, 2, 2); g.fillStyle = PAL.br0; g.fillRect(x - 1, y - 1, 1, 1);
    }
    // ljuset i det inre fältet: en bågformad glans uppe till vänster
    g.fillStyle = 'rgba(255,246,224,0.16)'; for (let y = 12; y < 26; y++) for (let x = 12; x < 30; x++) { const d = Math.hypot(x - 32, y - 32); if (d > 17 && d < 21 && x + y < 46) g.fillRect(x, y, 1, 1); }
    // spriten, största heltalsskala som ryms (högst 34 bildpunkter)
    const s = sprite(namn);
    const sk = Math.max(1, Math.floor(34 / Math.max(s.width, s.height)));
    const w = s.width * sk, h = s.height * sk, x0 = Math.round(32 - w / 2), y0 = Math.round(32 - h / 2);
    // markskugga under saken
    g.fillStyle = 'rgba(22,15,13,0.45)'; g.fillRect(x0 + sk, y0 + h - sk, w - sk, sk * 2);
    g.drawImage(s, x0, y0, w, h);
    const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(k, 0, 0, 512, 512);
    ut[id] = c.toDataURL('image/png');
  }
  return ut;
}, MEDALJ);
fs.mkdirSync('app/store/gc', { recursive: true });
for (const [id, url] of Object.entries(bilder)) fs.writeFileSync(`app/store/gc/${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
// översikt
const html = `<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;width:1080px">${Object.keys(bilder).map((id) => `<div style="width:180px;text-align:center;color:#eee;font:12px sans-serif"><img src="${bilder[id]}" width="170"><br>${id}</div>`).join('')}</body>`;
const p2 = await br.newPage({ viewport: { width: 1080, height: 600 } });
await p2.setContent(html); fs.mkdirSync('shots', { recursive: true }); await p2.screenshot({ path: 'shots/gc-bilder.png', fullPage: true });
await br.close(); srv.close();
// PNG utan alfakanal (Apple tar båda, men utan alfa är säkrast)
const { execFileSync } = await import('node:child_process');
execFileSync('python', ['-c', "import glob\nfrom PIL import Image\nfor f in glob.glob('app/store/gc/*.png'):\n    Image.open(f).convert('RGB').save(f, optimize=True)\nprint(len(glob.glob('app/store/gc/*.png')), 'bilder 512x512 RGB')"], { stdio: 'inherit' });
