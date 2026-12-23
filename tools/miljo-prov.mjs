// Prov för miljöslingorna (Carls ja på «Slingor att godkänna» 16 dec): trähuset, brasan, köket och vinden på natten.
// Tre lägen:
//   bygge  alla fyra filerna i audio/miljo/ (lokalt, som när Sonniss-filerna finns)
//   paket  Sonniss-filerna saknas (som webben och självuppdateringen): natten blir trähuset, köket bara trähuset
//   skal   som nästa App Store-bygge: Sonniss-filerna hämtas via tillägget Miljo (låtsat) och aldrig från audio/miljo/
// Kollar lagren per läge, att trähuset spelar vidare mellan huset och rummen, övergångarna, reglagen Miljöljud och Ljud,
// att filerna laddas med iPhones status 0, att allt pausas i bakgrunden, och att Sonniss-filerna inte kan hamna i repot
// eller i självuppdateringens paket.
//   node tools/miljo-prov.mjs
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const PORT = 9600 + Math.floor(Math.random() * 150);
const srv = await startServer(PORT);
let br; try { br = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); } catch { br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); }
let fel = 0;
const koll = (ok, t) => { console.log((ok ? '✓ ' : '✗ ') + t); if (!ok) fel++; };
const SONNISS = ['vind_fonster_vissel', 'kok_kyl'];
const SON_RE = /audio\/miljo\/(vind_fonster_vissel|kok_kyl)\.m4a/;
fs.mkdirSync('shots', { recursive: true });

