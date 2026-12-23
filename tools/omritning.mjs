// Före- och efter-bilder till omritningen: node tools/omritning.mjs <fore|efter> [filter]  → tools/out/omritning/<scen>-<fore|efter>.png
// 390×844 (dpr 3) med notch, samma frön varje gång. Fyra sidor delar på scenerna så att det går fort.
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const [, , suf = 'efter', filt = ''] = process.argv;
const W = +(process.env.W || 390), H = +(process.env.H || 844), LANG = process.env.SPRAK || 'sv', UT = process.env.UT || 'tools/out/omritning';
const PORT = 9500 + Math.floor(Math.random() * 300), srv = await startServer(PORT), br = await chromium.launch(), fel = [];
fs.mkdirSync(UT, { recursive: true });
const RUM = ['farstu', 'bibliotek', 'kok', 'verkstad', 'vaxthus', 'musik', 'sovrum', 'observatorium', 'syrum', 'leksak', 'klockloft', 'vind', 'julvinden'];
const rum = (i, mode, o = {}) => ({ k: 'rum', i, mode, ...o }), ruta = (m, d = {}, o = {}) => ({ k: 'ruta', m, d, ...o });
const SC = [['hem-nyborjare', { k: 'hem', ny: 1 }], ['hem-langre', { k: 'hem' }], ['hem-alla', { k: 'hem', alla: 1 }]];
RUM.forEach((r, i) => SC.push([`rum-${String(i + 1).padStart(2, '0')}-${r}`, rum(i, 'dag')]));
SC.push(['lage-natt', rum(5, 'natt')], ['lage-skugga', rum(2, 'skugga')], ['lage-ord', rum(9, 'ord')], ['lage-gata', rum(3, 'gata')], ['rum-zoom', rum(1, 'dag', { zoom: 1 })],
  ['rum-ledtrad', rum(0, 'dag', { hint: 1, hitta: 3 })], ['guide-1', rum(0, 'dag', { guide: 0 })], ['guide-2', rum(0, 'dag', { guide: 1 })], ['guide-3', rum(0, 'dag', { guide: 2 })], ['guide-5', rum(0, 'dag', { guide: 4 })]);
SC.push(['ruta-rumskort', ruta('roomcard', { i: 1 })], ['ruta-gava', ruta('gift')], ['ruta-dagens', ruta('dagens')], ['ruta-butik', ruta('shop')], ['ruta-vanner', ruta('friends')], ['ruta-installningar', ruta('settings')], ['ruta-sprak', ruta('lang')],
  ['ruta-fler-spel', ruta('more')], ['ruta-samlarbok', ruta('book', {}, { tab: 'obj' })], ['ruta-samlarbok-brev', ruta('book', {}, { tab: 'brev' })], ['ruta-svit', ruta('streak')], ['ruta-notis', ruta('notis')], ['ruta-inred', ruta('inred')],
  ['ruta-paus', ruta('pause', {}, { i: 0 })], ['ruta-tid-slut', ruta('timeup', { found: 6 }, { i: 2, hitta: 6 })], ['ruta-resultat', ruta('result', { stars: 3, keys: 3, letter: true, left: 71, wrong: 1, hints: 0, room: 1, mode: 'dag', t0: -9, combo: 3, comboKeys: 1 }, { i: 1 })],
  ['ruta-brev', ruta('letter', { i: 2 })], ['ruta-beloning', ruta('reward', { icon: 'key', title: 'Dag 4', body: '3 nycklar' })]);
const VAL = SC.filter(([n]) => !filt || new RegExp(filt).test(n));
async function kor(del) {
  const ctx = await br.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 3, hasTouch: true }), pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/dustmote.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"123456","vanner":[{"kod":"222333","namn":"Brassy Owl","rang":3,"streak":4,"idag":{"stjarnor":3,"tips":41,"ledtradar":0},"inne":true},{"kod":"444555","namn":"Misty Quill","rang":1,"streak":0,"idag":null,"inne":false}]}' }));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${LANG}&notch=1`);
  await pg.waitForFunction(() => window.__dm?.ready);
  for (const [namn, s] of del) {
    await pg.evaluate(async (s) => {
      const { G, S } = window.__dm, m = await import('/js/scene.js'), { OBJ_IDS } = await import('/js/data.js');
      Object.assign(S.seen, { guide: 1, first: 1, firstFind: 1, offerHus: 1, combo: 1, tipGata: 1, tipSkugga: 1, decorTold: 8, decorN: 8, wrongTip: 1, offerGlas: 1, zoomed: 1 });
      const n = s.ny ? 1 : s.alla ? 12 : 6;
      S.open = {}; S.done = {}; S.letters = {}; S.found = {};
      for (let i = 0; i < n; i++) { S.open[i] = 1; if (i < n - 1 || s.alla) { S.done[`${i}-dag`] = 3; S.letters[i] = 1; if (i < 3 || s.alla) S.done[`${i}-natt`] = 2; if (i < 1 || s.alla) { S.done[`${i}-skugga`] = 3; S.done[`${i}-ord`] = 2; } } }
      S.keys = 9; S.hints = 4; S.lamps = 0; if (!s.ny) OBJ_IDS.forEach((id, i) => { if ((i * 7 + 3) % 9 > 1) S.found[id] = 1 + (i % 3); });
      G.queue = []; G.modal = null; G.toast = null;
      if (s.k === 'rum' || s.i != null) {
        window.__dm.startRoom(s.i, s.mode || 'dag', { seed: 'omrit-' + s.i });
        const R = m.current(); await new Promise((r) => setTimeout(r, 150));
        for (let k = 0; k < (s.hitta || 0); k++) { const it = R.items.find((x) => !x.found); it.found = true; it.ft = G.t - 9; R.found++; }
        if (s.zoom) m.zoomStep(); if (s.hint) m.useHint(); if (s.guide != null) R.guide = s.guide;
      } else window.__dm.goHome();
      if (s.tab) G.bookTab = s.tab;
      if (s.k === 'ruta') { G.modal = s.m; G.mdata = s.d; }
    }, s);
    await pg.waitForTimeout(/vanner|dagens|fler|resultat/.test(namn) ? 1500 : 650);
    await pg.screenshot({ path: `${UT}/${namn}-${suf}.png` });
  }
  await ctx.close();
}
const N = 4; await Promise.all(Array.from({ length: N }, (_, k) => kor(VAL.filter((_, i) => i % N === k))));
await br.close(); srv.close(); console.log(VAL.length, 'bilder', fel.length ? [...new Set(fel)].slice(0, 6).join('\n') : 'inga fel');
