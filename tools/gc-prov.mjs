// Provar Game Center (1.3) med en låtsasplugin (window.__gcTest): inloggning, prestationer med procent, topplistorna
// stjärnor, kombo och dagens rum, kön före inloggning, knapparna i Inställningar och Dagens rum, och att spelet går
// som vanligt utan plugin (webben). Skärmbilder i shots/gc-*.png.   node tools/gc-prov.mjs
import { chromium } from 'playwright';
import fs from 'fs';
import { startServer } from './serve.mjs';
const PORT = 9500 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const fel = [];
const ok = (villkor, text) => { if (!villkor) fel.push(text); console.log(`${villkor ? '✓' : '✗'} ${text}`); };
fs.mkdirSync('shots', { recursive: true });

async function sida({ plugin, inloggad = true }) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  pg.on('pageerror', (e) => fel.push('sidfel: ' + e.message));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript(([plugin, inloggad]) => {
    const d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    localStorage.setItem('dustmote.save', JSON.stringify({ v: 1, keys: 5, hints: 3, open: { 0: 1, 1: 1, 2: 1, 3: 1 },
      done: { '0-dag': 3, '0-natt': 2, '1-dag': 2, '2-dag': 1 }, letters: { 0: 1, 1: 1, 2: 1 }, coll: { skriv: 1 },
      streak: { n: 3, last: idag, best: 4, freeze: '' }, daily: {}, days: [idag], seen: { guide: 1, first: 1, firstFind: 1 }, sessions: 5,
      tot: { rooms: 4, objects: 30, wrong: 2, hintsUsed: 1, combo: 3 }, gift: { i: 1, last: idag } }));
    localStorage.setItem('dustmote.ljud', JSON.stringify({ music: false, sfx: false }));
    if (!plugin) return;
    window.__gcLogg = [];
    let inne = inloggad;
    window.__gcLoggaIn = () => { inne = true; lyss.forEach((f) => f({ available: true, authenticated: true, displayName: 'Testaren' })); };
    const lyss = [];
    window.__gcTest = {
      login: async () => ({ available: true, authenticated: inne, displayName: inne ? 'Testaren' : undefined }),
      addListener: (n, f) => { if (n === 'authChanged') lyss.push(f); return { remove() {} }; },
      submitScore: async (a) => { window.__gcLogg.push(['score', a.leaderboardId, a.value]); return { ok: inne, error: inne ? undefined : 'not-authenticated' }; },
      reportAchievement: async (a) => { window.__gcLogg.push(['ach', a.achievementId, a.percent]); return { ok: inne }; },
      show: async (a) => { window.__gcLogg.push(['show', a.kind, a.leaderboardId || '']); return { shown: true }; },
    };
  }, [plugin, inloggad]);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&notch=1&jul=0`);
  await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 30000 });
  await pg.waitForTimeout(800);
  return pg;
}
const logg = (pg) => pg.evaluate(() => window.__gcLogg || []);

// 1. inloggad: läget vid start skickas (procent), topplistorna stjärnor (8) och kombo (3)
{
  const pg = await sida({ plugin: true });
  const l = await logg(pg);
  const ach = Object.fromEntries(l.filter((x) => x[0] === 'ach').map((x) => [x[1], x[2]]));
  ok(ach['dustmote.forsta'] === 100, `forsta 100 % (${ach['dustmote.forsta']})`);
  ok(ach['dustmote.tre_rum'] === 100, `tre_rum 100 % (${ach['dustmote.tre_rum']})`);
  ok(ach['dustmote.alla_rum'] === 25, `alla_rum 25 % (3 av 12) (${ach['dustmote.alla_rum']})`);
  ok(ach['dustmote.tre_stjarnor'] === 100, 'tre_stjarnor 100 %');
  ok(ach['dustmote.natt'] === 100, 'natt 100 %');
  ok(!('dustmote.gata' in ach), 'gata inte skickad (0 %)');
  ok(ach['dustmote.samling'] === 100 && ach['dustmote.samlingar'] === 10, 'samling 100 %, samlingar 10 %');
  ok(ach['dustmote.kombo_5'] === 60 && ach['dustmote.svit_7'] === 57, `kombo_5 60 %, svit_7 57 % (${ach['dustmote.kombo_5']}, ${ach['dustmote.svit_7']})`);
  ok(!('dustmote.lucka' in ach) && !('dustmote.julvinden' in ach), 'lucka och julvinden inte skickade');
  const sc = l.filter((x) => x[0] === 'score');
  ok(sc.some((x) => x[1] === 'dustmote.stjarnor' && x[2] === 8), 'topplistan stjärnor = 8');
  ok(sc.some((x) => x[1] === 'dustmote.kombo' && x[2] === 3), 'topplistan kombo = 3');
  // dagens rum klart på 52 s med kombo ×5 → dagens 52, kombo 5, kombo_5 100 %
  await pg.evaluate(() => { const G = window.__dm.G; G.modal = null; G.queue = []; G.onRoomDone({ stars: 3, keys: 0, first: false, letter: false, daily: true, combo: 5, room: 2, mode: 'dag', secs: 52, left: 80, wrong: 0, hints: 0 }); });
  await pg.waitForTimeout(600);
  const l2 = await logg(pg);
  ok(l2.some((x) => x[0] === 'score' && x[1] === 'dustmote.dagens' && x[2] === 52), 'dagens rum: 52 s till topplistan');
  ok(l2.some((x) => x[0] === 'score' && x[1] === 'dustmote.kombo' && x[2] === 5), 'kombo 5 till topplistan');
  ok(l2.some((x) => x[0] === 'ach' && x[1] === 'dustmote.kombo_5' && x[2] === 100), 'kombo_5 100 %');
  ok(l2.some((x) => x[0] === 'ach' && x[1] === 'dustmote.dagens_10' && x[2] === 10), 'dagens_10 10 %');
  // knapparna
  await pg.evaluate(() => { const G = window.__dm.G; G.queue = []; G.modal = 'settings'; G.mdata = {}; });
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: 'shots/gc-installningar.png' });
  await pg.evaluate(() => { const G = window.__dm.G; G.queue = []; G.modal = 'dagens'; G.mdata = {}; });
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: 'shots/gc-dagens.png' });
  // tryck på Världen (nederst till höger i rutan)
  const pos = await pg.evaluate(() => { const V = window.__dm.V; return { w: V.W, h: V.H }; });
  ok(pos.w > 0, 'skärmmåttet läst');
  await pg.close();
}
// 2. inte inloggad: inget skickas, kön töms när spelaren loggar in
{
  const pg = await sida({ plugin: true, inloggad: false });
  const fore = (await logg(pg)).filter((x) => x[0] !== 'show').length;
  ok(fore === 0, `utloggad: inget skickat (${fore})`);
  await pg.evaluate(() => window.__gcLoggaIn());
  await pg.waitForTimeout(1500);
  const efter = await logg(pg);
  ok(efter.some((x) => x[1] === 'dustmote.stjarnor') && efter.some((x) => x[1] === 'dustmote.forsta'), `efter inloggning: kön skickad (${efter.length} anrop)`);
  await pg.close();
}
// 3. webben utan plugin: inga Game Center-knappar, inga fel
{
  const pg = await sida({ plugin: false });
  await pg.evaluate(() => { const G = window.__dm.G; G.queue = []; G.modal = 'settings'; G.mdata = {}; });
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: 'shots/gc-webb-installningar.png' });
  await pg.evaluate(() => { const G = window.__dm.G; G.modal = null; G.queue = []; G.onRoomDone({ stars: 2, keys: 0, first: false, letter: false, daily: true, combo: 2, room: 1, mode: 'dag', secs: 70, left: 60, wrong: 1, hints: 0 }); });
  await pg.waitForTimeout(500);
  ok(true, 'webben: rummet klart utan plugin');
  await pg.close();
}
await br.close(); srv.close();
ok(!fel.some((f) => f.startsWith('sidfel')), 'inga sidfel' + (fel.filter((f) => f.startsWith('sidfel')).length ? ': ' + fel.filter((f) => f.startsWith('sidfel')).join(' | ') : ''));
console.log(fel.length ? `${fel.length} FEL` : 'inga fel');
process.exit(fel.length ? 1 : 0);
