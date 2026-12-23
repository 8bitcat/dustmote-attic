// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående.
//   node tools/storebilder.mjs [språk|alla] [iphone69|iphone65|ipad] [--ppo]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
// Spelets egen ritkod körs i Node (tools/nodcanvas.mjs), en process per språk, tre åt gången.
// 1 växthuset med tre fynd inringade och rubriken, 2 nattläget med lyktan, 3 huset, 4 faster Ottilias brev, 5 samlarboken,
// 6 dagens rum med kompisarnas tider. --ppo: bara PPO-varianten «Brevet först» → <enhet>-ppo.png
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const PPO = process.argv.includes('--ppo'), argv = process.argv.filter((a) => a !== '--ppo');
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const ENHET = { iphone69: [440, 956, 3], iphone65: [414, 896, 3], ipad: [1032, 1376, 2] };
const SPRAK = argv[2] === 'alla' ? ALLA : argv[2] ? [argv[2]] : ['en', 'sv'], ENHETER = argv[3] ? [argv[3]] : Object.keys(ENHET);
if (SPRAK.length > 1) {
  const ko = SPRAK.slice(); let fel = 0;
  const arbetare = async () => { while (ko.length) { const l = ko.shift(); await new Promise((ok) => spawn(process.execPath, [fileURLToPath(import.meta.url), l, ...(argv[3] ? [argv[3]] : []), ...(PPO ? ['--ppo'] : [])], { stdio: 'inherit' }).on('exit', (k) => { if (k) fel++; ok(); })); } };
  await Promise.all([arbetare(), arbetare(), arbetare()]); console.log(fel ? `${fel} språk misslyckades` : 'alla språk klara'); process.exit(fel ? 1 : 0);
}
const lang = SPRAK[0];
const PPO_RUBRIK = { en: 'A house full of secrets', sv: 'Ett hus fullt av hemligheter', de: 'Ein Haus voller Geheimnisse', fr: 'Une maison pleine de secrets',
  es: 'Una casa llena de secretos', it: 'Una casa piena di segreti', pt: 'Uma casa cheia de segredos', nl: 'Een huis vol geheimen', da: 'Et hus fuldt af hemmeligheder',
  nb: 'Et hus fullt av hemmeligheter', fi: 'Talo täynnä salaisuuksia', pl: 'Dom pełen tajemnic', tr: 'Sırlarla dolu bir ev', id: 'Rumah penuh rahasia', ms: 'Rumah penuh rahsia' };
const RUBRIK = { en: 'Find 8 hidden things', sv: 'Hitta 8 gömda saker', de: 'Finde 8 versteckte Dinge', fr: 'Trouve 8 objets cachés', es: 'Encuentra 8 objetos ocultos',
  it: 'Trova 8 oggetti nascosti', pt: 'Ache 8 objetos escondidos', nl: 'Vind 8 verborgen dingen', da: 'Find 8 skjulte ting', nb: 'Finn 8 skjulte ting', fi: 'Löydä 8 piilotettua esinettä',
  pl: 'Znajdź 8 ukrytych rzeczy', tr: '8 gizli şeyi bul', id: 'Temukan 8 benda tersembunyi', ms: 'Cari 8 benda tersembunyi' };
const VANNER = { ok: true, kod: '482915', vanner: [
  { kod: '222333', namn: 'Brassy Owl', rang: 7, streak: 9, inne: true, idag: { stjarnor: 3, tips: 41, ledtradar: 0 } },
  { kod: '555111', namn: 'Mossy Lantern', rang: 5, streak: 4, inne: false, idag: { stjarnor: 2, tips: 73, ledtradar: 1 } },
  { kod: '777444', namn: 'Tiny Sparrow', rang: 2, streak: 0, inne: false, idag: null },
] };
globalThis.__fraga = `?lang=${lang}&jul=0`;
const { png } = await import('./nodcanvas.mjs');
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => VANNER, text: async () => JSON.stringify(VANNER) });
// en spelare som kommit en bit in i huset: sex rum öppna, fem brev, en svit och dagens rum klart
const nu = new Date(), idag = `${nu.getFullYear()}-${String(nu.getMonth() + 1).padStart(2, '0')}-${String(nu.getDate()).padStart(2, '0')}`;
localStorage.setItem('dustmote.save', JSON.stringify({ v: 1, pv: 2, keys: 30, hints: 4, lamps: 0, open: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 },
  done: { '0-dag': 3, '0-natt': 3, '0-skugga': 2, '0-ord': 3, '1-dag': 3, '1-natt': 2, '2-dag': 3, '2-natt': 1, '3-dag': 2, '4-dag': 3 }, letters: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 },
  gift: { i: 3, last: idag }, streak: { n: 6, last: idag, best: 6, freeze: '' }, daily: { [idag]: { done: true, best: 58, stars: 3, tries: 2 } }, days: [idag], nick: 'Curious Quill',
  seen: { guide: 1, first: 1, firstFind: 1, offerHus: 1, combo: 1, tipGata: 1, tipSkugga: 1, decorTold: 8, decorN: 8 }, sessions: 9, tot: { rooms: 10, objects: 80, wrong: 6, hintsUsed: 3 }, t0: Date.now() - 6 * 864e5 }));
