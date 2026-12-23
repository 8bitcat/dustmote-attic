// Ritar provarket (alla rum eller alla sprites) till shots/: node tools/rumprov.mjs [rum|sprites] [fro] [rutor]
import { chromium } from 'playwright';
import { startServer, PORT } from './serve.mjs';
await startServer();
const vis = process.argv[2] || 'rum', fro = process.argv[3] || '1', rutor = process.argv.includes('rutor');
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }); const pg = await b.newPage({ viewport: { width: 2800, height: 3000 } });
pg.on('console', (m) => console.log('konsol:', m.text())); pg.on('pageerror', (e) => console.log('FEL:', e.message));
await pg.goto(`http://127.0.0.1:${PORT}/tools/rumprov.html?vis=${vis}&fro=${fro}${rutor ? '&rutor' : ''}`);
await pg.waitForFunction(() => window.__klar, null, { timeout: 15000 });
console.log(JSON.stringify(await pg.evaluate(() => window.__antal)));
const el = await pg.$('#ut'); await el.screenshot({ path: `shots/prov-${vis}-${fro}.png` });
await b.close(); process.exit(0);
