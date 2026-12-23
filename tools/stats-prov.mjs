// Provar statistiken (?stats8=1): fångar anropen till stats.8bitcat.io/p utan att släppa igenom dem.
// Ny spelare: guiden, första fyndet, första vinsten. node tools/stats-prov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const PORT = 9800 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const pg = await br.newPage({ viewport: { width: 393, height: 852 } });
const hand = [];
await pg.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
await pg.route('**/stats.8bitcat.io/**', (r) => { const b = r.request().postData() || ''; hand.push(r.request().url().replace(/^https:\/\/stats\.8bitcat\.io/, '') + ' ' + b.slice(0, 300)); r.fulfill({ status: 204, body: '' }); });
await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&stats8=1`);
await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 20000 });
await pg.evaluate(async () => { const m = await import('/js/scene.js'); const R = m.current(); R.guide = -1; window.__dm.G.st8('intro_klar'); for (const it of R.items) m._scene.tapRoom(m._scene.toScreen(it.x + it.w / 2, it.y + it.h / 2)); });
await pg.waitForTimeout(4000);
await pg.evaluate(() => window.stats8?.flush?.());
await pg.waitForTimeout(1500);
console.log(hand.length ? hand.join('\n') : 'INGA ANROP');
await br.close(); srv.close();