const gfx = await import('../js/gfx.js'), { V, ctx, PAL, ringC, panel } = gfx, f = await import('../js/font.js'), ui = await import('../js/ui.js');
const { G } = await import('../js/app.js'), { S } = await import('../js/state.js'), m = await import('../js/scene.js'), sk = await import('../js/screens.js'), { OBJ_IDS } = await import('../js/data.js');
OBJ_IDS.forEach((id, i) => { if ((i * 7 + 3) % 9 > 1) S.found[id] = 1 + (i % 3); });
const mapp = `app/store/skarmbilder/${lang}`; fs.mkdirSync(mapp, { recursive: true });
let over = null;
const steg = (n) => { for (let k = 0; k < n; k++) { G.t += 0.05; if (G.screen === 'room') m.updateScene(0.05); } };
function rita() { ui.anim.mT = G.t - 5; ui.anim.t = G.t; ui.begin(); if (G.screen === 'room') m.drawScene(ctx); else sk.drawHome(ctx); if (G.modal) sk.drawModal(ctx); over?.(ctx); ui.end(); }
// rubriken på en papperslapp; blir den för bred delas den på två rader
function rubrik(t, y) {
  const ord = t.split(' '); let rader = [t];
  if (f.textW(t) * 2 + 24 > V.cw - 10) { let bast = null; for (let k = 1; k < ord.length; k++) { const r2 = [ord.slice(0, k).join(' '), ord.slice(k).join(' ')], w = Math.max(...r2.map((s) => f.textW(s))); if (!bast || w < bast.w) bast = { r2, w }; } rader = bast.r2; }
  const tw = Math.max(...rader.map((s) => f.textW(s))) * 2 + 24, h = 10 + 18 * rader.length;
  panel(ctx, Math.round((V.W - tw) / 2), y, tw, h, 'paper', false); rader.forEach((s, k) => f.text(ctx, s, V.W / 2, y + 6 + k * 18, { align: 'c', color: PAL.re2, scale: 2 }));
}
const vila = () => new Promise((r) => setTimeout(r, 30));
for (const enh of ENHETER) {
  const [iw, ih, dpr] = ENHET[enh]; globalThis.innerWidth = iw; globalThis.innerHeight = ih; globalThis.devicePixelRatio = dpr; location.search = globalThis.__fraga + (enh === 'ipad' ? '' : '&notch=1'); gfx.resize();
  const spara = (namn) => { rita(); png(gfx.cv, `${mapp}/${enh}-${namn}.png`, V.S, iw * dpr, ih * dpr); };
  const hem = () => { sk.goHome(); G.modal = null; G.queue = []; steg(70); }, ruta = async (n, d) => { G.queue = []; G.modal = n; G.mdata = d; steg(20); rita(); await vila(); };
  if (PPO) { hem(); await ruta('letter', { i: 0 }); over = () => rubrik(PPO_RUBRIK[lang], V.top + 4); spara('ppo'); over = null; continue; }
  const hitta = (k) => { const R = m.current(); for (let i = 0; i < k; i++) { const it = R.items.find((x) => !x.found); it.found = true; it.ft = G.t; R.found++; } };
  // 1. växthuset på dagen: tre saker hittade, tre till inringade
  m.startRoom(4, 'dag', { seed: 'store-1' }); steg(14); hitta(3); steg(40);
  { const R = m.current(), kvar = R.items.filter((x) => !x.found).slice(0, 3);
    over = (c) => { for (const it of kvar) { const p = m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2), r = Math.round(Math.max(it.w, it.h) * 0.85 * R.z + 4); ringC(c, p.x, p.y, r + 1, PAL.ink0, 1); ringC(c, p.x, p.y, r, PAL.re1, 2); ringC(c, p.x, p.y, r - 2, PAL.re0, 1); } rubrik(RUBRIK[lang], m._scene.layout().vy + 5); }; }
  spara(1); over = null;
  // 2. musikrummet på natten: lyktan på en av sakerna
  m.startRoom(5, 'natt', { seed: 'store-2' }); steg(12); hitta(2); steg(60);
  { const R = m.current(), it = R.items.filter((x) => !x.found).sort((a, b) => Math.hypot(a.x - 108, a.y - 120) - Math.hypot(b.x - 108, b.y - 120))[0]; R.lantern = { x: it.x + it.w / 2 + 14, y: it.y + it.h / 2 - 8 }; }
  spara(2);
  hem(); spara(3);
  await ruta('letter', { i: 2 }); spara(4); await ruta('book', {}); spara(5); await ruta('dagens', {}); steg(500); rita(); await vila(); spara(6);
}
console.log(`✓ ${lang}: ${ENHETER.join(', ')}`, globalThis.__ofl?.size ? 'text som inte får plats: ' + [...globalThis.__ofl].join('; ') : ''); process.exit(0);
