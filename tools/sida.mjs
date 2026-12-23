// Ritar hela skärmar i Node, utan webbläsare: node tools/sida.mjs [filter] [skala] → tools/out/sidor/<scen>.png och ett ark
// Env: W, H, D (skärmen), L (språket). Scenerna är desamma som i tools/omritning.mjs.
globalThis.__fraga = `?lang=${process.env.SPRAK || 'sv'}&notch=1`;
const { Canvas, png } = await import('./nodcanvas.mjs');
import fs from 'node:fs';
const g = await import('../js/gfx.js'), { V, ctx, resize } = g; resize();
const { G, drawToast } = await import('../js/app.js'), { S } = await import('../js/state.js'), ui = await import('../js/ui.js');
const m = await import('../js/scene.js'), { drawHome, drawModal, goHome } = await import('../js/screens.js'), { OBJ_IDS } = await import('../js/data.js');
const { SC } = await import('./scener.mjs');
const filt = process.argv[2] || '', Sk = +(process.argv[3] || 1), UT = process.env.UT || 'tools/out/sidor'; fs.mkdirSync(UT, { recursive: true });
const VAL = SC.filter(([n]) => new RegExp(filt).test(n)), bilder = [], fel = [];
for (const [namn, s] of VAL) {
  Object.assign(S.seen, { guide: 1, first: 1, firstFind: 1, offerHus: 1, combo: 1, tipGata: 1, tipSkugga: 1, decorTold: 8, decorN: 8, wrongTip: 1, offerGlas: 1, zoomed: 1 });
  const n = s.ny ? 1 : s.alla ? 12 : 6; S.open = {}; S.done = {}; S.letters = {}; S.found = {};
  for (let i = 0; i < n; i++) { S.open[i] = 1; if (i < n - 1 || s.alla) { S.done[`${i}-dag`] = 3; S.letters[i] = 1; if (i < 3 || s.alla) S.done[`${i}-natt`] = 2; if (i < 1 || s.alla) { S.done[`${i}-skugga`] = 3; S.done[`${i}-ord`] = 2; } } }
  S.keys = 9; S.hints = 4; S.lamps = 0; if (!s.ny) OBJ_IDS.forEach((id, i) => { if ((i * 7 + 3) % 9 > 1) S.found[id] = 1 + (i % 3); });
  G.queue = []; G.modal = null; G.t += 20; let R = null;
  try {
    if (s.k === 'rum' || s.i != null) { m.startRoom(s.i, s.mode || 'dag', { seed: 'omrit-' + s.i }); R = m.current(); m.updateScene(0.01); for (let k = 0; k < (s.hitta || 0); k++) { const it = R.items.find((x) => !x.found); it.found = true; it.ft = G.t - 9; R.found++; } if (s.zoom) m.zoomStep(); if (s.hint) m.useHint(); if (s.guide != null) R.guide = s.guide; } else goHome();
    if (s.tab) G.bookTab = s.tab;
    if (s.k === 'ruta') { G.modal = s.m; G.mdata = { ...s.d }; }
    ui.anim.mT = G.t - 1;
    for (let k = 0; k < 12; k++) { G.t += 0.05; ui.anim.t = G.t; ui.begin(); if (G.screen === 'room') { m.updateScene(0.05); m.drawScene(ctx); } else drawHome(ctx); if (G.modal) drawModal(ctx); drawToast(ctx); ui.end(); if (k < 11 && !s.zoom) k = 10; }
  } catch (e) { fel.push(namn + ': ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
  const k = new Canvas(V.W, V.H); k.getContext('2d').drawImage(g.cv, 0, 0); bilder.push(k); png(k, `${UT}/${namn}.png`, Sk);
}
const col = Math.min(bilder.length, 6), ark = new Canvas(col * (V.W + 6), Math.ceil(bilder.length / col) * (V.H + 6)), a = ark.getContext('2d');
bilder.forEach((b, i) => a.drawImage(b, i % col * (V.W + 6), Math.floor(i / col) * (V.H + 6))); png(ark, `${UT}/ark.png`, 1);
console.log(VAL.length, 'sidor', V.W + '×' + V.H, fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel'); if (globalThis.__ofl?.size) console.log('text som inte får plats:', [...globalThis.__ofl].join('; ')); process.exit(fel.length ? 1 : 0);
