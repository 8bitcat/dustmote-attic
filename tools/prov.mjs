// Snabbprov: startar spelet i en iPhone-stor webbläsare, fångar konsolfel och tar skärmbilder i shots/prov-*.png.
//   node tools/prov.mjs [lang] [query]
// Går igenom: första starten (guiden på våning 1), hopp + glid, startskärmen och varje ruta, dagens torn.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
const lang = process.argv[2] || 'sv', extra = process.argv[3] || '';
const srv = await startServer(8984);
fs.mkdirSync('shots', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 3, hasTouch: true });
const fel = [];
pg.on('pageerror', (e) => fel.push('pageerror: ' + e.message + ' ' + (e.stack || '').split('\n').slice(0, 4).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) fel.push('console: ' + m.text()); });
await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[{"kod":"222333","namn":"Breezy Owl","rang":14,"streak":4,"inne":true,"idag":{"stjarnor":2,"tips":512}}]}' }));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto(`http://127.0.0.1:8984/?lang=${lang}&notch&prov${extra}`);
await pg.evaluate(() => { window.__prov = 1; });
await pg.waitForTimeout(1200);
const shot = async (n) => { await pg.screenshot({ path: `shots/prov-${n}.png` }); console.log('shot', n); };
const mouse = pg.mouse;
const tap = async (x = 196, y = 500, hold = 60) => { await mouse.move(x, y); await mouse.down(); await pg.waitForTimeout(hold); await mouse.up(); };
await shot('01-forsta-start');
// hoppa några gånger, glid en gång
for (let i = 0; i < 6; i++) { await tap(); await pg.waitForTimeout(380); }
await shot('02-hopp');
await tap(196, 500, 900);
await pg.waitForTimeout(300);
await shot('03-glid');
const st = await pg.evaluate(() => { const R = window.__kb.current(); return { y: Math.round(R.W.y), tut: R.tut, f: R.feathers, dead: R.deadT }; });
console.log('läge', JSON.stringify(st));
// startskärmen och rutorna
const modals = ['pause', 'map', 'atelier', 'gift', 'streak', 'dagens', 'shop', 'friends', 'settings', 'guide', 'more', 'notis'];
await pg.evaluate(() => { window.__kb.S.feathers = 420; window.__kb.S.rung = 12; window.__kb.goHome(); });
await pg.waitForTimeout(400);
await shot('10-hem');
for (const m of modals) {
  await pg.evaluate((m) => { const G = window.__kb.G; G.queue = []; G.modal = m; G.mdata = m === 'shop' ? { mark: 'silke', pitch: 'En klurig våning! Silkesdraken glider 30 % längre.' } : null; G.guideStep = 1; }, m);
  await pg.waitForTimeout(250);
  await shot('11-' + m);
}
await pg.evaluate(() => { const G = window.__kb.G; G.modal = 'reward'; G.mdata = { world: 2, title: 'Urverket', body: 'Kugghjul i mässing som aldrig slutade snurra.' }; });
await pg.waitForTimeout(200); await shot('12-reward');
await pg.evaluate(() => { const G = window.__kb.G; G.modal = 'dresult'; G.mdata = { m: 437, stars: 2, n: 14, bells: 6, feathers: 31, best: 512, record: false, bestStars: 2 }; });
await pg.waitForTimeout(200); await shot('13-dresult');
// dagens torn och huvudtornet högre upp
await pg.evaluate(() => { const G = window.__kb.G; G.modal = null; window.__kb.startDaily(); });
await pg.waitForTimeout(500); await shot('20-dagens');
for (let i = 0; i < 4; i++) { await tap(); await pg.waitForTimeout(400); }
await pg.evaluate(() => { window.__kb.startClimb(21); });
await pg.waitForTimeout(500); await shot('21-urverket');
await pg.evaluate(() => { window.__kb.startClimb(31); });
await pg.waitForTimeout(500); await shot('22-stormtaket');
await pg.evaluate(() => { window.__kb.startClimb(11); });
await pg.waitForTimeout(500); await shot('23-molntradgarden');
fs.writeFileSync('shots/prov-fel.txt', fel.join('\n'));
console.log(fel.length ? fel.join('\n') : 'inga fel');
await b.close(); srv.close();
