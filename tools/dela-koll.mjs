// Kollar delningen och «Fler spel» i webbläsaren (Carl 15 dec): node tools/dela-koll.mjs [sv|en]
// 1) Inbjudan och dagens rum delar https://apps.apple.com/app/id6846996345, aldrig en webbsida.
// 2) «Fler spel» läser listan från appar.8bitcat.io (riktigt nät), utan Dustmote själv, med Apples ikoner.
// 3) Utan nät: den inbyggda reservlistan. Skärmbilder i shots/dela-*.png.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const lang = process.argv[2] || 'sv';
const PORT = 9600 + Math.floor(Math.random() * 300);
await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const LANK = 'https://apps.apple.com/app/id6846996345';
let fel = 0;
const ok = (v, s) => { console.log((v ? '✓ ' : '✗ ') + s); if (!v) fel++; };

async function sida(utanNat) {
  const ctx = await br.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  const pg = await ctx.newPage();
  const errs = [], appar = [];
  pg.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_FAILED|ERR_INTERNET/.test(m.text())) errs.push(m.text()); });
  pg.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
  pg.on('request', (r) => { if (/appar\.8bitcat\.io|mzstatic/.test(r.url())) appar.push(r.url()); });
  await pg.addInitScript(() => {
    localStorage.setItem('dustmote.kod', '123456');
    window.__delat = [];
    navigator.share = async (d) => { window.__delat.push(d); };
    navigator.canShare = () => false;
  });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[]}' }));
  if (utanNat) { await pg.route('**/appar.8bitcat.io/**', (r) => r.abort('internetdisconnected')); await pg.route('**/*.mzstatic.com/**', (r) => r.abort('internetdisconnected')); }
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}&notch=1`);
  await pg.waitForFunction(() => window.__dm?.ready, null, { timeout: 20000 });
  await pg.evaluate(() => { const G = window.__dm.G; G.modal = null; G.queue = []; window.__dm.goHome(); });
  return { ctx, pg, errs, appar };
}

// --- med nät ---
{
  const { ctx, pg, errs, appar } = await sida(false);
  ok(await pg.evaluate(() => typeof window.flerspel8?.dela === 'function'), 'flerspel8.js laddad');
  await pg.evaluate(() => window.__dm.G.invite());
  await pg.waitForTimeout(300);
  const inv = await pg.evaluate(() => window.__delat.at(-1));
  console.log('  inbjudan:', JSON.stringify(inv));
  ok(inv?.url === LANK, 'inbjudan delar App Store-länken');
  ok(/123456/.test(inv?.text || ''), 'inbjudan har koden i texten');
  ok(!/8bitcat\.io|github\.io/.test(JSON.stringify(inv)), 'inbjudan har ingen webbsida');
  await pg.evaluate(async () => { const m = await import('/js/share.js'); await m.shareResult({ n: 3, stars: 2, secs: 75 }); });
  const res = await pg.evaluate(() => window.__delat.at(-1));
  console.log('  resultat:', JSON.stringify(res));
  ok(res?.url === LANK && !/8bitcat\.io|github\.io/.test(JSON.stringify(res)), 'resultatet delar App Store-länken');
  const txt = await pg.evaluate(async () => (await import('/js/share.js')).shareText({ n: 3, stars: 2, secs: 75 }));
  ok(txt.endsWith(LANK), 'bildens text (iOS delningsruta med bild) slutar med App Store-länken');

  await pg.evaluate(() => { window.__dm.G.modal = 'more'; window.__dm.G.mdata = {}; });
  await pg.waitForTimeout(4000);
  await pg.screenshot({ path: 'shots/dela-fler-spel.png' });
  const lista = await pg.evaluate(() => { try { return Object.entries(localStorage).filter(([k]) => k.startsWith('flerspel8:')).map(([, v]) => JSON.parse(v).appar)[0] || []; } catch { return []; } });
  console.log('  från appar.8bitcat.io:', lista.map((a) => a.namn).join(' · '));
  ok(appar.some((u) => /appar\.8bitcat\.io\/flerspel\?.*utan=io\.eightbitcat\.dustmoteattic/.test(u)), 'listan hämtas från appar.8bitcat.io utan Dustmote');
  ok(lista.length > 0 && !lista.some((a) => a.bundle === 'io.eightbitcat.dustmoteattic'), `listan har ${lista.length} spel och inte Dustmote själv`);
  ok(appar.some((u) => /mzstatic/.test(u)), 'Apples ikoner laddas (CSP släpper igenom mzstatic)');
  ok(!errs.length, 'inga fel i konsolen' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
}

// --- utan nät ---
{
  const { ctx, pg, errs } = await sida(true);
  await pg.evaluate(() => { window.__dm.G.modal = 'more'; window.__dm.G.mdata = {}; });
  await pg.waitForTimeout(1500);
  await pg.screenshot({ path: 'shots/dela-fler-spel-utan-nat.png' });
  const n = await pg.evaluate(async () => { const d = await import('/js/data.js'); return (await window.flerspel8.hamta({ app: 'dustmote', bundle: 'io.eightbitcat.dustmoteattic', reserv: d.MORE.map((m) => ({ ...m, bundle: 'x' })) })).length; });
  ok(n > 0, `utan nät ger flerspel8 reservlistan (${n} spel)`);
  ok(!errs.length, 'inga fel i konsolen utan nät' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await ctx.close();
}
await br.close();
console.log(fel ? `${fel} FEL` : 'ALLT OK');
process.exit(fel ? 1 : 0);
