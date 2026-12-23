// Scenerna till före- och efter-bilderna (tools/omritning.mjs i webbläsaren, tools/sida.mjs i Node)
const RUM = ['farstu', 'bibliotek', 'kok', 'verkstad', 'vaxthus', 'musik', 'sovrum', 'observatorium', 'syrum', 'leksak', 'klockloft', 'vind', 'julvinden'];
const rum = (i, mode, o = {}) => ({ k: 'rum', i, mode, ...o }), ruta = (m, d = {}, o = {}) => ({ k: 'ruta', m, d, ...o });
export const SC = [['hem-nyborjare', { k: 'hem', ny: 1 }], ['hem-langre', { k: 'hem' }], ['hem-alla', { k: 'hem', alla: 1 }]];
RUM.forEach((r, i) => SC.push([`rum-${String(i + 1).padStart(2, '0')}-${r}`, rum(i, 'dag')]));
SC.push(['lage-natt', rum(5, 'natt')], ['lage-skugga', rum(2, 'skugga')], ['lage-ord', rum(9, 'ord')], ['lage-gata', rum(3, 'gata')], ['rum-zoom', rum(1, 'dag', { zoom: 1 })],
  ['rum-ledtrad', rum(0, 'dag', { hint: 1, hitta: 3 })], ['guide-1', rum(0, 'dag', { guide: 0 })], ['guide-2', rum(0, 'dag', { guide: 1 })], ['guide-3', rum(0, 'dag', { guide: 2 })], ['guide-5', rum(0, 'dag', { guide: 4 })]);
SC.push(['ruta-rumskort', ruta('roomcard', { i: 1 })], ['ruta-gava', ruta('gift')], ['ruta-dagens', ruta('dagens')], ['ruta-butik', ruta('shop')], ['ruta-vanner', ruta('friends')], ['ruta-installningar', ruta('settings')], ['ruta-sprak', ruta('lang')],
  ['ruta-fler-spel', ruta('more')], ['ruta-samlarbok', ruta('book', {}, { tab: 'obj' })], ['ruta-samlarbok-brev', ruta('book', {}, { tab: 'brev' })], ['ruta-svit', ruta('streak')], ['ruta-notis', ruta('notis')], ['ruta-inred', ruta('inred')],
  ['ruta-paus', ruta('pause', {}, { i: 0 })], ['ruta-tid-slut', ruta('timeup', { found: 6 }, { i: 2, hitta: 6 })], ['ruta-resultat', ruta('result', { stars: 3, keys: 3, letter: true, left: 71, wrong: 1, hints: 0, room: 1, mode: 'dag', t0: -9, combo: 3, comboKeys: 1 }, { i: 1 })],
  ['ruta-brev', ruta('letter', { i: 2 })], ['ruta-beloning', ruta('reward', { icon: 'key', title: 'Dag 4', body: '3 nycklar' })],
  // 1.4: tapeter och golv
  ['ruta-tapet', ruta('tapet', { i: 0, v: 'plommon' })], ['ruta-golv', ruta('tapet', { i: 1, golv: true, v: 'natt', g: 'bla' })]);
