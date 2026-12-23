// Balansprovet (1.4): spelar en ny spelares första minuter med riktiga tryck, laddar gamla sparfiler (1.3) och kontrollerar att
// inget låses eller försvinner, att sviten aldrig nollas, att högst ett erbjudande visar sig per pass och att tapetrutan ryms på
// alla 15 språk. Skärmbilder i shots/balans-*.png.   node tools/balans-prov.mjs
import { chromium } from 'playwright';
import fs from 'fs';
import { startServer } from './serve.mjs';
const PORT = 9300 + Math.floor(Math.random() * 90), srv = await startServer(PORT), br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), fel = [];
const ok = (v, t) => { if (!v) fel.push(t); console.log(`${v ? '✓' : '✗'} ${t}`); };
fs.mkdirSync('shots', { recursive: true });
const dag = (n) => { const d = new Date(Date.now() + n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
async function sida(spar, { q = 'lang=sv&notch=1&jul=0', kop = null, w = 390, h = 844 } = {}) {
  const cx = await br.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 380 ? 2 : 3 }), pg = await cx.newPage();
  pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message)); pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load/.test(m.text())) fel.push('konsol: ' + m.text()); });
  await pg.route('**/*.8bitcat.io/**', (r) => (r.request().url().includes('dustmote.') ? r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }) : r.fulfill({ status: 204, body: '' })));
  await pg.addInitScript(([s, k]) => { if (s && !localStorage.getItem('dustmote.save')) localStorage.setItem('dustmote.save', s); if (k) localStorage.setItem('dustmote.kop', k); localStorage.setItem('dustmote.ljud', '{"music":false,"sfx":false}'); }, [spar && (typeof spar === 'string' ? spar : JSON.stringify(spar)), kop && JSON.stringify(kop)]);
  await pg.goto(`http://127.0.0.1:${PORT}/?${q}`); await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 30000 }); await pg.waitForTimeout(700);
  return pg;
}
const S = (pg) => pg.evaluate(() => JSON.parse(localStorage.getItem('dustmote.save')));
const tryck = async (pg, lx, ly) => { const p = await pg.evaluate(([x, y]) => { const V = window.__dm.V, r = document.getElementById('game').getBoundingClientRect(); return { x: r.left + x * r.width / V.W, y: r.top + y * r.height / V.H }; }, [lx, ly]); await pg.mouse.click(p.x, p.y); await pg.waitForTimeout(110); };
const sak = (pg) => pg.evaluate(async () => { const m = await import('/js/scene.js'), R = m.current(), it = R.guideIt && !R.guideIt.found && R.guide >= 0 ? R.guideIt : R.items.find((x) => !x.found); return it ? { ...m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2), g: R.guide } : null; });
const bas = (o = {}) => ({ v: 1, keys: 5, hints: 3, lamps: 0, open: { 0: 1, 1: 1, 2: 1, 3: 1 }, done: { '0-dag': 3, '0-natt': 2, '1-dag': 2, '2-dag': 1 }, letters: { 0: 1, 1: 1, 2: 1 }, found: { key: 3 }, coll: {}, streak: { n: 6, last: dag(-1), best: 8, freeze: '' },
  daily: {}, days: [dag(-1)], nick: 'Dusty Owl', seen: { guide: 1, first: 1, firstFind: 1, combo: 1, decorTold: 8 }, sessions: 5, tot: { rooms: 4, objects: 40, wrong: 2, hintsUsed: 1, combo: 3 }, gift: { i: 1, last: dag(0) }, ...o });

