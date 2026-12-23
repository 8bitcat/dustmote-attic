// Mäter mixen av miljöslingorna mot effekterna och musiken: node tools/prov-mix.mjs [--sek 60] [--rum bibliotek|kok|natt|hus] [--utan-sonniss]
// Spelar en minut med spelets vanliga effekter (klick, ding, öppna, stäng, sida, zoom, ledtråd, nyckel …) i ett läge och
// mäter effektbussen, musikbussen och miljöbussen, plus varje miljölager för sig, med ungefärlig K-vägning (högpass 38 Hz
// + hylla +4 dB från 1,5 kHz, som i LUFS) i fönster om cirka 43 ms.
// Mål (Carls ja 16 dec): trähuset och natten 14 dB under effekterna, köket 16 dB, brasan 18 dB (±2 dB). Hela miljön
// 10–14 dB under effekterna och under musiken.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : d; };
const SEK = +arg('sek', 60), RUM = arg('rum', 'bibliotek'), UTAN = process.argv.includes('--utan-sonniss');
const MAL = { tra: 14, natt: 14, kyl: 16, brasa: 18 };
const PORT = 9400 + Math.floor(Math.random() * 150);
const srv = await startServer(PORT);
let br; try { br = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); } catch { br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }); }
const ctx = await br.newContext({ viewport: { width: 390, height: 844 } });
await ctx.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
for (const u of ['**/stats.8bitcat.io/**', '**/appar.8bitcat.io/**', '**/8bitcat.github.io/**']) await ctx.route(u, (r) => r.fulfill({ status: 204, body: '' }));
if (UTAN) await ctx.route(/audio\/miljo\/(vind_fonster_vissel|kok_kyl)\.m4a/, (r) => r.fulfill({ status: 404, body: '' }));
const pg = await ctx.newPage();
await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv`);
await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 30000 });
await pg.evaluate(async () => { localStorage.removeItem('dustmote.ljud'); window.__snd = await import('/js/sound.js'); window.__dm.G.modal = null; window.__dm.G.queue = []; });
await pg.mouse.click(5, 5);
await pg.evaluate((rum) => { const D = window.__dm; if (rum === 'hus') D.goHome(); else if (rum === 'natt') D.startRoom(3, 'natt'); else D.startRoom({ bibliotek: 1, kok: 2 }[rum] ?? 3, 'dag'); }, RUM);
await pg.waitForTimeout(5000);   // lagren intonade, effekterna laddade

const ut = await pg.evaluate(async (SEK) => {
  const s = window.__snd._sound, { ac, master, envGain, musicGain } = s.nodes(), lag = s.envNodes();
  const tap = (node) => {
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38;
    const sh = ac.createBiquadFilter(); sh.type = 'highshelf'; sh.frequency.value = 1500; sh.gain.value = 4;
    const an = ac.createAnalyser(); an.fftSize = 2048; node.connect(hp); hp.connect(sh); sh.connect(an);
    const x = new Float32Array(an.fftSize);
    return () => { an.getFloatTimeDomainData(x); let q = 0; for (let i = 0; i < x.length; i++) q += x[i] * x[i]; return q / x.length; };
  };
  const m = { sfx: tap(master), env: tap(envGain), mus: tap(musicGain) };
  for (const [id, g] of Object.entries(lag)) m[id] = tap(g);
  const R = Object.fromEntries(Object.keys(m).map((k) => [k, []]));
  const iv = setInterval(() => { const t = ac.currentTime; for (const k in m) R[k].push([t, m[k]()]); }, 20);
  const ORD = ['klick', 'ding', 'oppna', 'zoom', 'ding', 'sida', 'stang', 'klick', 'ledtrad', 'ding', 'knack', 'nyckel', 'ding', 'stjarna', 'puff', 'tick', 'dorr', 'lykta', 'kop', 'streak'];
  const slag = [], t0 = ac.currentTime;
  await new Promise((r) => setTimeout(r, 3000));
  for (let i = 0; ac.currentTime - t0 < SEK - 3; i++) {
    const nm = ORD[i % ORD.length]; slag.push([nm, ac.currentTime]); window.__snd.play(nm);
    await new Promise((r) => setTimeout(r, 1500));
  }
  clearInterval(iv);
  return { R, slag, env: s.env() };
}, SEK);
await Promise.race([br.close(), new Promise((r) => setTimeout(r, 5000))]); srv.close();

const db = (p) => 10 * Math.log10(Math.max(p, 1e-12));
const med = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const medel = (k) => db(ut.R[k].reduce((q, r) => q + r[1], 0) / ut.R[k].length);
const per = {};
for (const [nm, t] of ut.slag) { const w = ut.R.sfx.filter((r) => r[0] >= t && r[0] < t + 0.7).map((r) => r[1]); if (w.length) (per[nm] ||= []).push(db(Math.max(...w))); }
const rad = Object.entries(per).map(([nm, v]) => [nm, med(v)]).sort((a, b) => b[1] - a[1]);
const effMed = med(rad.map((r) => r[1])), effMin = Math.min(...rad.map((r) => r[1]));
console.log(`läge ${ut.env.name}${UTAN ? ' (utan Sonniss)' : ''} · lager: ${ut.env.lager.map((l) => `${l.id}=${l.f} gain ${l.v.toFixed(3)}`).join(', ')} · ${ut.R.sfx.length} fönster på ${SEK} s`);
console.log(`effekter: median ${effMed.toFixed(1)} dB, svagaste ${effMin.toFixed(1)} dB (${rad.map(([nm, v]) => `${nm} ${v.toFixed(1)}`).join(', ')})`);
let ok = true;
const envM = medel('env'), musM = medel('mus'), helt = effMed - envM;
console.log(`${helt >= 10 && helt <= 14 ? '✓' : '✗'} hela miljön ${envM.toFixed(1)} dB: ${helt.toFixed(1)} dB under medianeffekten (mål 10–14), svagaste effekten ${(effMin - envM).toFixed(1)} dB över`);
if (helt < 10 || helt > 14) ok = false;
const underMus = musM - envM;
console.log(`${underMus > 0 ? '✓' : '✗'} musiken ${musM.toFixed(1)} dB (syntreserven): miljön ${underMus.toFixed(1)} dB under musiken`);
if (underMus <= 0) ok = false;
for (const id of Object.keys(MAL)) {
  if (!ut.R[id]) continue;
  const d = effMed - medel(id), bra = Math.abs(d - MAL[id]) <= 2;
  if (!bra) ok = false;
  console.log(`${bra ? '✓' : '✗'} ${id.padEnd(5)} ${medel(id).toFixed(1)} dB: ${d.toFixed(1)} dB under medianeffekten (mål ${MAL[id]})`);
}
process.exit(ok ? 0 : 1);