async function lage(namn, typ) {
  console.log(`\n— ${namn}`);
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  for (const u of ['**/stats.8bitcat.io/**', '**/appar.8bitcat.io/**', '**/8bitcat.github.io/**']) await ctx.route(u, (r) => r.fulfill({ status: 204, body: '' }));
  const franMiljo = [], franSkal = [];
  if (typ !== 'bygge') await ctx.route(SON_RE, (r) => { franMiljo.push(r.request().url()); r.fulfill({ status: 404, body: '' }); });
  if (typ === 'skal') await ctx.route('**/_app_file_/skal/**', (r) => {
    const f = r.request().url().split('/').pop(); franSkal.push(f);
    r.fulfill({ status: 200, contentType: 'audio/mp4', body: fs.readFileSync(`audio/miljo/${f}`) });
  });
  const pg = await ctx.newPage();
  const sidfel = []; pg.on('pageerror', (e) => sidfel.push(String(e)));
  // som iPhone: status 0 och ok = false för ljudfiler, tomt svar när filen saknas
  await pg.addInitScript(([typ, port]) => {
    const f = window.fetch.bind(window);
    window.fetch = async (u, o) => { const r = await f(u, o); if (!/\.m4a/.test(String(u))) return r; const tom = !r.ok; return { ok: false, status: 0, arrayBuffer: async () => (tom ? new ArrayBuffer(0) : r.arrayBuffer()) }; };
    if (typ === 'skal') window.Capacitor = { Plugins: { Miljo: { sokvag: async () => ({ sokvag: '/skal' }) } }, convertFileSrc: (u) => u.replace('file://', `http://127.0.0.1:${port}/_app_file_`) };
  }, [typ, PORT]);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
  await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 30000 });
  await pg.evaluate(async () => { localStorage.removeItem('dustmote.ljud'); window.__snd = await import('/js/sound.js'); window.__dm.G.modal = null; window.__dm.G.queue = []; window.__dm.goHome(); });
  await pg.mouse.click(5, 5);
  const env = () => pg.evaluate(() => window.__snd._sound.env());
  const vantaLager = (ids) => pg.waitForFunction((ids) => { const l = window.__snd._sound.env().lager; return ids.every((id) => l.some((x) => x.id === id && x.gain > x.v * 0.95)) && l.length === ids.length; }, ids, { timeout: 20000 }).then(() => true, () => false);
  const lagerText = (e) => e.lager.map((l) => `${l.id}=${l.f} (gain ${l.v.toFixed(3)})`).join(', ');

  // huset
  let ok = await vantaLager(['tra']); let e = await env();
  koll(ok && e.name === 'hus' && e.on, `huset: trähuset knarrar, intonat på 2 s (${lagerText(e)})`);
  const traSrc = await pg.evaluate(() => { window.__traG = window.__snd._sound.envNodes().tra; return !!window.__traG; });
  // biblioteket på dagen: trähuset spelar vidare (samma nod), brasan tonas in
  await pg.evaluate(() => window.__dm.startRoom(1, 'dag')); await pg.waitForTimeout(400);
  koll(await pg.evaluate(() => window.__snd._sound.envNodes().tra === window.__traG) && traSrc, 'trähuset spelar vidare från huset in i rummet (ingen omstart)');
  ok = await vantaLager(['tra', 'brasa']); e = await env();
  koll(ok && e.name === 'rum_bibliotek', `biblioteket: ${lagerText(e)}`);
  // köket på dagen
  await pg.evaluate(() => window.__dm.startRoom(2, 'dag'));
  const kokIds = typ === 'paket' ? ['tra'] : ['tra', 'kyl'];
  ok = await vantaLager(kokIds); e = await env();
  koll(ok && e.name === 'rum_kok', `köket: ${lagerText(e) || 'inga lager'} (väntat ${kokIds.join(', ')})`);
  // ett vanligt rum på dagen: bara trähuset
  await pg.evaluate(() => window.__dm.startRoom(3, 'dag'));
  ok = await vantaLager(['tra']); e = await env();
  koll(ok && e.name === 'hus', `verkstaden (inga egna lager): ${lagerText(e)}`);
  // natten: vinden i fönstren, eller trähuset som reserv
  await pg.evaluate(() => window.__dm.startRoom(3, 'natt'));
  ok = await vantaLager(['natt']); e = await env();
  const nattF = e.lager.find((l) => l.id === 'natt')?.f;
  koll(ok && e.name === 'natt' && nattF === (typ === 'paket' ? 'vind_knarr_tra' : 'vind_fonster_vissel'), `natten: ${lagerText(e)}`);
  // övergången: trähuset från förra rummet tonas ut (inte klipps)
  await pg.evaluate(() => window.__dm.startRoom(1, 'dag')); await pg.waitForTimeout(600);
  e = await env();
  const mitt = await pg.evaluate(() => { const g = window.__snd._sound.envNodes(); return Object.fromEntries(Object.entries(g).map(([k, n]) => [k, n.gain.value])); });
  koll(Object.values(mitt).every((v) => v < 0.25), `mjuk övergång natt → dag: nya lagren tonas in (${Object.entries(mitt).map(([k, v]) => `${k} ${v.toFixed(3)}`).join(', ')} efter 0,6 s)`);
  await vantaLager(['tra', 'brasa']);
  // reglagen
  const envG = () => pg.evaluate(() => window.__snd._sound.nodes().envGain.gain.value);
  await pg.evaluate(() => window.__snd.setEnv(false)); await pg.waitForTimeout(800);
  koll((await envG()) < 0.05 && !(await env()).on, `Miljöljud av: kanalen tyst (${(await envG()).toFixed(3)}), musiken rörs inte (${await pg.evaluate(() => window.__snd._sound.music())})`);
  await pg.evaluate(() => window.__snd.setEnv(true)); await pg.waitForTimeout(800);
  koll((await envG()) > 0.95, 'Miljöljud på: kanalen hörs igen');
  await pg.evaluate(() => window.__snd.setSfx(false)); await pg.waitForTimeout(800);
  koll((await envG()) < 0.05, 'Ljud av tystar miljöljudet också');
  await pg.evaluate(() => window.__snd.setSfx(true)); await pg.waitForTimeout(800);
  koll((await envG()) > 0.95, 'Ljud på: miljöljudet tillbaka');
  await pg.evaluate(() => window.__snd.setEnv(false));
  koll(await pg.evaluate(() => JSON.parse(localStorage.getItem('dustmote.ljud') || '{}').env === false), 'valet sparas');
  await pg.evaluate(() => window.__snd.setEnv(true));
  // bakgrunden: ljudmotorn pausas
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(400);
  const bak = await pg.evaluate(() => window.__snd._sound.nodes().ac.state);
  await pg.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => false }); document.dispatchEvent(new Event('visibilitychange')); });
  await pg.waitForTimeout(400);
  const fram = await pg.evaluate(() => window.__snd._sound.nodes().ac.state);
  koll(bak === 'suspended' && fram === 'running', `appen i bakgrunden pausar allt ljud (${bak}) och fortsätter efteråt (${fram})`);
  if (typ === 'skal') {
    koll(SONNISS.every((f) => franSkal.includes(`${f}.m4a`)), `Sonniss-filerna hämtades från app-skalet (${franSkal.join(', ')})`);
    koll(franMiljo.length === 0, `och aldrig från audio/miljo/ (${franMiljo.length} försök)`);
  }
  // reglaget i inställningarna
  await pg.evaluate(() => { window.__dm.goHome(); window.__dm.G.modal = 'settings'; }); await pg.waitForTimeout(500);
  if (typ === 'bygge') await pg.screenshot({ path: 'shots/miljo-installningar.png' });
  koll(sidfel.length === 0, `inga fel i sidan${sidfel.length ? ': ' + sidfel.join(' | ') : ''}`);
  await ctx.close();
}
for (const f of SONNISS) if (!fs.existsSync(`audio/miljo/${f}.m4a`)) { console.log(`audio/miljo/${f}.m4a saknas – hämta den från D:/GamesProjects/ljudbibliotek/slingor (se audio/miljo/README.md)`); process.exit(1); }
await lage('bygge (alla fyra filerna)', 'bygge');
await lage('paket (utan Sonniss-filerna, som webben och självuppdateringen)', 'paket');
await lage('skal (Sonniss-filerna från app-skalet via tillägget Miljo, som nästa App Store-bygge)', 'skal');
await br.close(); srv.close();

console.log('\n— repot och paketet');
const ignor = SONNISS.map((f) => { try { execFileSync('git', ['check-ignore', '-q', `audio/miljo/${f}.m4a`]); return true; } catch { return false; } });
koll(ignor.every(Boolean), 'Sonniss-filerna står i .gitignore');
const sparade = execFileSync('git', ['ls-files', 'audio/miljo'], { encoding: 'utf8' });
koll(!SONNISS.some((f) => sparade.includes(f)), `ingen Sonniss-fil är incheckad (${sparade.trim().split('\n').join(', ')})`);
execFileSync(process.execPath, ['app/build.mjs'], { stdio: 'ignore' });
const www = fs.readdirSync('app/www/audio/miljo');
koll(!SONNISS.some((f) => www.includes(`${f}.m4a`)) && www.includes('vind_knarr_tra.m4a') && www.includes('brasa_oppen_spis_2.m4a'), `app/www (paketet) har bara CC0-slingorna (${www.join(', ')})`);
console.log(fel ? `\n${fel} fel` : '\n0 fel');
process.exit(fel ? 1 : 0);
