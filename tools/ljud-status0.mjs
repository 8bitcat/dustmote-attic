// Prov: ljudfilerna laddas även när filservern svarar med status 0 (som Capacitors WebViewAssetHandler på iPhone).
// fetch() på audio/*.m4a byts mot ett svar med ok = false, status = 0 och en riktig liten WAV-fil.
// Kollar att varje effekt och låt avkodas och spelas från filen (inte syntreserven), och att status 404 fortfarande
// räknas som saknad fil. Med --gammal körs samma prov mot sound.js före rättningen (ab00402^) och ska då fallera.
//   node tools/ljud-status0.mjs [--gammal]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import { execFileSync } from 'child_process';
const gammal = process.argv.includes('--gammal');
const PORT = 9800 + Math.floor(Math.random() * 90);
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });

async function kor(status) {
  const pg = await br.newPage();
  const fel = [];
  pg.on('pageerror', (e) => fel.push(e.message));
  if (gammal) {
    const src = execFileSync('git', ['show', 'ab00402^:js/sound.js'], { encoding: 'utf8' });
    await pg.route('**/js/sound.js', (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: src }));
  }
  await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.addInitScript((status) => {
    // 0,1 s tyst WAV, 8 kHz, 16 bit mono
    const wav = () => {
      const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
      s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
      v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      s(36, 'data'); v.setUint32(40, n * 2, true); return b;
    };
    const orig = window.fetch.bind(window);
    window.__ljud = { hamtad: 0, avkodad: 0, spelad: 0 };
    window.fetch = (u, o) => {
      if (/audio\/.*\.m4a/.test(String(u))) { window.__ljud.hamtad++; return Promise.resolve({ ok: status >= 200 && status < 300, status, arrayBuffer: async () => wav() }); }
      return orig(u, o);
    };
    const AC = window.AudioContext;
    const dec = AC.prototype.decodeAudioData;
    AC.prototype.decodeAudioData = function (...a) { return dec.apply(this, a).then((x) => { window.__ljud.avkodad++; return x; }); };
    const cbs = AC.prototype.createBufferSource;
    AC.prototype.createBufferSource = function (...a) { window.__ljud.spelad++; return cbs.apply(this, a); };
  }, status);
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=sv&prov`);
  await pg.waitForTimeout(800);
  const r = await pg.evaluate(async () => {
    const s = await import('/js/sound.js');
    s.unlock();
    await new Promise((ok) => setTimeout(ok, 600));
    const fore = window.__ljud.spelad;
    for (const n of s._sound.SFX.filter((x) => !x.startsWith('amb_'))) s.play(n);
    const effekter = window.__ljud.spelad - fore;
    s.music('rum');
    await new Promise((ok) => setTimeout(ok, 600));
    return { ...window.__ljud, effekter, antalSfx: s._sound.SFX.filter((x) => !x.startsWith('amb_')).length };
  });
  await pg.close();
  return { ...r, fel };
}

let ok = true;
const r0 = await kor(0);
console.log('status 0  :', JSON.stringify(r0));
if (r0.effekter !== r0.antalSfx || r0.spelad < r0.antalSfx + 1 || r0.avkodad < 22 || r0.fel.length) { ok = false; console.log('✗ status 0: ljudfilerna kastades bort (spelas som syntreserv)'); }
else console.log('✓ status 0: alla', r0.antalSfx, 'effekter och musiken spelas från filen');
const r404 = await kor(404);
console.log('status 404:', JSON.stringify(r404));
if (r404.effekter !== 0 || r404.avkodad !== 0 || r404.fel.length) { ok = false; console.log('✗ status 404 ska räknas som saknad fil (syntreserven)'); }
else console.log('✓ status 404: saknad fil, syntreserven tar över');
await br.close(); srv.close();
console.log(ok ? 'GODKÄNT' : 'UNDERKÄNT');
process.exit(ok ? 0 : 1);
