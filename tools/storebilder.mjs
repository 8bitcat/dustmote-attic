// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
// Bilderna: 1 biblioteket på dagen med en ledtråd, 2 nattläget med lyktan, 3 huset på startskärmen, 4 faster Ottilias
// brev, 5 samlarboken, 6 dagens rum med kompisarnas tider.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const SPRAK = process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 } };
const ENHETER = process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Brassy Owl', rang: 7, streak: 9, inne: true, idag: { stjarnor: 3, tips: 41, ledtradar: 0 } },
  { kod: '555111', namn: 'Mossy Lantern', rang: 5, streak: 4, inne: false, idag: { stjarnor: 2, tips: 73, ledtradar: 1 } },
  { kod: '777444', namn: 'Tiny Sparrow', rang: 2, streak: 0, inne: false, idag: null },
] };
const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch();
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr, hasTouch: true });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(VANNER) }));
  // en spelare som kommit en bit in i huset: sex rum öppna, fem brev, en svit och dagens rum klart
  await pg.addInitScript(() => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const done = { '0-dag': 3, '0-natt': 3, '0-skugga': 2, '0-ord': 3, '1-dag': 3, '1-natt': 2, '2-dag': 3, '2-natt': 1, '3-dag': 2, '4-dag': 3 };
    localStorage.setItem('dustmote.save', JSON.stringify({ v: 1, keys: 6, hints: 4, lamps: 0, open: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }, done,
      letters: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 }, gift: { i: 3, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' },
      daily: { [idag]: { done: true, best: 58, stars: 3, tries: 2 } }, days: [idag], nick: 'Curious Quill', seen: { guide: 1, firstFind: 1, offerHus: 1 },
      sessions: 9, tot: { rooms: 10, objects: 80, wrong: 6, hintsUsed: 3 }, t0: Date.now() - 6 * 864e5 }));
    localStorage.setItem('dustmote.ljud', JSON.stringify({ music: false, sfx: false }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  // samlarboken: de flesta sakerna redan hittade
  await ev(async () => { const { OBJ_IDS } = await import('/js/data.js'); const S = window.__dm.S; OBJ_IDS.forEach((id, i) => { if ((i * 7 + 3) % 9 > 1) S.found[id] = 1 + (i % 3); }); window.__dm.persist(); });
  const mapp = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  const modal = (m, data = null) => ev(([m, d]) => { const G = window.__dm.G; G.queue = []; G.modal = m; G.mdata = d; }, [m, data]);
  let n = 0;
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const hitta = (k) => ev(async (k) => { const m = await import('/js/scene.js'); const R = m.current(); for (let i = 0; i < k; i++) { const it = R.items.find((x) => !x.found); if (!it) break; m._scene.tapRoom(m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2)); } }, k);

  // 1. biblioteket på dagen: tre saker hittade och en ledtråd som ringar in nästa
  await ev(() => { window.__dm.G.modal = null; window.__dm.G.queue = []; window.__dm.startRoom(1, 'dag', { seed: 'store-1' }); });
  await pg.waitForTimeout(700); await hitta(3); await pg.waitForTimeout(1300);
  await ev(async () => { const m = await import('/js/scene.js'); m.useHint(); });
  await bild(700);
  // 2. musikrummet på natten: lyktan på en av sakerna
  await ev(() => { window.__dm.G.modal = null; window.__dm.startRoom(5, 'natt', { seed: 'store-2' }); });
  await pg.waitForTimeout(600); await hitta(2); await pg.waitForTimeout(1300);
  await ev(async () => { const m = await import('/js/scene.js'); const R = m.current(), cx = 108, cy = 120, it = R.items.filter((x) => !x.found).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0]; R.lantern = { x: it.x + it.w / 2 + 14, y: it.y + it.h / 2 - 8 }; });
  await bild(600);
  // 3. huset
  await ev(() => { window.__dm.goHome(); window.__dm.G.modal = null; window.__dm.G.queue = []; });
  await bild(900);
  // 4. brevet  5. samlarboken  6. dagens rum med kompisarna
  await modal('letter', { i: 2 }); await bild(500);
  await modal('book', {}); await bild(500);
  await modal('dagens', {}); await bild(1200);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
