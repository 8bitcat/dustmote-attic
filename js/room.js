// Rumskompositören: ritar ett rum i Kvistgården av tapet, golv och möbler (ROOMS[i].pieces i data.js, js/mobler.js)
// och lägger ut föremålen på ytorna (hyllplan, bord, golv). Varje föremål får en exakt klickruta (spritens ram + marginal).
// Bakgrunden med möbler, pynt och lockföremål ritas en gång till en egen canvas; föremålen i listan ritas ovanpå varje
// bildruta (så att de kan försvinna, glöda vid ledtråd o.s.v.).
import { rng, hash, sprite, sprSize } from './gfx.js';
import { Pix, INK } from './kit.js';
import { roomAt, OBJ_IDS, RW, RH, FLOOR_Y } from './data.js';
import { wall, floor, P as M, ctxM, decor, UTAN_SKUGGA } from './mobler.js';
// Julvindens fönster (rummets koordinater), så att scenen kan låta det snöa där
export const season = ctxM.season;

// skuggan under en sak som står på en yta: en platt remsa, lika för sakerna i listan och lockföremålen
export function itemShadow(c, x, y, w, h, z = 1) { c.fillStyle = 'rgba(30,16,20,0.34)'; c.fillRect(Math.round(x + 1 * z), Math.round(y + (h - 1) * z), Math.round(w * z), Math.round(2 * z)); }

// ---------- hela rummet ----------
// → { base (canvas med allt utom föremålen i listan), items: [{ id, x, y, w, h, flip }] (listans 8), decoys, surfaces }
// stil = köpt tapet och golv (data.js TAPETER): byter bara färg och mönster, aldrig platserna
export function compose(roomIdx, seedStr, nTargets = 8, nDecoys = 14, stil = null) {
  const R = stil ? { ...roomAt(roomIdx), ...(stil.wall && { wall: stil.wall, pat: stil.pat }), ...(stil.floor && { floor: stil.floor }) } : roomAt(roomIdx); season.win = null;
  const seedR = rng(hash('rum-' + roomIdx));   // möbler och pynt är alltid desamma i ett rum
  const base = document.createElement('canvas'); base.width = RW; base.height = RH;
  const g = base.getContext('2d'); g.imageSmoothingEnabled = false;
  const SURF = ctxM.surf = [], LJUS = ctxM.ljus = [];
  const bak = new Pix(RW, RH); wall(bak, R); floor(bak, R); g.drawImage(bak.canvas(), 0, 0);
  // varje möbel ritas i ett eget lager: kontur runt den och en platt skugga på väggen och golvet bakom
  const lager = (rita, skugga = true) => {
    const L = new Pix(RW, RH); rita(L); L.outline();
    if (skugga) { g.save(); g.globalAlpha = 0.24; g.drawImage(L.canvas(false, INK), 2, 2); g.restore(); }
    g.drawImage(L.canvas(), 0, 0);
  };
  for (const [name, ...a] of R.pieces) if (M[name]) lager((L) => M[name](L, ...a), !UTAN_SKUGGA.has(name));
  // platserna: var 15:e pixel längs varje yta, och utspridda på golvet framför möblerna
  const slots = [];
  const fr = rng(hash('golv-' + roomIdx));
  [[FLOOR_Y + 30, 30, 0], [FLOOR_Y + 45, 28, 12], [RH - 4, 30, 4]].forEach(([fy, step, off]) => {
    for (let x = 14 + off; x < RW - 14; x += step) { const s = { x0: x - 8, x1: x + 8, y: fy + Math.round(fr() * 4 - 2), deco: 'floor' }; slots.push({ x: x + Math.round(fr() * 8 - 4), y: s.y, s }); }
  });
  for (const s of SURF) {
    if (s.x1 - s.x0 < 12) { if (s.x1 - s.x0 >= 4) slots.push({ x: Math.round((s.x0 + s.x1) / 2), y: s.y, s }); continue; }
    const n = Math.max(1, Math.floor((s.x1 - s.x0) / 15)), pad = ((s.x1 - s.x0) - n * 15) / 2;
    for (let i = 0; i < n; i++) slots.push({ x: Math.round(s.x0 + pad + 7.5 + i * 15), y: s.y, s });
  }
  // valet av föremål och platser beror på fröet (dagens rum, läget, varje nytt försök)
  const sr = rng(hash(seedStr));
  const shuffle = (arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(sr() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const fav = shuffle(R.fav.slice());
  const others = shuffle(OBJ_IDS.filter((id) => !R.fav.includes(id)));
  const targets = fav.slice(0, Math.min(nTargets, fav.length - 2)).concat(others).slice(0, nTargets);
  const decoyIds = shuffle(fav.slice(targets.filter((t) => fav.includes(t)).length).concat(others.filter((o) => !targets.includes(o)))).slice(0, nDecoys);
  const free = shuffle(slots.slice());
  const taken = [];
  const far = (sl, d) => taken.every((t) => Math.abs(t.x - sl.x) >= d || Math.abs(t.y - sl.y) >= 13);
  const place = (id, minD) => {
    const sz = sprSize(id);
    for (let i = 0; i < free.length; i++) {
      const sl = free[i];
      if (sl.s.x1 - sl.s.x0 < sz.w - 2 && sl.s.x1 - sl.s.x0 >= 12) continue;
      if (!far(sl, minD)) continue;
      free.splice(i, 1); taken.push(sl);
      const flip = sr() < 0.35;
      return { id, x: Math.max(1, Math.min(RW - sz.w - 1, Math.round(sl.x - sz.w / 2))), y: sl.y - sz.h, w: sz.w, h: sz.h, flip, found: false };
    }
    return null;
  };
  const items = [];
  for (const id of targets) { const it = place(id, 18) || place(id, 15) || place(id, 13); if (it) items.push(it); }
  const decoys = [];
  for (const id of decoyIds) { const it = place(id, 15); if (it) decoys.push(it); }
  // pynt på resten av platserna (aldrig ovanpå ett föremål)
  const pynt = new Pix(RW, RH);
  for (const sl of free) { if (sl.s.deco === 'none' || sl.s.deco === 'floor') continue; if (far(sl, 15) && seedR() < (sl.s.deco === 'books' ? 0.95 : 0.62)) { decor(pynt, sl.s.deco, sl.x, sl.y, seedR); taken.push(sl); } }
  pynt.outline(); g.save(); g.globalAlpha = 0.24; g.drawImage(pynt.canvas(false, INK), 1, 1); g.restore(); g.drawImage(pynt.canvas(), 0, 0);
  // lockföremålen bakas in i bakgrunden
  for (const d of decoys) { itemShadow(g, d.x, d.y, d.w, d.h); g.drawImage(sprite(d.id, 0, null, d.flip), d.x, d.y); }
  // ljuset: platta strålar från fönster och lampor, sedan mörkare kanter i tre steg
  for (const f of LJUS) f(g);
  g.save(); g.fillStyle = 'rgba(28,14,24,0.13)';
  for (const n of [3, 8, 15]) { g.fillRect(0, 0, n, RH); g.fillRect(RW - n, 0, n, RH); g.fillRect(n, RH - Math.ceil(n / 2), RW - 2 * n, Math.ceil(n / 2)); }
  g.restore();
  return { base, items, decoys, slots: slots.length };
}
export { RW, RH };
