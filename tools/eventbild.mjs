// Bilderna till In-App Event «Julvinden» (p3): kortet 1920×1080 och sidan 1080×1920, ritade av spelets egen
// rumskompositör (Julvinden med föremålen), förstorade i heltal utan utjämning. Ingen text (samma på alla språk).
//   node tools/eventbild.mjs   → app/store/event/julvinden/kort.jpg och sida.jpg
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { startServer } = await import('./serve.mjs');
const UT = new URL('../app/store/event/julvinden/', import.meta.url);
fs.mkdirSync(UT, { recursive: true });
const srv = await startServer(9330);
const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 400, height: 800 } });
await pg.route('**/*8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.goto('http://127.0.0.1:9330/?lang=en&jul=1'); await pg.waitForFunction(() => window.__dm?.ready);
for (const [namn, W, H, S, fx, fy] of [['kort', 1920, 1080, 8, 0.5, 0.41], ['sida', 1080, 1920, 9, 0.93, 0.6]]) {
  const url = await pg.evaluate(async ([W, H, S, fx, fy]) => {
    const { compose } = await import('/js/room.js'); const { sprite } = await import('/js/gfx.js');
    const p = compose(12, 'event-julvinden');
    const k = document.createElement('canvas'); k.width = 216; k.height = 232; const g = k.getContext('2d');
    g.drawImage(p.base, 0, 0); for (const it of p.items) g.drawImage(sprite(it.id, 0, null, it.flip), it.x, it.y);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    const sw = 216 * S, sh = 232 * S, ox = Math.round(-(sw - W) * fx), oy = Math.round(-(sh - H) * fy);
    x.fillStyle = '#2a1d1a'; x.fillRect(0, 0, W, H); x.drawImage(k, ox, oy, sw, sh);
    return c.toDataURL('image/jpeg', 0.92);
  }, [W, H, S, fx, fy]);
  fs.writeFileSync(new URL(`${namn}.jpg`, UT), Buffer.from(url.split(',')[1], 'base64'));
  console.log(`✓ ${namn}.jpg ${W}×${H}`);
}
await b.close(); srv.close();
