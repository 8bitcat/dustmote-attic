// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<en|sv>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
// Bilderna: 1 växthuset på dagen med tre fynd inringade och «Hitta 8 gömda saker» (p2, 18 dec), 2 nattläget med lyktan, 3 huset på startskärmen, 4 faster Ottilias
// brev, 5 samlarboken, 6 dagens rum med kompisarnas tider.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
// --ppo: bara PPO-varianten «Brevet först» (13, 20 dec): brevet över huset med rubriken PPO_RUBRIK → <enhet>-ppo.png
const PPO = process.argv.includes('--ppo');
const argv = process.argv.filter((a) => a !== '--ppo');
const SPRAK = argv[2] && argv[2] !== 'alla' ? [argv[2]] : argv[2] === 'alla' ? ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 } };
const ENHETER = argv[3] ? [argv[3]] : ['iphone69', 'iphone65', 'ipad'];
const PPO_RUBRIK = { en: 'A house full of secrets', sv: 'Ett hus fullt av hemligheter', de: 'Ein Haus voller Geheimnisse', fr: 'Une maison pleine de secrets',
  es: 'Una casa llena de secretos', it: 'Una casa piena di segreti', pt: 'Uma casa cheia de segredos', nl: 'Een huis vol geheimen', da: 'Et hus fuldt af hemmeligheder',
  nb: 'Et hus fullt av hemmeligheter', fi: 'Talo täynnä salaisuuksia', pl: 'Dom pełen tajemnic', tr: 'Sırlarla dolu bir ev', id: 'Rumah penuh rahasia', ms: 'Rumah penuh rahsia' };
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Brassy Owl', rang: 7, streak: 9, inne: true, idag: { stjarnor: 3, tips: 41, ledtradar: 0 } },
  { kod: '555111', namn: 'Mossy Lantern', rang: 5, streak: 4, inne: false, idag: { stjarnor: 2, tips: 73, ledtradar: 1 } },
  { kod: '777444', namn: 'Tiny Sparrow', rang: 2, streak: 0, inne: false, idag: null },
] };
// p2: rubriken på första bilden
const RUBRIK = { en: 'Find 8 hidden things', sv: 'Hitta 8 gömda saker', de: 'Finde 8 versteckte Dinge', fr: 'Trouve 8 objets cachés', es: 'Encuentra 8 objetos ocultos',
  it: 'Trova 8 oggetti nascosti', pt: 'Ache 8 objetos escondidos', nl: 'Vind 8 verborgen dingen', da: 'Find 8 skjulte ting', nb: 'Finn 8 skjulte ting', fi: 'Löydä 8 piilotettua esinettä',
  pl: 'Znajdź 8 ukrytych rzeczy', tr: '8 gizli şeyi bul', id: 'Temukan 8 benda tersembunyi', ms: 'Cari 8 benda tersembunyi' };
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
      daily: { [idag]: { done: true, best: 58, stars: 3, tries: 2 } }, days: [idag], nick: 'Curious Quill', seen: { guide: 1, firstFind: 1, offerHus: 1, combo: 1, tipGata: 1, tipSkugga: 1, decorTold: 8, decorN: 8 },
      sessions: 9, tot: { rooms: 10, objects: 80, wrong: 6, hintsUsed: 3 }, t0: Date.now() - 6 * 864e5 }));
    localStorage.setItem('dustmote.ljud', JSON.stringify({ music: false, sfx: false }));
  });
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&jul=0${enh.startsWith('iphone') ? '&notch=1' : ''}`);   // utan säsongsknappen
  await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  // samlarboken: de flesta sakerna redan hittade
  await ev(async () => { const { OBJ_IDS } = await import('/js/data.js'); const S = window.__dm.S; OBJ_IDS.forEach((id, i) => { if ((i * 7 + 3) % 9 > 1) S.found[id] = 1 + (i % 3); }); window.__dm.persist(); });
  const mapp = path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  const modal = (m, data = null) => ev(([m, d]) => { const G = window.__dm.G; G.queue = []; G.modal = m; G.mdata = d; }, [m, data]);
  let n = 0;
  if (PPO) {
    await ev(() => { window.__dm.goHome(); window.__dm.G.modal = null; window.__dm.G.queue = []; });
    await pg.waitForTimeout(3000);
    await modal('letter', { i: 0 });
    await ev(async (rubrik) => {
      const f = await import('/js/font.js'), gfx = await import('/js/gfx.js');
      window.__overlay = (c) => {
        const V = gfx.V, ord = rubrik.split(' ');
        let rader = [rubrik];
        if (f.textW(rubrik) * 2 + 20 > V.cw - 10) { let bast = null; for (let k = 1; k < ord.length; k++) { const r2 = [ord.slice(0, k).join(' '), ord.slice(k).join(' ')], w = Math.max(...r2.map((t) => f.textW(t))); if (!bast || w < bast.w) bast = { r2, w }; } rader = bast.r2; }
        const tw = Math.max(...rader.map((t) => f.textW(t))) * 2 + 20, x = Math.round((V.W - tw) / 2), y = V.top + 4;
        gfx.panel(c, x, y, tw, 10 + 18 * rader.length, 'paper', false);
        rader.forEach((t, k) => f.text(c, t, V.W / 2, y + 5 + k * 18, { align: 'c', color: gfx.PAL.re2, scale: 2 }));
      };
    }, PPO_RUBRIK[lang] || PPO_RUBRIK.en);
    await pg.waitForTimeout(800);
    await pg.screenshot({ path: path.join(mapp, `${enh}-ppo.png`) });
    await ev(() => { window.__overlay = null; });
    console.log(`✓ ${lang} ${enh}: ppo`);
    await pg.close();
    continue;
  }
  const bild = async (vanta = 400) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${++n}.png`) }); };
  const hitta = (k) => ev(async (k) => { const m = await import('/js/scene.js'); const R = m.current(); for (let i = 0; i < k; i++) { const it = R.items.find((x) => !x.found); if (!it) break; m._scene.tapRoom(m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2)); } }, k);

  // 1. växthuset på dagen: tre saker hittade, tre till inringade och rubriken överst (p2)
  await ev(() => { window.__dm.G.modal = null; window.__dm.G.queue = []; window.__dm.startRoom(4, 'dag', { seed: 'store-1' }); });
  await pg.waitForTimeout(700); await hitta(3); await pg.waitForTimeout(1300);
  await ev(() => { const R = window.__dm.current(); R.combo = 0; R.lastT = null; window.__dm.G.modal = null; });
  await ev(async (rubrik) => {
    const m = await import('/js/scene.js'), f = await import('/js/font.js'), gfx = await import('/js/gfx.js');
    const R = m.current(), ringar = R.items.filter((x) => !x.found).slice(0, 3);
    window.__overlay = (c) => {
      if (!R || m.current() !== R) return;
      for (const it of ringar) {
        const p = m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2), rr = Math.max(it.w, it.h) * 0.9 * Math.max(1, R.z * 0.8) + 5;
        c.strokeStyle = gfx.PAL.ink0; c.lineWidth = 4; c.beginPath(); c.arc(Math.round(p.x), Math.round(p.y), rr, 0, Math.PI * 2); c.stroke();
        c.strokeStyle = gfx.PAL.re1; c.lineWidth = 2; c.beginPath(); c.arc(Math.round(p.x), Math.round(p.y), rr, 0, Math.PI * 2); c.stroke();
      }
      // stor text; blir den för bred delas den på två rader
      const V = gfx.V, ord = rubrik.split(' ');
      let rader = [rubrik];
      if (f.textW(rubrik) * 2 + 20 > V.cw - 10) { let bast = null; for (let k = 1; k < ord.length; k++) { const r2 = [ord.slice(0, k).join(' '), ord.slice(k).join(' ')], w = Math.max(...r2.map((t) => f.textW(t))); if (!bast || w < bast.w) bast = { r2, w }; } rader = bast.r2; }
      const tw = Math.max(...rader.map((t) => f.textW(t))) * 2 + 20, x = Math.round((V.W - tw) / 2), y = m._scene.layout().vy + 6;
      gfx.panel(c, x, y, tw, 10 + 18 * rader.length, 'paper', false);
      rader.forEach((t, k) => f.text(c, t, V.W / 2, y + 5 + k * 18, { align: 'c', color: gfx.PAL.re2, scale: 2 }));
    };
  }, RUBRIK[lang] || RUBRIK.en);
  await bild(700);
  await ev(() => { window.__overlay = null; });
  // 2. musikrummet på natten: lyktan på en av sakerna
  await ev(() => { window.__dm.G.modal = null; window.__dm.startRoom(5, 'natt', { seed: 'store-2' }); });
  await pg.waitForTimeout(600); await hitta(2); await pg.waitForTimeout(3500); // vänta ut rutan «Samlingen är hel» (visas 0,7 s efter fyndet i 2,6 s)
  await ev(async () => { const m = await import('/js/scene.js'); const R = m.current(), cx = 108, cy = 120, it = R.items.filter((x) => !x.found).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy))[0]; R.lantern = { x: it.x + it.w / 2 + 14, y: it.y + it.h / 2 - 8 }; });
  await bild(600);
  // 3. huset (vänta ut rutor från rummen, de visas 2,6 s)
  await ev(() => { window.__dm.goHome(); window.__dm.G.modal = null; window.__dm.G.queue = []; });
  await bild(3000);
  // 4. brevet  5. samlarboken  6. dagens rum med kompisarna
  await modal('letter', { i: 2 }); await bild(500);
  await modal('book', {}); await bild(500);
  await modal('dagens', {}); await bild(1200);
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
console.log(fel.length ? fel.join('\n') : 'inga fel');
