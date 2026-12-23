// Skärmbilder med Playwright: node tools/shot.mjs [sv|en] [bredd höjd dpr]
// Ny spelare (farstun med guiden) → hitta föremål → resultat och brev → husvyn → rutorna → natt, skuggor, ord.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv', W = +(process.argv[3] || 393), H = +(process.argv[4] || 852), D = +(process.argv[5] || 3);
const PORT = 9100 + Math.floor(Math.random() * 500);
await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: D });
const errs = [];
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()); });
pg.on('response', (r) => { if (r.status() >= 400 && !/\/audio\//.test(r.url())) errs.push(r.status() + ' ' + r.url()); });
pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Brassy Owl","rang":3,"streak":4,"idag":{"stjarnor":3,"tips":41,"ledtradar":0},"inne":true},{"kod":"444555","namn":"Misty Quill","rang":1,"streak":0,"idag":null,"inne":false}]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1&dag=2026-12-14`);
await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 20000 });
const n = { i: 0 };
const shot = async (name) => { await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/${lang}-${String(++n.i).padStart(2, '0')}-${name}.png` }); };
const ev = (f, a) => pg.evaluate(f, a);
const tapL = async (lx, ly) => { const p = await ev(([x, y]) => { const v = window.__dm.V, r = document.getElementById('game').getBoundingClientRect(); return [x * r.width / v.W, y * r.height / v.H]; }, [lx, ly]); await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(150); };
// trycker på ett föremål i rummet via scenens egna koordinater
// riktiga klick när föremålet syns; annars (inzoomat) går trycket rakt till scenens tapRoom
const findOne = async (k) => { const p = await ev(async (k) => { const m = await import('/js/scene.js'); const R = m.current(), it = R.items.filter((x) => !x.found)[k || 0]; if (!it) return null; const s = m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2), L = m._scene.layout(); if (s.x < L.vx || s.y < L.vy || s.x > L.vx + L.vw || s.y > L.vy + L.vh) { m._scene.tapRoom(s); return null; } return [s.x, s.y]; }, k); if (p) await tapL(p[0], p[1]); else await pg.waitForTimeout(150); };
await shot('guide-1');
for (let i = 1; i < 5; i++) { await ev(async () => { const m = await import('/js/scene.js'); m.current().guide++; }); await shot('guide-' + (i + 1)); }
await ev(async () => { const m = await import('/js/scene.js'); m.current().guide = -1; });
await shot('rum');
await findOne(0); await findOne(0); await findOne(0);
await tapL(30, 200); await shot('rum-3-hittade');
await ev(async () => { const m = await import('/js/scene.js'); m.zoomStep(); }); await pg.waitForTimeout(500); await shot('rum-zoom');
await ev(async () => { const m = await import('/js/scene.js'); m.useHint(); }); await pg.waitForTimeout(300); await shot('rum-ledtrad');
for (let i = 0; i < 6; i++) await findOne(0);
await pg.waitForTimeout(1800); await shot('resultat');
await ev(() => { const G = window.__dm.G; G.close(); }); await shot('brev');
await ev(() => { const G = window.__dm.G; G.modal = null; G.queue = []; window.__dm.goHome(); }); await shot('huset');
for (const m of ['roomcard', 'gift', 'dagens', 'shop', 'friends', 'settings', 'lang', 'more', 'book', 'streak', 'notis', 'timeup', 'pause']) { await ev((k) => { const G = window.__dm.G; G.modal = k; G.mdata = k === 'roomcard' ? { i: 0 } : k === 'timeup' ? { found: 6 } : {}; }, m); await pg.waitForTimeout(m === 'friends' || m === 'more' || m === 'dagens' ? 900 : 120); await shot('ruta-' + m); }
await ev(() => { window.__dm.G.modal = null; });
for (const [room, mode] of [[1, 'natt'], [4, 'skugga'], [9, 'ord'], [11, 'dag']]) { await ev(([r, md]) => { window.__dm.startRoom(r, md); }, [room, mode]); await pg.waitForTimeout(400); await shot(`rum-${room}-${mode}`); }
const ofl = await pg.evaluate(() => [...(globalThis.__ofl || [])]);
console.log(ofl.length ? 'TEXT FÅR INTE PLATS:\n  ' + ofl.join('\n  ') : 'alla knapptexter får plats');
console.log(errs.length ? 'FEL:\n' + errs.join('\n') : 'inga fel i konsolen', '·', n.i, 'bilder');
await br.close(); process.exit(0);