const BARA = process.env.BARA;   // BARA=2 kör bara sparfilsprovet (SPARFIL=<fil>)
// 1. ny spelare: guiden, första fyndet ger en nyckel, tre rum städade med riktiga tryck
if (!BARA) {
  const pg = await sida(null), t0 = Date.now();
  await pg.waitForTimeout(1500); let p = await sak(pg); await tryck(pg, p.x, p.y); await pg.waitForTimeout(700);
  const s1 = await S(pg); ok(s1.keys === 1 && s1.pv === 2, `första fyndet gav en nyckel efter ${((Date.now() - t0) / 1000).toFixed(1)} s (nycklar ${s1.keys})`); await pg.screenshot({ path: 'shots/balans-1-nyckel.png' });
  const doerr = [];
  for (let varv = 0; varv < 3; varv++) {
    if (varv) await pg.evaluate((i) => window.__dm.startRoom(i, 'dag'), varv);
    else await pg.evaluate(async () => { const m = await import('/js/scene.js'); m.current().guide = -1; });
    await pg.waitForTimeout(500);
    for (let k = 0; k < 8; k++) { p = await sak(pg); if (!p) break; await tryck(pg, p.x, p.y); await pg.waitForTimeout(250); }
    await pg.waitForTimeout(1700);
    ok(await pg.evaluate(() => window.__dm.G.modal === 'result'), `rum ${varv + 1} städat, resultatet visas`);
    await pg.evaluate(() => { const G = window.__dm.G; G.queue = []; G.modal = null; window.__dm.goHome(); }); await pg.waitForTimeout(300);
    const r = await pg.evaluate(async () => { const s = await import('/js/state.js'); const n = s.nextLocked(), c = s.doorCost(n), k = s.S.keys; return { n, c, k, ok: s.unlockRoom(n) }; }); doerr.push(`${r.c}(${r.k})`);
    if (varv < 2) ok(r.ok, `dörr ${r.n + 1} kostar ${r.c} och går att öppna direkt (hade ${r.k})`);
  }
  await pg.waitForTimeout(3200); await pg.screenshot({ path: 'shots/balans-2-huset.png' }); console.log('  dörrar:', doerr.join(' ')); await pg.context().close();
}
// 2. sparfil från 1.3 mitt i spelet: gamla dörrpriser, sviten kvar efter fem missade dagar
{
  const gammal = process.env.SPARFIL ? fs.readFileSync(process.env.SPARFIL, 'utf8') : bas({ streak: { n: 6, last: dag(-6), best: 8, freeze: '' } }), f = typeof gammal === 'string' ? JSON.parse(gammal) : gammal, pg = await sida(gammal);
  const r = await pg.evaluate(async () => { const s = await import('/js/state.js'); const pris = Array.from({ length: 11 }, (_, i) => s.doorCost(i + 1)), sv = s.streakNow(), n = s.bumpStreak(); return { pris, sv, n: n.n, rad: s.S.streak.rad, best: s.S.streak.best }; });
  ok(r.pris.join() === '3,4,5,6,7,8,9,10,11,12,13', `gamla spelare behåller dörrpriserna (${r.pris})`);
  ok(r.sv === f.streak.n && r.n >= f.streak.n && r.best >= f.streak.best, `sviten finns kvar: ${r.sv} → ${r.n}, längst i rad ${r.best}`);
  const s = await S(pg); for (const k of ['open', 'done', 'letters', 'coll', 'found', 'hints', 'keys', 'lamps', 'nick']) ok(JSON.stringify(s[k]) === JSON.stringify(f[k]), `${k} oförändrat`);
  await pg.context().close();
}
// 3. klar spelare med 1 567 nycklar: skylten visar tapeten, köp med riktiga tryck, omladdning
if (!BARA) {
  const done = {}, open = {}, letters = {}, found = {}; for (let i = 0; i < 12; i++) { open[i] = 1; letters[i] = 1; for (const m of ['dag', 'natt', 'skugga', 'ord', 'gata']) done[`${i}-${m}`] = 3; }
  const ids = await (async () => { const pg = await sida(bas()); const l = await pg.evaluate(async () => (await import('/js/data.js')).OBJ_IDS); await pg.context().close(); return l; })(); ids.forEach((id) => { found[id] = 9; });
  const coll = Object.fromEntries(['skriv', 'sy', 'skafferi', 'leksak', 'tradgard', 'smycke', 'garderob', 'verkstad', 'resor', 'kuriosa'].map((x) => [x, 1])), full = bas({ keys: 1567, done, open, letters, found, coll, hatch: 1, tot: { rooms: 400, objects: 3200, wrong: 9, hintsUsed: 4, combo: 6 } });
  const pg = await sida(full); await pg.screenshot({ path: 'shots/balans-3-klar.png' });
  const r = await pg.evaluate(async () => { const s = await import('/js/state.js'); const a = new Set(); const r0 = s.S.tot.rooms; for (let i = 0; i < 40; i++) { const p = s.nextPlay(); a.add(p.room + '-' + p.mode); s.S.tot.rooms++; s.S.sist = p.room; } s.S.tot.rooms = r0; return { olika: a.size, redo: s.collReady().length }; });
  ok(r.olika > 20, `LETA växlar: ${r.olika} olika rum och lägen på 40 gånger`); ok(r.redo === 10, 'silverstämplarna väntar i boken (9 fynd av varje)');
  await pg.evaluate(() => window.__dm.G.show('tapet', { i: 1 })); await pg.waitForTimeout(600); await pg.screenshot({ path: 'shots/balans-4-tapet.png' });
  const kopKnapp = await pg.evaluate(() => { const V = window.__dm.V, G = window.__dm.G; return { x: G.mdata.knappar?.[1]?.x, y: G.mdata.knappar?.[1]?.y, W: V.W }; });
  await tryck(pg, kopKnapp.x, kopKnapp.y); await pg.waitForTimeout(400); let s = await S(pg);
  ok(Object.keys(s.tapet.own).length === 1 && s.keys < 1567, `köpt med ett tryck: ${JSON.stringify(s.tapet)} nycklar ${s.keys}`);
  await pg.evaluate(() => { window.__dm.G.mdata.golv = true; }); await pg.waitForTimeout(200); await tryck(pg, kopKnapp.x, kopKnapp.y); await pg.waitForTimeout(500); await pg.screenshot({ path: 'shots/balans-5-golv.png' });
  await pg.reload(); await pg.waitForTimeout(1200); s = await S(pg); ok(s.tapet.on[1] && s.tapet.golv[1] && Object.keys(s.tapet.own).length === 2, 'tapet och golv finns kvar efter omladdning'); await pg.screenshot({ path: 'shots/balans-6-huset-efter.png' });
  const lika = await pg.evaluate(async () => { const { compose } = await import('/js/room.js'), { stilAv } = await import('/js/state.js'); const a = compose(1, 'x').items, b = compose(1, 'x', 8, 14, stilAv('skog', 'ek')).items; return JSON.stringify(a) === JSON.stringify(b); }); ok(lika, 'sakerna göms på samma platser med ny tapet');
  await pg.evaluate(() => { const G = window.__dm.G; G.queue = []; G.modal = null; window.__dm.startRoom(1, 'dag'); }); await pg.waitForTimeout(600); await pg.screenshot({ path: 'shots/balans-7-rummet.png' });
  for (const [m, d] of [['roomcard', { i: 1 }], ['streak', {}], ['book', {}]]) { await pg.evaluate(([m, d]) => { const G = window.__dm.G; window.__dm.goHome(); G.queue = []; G.modal = m; G.mdata = d; }, [m, d]); await pg.waitForTimeout(500); await pg.screenshot({ path: `shots/balans-8-${m}.png` }); }
  await pg.context().close();
}
// 4. Husnyckeln: allt öppet som förut
if (!BARA) { const pg = await sida(bas(), { kop: { own: { husnyckel: true }, tx: ['1'] } }); ok(await pg.evaluate(async () => { const s = await import('/js/state.js'); return s.nextLocked() === -1 && s.finishRoom(0, 'dag', 3).keys === 6; }), 'Husnyckeln öppnar alla rum och dubblar nycklarna'); await pg.context().close(); }
// 5. högst ett erbjudande per pass: tomt på ledtrådar i tre rum, sedan nära slutet
if (!BARA) {
  const pg = await sida(bas({ hints: 0, keys: 0 })); let n = 0;
  for (let k = 0; k < 3; k++) { await pg.evaluate(() => window.__dm.startRoom(2, 'dag')); await pg.waitForTimeout(250); await pg.evaluate(async () => (await import('/js/scene.js')).useHint()); if (await pg.evaluate(() => { const G = window.__dm.G, v = G.modal === 'shop'; G.modal = null; return v; })) n++; }
  await pg.evaluate(async () => { const m = await import('/js/scene.js'), R = m.current(); R.items.slice(0, 7).forEach((x) => { x.found = true; }); R.found = 7; R.t = 14; }); await pg.waitForTimeout(500); if (await pg.evaluate(() => window.__dm.G.modal === 'shop')) n++;
  ok(n === 1, `erbjudanden som visade sig själva: ${n}`); await pg.context().close();
}
// 6. rutorna på alla språk och på en liten skärm: inga texter utanför knapparna
if (!BARA) for (const l of ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']) {
  const pg = await sida(bas({ keys: 300 }), { q: `lang=${l}&jul=0`, w: 375, h: 667 });
  await pg.evaluate(() => { globalThis.__ofl = new Set(); }); const ut = [];
  for (const [m, d] of [['roomcard', { i: 3 }], ['tapet', { i: 3 }], ['tapet', { i: 3, golv: true }], ['streak', {}]]) { await pg.evaluate(([m, d]) => { const G = window.__dm.G; G.queue = []; G.modal = m; G.mdata = d; }, [m, d]); await pg.waitForTimeout(400); if (m === 'tapet' || l === 'de') await pg.screenshot({ path: `shots/balans-9-${l}-${m}${d.golv ? '-golv' : ''}.png` }); }
  ut.push(...await pg.evaluate(() => [...globalThis.__ofl])); ok(!ut.length, `${l}: ${ut.join(', ') || 'alla texter ryms'}`); await pg.context().close();
}
await br.close(); srv.close(); console.log(fel.length ? `${fel.length} FEL\n${fel.join('\n')}` : 'ALLT OK'); process.exit(fel.length ? 1 : 0);
