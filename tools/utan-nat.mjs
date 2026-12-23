// Startar spelet helt utan nät (allt utom den lokala servern blockeras), som ny spelare och som återvändande.
// Kollar att guiden/huset syns inom 3 s och att inga fel kastas (APPLE-FEL B 2.1(a)). node tools/utan-nat.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9900 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); let fel = 0;
for (const ny of [true, false]) {
  const pg = await br.newPage({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  const err = []; pg.on('pageerror', (e) => err.push(e.message));
  await pg.route('**/*', (r) => (r.request().url().startsWith(`http://127.0.0.1:${PORT}`) ? r.continue() : r.abort('internetdisconnected')));
  if (!ny) await pg.addInitScript(() => localStorage.setItem('dustmote.save', JSON.stringify({ v: 1, keys: 2, open: { 0: 1 }, done: { '0-dag': 3 }, letters: { 0: 1 }, seen: { guide: 1 }, sessions: 3 })));
  const t0 = Date.now();
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=en`);
  await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 3000 }).catch(() => err.push('inte klar på 3 s'));
  const skarm = await pg.evaluate(() => window.__dm?.G?.screen);
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path: `shots/utan-nat-${ny ? 'ny' : 'gammal'}.png` });
  console.log(`${ny ? 'ny spelare' : 'återvändande'}: skärm=${skarm}, ${Date.now() - t0} ms, ${err.length ? 'FEL: ' + err.join(' | ') : 'inga fel'}`);
  fel += err.length; await pg.close();
}
await br.close(); srv.close(); process.exit(fel ? 1 : 0);
