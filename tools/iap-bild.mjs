// Granskningsbilden för köpen: butiken i spelet på en iPhone 5,5" (1242×2208, JPEG) → app/store/iap/granskning.jpg
// (asc-iap.mjs laddar upp den). node tools/iap-bild.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'fs';
import { execFileSync } from 'child_process';
const PORT = 9600 + Math.floor(Math.random() * 300);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await br.newPage({ viewport: { width: 414, height: 736 }, deviceScaleFactor: 3 });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
await pg.addInitScript(() => localStorage.setItem('dustmote.save', JSON.stringify({ keys: 4, hints: 1, lamps: 0, open: { 0: 1, 1: 1, 2: 1 }, done: { '0-dag': 3, '0-natt': 2, '1-dag': 3, '2-dag': 2 }, letters: { 0: 1, 1: 1, 2: 1 }, seen: { guide: 1 }, sessions: 4 })));
await pg.goto(`http://127.0.0.1:${PORT}/?lang=en&notch=1&dag=2026-12-14`);
await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 20000 });
await pg.evaluate(() => { const G = window.__dm.G; G.modal = null; G.queue = []; window.__dm.goHome(); G.modal = 'shop'; G.mdata = {}; });
await pg.waitForTimeout(600);
fs.mkdirSync('app/store/iap', { recursive: true });
await pg.screenshot({ path: 'app/store/iap/granskning.png' });
await br.close(); srv.close();
execFileSync('python', ['-c', "from PIL import Image\nim=Image.open('app/store/iap/granskning.png').convert('RGB'); print(im.size); im.save('app/store/iap/granskning.jpg', quality=92)"], { stdio: 'inherit' });
fs.unlinkSync('app/store/iap/granskning.png');
