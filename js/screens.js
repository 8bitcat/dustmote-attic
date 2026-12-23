// Husvyn (Kvistgården i genomskärning, tolv rum, stora LETA-knappen) och alla rutor: rumskortet, paus, resultat,
// tiden slut, gammelfasterns brev, samlarboken, dagens gåva, sviten, dagens rum, butiken, kompisar, inställningar,
// fler spel, notisfrågan och belöningar. Allt nås inom två tryck från husvyn.
import { V, PAL, rect, panel, spr, sprite, glow, dust, rnd, icon, mix, BAYER, disc } from './gfx.js';
import { text, para, textW, wrap, LINE } from './font.js';
import { hit, button, iconButton, modal, scroll, endScroll, dot, block } from './ui.js';
import { G, say1 } from './app.js';
import { L, LANG, LANGS, setLang, langName } from './i18n.js';
import { play, music, ambience, miljo, musicOn, soundOn, envOn, setMusic, setSfx, setEnv } from './sound.js';
import { DECOR, CLUES, LUCKA, LUCKA_PRIS, COLL, COLL_PRIS, ROOMS, MODES, OBJ, OBJ_IDS, LETTERS, GIFTS, MORE, RW, RH, JUL, COLL_NIVA, TAPETER, RUMSTAPET, TAPET_PRIS, GOLV0, julOpen } from './data.js';
import {
  S, persist, today, streakNow, giftReady, takeGift, nick, rollNick, owns, ORDER, PRODUCTS, isOpen, modeOpen, starsOf,
  roomStars, modesDone, nextLocked, unlockRoom, nextPlay, totalStars, roomsCleared, dailyRoom, objectsFound,
  collReady, collNiva, collNext, collMot, claimColl, doorCost, tapetOwn, tapetOn, setTapet, stilAv, buyTapet, nextTapet, lettersRead, hatchReady, openHatch, modesCleared, decorOpen, decorVal, setDecor,
} from './state.js';
import { buy, restore, priceText, canBuy } from './shop.js';
import { askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { vanner } from './vanner.js';
import { VERSION, WEB, APP_STORE_ID } from './config.js';
import { startRoom, current, extend } from './scene.js';
import { compose } from './room.js';
import { shareResult } from './share.js';
import { gcState, gcShow, GC } from './gamecenter.js';

const openUrl = (u) => { try { window.open(u, '_blank'); } catch { /* ok */ } };
const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// kortar en text med punkt så att den får plats (andra språk är längre)
const fit = (s, w) => { if (textW(s) <= w) return s; let t = s; while (t.length > 2 && textW(t + '.') > w) t = t.slice(0, -1); return t.trimEnd() + '.'; };
const fmtS = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
function stars(c, n, x, y, max = 3) { for (let i = 0; i < max; i++) text(c, i < n ? '★' : '☆', x + i * 9, y, { color: i < n ? PAL.br2 : PAL.pa3 }); }
export const productName = (k) => L(PTEXT[k].name);
export function goHome() { G.go('home'); music('meny'); ambience('amb_hus'); miljo('hus'); }

// små förhandsbilder av rummen till husvyn (ritas en gång)
const previews = new Map();
function preview(i, tapet = tapetOn(i), golv = tapetOn(i, true)) {   // '' = det gamla
  const nr = i; i = `${nr}:${tapet}:${golv}`;
  if (!previews.has(i)) { const p = compose(nr, 'husvy-' + nr, 8, 10, stilAv(tapet, golv)); const k = document.createElement('canvas'); k.width = RW; k.height = RH; const g = k.getContext('2d'); g.drawImage(p.base, 0, 0); for (const it of p.items) g.drawImage(sprite(it.id, 0, null, it.flip), it.x, it.y); previews.set(i, k); }
  return previews.get(i);
}

// ---------- s6: inredningen på huset ----------
const SLINGA = ['#e05a4a', '#f0c040', '#6ac06a', '#6a9ae0'];
function drawDecor(c, hx, hy, hw, gy, C2, t) {
  const on = new Map(decorOpen().map((d) => [d.id, decorVal(d)]).filter(([, v]) => v >= 0)), col = (id) => DECOR.find((d) => d.id === id).cols[on.get(id)];
  const cx = Math.round(V.W / 2), chx = Math.round(V.W / 2 + hw * 0.18);
  if (on.has('rok')) for (let k = 0; k < 4; k++) { const u = ((t * 0.35 + k / 4) % 1); c.save(); c.globalAlpha = 0.7 * (1 - u); disc(c, chx + 5 + Math.sin(u * 6 + k) * 3 + u * 6, hy - 8 - u * 26, 2 + u * 4, col('rok')); c.restore(); }
  if (on.has('flojel')) {
    const k = col('flojel'), sw = Math.round(Math.sin(t * 0.8) * 2);
    rect(c, cx, hy - 14, 1, 18, PAL.ink0); rect(c, cx - 4, hy - 6, 9, 1, PAL.ink0);
    rect(c, cx - 5 + sw, hy - 15, 11, 2, k); rect(c, cx + 5 + sw, hy - 16, 2, 4, k); rect(c, cx - 6 + sw, hy - 16, 1, 4, k);   // pilen
    rect(c, cx - 1, hy - 21, 4, 4, k); rect(c, cx + 2, hy - 22, 2, 2, PAL.re1); rect(c, cx - 2, hy - 19, 2, 2, k);           // tuppen
  }
  if (on.has('katt')) {
    const k = col('katt'), x = Math.round(V.W / 2 + hw * 0.30), y = hy + 6, tl = Math.round(Math.sin(t * 2) * 2);
    rect(c, x - 3, y, 7, 6, k); rect(c, x - 2, y - 4, 5, 4, k); rect(c, x - 2, y - 5, 1, 1, k); rect(c, x + 2, y - 5, 1, 1, k);
    rect(c, x - 1, y - 3, 1, 1, PAL.lamp); rect(c, x + 1, y - 3, 1, 1, PAL.lamp); rect(c, x + 4, y + 3 + tl, 3, 1, k); rect(c, x + 6, y + 1 + tl, 1, 3, k);
  }
  if (on.has('krans')) {
    const a = C2.find((q) => q.i === 11), wx = a.x + a.w / 2, wy = a.y + 9;
    disc(c, wx, wy, 6, '#2f5a2a'); disc(c, wx, wy, 3, PAL.wd4); for (let k = 0; k < 6; k++) rect(c, wx + Math.round(Math.cos(k) * 5) - 1, wy + Math.round(Math.sin(k) * 5) - 1, 2, 2, '#4a8a3a');
    rect(c, wx - 2, wy + 4, 5, 3, col('krans'));
  }
  if (on.has('slinga')) {
    const y0 = hy + 50, v = col('slinga');
    for (let x = hx - 2; x < hx + hw + 2; x++) { const s = Math.round(Math.sin(((x - hx) / 18) * Math.PI) ** 2 * 3); rect(c, x, y0 + 1 + Math.abs(s), 1, 1, PAL.ink0); }
    for (let k = 0, x = hx + 4; x < hx + hw; x += 9, k++) { const lit = (Math.floor(t * 2) + k) % 3 !== 0, cc = v === 'mix' ? SLINGA[k % 4] : v; rect(c, x, y0 + 3, 2, 2, lit ? cc : PAL.ink2); if (lit) glow(c, x + 1, y0 + 4, 4, cc, 0.5); }
  }
  if (on.has('blommor')) for (let x = hx + 2; x < hx + hw - 2; x += 3) {   // rabatter längs husgrunden, gången lämnas fri
    if (Math.abs(x - cx) < 12) continue;
    const h = 2 + ((x * 7) % 3);
    rect(c, x, gy - h + 2, 1, h, '#4a7a3a'); rect(c, x, gy - h + 1, 2, 2, (x * 5) % 4 ? col('blommor') : PAL.pa0);
  }
  if (on.has('lykta')) {
    const k = col('lykta'), x = cx - 34, y = gy + 8;
    rect(c, x - 2, y, 5, 2, PAL.ink0); rect(c, x, y - 24, 1, 24, k); rect(c, x - 3, y - 30, 7, 6, k); rect(c, x - 2, y - 29, 5, 4, PAL.lamp);
    glow(c, x, y - 27, 14 + Math.sin(t * 3), PAL.lamp, 0.9);
  }
  if (on.has('brevlada')) {
    const k = col('brevlada'), x = cx + 26, y = gy + 8;
    rect(c, x, y - 10, 2, 10, PAL.wd2); rect(c, x - 4, y - 16, 10, 7, PAL.ink0); rect(c, x - 3, y - 15, 8, 5, k); rect(c, x + 5, y - 19, 1, 5, PAL.re1); rect(c, x + 5, y - 19, 3, 2, PAL.re1);
  }
}

// ---------- husvyn ----------
function houseCells(x0, y0, w) {
  const cw = Math.floor((w - 10) / 4), ch = 40, out = [];
  // bottenvåningen 0–3, våning två 4–7, våning tre 8–10 (tre breda), vinden 11 under taket
  for (let f = 0; f < 3; f++) {
    const n = f === 2 ? 3 : 4, ww = f === 2 ? Math.floor((w - 8) / 3) : cw;
    for (let k = 0; k < n; k++) out.push({ i: f * 4 + k, x: x0 + 3 + k * (ww + 1) + (f === 2 ? 1 : 0), y: y0 + (2 - f) * (ch + 4) + 50, w: ww - 1, h: ch });
  }
  out.push({ i: 11, x: x0 + Math.round(w / 2 - 34), y: y0 + 14, w: 68, h: 34 });
  return { cells: out.slice(0, 12), h: 50 + 3 * (ch + 4) };
}
export function drawHome(c) {
  const t = G.t;
  // kvällshimmel och en trädgård
  for (let y = 0; y < V.H; y++) rect(c, 0, y, V.W, 1, mix('#3a2e4a', '#c98a5a', Math.min(1, y / (V.H * 0.8))));
  for (let i = 0; i < 18; i++) rect(c, rnd(i * 7) * V.W, V.top + rnd(i * 3) * 80, 1, 1, '#f2e2c0');
  dust(c, 0, 0, V.W, V.H, t, 0.4);
  const ty = V.top + 4;
  // ---- skylten och de runda knapparna ----
  panel(c, V.cx + 4, ty, V.cw - 8, 40, 'wood');
  text(c, 'DUSTMOTE', V.W / 2, ty + 6, { align: 'c', color: PAL.br1, outline: PAL.ink0, scale: 2 });
  text(c, 'ATTIC', V.W / 2, ty + 26, { align: 'c', color: PAL.pa0, outline: PAL.ink0 });
  // de runda knapparna har text under sig (förut bara ikoner): Svit, Meny, Gåva, Vänner
  iconButton(c, V.cx + 9, ty + 5, 'streak', () => G.show('streak'), { size: 22, badge: streakNow() || null });
  iconButton(c, V.cx + 40, ty + 5, 'settings', () => G.show('settings'), { size: 22, kind: 'wood' });
  iconButton(c, V.cx + V.cw - 62, ty + 5, 'gift', () => G.show('gift'), { size: 22, dot: giftReady(), on: giftReady() });
  iconButton(c, V.cx + V.cw - 31, ty + 5, 'friends', () => G.show('friends'), { size: 22, kind: 'wood' });
  // de yttre texterna stannar innanför skylten, de inre flyttas mot mitten om de yttre är breda
  {
    const lt = [fit(L(['Streak', 'Svit']), 34), fit(L(['Menu', 'Meny']), 44), fit(L(['Gift', 'Gåva']), 44), fit(L(['Friends', 'Vänner']), 34)], w = lt.map((t) => textW(t));
    const x0 = Math.max(V.cx + 7 + w[0] / 2, V.cx + 20), x3 = Math.min(V.cx + V.cw - 7 - w[3] / 2, V.cx + V.cw - 20);
    const x1 = Math.max(V.cx + 51, x0 + w[0] / 2 + 4 + w[1] / 2), x2 = Math.min(V.cx + V.cw - 51, x3 - w[3] / 2 - 4 - w[2] / 2);
    [x0, x1, x2, x3].forEach((x, k) => text(c, lt[k], Math.round(x), ty + 29, { align: 'c', color: PAL.pa0, outline: PAL.ink0 }));
  }
  // nycklar, ledtrådar och stjärnor. Ledtrådsräknaren öppnar butiken, så den har ett ＋
  const iy = ty + 44;
  rect(c, V.cx + 6, iy, V.cw - 12, 16, 'rgba(22,15,13,0.7)');
  // a4/a5: nycklar och ledtrådar som flyger hit räknas upp när de landar; a2: nycklarna på väg till dörren räknas ned
  const showK = S.keys - flyLeft('key') + doorLeft(), showH = S.hints - flyLeft('hint');
  const popK = G.fly?.kind === 'key' && flyPop(), popH = G.fly?.kind === 'hint' && flyPop();
  icon(c, 'key', V.cx + 8, iy - (popK ? 1 : 0)); text(c, fmt(showK), V.cx + 25, iy + 4 - (popK ? 1 : 0), { color: popK ? PAL.lamp : PAL.br0 });
  const hx0 = V.cx + V.cw / 2 - 26, px = V.cx + V.cw / 2 - 9 + textW(fmt(showH)) + 4;
  icon(c, 'hint', hx0, iy - (popH ? 1 : 0)); text(c, fmt(showH), V.cx + V.cw / 2 - 9, iy + 4 - (popH ? 1 : 0), { color: popH ? PAL.lamp : PAL.pa0 });
  rect(c, px, iy + 3, 10, 10, PAL.ink0); rect(c, px + 1, iy + 4, 8, 8, PAL.br2); rect(c, px + 4, iy + 5, 2, 6, PAL.ink0); rect(c, px + 2, iy + 7, 6, 2, PAL.ink0);
  text(c, `★ ${totalStars()}/${ROOMS.length * MODES.length * 3}`, V.cx + V.cw - 10, iy + 4, { align: 'r', color: PAL.br1 });
  hit(hx0 - 2, iy - 4, px + 14 - hx0, 24, () => { G.st8('butik_oppnad_raknare'); G.show('shop', { mark: 'forstoring' }); });

  // ---- huset ----
  // huset står på marken strax ovanför LETA-panelen; extra höjd på långa telefoner blir himmel
  const hw = V.cw - 12, hx = V.cx + 6, hy0 = iy + 20, byL = V.H - V.bot - 96;
  const hy = Math.max(hy0, byL - 16 - (54 + 3 * 44)), gy = hy + 54 + 3 * 44;
  const C2 = houseCells(hx, hy, hw).cells;
  // marken: gräs, en grusgång till ytterdörren och buskar
  for (let y = gy; y < V.H; y++) rect(c, 0, y, V.W, 1, mix('#3d5a2a', '#2a1d1a', Math.min(1, (y - gy) / 70)));
  for (let k = 0; k < 40; k++) { const gx = Math.floor(rnd(k * 11 + 3) * V.W), gh = 1 + Math.floor(rnd(k * 5) * 3); rect(c, gx, gy + 2 + Math.floor(rnd(k * 13) * 10) - gh, 1, gh, '#5a7a3a'); }
  for (let y = gy; y < byL; y++) { const u = (y - gy) / Math.max(1, byL - gy), pw = Math.round(14 + u * 26); rect(c, V.W / 2 - pw / 2, y, pw, 1, (y & 1) ? '#8a6a4f' : '#7a5c44'); }
  for (const [bx0, s] of [[hx - 8, 1], [hx + hw - 18, -1]]) for (let k = 0; k < 3; k++) disc(c, bx0 + 12 + k * 7 * s, gy - 4 + (k % 2) * 3, 7 - k, k === 1 ? '#4a6a32' : '#3d5a2a');
  if (V.top + 64 < hy - 30) { disc(c, V.cx + V.cw - 34, hy - 34, 10, '#f2e2c0'); disc(c, V.cx + V.cw - 30, hy - 37, 9, mix('#3a2e4a', '#c98a5a', Math.min(1, (hy - 37) / (V.H * 0.8)))); }
  // taket och fasaden
  for (let k = 0; k < 46; k++) { const w2 = Math.round(hw * (0.36 + k / 46 * 0.66)); rect(c, V.W / 2 - w2 / 2, hy + 4 + k, w2, 1, k < 2 ? PAL.ink0 : k % 5 === 0 ? '#5e2a26' : '#7a3a34'); }
  rect(c, V.W / 2 + hw * 0.18, hy - 6, 10, 18, PAL.ink1); rect(c, V.W / 2 + hw * 0.18 + 1, hy - 6, 8, 3, '#8a4a40');
  rect(c, hx, hy + 50, hw, 3 * 44 + 2, PAL.ink1); rect(c, hx + 1, hy + 50, hw - 2, 3 * 44, PAL.wd4);
  rect(c, hx - 4, hy + 50 + 3 * 44, hw + 8, 4, PAL.ink0);
  const np = nextPlay(), nl = nextLocked();
  for (const cell of C2) {
    const { i, x, y, w, h: ch } = cell, open = isOpen(i);
    rect(c, x - 1, y - 1, w + 2, ch + 2, PAL.ink0);
    if (open) {
      c.save(); c.imageSmoothingEnabled = true; const pv = preview(i), sw = RW, sh = Math.round(RW * ch / w);
      c.drawImage(pv, 0, Math.max(0, RH - sh - 10), sw, Math.min(RH, sh), x, y, w, ch); c.restore();
      // damm och spindelväv tills rummet är i ordning (ett steg per klarat läge)
      const md = modesDone(i);
      if (md < 4) { c.save(); c.globalAlpha = 0.55 - md * 0.12; c.fillStyle = '#8a7a6a'; for (let py = 0; py < ch; py++) for (let px = 0; px < w; px++) if ((px + py * 3) % (2 + md) === 0) c.fillRect(x + px, y + py, 1, 1); c.restore(); }
      if (md === 0) { for (let k = 0; k < 6; k++) { rect(c, x + k, y + k, 1, 1, '#e0e0e0'); rect(c, x + w - 1 - k, y + k, 1, 1, '#e0e0e0'); } }
      if (md >= 4) glow(c, x + w / 2, y + ch / 2, w * 0.6, PAL.lamp, 0.6);
      rect(c, x, y + ch - 9, w, 9, 'rgba(22,15,13,0.75)');
      text(c, `★${roomStars(i)}`, x + 2, y + ch - 8, { color: PAL.br1 });
      if (S.letters[i]) icon(c, 'letter', x + w - 15, y + ch - 13);
      hit(x, y, w, ch, () => G.show('roomcard', { i }));
    } else {
      rect(c, x, y, w, ch, PAL.ink2);
      for (let py = 0; py < ch; py += 4) rect(c, x, y + py, w, 1, PAL.ink1);
      const dx = x + Math.round(w / 2 - 8), dy = y + ch - 26;
      rect(c, dx - 1, dy - 1, 18, 27, PAL.ink0); rect(c, dx, dy, 16, 26, i === nl ? PAL.wd2 : PAL.wd4); rect(c, dx + 12, dy + 12, 2, 2, PAL.br1);
      if (i === nl) {
        const can = S.keys >= doorCost(i), pulse = Math.floor(t * 2) % 2;
        icon(c, 'lock', dx, dy + 2, { alpha: pulse || !can ? 1 : 0.6 });
        rect(c, x + 1, y + 1, w - 2, 9, 'rgba(22,15,13,0.8)');
        text(c, `${doorCost(i)}`, x + w / 2 + 2, y + 2, { align: 'c', color: can ? PAL.gr0 : PAL.br0 }); spr(c, 'key', x + w / 2 - textW(String(doorCost(i))) / 2 - 12, y + 3);
        if (can && pulse) glow(c, x + w / 2, y + ch / 2, w * 0.6, PAL.lamp, 1);
        hit(x, y, w, ch, () => openDoor(i));
      } else hit(x, y, w, ch, () => say1(L(['Open the doors in order. The next one glows.', 'Öppna dörrarna i tur och ordning. Nästa dörr lyser.'])));
    }
    if (G.door?.i === i) drawDoorOpening(c, x, y, w, ch, t - G.door.t);
    const td = G.tidy?.i === i ? t - G.tidy.t : -1;
    if (td >= 0 && td < 1.6) {
      // a6: dammet blåser ut ur rummet man städade, och arvingen står där en stund
      for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k - 4.5) * 0.32, d = 4 + td * 26; spr(c, 'puff', x + w / 2 + Math.cos(a) * d - 4, y + ch / 2 + Math.sin(a) * d - 4 - td * 6, { f: Math.min(2, Math.floor(td * 2)), alpha: Math.max(0, 1 - td / 1.6) }); }
      glow(c, x + w / 2, y + ch / 2, w * 0.7, PAL.lamp, 1.4 * (1 - td / 1.6));
      spr(c, 'heir', x + 4, y + ch - 22 + Math.round(Math.sin(t * 8)), { f: Math.floor(t * 4) % 2 });
    } else if (i === np.room && open) { const bob = Math.round(Math.sin(t * 3) * 1); spr(c, 'heir', x + w - 12, y + ch - 22 + bob, { f: Math.floor(t * 1.5) % 2 }); glow(c, x + w - 3, y + ch - 10, 10, PAL.lamp, 1.2); }
    if (G.door?.i === i) cell.door = { x: x + w / 2, y: y + ch - 14 };
  }
  if (G.tidy && t - G.tidy.t >= 1.6) G.tidy = null;
  // ---- skylten för nästa dörr, i himlen ovanför huset (förut syntes bara en svag dörr med «3») ----
  const canDoor = nl > 0 && S.keys >= doorCost(nl);
  // alla dörrar öppna: skylten visar nästa tapet i stället, så att nycklarna alltid har något att gå till
  const tp = nl > 0 ? null : nextTapet(), skylt = (nl > 0 || tp) && hy - (iy + 20) >= 34;
  if (skylt) {
    const pris = tp ? tp.pris : doorCost(nl), can = S.keys >= pris, ga = () => (tp ? G.show('tapet', { i: tp.i, golv: tp.k >= GOLV0 }) : openDoor(nl));
    const sw = V.cw - 36, sx = V.cx + 18, sy = iy + 22 + Math.min(10, Math.floor((hy - iy - 56) / 3));
    panel(c, sx, sy, sw, 28, 'paper', false);
    const tw = sw - (can ? 70 : 26);
    text(c, fit(tp ? (tp.k >= GOLV0 ? L(['New floor: {0}', 'Nytt golv: {0}'], L(ROOMS[tp.i].name)) : L(['New wallpaper: {0}', 'Ny tapet: {0}'], L(ROOMS[tp.i].name))) : L(['Next door: {0}', 'Nästa dörr: {0}'], L(ROOMS[nl].name)), tw), sx + 6, sy + 5, { color: PAL.re2 });
    if (can) {
      const rad = L(['You have {0} keys. It costs {1}.', 'Du har {0} nycklar. Den kostar {1}.'], S.keys, pris);   // ryms inte raden visas bara priset
      text(c, fit(textW(rad) <= tw ? rad : L(['{0} keys', '{0} nycklar'], pris), tw), sx + 6, sy + 16, { color: PAL.ink3 });
      button(c, sx + sw - 60, sy + 5, 56, 18, tp ? L(['Choose', 'Välj']) : L(['Open', 'Öppna']), ga, { kind: 'red', icon: tp ? null : 'lock' });
    } else {
      text(c, fit(L(['You need {0} more keys', 'Du behöver {0} nycklar till'], pris - S.keys), tw), sx + 6, sy + 16, { color: PAL.ink3 });
      spr(c, 'key', sx + sw - 16, sy + 10);
      hit(sx, sy, sw, 28, ga, { quiet: true });
    }
  }
  // ---- s6: inredningen och knappen Inred på takets högra sida ----
  drawDecor(c, hx, hy, hw, gy, C2, t);
  {
    const nd = decorOpen().length;
    if (nd > (S.seen.decorTold | 0) && !G.modal && !G.queue.length) {
      S.seen.decorTold = nd; persist(); G.st8('inred_ny');
      say1(L(['New for the house: {0}! Tap the hammer to decorate.', 'Nytt till huset: {0}! Tryck på hammaren för att inreda.'], L(decorOpen()[nd - 1].name)));
    }
    iconButton(c, V.cx + V.cw - 30, hy + 26, 'hammer', () => { S.seen.decorN = decorOpen().length; persist(); G.st8('inred_oppnad'); G.show('inred'); }, { size: 20, kind: 'wood', dot: decorOpen().length > (S.seen.decorN | 0) });
  }
  // första gången nycklarna räcker till en tapet men inte till nästa dörr (och man har hunnit öppna tre rum)
  if (!S.seen.tapetTold && !canDoor && !G.modal && !G.queue.length && !G.door && isOpen(2) && nextTapet() && S.keys >= nextTapet().pris && G.t > 1) {
    S.seen.tapetTold = 1; persist(); G.st8('tapet_tips');
    say1(L(['Your keys can buy new wallpaper! Tap a room, then Wallpaper.', 'Nycklarna räcker till en ny tapet! Tryck på ett rum och sedan på Tapet.']));
  }
  // ---- Julvinden (s5): säsongsrummet 18 dec–6 jan, knappen står i himlen till vänster om taket ----
  if (julOpen()) {
    const jy = Math.max(iy + 20 + (skylt ? 44 : 2), hy - 24), jw = Math.max(64, textW(L(['Yule Attic', 'Julvinden'])) + 26);
    button(c, V.cx + 6, jy, jw, 20, L(['Yule Attic', 'Julvinden']), () => { G.st8('jul_knapp'); startRoom(JUL, 'dag'); }, { kind: 'red', icon: 'xstar', dot: !S.done[`${JUL}-dag`] });
    for (let k = 0; k < 6; k++) rect(c, V.cx + 6 + ((k * 23 + t * 9) % jw), jy - 6 + ((t * 10 + k * 7) % 30), 1, 1, '#ffffff');
  }
  // ---- LETA: ett nytt rum först när en dörr går att öppna, annars nästa läge ----
  const by = V.H - V.bot - 96, bx = V.cx + 8, bw = V.cw - 16;
  panel(c, bx, by, bw, 50, 'brass');
  const md = MODES.find((m) => m.id === np.mode), newRoom = canDoor && np.mode !== 'dag';
  text(c, newRoom ? L(['{0} · New room', '{0} · Nytt rum'], L(ROOMS[nl].name)) : `${L(ROOMS[np.room].name)} · ${L(md.name)}`, bx + bw / 2, by + 6, { align: 'c', color: PAL.ink1 });
  button(c, bx + 8, by + 18, bw - 16, 26, L(['SEARCH', 'LETA']), () => (newRoom ? openDoor(nl) : startRoom(np.room, np.mode, { guide: !S.seen.guide })), { kind: 'red', icon: 'hint' });
  // ---- flikraden ----
  const ry = V.H - V.bot - 42, gw = Math.floor((V.cw - 12 - 6) / 3);
  const d = dailyRoom(), dDone = !!S.daily[d.date]?.done;
  [['book', L(['Book', 'Samlarbok']), () => { if (collReady().length) G.bookTab = 'obj'; else if (hatchReady()) G.bookTab = 'brev'; G.show('book'); }, collReady().length > 0 || hatchReady(), 'wood'],
    ['daily', L(['Daily', 'Dagens']), () => G.show('dagens'), !dDone, 'teal'],
    ['shop', L(['Shop', 'Butik']), () => { G.st8('butik_oppnad_flik'); G.show('shop'); }, false, 'wood']].forEach(([ic, lab, fn, dt, kind], k) => {
    const x = V.cx + 6 + k * (gw + 3);
    button(c, x, ry, gw, 36, '', fn, { kind, dot: dt, noDeco: true });
    icon(c, ic, x + gw / 2 - 8, ry + 3);
    text(c, lab, x + gw / 2, ry + 22, { align: 'c', color: kind === 'teal' ? PAL.ink1 : PAL.pa0 });
  });
  if (G.appinfo) text(c, G.appinfo, V.W / 2, V.H - V.bot - 4, { align: 'c', color: PAL.ink4 });
  // ---- det som flyger: nycklar till dörren (a2), belöningar till räknarna (a4, a5) ----
  const kx = V.cx + 16, hxx = hx0 + 8, cy = iy + 8;
  if (G.door) {
    const dc = C2.find((cl) => cl.i === G.door.i)?.door, u = t - G.door.t, n = Math.min(G.door.n, 6);
    if (dc) for (let k = 0; k < n; k++) { const v = (u - k * 0.06) / 0.35; if (v <= 0 || v >= 1) continue; const e = v * v * (3 - 2 * v); spr(c, 'key', kx + (dc.x - kx) * e - 4, cy + (dc.y - cy) * e - Math.sin(v * Math.PI) * 24 - 3); }
    block(); hit(0, 0, V.W, V.H, null, { quiet: true });
    if (u >= 1.25) { const i = G.door.i; G.door = null; G.show('roomcard', { i, fresh: true }); }
  }
  if (G.fly) {
    const f = G.fly, u = t - f.t, n = flyShown(f), tx = f.kind === 'key' ? kx : hxx, fx = f.x ?? V.W / 2, fy = f.y ?? V.H * 0.55;
    for (let k = 0; k < n; k++) { const v = (u - k * 0.07) / 0.45; if (v <= 0 || v >= 1) continue; const e = v * v * (3 - 2 * v); glow(c, fx + (tx - fx) * e, fy + (cy - fy) * e, 8, PAL.lamp, 0.8); spr(c, f.kind === 'key' ? 'key' : 'i_hint', fx + (tx - fx) * e - 4, fy + (cy - fy) * e - Math.sin(v * Math.PI) * 30 - 4); }
    if (!f.ding && u > 0.45) { f.ding = 1; play('ding', 0.5, 1.3); }
    if (u > (n - 1) * 0.07 + 0.75) G.fly = null;
  }
}
// hur många av det flygande som inte har landat än (räknaren visar dem först när de landar)
const flyShown = (f) => Math.min(f.n, 8);
function flyLeft(kind) {
  const f = G.fly; if (!f || f.kind !== kind) return 0;
  const n = flyShown(f), landed = Math.max(0, Math.min(n, Math.floor((G.t - f.t - 0.45) / 0.07) + 1));
  return Math.round(f.n * (n - landed) / n);
}
const flyPop = () => { const f = G.fly, n = flyShown(f), u = G.t - f.t - 0.45; return u > 0 && u < (n - 1) * 0.07 + 0.15; };
// a2: nycklarna är redan dragna, men räknaren tappar en i taget när de flyger iväg
function doorLeft() { const d = G.door; if (!d) return 0; const n = Math.min(d.n, 6), gone = Math.max(0, Math.min(n, Math.floor((G.t - d.t) / 0.06) + 1)); return Math.round(d.n * (n - gone) / n); }
// a2: dörren: stängd och låst, låset faller (0,45 s), dörren glider upp (0,6 s), dammet yr (0,85 s)
function drawDoorOpening(c, x, y, w, ch, u) {
  if (u < 0.95) {
    const up = Math.max(0, (u - 0.6) / 0.35);
    c.save(); c.beginPath(); c.rect(x, y, w, ch); c.clip();
    c.globalAlpha = 1 - up; rect(c, x, y, w, ch, PAL.ink2); for (let py = 0; py < ch; py += 4) rect(c, x, y + py, w, 1, PAL.ink1); c.globalAlpha = 1;
    const dx = x + Math.round(w / 2 - 8), dy = y + ch - 26 - Math.round(up * 28);
    rect(c, dx - 1, dy - 1, 18, 27, PAL.ink0); rect(c, dx, dy, 16, 26, PAL.wd2); rect(c, dx + 12, dy + 12, 2, 2, PAL.br1);
    c.restore();
    if (u < 0.75) { const fall = Math.max(0, u - 0.45); icon(c, 'lock', dx, dy + 2 + Math.round(fall * fall * 400), { alpha: 1 - fall / 0.3 }); }
    glow(c, x + w / 2, y + ch / 2, w * 0.6, PAL.lamp, 0.6 + Math.sin(u * 20) * 0.3);
  }
  if (u > 0.8 && u < 1.25) { const v = (u - 0.8) / 0.45; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; spr(c, 'puff', x + w / 2 + Math.cos(a) * (6 + v * 18) - 4, y + ch - 12 + Math.sin(a) * (4 + v * 10) - 4, { f: Math.min(2, Math.floor(v * 3)), alpha: 1 - v }); } }
}
function openDoor(i) {
  const c = doorCost(i);
  if (S.keys < c) {
    say1(L(['This door needs {0} keys. You have {1}. Tidy the rooms to earn keys.', 'Den här dörren kräver {0} nycklar. Du har {1}. Städa rummen för att få nycklar.'], c, S.keys));
    if (i >= 3 && !owns('husnyckel') && !S.seen.offerHus && G.offer('husnyckel', L(['The House Key opens every door right away and doubles every key you earn.', 'Husnyckeln öppnar alla dörrar direkt och dubblar varje nyckel du får.']))) { S.seen.offerHus = 1; persist(); G.st8('erbj_husnyckel'); }
    return;
  }
  if (unlockRoom(i)) { play('dorr'); G.st8(`dorr_${i + 1}`); G.onDoor?.(i); G.door = { i, t: G.t, n: c }; }   // rumskortet visas när dörren har öppnats (a2)
}

// ---------- rutorna ----------
const M = {};
export function drawModal(c) { if (!G.mdata) G.mdata = {}; M[G.modal]?.(c, G.mdata); }   // samma objekt varje bild, så att d.st8 räknas en gång

M.pause = (c) => {
  const r = modal(c, 190, 132, L(['Paused', 'Paus']), G.close);
  let y = r.y + 4;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Continue', 'Fortsätt']), G.close, { kind: 'red', icon: 'play' }); y += 32;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Settings', 'Inställningar']), () => { G.modal = 'settings'; }, { icon: 'settings' }); y += 32;
  button(c, r.x + 4, y, r.w - 8, 24, L(['Back to the house', 'Tillbaka till huset']), () => { G.modal = null; G.queue = []; G.after = null; goHome(); }, { kind: 'wood', icon: 'house' });
};

// ---------- rumskortet: de fem lägena (s4: gåtor) ----------
M.roomcard = (c, d) => {
  const i = d.i, room = ROOMS[i];
  const r = modal(c, 236, 66 + MODES.length * 39 + 26 + 23, L(room.name), G.close);   // +23: ramen i modal()
  let y = r.y;
  c.save(); c.imageSmoothingEnabled = true; rect(c, r.x - 1, y - 1, r.w + 2, 62, PAL.ink1); c.drawImage(preview(i), 0, 60, RW, 120, r.x, y, r.w, 60); c.restore();
  if (d.fresh) { text(c, L(['The door is open!', 'Dörren är öppen!']), r.x + r.w / 2, y + 4, { align: 'c', color: PAL.br0, outline: PAL.ink0 }); }
  button(c, r.x + r.w - 4 - Math.max(64, textW(L(['Wallpaper', 'Tapet'])) + 28), y + 38, Math.max(64, textW(L(['Wallpaper', 'Tapet'])) + 28), 20, L(['Wallpaper', 'Tapet']), () => { G.modal = 'tapet'; G.mdata = { i, kort: true }; play('klick'); }, { kind: 'brass', icon: 'hammer', noDeco: true, dot: isOpen(2) && RUMSTAPET[i].some((id, k) => !tapetOwn(i, id) && S.keys >= TAPET_PRIS(i, k)) });
  y += 66;
  MODES.forEach((m, mi) => {
    const open = modeOpen(i, mi), st = starsOf(i, m.id), h = 36;
    panel(c, r.x, y, r.w, h, open ? 'paper' : 'dark', false);
    icon(c, open ? m.icon : 'lock', r.x + 3, y + 3);
    text(c, L(m.name), r.x + 22, y + 4, { color: open ? PAL.re2 : PAL.ink4 });
    // knappen växer med texten (längre ord på andra språk), beskrivningen får det som blir över
    const lbl = st ? L(['Again', 'Igen']) : L(['Play', 'Spela']), bw = open ? Math.max(54, textW(lbl) + 12) : 54;
    para(c, open ? L(m.about) : L(['Clear {0} first.', 'Klara {0} först.'], L(MODES[mi - 1].name).toLowerCase()), r.x + 22, y + 15, r.w - 28 - bw, { color: open ? PAL.ink3 : PAL.ink4 });
    if (open) {
      stars(c, st, r.x + r.w - 58, y + 4);
      button(c, r.x + r.w - 4 - bw, y + 14, bw, 19, lbl, () => { G.close(); startRoom(i, m.id); }, { kind: st ? 'teal' : 'red' });
    }
    y += h + 3;
  });
  if (S.letters[i]) button(c, r.x, r.y + r.h - 22, r.w, 20, L(["Read Aunt Ottilia's letter", 'Läs faster Ottilias brev']), () => { G.modal = 'letter'; G.mdata = { i }; play('sida'); music('brev'); }, { kind: 'brass', icon: 'letter' });
  else para(c, L(["Tidy this room by day to open Aunt Ottilia's letter.", 'Städa rummet i dagsläge för att öppna faster Ottilias brev.']), r.x, r.y + r.h - 20, r.w, { color: PAL.ink3, align: 'c' });
};

// ---------- tapeterna och golven: ett tryck på en rad provar i bilden, knappen köper eller sätter upp ----------
M.tapet = (c, d) => {
  const i = d.i, room = ROOMS[i], golv = !!d.golv, ids = ['', ...RUMSTAPET[i].slice(golv ? GOLV0 : 0, golv ? 2 * GOLV0 : GOLV0)], rh = 32, bildH = 116;
  d.v ??= tapetOn(i); d.g ??= tapetOn(i, true);
  const back = () => { if (d.kort) { G.modal = 'roomcard'; G.mdata = { i }; } else G.close(); };
  const r = modal(c, 236, bildH + 46 + ids.length * rh + 23, L(room.name), back);
  c.save(); c.imageSmoothingEnabled = false; rect(c, r.x - 1, r.y - 1, r.w + 2, bildH + 2, PAL.ink1);
  const bw = Math.min(r.w, RW), stil = stilAv(d.v, d.g) || {};
  rect(c, r.x, r.y, r.w, bildH, (stil.wall || room.wall)[2]); c.drawImage(preview(i, d.v, d.g), 0, RH - bildH - 8, bw, bildH, r.x + Math.round((r.w - bw) / 2), r.y, bw, bildH); c.restore();
  let y = r.y + bildH + 6;
  const hw = Math.floor((r.w - 58) / 2);
  icon(c, 'key', r.x + 1, y + 2); text(c, fmt(S.keys), r.x + 18, y + 6, { color: PAL.ink1 });
  [[L(['Wallpaper', 'Tapet']), false], [L(['Floor', 'Golv']), true]].forEach(([lbl, g2], k) => button(c, r.x + 54 + k * (hw + 4), y, hw, 20, lbl, () => { d.golv = g2; play('klick'); }, { kind: g2 === golv ? 'red' : 'paper', noDeco: true }));
  y += 26;
  ids.forEach((id, n) => {
    const k = n - 1 + (golv ? GOLV0 : 0), egen = !id || tapetOwn(i, id), uppe = tapetOn(i, golv) === id, w = id ? TAPETER[id] : room, pris = id ? TAPET_PRIS(i, k) : 0, yy = y;
    const prova = () => { if (golv) d.g = id; else d.v = id; };
    panel(c, r.x, yy, r.w, rh - 3, (golv ? d.g : d.v) === id ? 'brass' : 'paper', false);
    hit(r.x, yy, r.w, rh - 3, () => { prova(); play('klick', 0.6); }, { quiet: true });
    rect(c, r.x + 5, yy + 4, 21, 21, PAL.ink0);
    if (golv) for (let q = 0; q < 4; q++) { rect(c, r.x + 6, yy + 5 + q * 5, 19, q < 3 ? 5 : 4, w.floor[0]); rect(c, r.x + 6, yy + 5 + q * 5, 19, 1, w.floor[1]); rect(c, r.x + 10 + (q % 2) * 8, yy + 5 + q * 5, 1, 4, w.floor[1]); }
    else { rect(c, r.x + 6, yy + 5, 19, 13, w.wall[0]); for (let q = 0; q < 4; q++) rect(c, r.x + 8 + q * 5, yy + 5, 2, 13, w.wall[1]); rect(c, r.x + 6, yy + 18, 19, 6, w.wall[2]); }
    const lbl = uppe ? L(['In place', 'På plats']) : egen ? L(['Use', 'Använd']) : String(pris), kw = Math.max(58, textW(lbl) + (egen ? 12 : 30));
    text(c, fit(id ? L(w.name) : L(['The old one', 'Det gamla']), r.w - 42 - kw), r.x + 32, yy + 11, { color: PAL.ink1 });
    (d.knappar ||= [])[n] = { x: r.x + r.w - 5 - kw / 2, y: yy + 15 };   // för proven
    if (uppe) text(c, lbl, r.x + r.w - 6, yy + 11, { align: 'r', color: PAL.gr2 });
    else button(c, r.x + r.w - 5 - kw, yy + 5, kw, 20, lbl, () => {
      prova();
      if (egen) { setTapet(i, id, golv); play('klick'); return; }
      if (!buyTapet(i, k)) { play('fel', 0.4); say1(L(['You need {0} more keys', 'Du behöver {0} nycklar till'], pris - S.keys)); try { window.balans8?.valutaSlut(); } catch { /* ingen statistik */ } return; }
      play('puff'); play('kop', 0.7); G.st8('tapet_kopt');
    }, { kind: egen ? 'teal' : S.keys >= pris ? 'red' : 'paper', icon: egen ? null : 'key', noDeco: true });
    y += rh;
  });
};

// ---------- resultatet ----------
M.result = (c, d) => {
  const r = modal(c, 222, d.daily ? 206 : 196, d.daily ? L(['Daily room done!', 'Dagens rum klart!']) : L(['Room tidy!', 'Rummet är städat!']), null);
  const u = Math.min(1, (G.t - (d.t0 || 0)) / 1.2);
  glow(c, r.x + r.w / 2, r.y + 14, 30, PAL.lamp, 1.2);
  // a4: stjärnorna studsar in en i taget med ett ding
  for (let k = 0; k < 3; k++) {
    const tk = G.t - (d.t0 || 0) - 0.3 - k * 0.3, on = k < d.stars && tk > 0, bo = on && tk < 0.3 ? Math.round(Math.sin(tk / 0.3 * Math.PI) * 6) : 0;
    if (on && !d[`s${k}`]) { d[`s${k}`] = 1; play('ding', 0.7, 1 + k * 0.12); }
    text(c, on ? '★' : '☆', r.x + r.w / 2 - 22 + k * 18, r.y + 4 - bo, { color: on ? PAL.br2 : PAL.pa3, scale: 2 });
  }
  text(c, L(['{0} left on the clock', '{0} kvar på klockan'], fmtS(d.left)), r.x + r.w / 2, r.y + 26, { align: 'c', color: PAL.ink1 });
  text(c, L(['Wrong taps: {0} · Hints: {1}', 'Fel tryck: {0} · Ledtrådar: {1}'], d.wrong, d.hints), r.x + r.w / 2, r.y + 38, { align: 'c', color: PAL.ink3 });
  let y = r.y + 54;
  if (d.keys) { const kn = Math.round(d.keys * Math.max(0, Math.min(1, (G.t - (d.t0 || 0) - 1.2) / 0.6))); panel(c, r.x + 20, y, r.w - 40, 22, 'brass', false); spr(c, 'key', r.x + r.w / 2 - 28, y + 8); text(c, `+${kn}` + (owns('husnyckel') ? ' (×2)' : ''), r.x + r.w / 2 - 10, y + 7, { color: PAL.ink1 }); y += 28; }
  if (d.combo >= 2) { text(c, d.comboKeys ? L(['Best combo ×{0} · +{1} keys', 'Bästa kombo ×{0} · +{1} nycklar'], d.combo, d.comboKeys) : L(['Best combo ×{0}', 'Bästa kombo ×{0}'], d.combo), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.br3 }); y += 14; }
  if (d.dailyKeys) { text(c, L(['+{0} keys for the daily room', '+{0} nycklar för dagens rum'], d.dailyKeys), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.gr2 }); y += 14; }
  if (d.letter) { text(c, L(['A letter from Aunt Ottilia!', 'Ett brev från faster Ottilia!']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.re2 }); y += 14; }
  const bw = (r.w - 6) / 2, by = r.y + r.h - 54;
  // alla knappar går via G.then: brevet och notisfrågan i kön visas först, sedan byts skärmen
  if (d.daily) {
    button(c, r.x, by, bw, 24, L(['Share', 'Dela']), () => shareResult({ n: d.n, stars: d.stars, secs: d.secs }), { kind: 'teal', icon: 'share' });
    button(c, r.x + bw + 6, by, bw, 24, L(['Friends', 'Vänner']), () => { G.modal = 'friends'; }, { kind: 'wood', icon: 'friends' });
  } else {
    const ns = nextStep();
    text(c, ns.line, r.x + r.w / 2, by - 12, { align: 'c', color: PAL.ink3 });
    button(c, r.x, by, bw, 24, L(['Again', 'Igen']), () => G.then(() => startRoom(d.room, d.mode)), { kind: 'teal', icon: 'restore' });
    if (d.letter) button(c, r.x + bw + 6, by, bw, 24, L(['Read the letter', 'Läs brevet']), () => G.then(ns.go), { kind: 'brass', icon: 'letter' });
    else button(c, r.x + bw + 6, by, bw, 24, ns.label, () => G.then(ns.go), { kind: 'red', icon: 'play' });
  }
  button(c, r.x, by + 30, r.w, 22, L(['Back to the house', 'Tillbaka till huset']), () => G.then(() => homeAfter(d)), { kind: 'wood', icon: 'house' });
};
// tillbaka till huset efter ett klart rum: nycklarna flyger till räknaren (a4) och dammet blåser ut ur rummet (a6)
function homeAfter(d) {
  goHome();
  if (d.keys) G.fly = { kind: 'key', n: d.keys, t: G.t + 0.3 };
  if (d.first && !d.daily) G.tidy = { i: d.room, t: G.t + 0.3 };
}
// vart «Nästa» leder: en dörr som går att öppna när inget nytt rum väntar, annars nästa rum att städa
function nextStep() {
  const np = nextPlay(), nl = nextLocked();
  if (nl > 0 && S.keys >= doorCost(nl) && np.mode !== 'dag') {
    return { label: L(['Open the door', 'Öppna dörren']), line: L(['Next door: {0} · {1} keys', 'Nästa dörr: {0} · {1} nycklar'], L(ROOMS[nl].name), doorCost(nl)), go: () => { goHome(); openDoor(nl); } };
  }
  const md = MODES.find((m) => m.id === np.mode);
  return { label: L(['Next', 'Nästa']), line: L(['Next: {0} · {1}', 'Nästa: {0} · {1}'], L(ROOMS[np.room].name), L(md.name)), go: () => startRoom(np.room, np.mode) };
}

// ---------- tiden är slut ----------
M.timeup = (c, d) => {
  // Nattlampan bara när man har lampor, eller i nattläget från rum 3 (konceptet, beslutet 14 dec)
  const R0 = current(), lampBtn = S.lamps > 0 || (R0?.mode === 'natt' && R0.room >= 2);
  const r = modal(c, 214, lampBtn ? 206 : 178, L(["Time's up!", 'Tiden är slut!']), null);
  icon(c, 'clock', r.x + r.w / 2 - 8, r.y + 2);
  text(c, L(['You found {0} of 8.', 'Du hittade {0} av 8.'], d.found), r.x + r.w / 2, r.y + 20, { align: 'c', color: PAL.ink1 });
  // det som var kvar, som skuggor: nästa försök känns närmare
  const left = (R0?.items || []).filter((it) => !it.found);
  if (left.length) {
    text(c, left.length === 1 ? L(['This one was left:', 'Den här var kvar:']) : L(['These were left:', 'De här var kvar:']), r.x + r.w / 2, r.y + 32, { align: 'c', color: PAL.ink3 });
    const cs = 24, x0 = r.x + Math.round((r.w - left.length * (cs + 2)) / 2);
    left.forEach((it, k) => { const x = x0 + k * (cs + 2), sc = Math.max(it.w, it.h) * 2 <= cs - 2 ? 2 : 1; panel(c, x, r.y + 43, cs, cs, 'paper', false); spr(c, it.id, x + Math.round((cs - it.w * sc) / 2), r.y + 43 + Math.round((cs - it.h * sc) / 2), { scale: sc, sil: PAL.ink2 }); });
  }
  let ty2 = r.y + 72;
  ty2 += para(c, L(['Try again. The things hide in new places.', 'Försök igen. Sakerna gömmer sig på nya ställen.']), r.x + 4, ty2, r.w - 8, { color: PAL.ink3, align: 'c' }) * LINE;
  if (S.hints > 0) para(c, L(['Tip: the magnifier points out one thing (you have {0}).', 'Tips: förstoringsglaset pekar ut en sak (du har {0}).'], S.hints), r.x + 4, ty2 + 2, r.w - 8, { color: PAL.gr2, align: 'c' });
  let y = r.y + r.h - (lampBtn ? 54 : 24);
  if (S.lamps > 0) { button(c, r.x, y, r.w, 24, L(['Night Lamp: +30 s ({0} left)', 'Nattlampa: +30 s ({0} kvar)'], S.lamps), () => { S.lamps--; persist(); G.close(); extend(); play('lykta'); G.st8('nattlampa_fortsatt'); }, { kind: 'brass', icon: 'lamp' }); y += 30; }
  else if (lampBtn) { button(c, r.x, y, r.w, 24, L(['Night Lamp: +30 s in 10 rooms', 'Nattlampa: +30 s i 10 rum']), () => { G.st8('butik_oppnad_tid'); G.modal = 'shop'; G.mdata = { mark: 'nattlampa' }; }, { kind: 'paper', icon: 'lamp' }); y += 30; }
  const bw = (r.w - 6) / 2;
  button(c, r.x, y, bw, 24, L(['Try again', 'Försök igen']), () => { const R = current(); G.then(() => startRoom(R.room, R.mode, R.daily ? { daily: true, seed: R.seed } : {})); }, { kind: 'red', icon: 'restore' });
  button(c, r.x + bw + 6, y, bw, 24, L(['House', 'Huset']), () => G.then(goHome), { kind: 'wood', icon: 'house' });
};

// ---------- gammelfaster Ottilias brev ----------
M.letter = (c, d) => {
  const i = d.i, fin = i === 'lucka', body = fin ? LUCKA.text : LETTERS[i];
  if (!d.st8) { d.st8 = 1; G.st8(fin ? 'brev_lucka_last' : 'brev_last'); }
  const close = () => {
    G.close(); music(G.screen === 'room' ? 'rum' : 'meny');
    if (!fin && hatchReady() && !S.seen.hatchTip) { S.seen.hatchTip = 1; persist(); say1(L(['All twelve letters! Open the hatch in the collector\'s book.', 'Alla tolv brev! Öppna vindsluckan i samlarboken.'])); }
  };
  const lw = Math.min(236, V.cw - 8) - 20, nl = wrap(L(body), lw).length, r = modal(c, 236, 56 + Math.max(6, nl + 1) * LINE + 34, L(['A letter', 'Ett brev']), close, 'paper');
  rect(c, r.x - 2, r.y - 2, r.w + 4, r.h + 4, PAL.pa0); rect(c, r.x - 2, r.y - 2, r.w + 4, 1, PAL.pa2);
  spr(c, 'ottilia', r.x + 2, r.y + 2, { scale: 2 });
  text(c, L(['From Aunt Ottilia', 'Från faster Ottilia']), r.x + 44, r.y + 6, { color: PAL.re2 });
  text(c, fit(L(fin ? LUCKA.name : ROOMS[i].name), r.w - 86), r.x + 44, r.y + 18, { color: PAL.ink3 });
  if (!fin) {   // s3: saken som är gömd i brevet
    const id = CLUES[i], s = sprite(id), cx = r.x + r.w - 20;
    spr(c, id, cx - s.width, r.y + 4, { scale: 2 });
    text(c, `${i + 1}/12`, cx, r.y + 6 + s.height * 2, { align: 'c', color: PAL.re2 });
  }
  for (let k = 0; k < Math.max(6, nl + 1); k++) rect(c, r.x + 2, r.y + 56 + k * LINE + 9, r.w - 4, 1, '#e8d8b8');
  para(c, L(body), r.x + 4, r.y + 56, r.w - 8, { color: PAL.bl2 });
  button(c, r.x + 40, r.y + r.h - 22, r.w - 80, 20, L(['Fold the letter', 'Vik ihop brevet']), close, { kind: 'paper', icon: 'letter' });
};

// ---------- samlarboken: föremålen och breven ----------
M.book = (c) => {
  const r = modal(c, 244, 380, L(['Collector\'s book', 'Samlarboken']), G.close);
  const tab = G.bookTab || 'obj', hw = (r.w - 4) / 2;
  button(c, r.x, r.y, hw, 20, L(['Things {0}/{1}', 'Saker {0}/{1}'], objectsFound(), OBJ_IDS.length), () => { G.bookTab = 'obj'; }, { kind: tab === 'obj' ? 'red' : 'paper', noDeco: true });
  button(c, r.x + hw + 4, r.y, hw, 20, L(['Letters {0}/12', 'Brev {0}/12'], Object.keys(S.letters).length), () => { G.bookTab = 'brev'; }, { kind: tab === 'brev' ? 'red' : 'paper', noDeco: true });
  const y0 = r.y + 26, hh = r.y + r.h - y0;
  if (tab === 'obj') {
    // s2: sakerna i samlingar, med stämpel när samlingen är hel och hämtad
    const per = 5, cw = Math.floor((r.w - 4) / per), ch = 34, gh = 20;
    const intro = L(['A full collection gives +{0} hints and +{1} keys.', 'En hel samling ger +{0} ledtrådar och +{1} nycklar.'], COLL_PRIS[0].hints, COLL_PRIS[0].keys)
      + ' ' + L(['Find every thing {0} times for silver and {1} times for gold.', 'Hitta varje sak {0} gånger för silver och {1} gånger för guld.'], COLL_NIVA[1], COLL_NIVA[2]);
    const introH = wrap(intro, r.w - 8).length * LINE + 6;
    const totH = introH + COLL.reduce((s, g) => s + gh + Math.ceil(g.ids.length / per) * ch + 4, 0);
    const off = scroll(c, 'book', r.x, y0, r.w, hh, totH);
    const inV = (y, h) => y >= y0 - 1 && y + h <= r.y + r.h + 1;
    let gy = y0 - off;
    if (gy + introH > y0) para(c, intro, r.x + 4, gy + 2, r.w - 8, { color: PAL.ink3 });
    gy += introH;
    for (const g of COLL) {
      const niva = collNiva(g), have = collMot(g), full = !!collNext(g) && have === g.ids.length, got = niva > 0;
      if (gy > y0 - gh && gy < r.y + r.h) {
        text(c, fit(L(g.name), r.w - 70), r.x + 2, gy + 7, { color: got ? PAL.re2 : PAL.ink1 });
        if (got && !full) {   // stämpeln: röd, silver, guld. Siffran räknar mot nästa stämpel
          const sx = r.x + r.w - 14, sy = gy + 9, sc = [PAL.re1, '#8a92a0', PAL.br2][niva - 1];
          c.strokeStyle = sc; c.lineWidth = 2; c.beginPath(); c.arc(sx, sy, 7, 0, Math.PI * 2); c.stroke();
          text(c, '★', sx, sy - 3, { align: 'c', color: sc });
          text(c, `${have}/${g.ids.length}`, sx - 12, gy + 7, { align: 'r', color: PAL.ink3 });
        } else if (full && inV(gy + 2, 16)) {
          button(c, r.x + r.w - 62, gy + 2, 58, 16, L(['Collect', 'Hämta']), () => {
            const p = claimColl(g); if (!p) return;
            play('rekord'); say1(L(['{0}: +{1} hints, +{2} keys', '{0}: +{1} ledtrådar, +{2} nycklar'], L(g.name), p.hints, p.keys));
            G.st8('samling_hamtad'); G.st8(`samling_hamtad_${g.id}`);
          }, { kind: 'brass', noDeco: true, dot: true });
        } else {
          text(c, `${have}/${g.ids.length}`, r.x + r.w - 6, gy + 7, { align: 'r', color: PAL.ink3 });
        }
      }
      gy += gh;
      g.ids.forEach((id, k) => {
      const x = r.x + (k % per) * cw, y = gy + Math.floor(k / per) * ch, n = S.found[id] | 0;
      if (y < y0 - ch || y > r.y + r.h) return;
      panel(c, x + 1, y, cw - 3, ch - 3, n ? 'paper' : 'dark', false);
      const s = sprite(id);
      spr(c, id, x + Math.round((cw - 2 - s.width * 2) / 2), y + 2, { scale: 2, sil: n ? null : PAL.ink1 });
      if (n) text(c, `×${n}`, x + cw - 4, y + ch - 12, { align: 'r', color: PAL.ink3 });
      hit(x, y, cw, ch, () => say1(n ? L(OBJ[id]) + ' · ' + L(['found {0} times', 'hittad {0} gånger'], n) : L(['Not found yet.', 'Inte hittad än.'])));
      });
      gy += Math.ceil(g.ids.length / per) * ch + 4;
    }
    endScroll(c);
  } else {
    // s3: Ottilias gåta överst, med en sak per läst brev
    const ch = 26, nRead = lettersRead(), sw = Math.floor((r.w - 8) / 12);
    const gtxt = L(['A thing is hidden in every letter. Read all twelve to open the attic hatch.', 'I varje brev finns en sak gömd. Läs alla tolv för att öppna vindsluckan.']);
    const gH = 16 + 24 + (S.hatch ? 0 : hatchReady() ? 26 : wrap(gtxt, r.w - 8).length * LINE + 4) + 4;
    const rows = ROOMS.length + (S.hatch ? 1 : 0);
    const off = scroll(c, 'brev', r.x, y0, r.w, hh, gH + rows * ch);
    let gy = y0 - off;
    if (gy + gH > y0) {
      text(c, L(['Ottilia\'s riddle', 'Ottilias gåta']) + `  ${nRead}/12`, r.x + 2, gy + 4, { color: PAL.re2 });
      rect(c, r.x + 2, gy + 16, r.w - 6, 24, PAL.pa1);
      CLUES.forEach((id, k) => {
        const s = sprite(id), has = !!S.letters[k];
        spr(c, id, r.x + 4 + k * sw + Math.round((sw - s.width) / 2), gy + 18 + Math.round((20 - s.height) / 2), { sil: has ? null : PAL.pa3 });
      });
      if (!S.hatch && hatchReady()) {
        if (gy + 42 >= y0 - 1) button(c, r.x + 30, gy + 42, r.w - 64, 22, L(['Open the hatch', 'Öppna vindsluckan']), () => {
          if (!openHatch()) return;
          play('rekord'); G.st8('lucka_oppnad');
          say1(L(['The hatch is open! +{0} hints, +{1} keys', 'Luckan är öppen! +{0} ledtrådar, +{1} nycklar'], LUCKA_PRIS.hints, LUCKA_PRIS.keys));
          G.modal = 'letter'; G.mdata = { i: 'lucka' }; play('sida'); music('brev');
        }, { kind: 'brass', icon: 'letter', dot: true });
      } else if (!S.hatch) para(c, gtxt, r.x + 4, gy + 44, r.w - 8, { color: PAL.ink3 });
    }
    gy += gH;
    if (S.hatch) {
      const y = gy;
      panel(c, r.x, y, r.w - 4, ch - 3, 'paper', false); icon(c, 'letter', r.x + 3, y + 3);
      text(c, `13. ${L(LUCKA.name)}`, r.x + 22, y + 7, { color: PAL.re2 });
      if (y >= y0 - ch) hit(r.x, y, r.w - 4, ch - 3, () => { G.modal = 'letter'; G.mdata = { i: 'lucka' }; play('sida'); music('brev'); });
      gy += ch;
    }
    ROOMS.forEach((room, i) => {
      const y = gy + i * ch, has = !!S.letters[i];
      panel(c, r.x, y, r.w - 4, ch - 3, has ? 'paper' : 'dark', false);
      icon(c, has ? 'letter' : 'lock', r.x + 3, y + 3);
      text(c, `${i + 1}. ${L(room.name)}`, r.x + 22, y + 7, { color: has ? PAL.ink1 : PAL.ink4 });
      if (has) hit(r.x, y, r.w - 4, ch - 3, () => { G.modal = 'letter'; G.mdata = { i }; play('sida'); music('brev'); });
    });
    endScroll(c);
  }
};

// ---------- s6: inred huset ----------
M.inred = (c) => {
  // raderna krymper på låga skärmar (375×667), så att alla åtta får plats
  const n = modesCleared(), intro = L(['Cleared modes unlock things for the house: {0} so far.', 'Klarade lägen låser upp saker till huset: {0} hittills.'], n);
  const iH = wrap(intro, 214).length * LINE + 4, maxH = V.H - V.top - V.bot - 20;
  const rh = Math.max(22, Math.min(30, Math.floor((maxH - 23 - iH - 4) / DECOR.length))), sw = Math.min(18, rh - 9);
  const r = modal(c, 236, iH + 4 + DECOR.length * rh + 23, L(['Decorate the house', 'Inred huset']), G.close);
  para(c, intro, r.x + 2, r.y + 2, r.w - 4, { color: PAL.ink3 });
  let y = r.y + iH + 2;
  for (const d of DECOR) {
    const open = n >= d.need, v = decorVal(d), ly = y + rh - 14;
    panel(c, r.x, y, r.w, rh - 3, open ? 'paper' : 'dark', false);
    text(c, fit(L(d.name), r.w - 112), r.x + 6, y + 3, { color: open ? PAL.re2 : PAL.ink4 });
    if (!open) { icon(c, 'lock', r.x + r.w - 20, y + Math.round((rh - 19) / 2)); text(c, L(['Clear {0} modes', 'Klara {0} lägen'], d.need), r.x + 6, ly, { color: PAL.ink4 }); y += rh; continue; }
    text(c, v < 0 ? L(['Hidden', 'Gömd']) : L(['On the house', 'På huset']), r.x + 6, ly, { color: PAL.ink3 });
    const sy = y + Math.round((rh - 3 - sw) / 2);
    d.cols.forEach((cc, k) => {
      const sx = r.x + r.w - 104 + k * 22;
      rect(c, sx - 1, sy - 1, sw + 2, sw + 2, v === k ? PAL.re1 : PAL.ink3);
      if (cc === 'mix') SLINGA.forEach((m, j) => rect(c, sx + (j % 2) * Math.ceil(sw / 2), sy + Math.floor(j / 2) * Math.ceil(sw / 2), Math.floor(sw / 2), Math.floor(sw / 2), m)); else rect(c, sx, sy, sw, sw, cc);
      hit(sx - 2, sy - 2, sw + 4, sw + 4, () => { setDecor(d, k); play('klick'); G.st8('inred_farg'); });
    });
    button(c, r.x + r.w - 36, sy, 32, sw, '', () => { setDecor(d, v < 0 ? 0 : -1); play('klick'); }, { kind: v < 0 ? 'teal' : 'paper', icon: v < 0 ? 'check' : 'close', noDeco: true });
    y += rh;
  }
};

// ---------- sviten ----------
M.streak = (c) => {
  const r = modal(c, 214, 150, L(['Tidy streak', 'Städsviten']), G.close);
  icon(c, 'streak', r.x + 4, r.y + 6);
  text(c, L(['Days tidied: {0}', 'Städade dagar: {0}'], streakNow()), r.x + 26, r.y + 10, { color: PAL.re2 });
  para(c, L(['Every day you tidy a room counts. A missed day only pauses the streak, it never starts over. The streak makes the daily gift bigger.', 'Varje dag du städar ett rum räknas. En missad dag pausar bara sviten, den börjar aldrig om. Sviten gör dagens gåva större.']), r.x + 2, r.y + 30, r.w - 4, { color: PAL.ink1 });
  text(c, L(['Longest in a row: {0}', 'Längst i rad: {0}'], S.streak.best), r.x + 2, r.y + r.h - 12, { color: PAL.ink3 });
};

// ---------- dagens gåva: sju kort ----------
M.gift = (c, d) => {
  const intro = L(['One gift for every day you visit. Missing a day never takes anything away.', 'En gåva för varje dag du kommer. En missad dag tar aldrig bort något.']);
  const ni = wrap(intro, Math.min(236, V.cw - 8) - 22).length, gy = Math.max(28, ni * LINE + 6);
  const r = modal(c, 236, 208 + gy, L(["Today's gift", 'Dagens gåva']), G.close);
  para(c, intro, r.x + 2, r.y, r.w - 4, { color: PAL.ink3, align: 'c' });
  const cw = Math.floor((r.w - 12) / 4), ch = 52, cur = S.gift.i % 7;
  GIFTS.forEach((gf, i) => {
    const big = i === 6, col = big ? 2 : i % 4, row = big ? 1 : Math.floor(i / 4);
    const x = r.x + col * (cw + 4), y = r.y + gy + row * (ch + 6), w = big ? cw * 2 + 4 : cw;
    const took = i < cur || (i === cur && !giftReady()), now = i === cur && giftReady();
    // a5: kortet man tar emot vänds (mysteriekortet skakar först) och visar belöningen på baksidan
    if (d.flip && i === d.flip.i) { flipCard(c, d.flip, gf, x, y, w, ch); return; }
    panel(c, x, y, w, ch, now ? 'brass' : took ? 'dark' : 'paper', now);
    text(c, L(['Day {0}', 'Dag {0}'], i + 1), x + w / 2, y + 4, { align: 'c', color: now ? PAL.ink1 : took ? PAL.ink4 : PAL.ink3 });
    if (big) { icon(c, 'key', x + w / 2 - 18, y + 16); icon(c, 'hint', x + w / 2 + 2, y + 16); }
    else icon(c, gf.box ? 'gift' : gf.k ? 'key' : 'hint', x + w / 2 - 8, y + 16);
    text(c, gf.box ? L(['Mystery', 'Mysterium']) : [gf.k && `+${gf.k}`, gf.h && `+${gf.h}`].filter(Boolean).join(' '), x + w / 2, y + 36, { align: 'c', color: took ? PAL.ink4 : PAL.ink1 });
    if (took) icon(c, 'check', x + w - 16, y + ch - 16);
  });
  if (d.flip) {
    if (G.t - d.flip.t > d.flip.end) {
      const gt = d.flip.gt, parts = []; d.flip = null; G.close();
      if (gt.k) parts.push(L(['{0} keys', '{0} nycklar'], gt.k));
      if (gt.h) parts.push(L(['{0} hints', '{0} ledtrådar'], gt.h));
      G.show('reward', { icon: gt.k ? 'key' : 'hint', title: L(['Day {0}', 'Dag {0}'], gt.day), body: parts.join(' + '), fly: gt.k ? { kind: 'key', n: gt.k } : { kind: 'hint', n: gt.h } });
    }
  } else if (giftReady()) button(c, r.x + 10, r.y + r.h - 28, r.w - 20, 26, L(['TAKE IT', 'TA EMOT']), () => {
    const i = cur, box = !!GIFTS[i].box, gt = takeGift(); if (!gt) return;
    play('gava'); G.st8('gava');
    d.flip = { i, t: G.t, gt, box, end: (box ? 0.4 : 0) + 0.45 + 0.5 };
  }, { kind: 'red', icon: 'gift' });
  else text(c, L(['Come back tomorrow!', 'Kom tillbaka i morgon!']), r.x + r.w / 2, r.y + r.h - 18, { align: 'c', color: PAL.ink3 });
};

function flipCard(c, f, gf, x, y, w, ch) {
  const u = G.t - f.t, sh = f.box ? 0.4 : 0;
  if (u < sh) { const dx = Math.round(Math.sin(u * 70) * 2); panel(c, x + dx, y, w, ch, 'brass', true); icon(c, 'gift', x + dx + w / 2 - 8, y + 16); return; }
  const v = Math.min(1, (u - sh) / 0.45), sx = Math.abs(Math.cos(v * Math.PI)), ww = Math.max(2, Math.round(w * sx)), xx = x + Math.round((w - ww) / 2), back = v > 0.5;
  panel(c, xx, y - Math.round(Math.sin(v * Math.PI) * 4), ww, ch, back ? 'paper' : 'brass', !back);
  if (ww < 18) return;
  const g = f.gt;
  if (back) { glow(c, x + w / 2, y + ch / 2, w * 0.7, PAL.lamp, 1); icon(c, g.k ? 'key' : 'hint', x + w / 2 - 8, y + 12); text(c, [g.k && `+${g.k}`, g.h && `+${g.h}`].filter(Boolean).join(' '), x + w / 2, y + 32, { align: 'c', color: PAL.re2 }); }
  else icon(c, gf.box ? 'gift' : gf.k ? 'key' : 'hint', x + w / 2 - 8, y + 16);
}
// belöningsruta: { icon, title, body }
M.reward = (c, d) => {
  const r = modal(c, 204, 156, null, G.close);
  for (let i = 0; i < 14; i++) { const a = G.t * 2 + i * 0.45; rect(c, r.x + r.w / 2 + Math.cos(a) * (40 + (i % 3) * 6), r.y + 36 + Math.sin(a) * 26, 2, 2, [PAL.re1, PAL.br1, PAL.te1, PAL.pa0][i % 4]); }
  glow(c, r.x + r.w / 2, r.y + 34, 30, PAL.lamp, 1.2);
  icon(c, d.icon || 'gift', r.x + r.w / 2 - 8, r.y + 26);
  text(c, d.title || '', r.x + r.w / 2, r.y + 62, { align: 'c', color: PAL.re2 });
  para(c, d.body || '', r.x + 4, r.y + 76, r.w - 8, { color: PAL.ink1, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 26, r.w - 60, 22, 'OK', () => { if (d.fly) G.fly = { ...d.fly, t: G.t, y: r.y + 34 }; G.close(); }, { kind: 'green' });
};

// ---------- dagens rum ----------
let lb = { list: null, t: -99, busy: false };
function friendsToday() {
  if (G.t - lb.t > 20 && !lb.busy) { lb.t = G.t; lb.busy = true; vanner.lista(today()).then((l) => { lb.list = l?.vanner || vanner.cachad?.()?.vanner || []; lb.busy = false; }).catch(() => { lb.busy = false; }); }
  return lb.list || vanner.cachad?.()?.vanner || [];
}
M.dagens = (c) => {
  const d = dailyRoom(), rec = S.daily[d.date] || {};
  const sub = rec.done ? L(['Best today: {0}', 'Bäst i dag: {0}'], fmtS(rec.best)) : L(['Same room and list for everyone today.', 'Samma rum och lista för alla i dag.']);
  const ns = wrap(sub, Math.min(240, V.cw - 8) - 18 - 34).length;
  const r = modal(c, 240, 244 + (ns - 1) * LINE, L(["Daily room #{0}", 'Dagens rum #{0}'], d.n), G.close);
  let y = r.y;
  c.save(); c.imageSmoothingEnabled = true; rect(c, r.x - 1, y - 1, r.w + 2, 52, PAL.ink1); c.drawImage(preview(d.room, '', ''), 0, 70, RW, 100, r.x, y, r.w, 50); c.restore();
  rect(c, r.x, y + 38, r.w, 12, 'rgba(22,15,13,0.75)');
  text(c, `${L(ROOMS[d.room].name)} · ${L(MODES.find((m) => m.id === d.mode).name)}`, r.x + r.w / 2, y + 40, { align: 'c', color: PAL.pa0 });
  y += 56;
  stars(c, rec.stars | 0, r.x + 2, y + 2);
  para(c, sub, r.x + 32, y + 2, r.w - 34, { color: PAL.ink1 });
  y += 14 + (ns - 1) * LINE;
  const bw = rec.done ? (r.w - 6) / 2 : r.w;
  button(c, r.x, y, bw, 24, rec.done ? L(['Search again', 'Leta igen']) : L(['SEARCH · +3 keys', 'LETA · +3 nycklar']), () => { G.close(); startRoom(d.room, d.mode, { daily: true, seed: d.seed }); }, { kind: 'red', icon: 'play' });
  if (rec.done) button(c, r.x + bw + 6, y, bw, 24, L(['Share', 'Dela']), () => shareResult({ n: d.n, stars: rec.stars | 0, secs: rec.best }), { kind: 'teal', icon: 'share' });
  y += 32;
  text(c, L(['Friends today (fastest first)', 'Kompisar i dag (snabbast först)']), r.x + 2, y, { color: PAL.re2 }); y += 12;
  const list = [{ namn: nick() + ' ★', idag: rec.done ? { stjarnor: rec.stars, tips: rec.best } : null }, ...friendsToday()]
    .sort((a, b) => (a.idag ? a.idag.tips : 1e9) - (b.idag ? b.idag.tips : 1e9));
  list.slice(0, 7).forEach((f, i) => {
    const yy = y + i * 13;
    text(c, `${i + 1}. ${f.namn || '?'}`, r.x + 4, yy, { color: PAL.ink1 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 70, yy); text(c, fmtS(f.idag.tips | 0), r.x + r.w - 4, yy, { align: 'r', color: PAL.ink3 }); } else text(c, L(['not yet', 'inte än']), r.x + r.w - 4, yy, { align: 'r', color: PAL.ink4 });
  });
  if (list.length < 2) para(c, L(['Add friends with a code and compare who finds everything fastest.', 'Lägg till kompisar med en kod och jämför vem som hittar allt snabbast.']), r.x + 2, y + 16, r.w - 4, { color: PAL.ink3, align: 'c' });
  // 1.3: dagens topplista i Game Center bredvid kompisarna (bara i iPhone-appen)
  const gw = gcState().available ? (r.w - 6) / 2 : r.w;
  button(c, r.x, r.y + r.h - 22, gw, 20, L(['Friends', 'Vänner']), () => { G.modal = 'friends'; }, { kind: 'wood', icon: 'friends' });
  if (gw < r.w) button(c, r.x + gw + 6, r.y + r.h - 22, gw, 20, L(['World', 'Världen']), () => { G.st8('gc_dagens'); gcShow(GC.lb.dagens); }, { kind: 'teal', icon: 'trophy' });
};

// ---------- butiken ----------
const PTEXT = {
  husnyckel: { name: ['House Key', 'Husnyckeln'], what: ['Opens every room in the house right away, and every key you earn counts double.', 'Öppnar alla rum i huset direkt, och varje nyckel du får räknas dubbelt.'] },
  forstoring: { name: ['Magnifying Glass', 'Förstoringsglas'], what: ['10 hints. Each one points out a hidden thing.', '10 ledtrådar. Varje ledtråd pekar ut en gömd sak.'] },
  nattlampa: { name: ['Night Lamp', 'Nattlampa'], what: ['+30 seconds in 10 rooms. Use it when the clock runs low.', '+30 sekunder i 10 rum. Använd den när klockan börjar ta slut.'] },
};
let busy = false;
async function doBuy(k) {
  if (busy) return;
  if (!canBuy()) { say1(L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.'])); return; }
  busy = true;
  const res = await buy(k);
  busy = false;
  if (res === 'ok') { play('kop'); if (G.modal === 'shop') G.close(); G.show('reward', { icon: PRODUCTS[k].icon, title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); }
  else if (res === 'pending') say1(L(['The purchase is waiting for approval.', 'Köpet väntar på godkännande.']));
  else if (res === 'error') say1(L(['Could not reach the App Store.', 'Kunde inte nå App Store.']), 'bad');
}
const restoreSay = (n) => say1(n === 'web' ? L(['Purchases are made in the iPhone app.', 'Köp görs i iPhone-appen.']) : n === 'error' ? L(['Could not reach the App Store.', 'Kunde inte nå App Store.']) : n > 0 ? L(['Purchases restored.', 'Köpen är återställda.']) : L(['Nothing to restore.', 'Inget att återställa.']));
M.shop = (c, d) => {
  // mätningen: att butiken öppnades (varifrån står i händelsen före) och om ett erbjudande visades
  if (!d.st8) { d.st8 = 1; G.st8('butik_oppnad'); if (d.pitch) G.st8('erbjudande_visat'); }
  const r = modal(c, 244, 318 + (d.pitch ? wrap(d.pitch, 240).length * LINE + 4 : 0), L(['Shop', 'Butik']), G.close);
  let y = r.y;
  if (d.pitch) y += para(c, d.pitch, r.x + 2, y, r.w - 4, { color: PAL.re2, align: 'c' }) * LINE + 4;
  for (const k of ORDER) {
    const h = 70, mark = d.mark === k, own = owns(k) && PRODUCTS[k].once;
    panel(c, r.x, y, r.w - 2, h, mark ? 'brass' : 'paper', false);
    if (mark) { rect(c, r.x - 1, y - 1, r.w, 1, PAL.re1); rect(c, r.x - 1, y + h, r.w, 1, PAL.re1); }
    glow(c, r.x + 16, y + 22, 14, PAL.lamp, 0.8);
    spr(c, k === 'husnyckel' ? 'key' : k === 'forstoring' ? 'i_hint' : 'lantern', r.x + 6, y + 10, { scale: 2 });
    text(c, productName(k), r.x + 38, y + 5, { color: PAL.re2 });
    para(c, L(PTEXT[k].what), r.x + 38, y + 16, r.w - 44, { color: PAL.ink1 });
    button(c, r.x + 38, y + h - 23, r.w - 44, 19, own ? L(['✓ Yours', '✓ Din']) : priceText(k), () => doBuy(k), { kind: own ? 'dark' : 'red', disabled: own, onDisabled: () => {} });
    y += h + 5;
  }
  text(c, L(['Hints: {0} · Lamps: {1}', 'Ledtrådar: {0} · Lampor: {1}'], S.hints, S.lamps), r.x + r.w / 2, y, { align: 'c', color: PAL.ink3 }); y += 12;
  para(c, L(['No ads, no subscriptions. Every room can be opened with keys you earn by playing.', 'Inga annonser, inga prenumerationer. Varje rum kan öppnas med nycklar du får när du spelar.']), r.x + 2, y, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Restore purchases', 'Återställ köp']), async () => restoreSay(await restore()), { kind: 'wood', icon: 'restore' });
};

// ---------- kompisar: sexsiffrig kod, smeknamn ur en fast lista, ingen inloggning ----------
let fr = { list: null, t: -99, code: '', busy: false, entering: false };
M.friends = (c) => {
  const r = modal(c, 240, 340, L(['Friends', 'Vänner']), () => { fr.entering = false; G.close(); });
  if (G.t - fr.t > 20 && !fr.busy) { fr.t = G.t; fr.busy = true; vanner.reg({ namn: nick(), sprak: LANG, rang: roomsCleared(), streak: streakNow() }).then(() => vanner.lista(today())).then((l) => { fr.list = l?.vanner || vanner.cachad?.()?.vanner || fr.list || []; fr.busy = false; }).catch(() => { fr.busy = false; }); }
  const kod = vanner.kod();
  let y = r.y;
  panel(c, r.x, y, r.w, 54, 'dark', false);
  text(c, L(['Your finder code', 'Din letarkod']), r.x + 8, y + 5, { color: PAL.wd1 });
  text(c, kod ? kod.slice(0, 3) + ' ' + kod.slice(3) : '· · ·', r.x + 8, y + 17, { scale: 2, color: PAL.br1 });
  text(c, nick(), r.x + 8, y + 40, { color: PAL.pa0 });
  iconButton(c, r.x + r.w - 52, y + 28, 'restore', () => { rollNick(); fr.t = -99; }, { size: 20 });
  iconButton(c, r.x + r.w - 26, y + 28, 'share', () => G.invite?.(), { size: 20, on: true });
  y += 60;
  if (fr.entering) {
    text(c, L(["Enter a friend's code", 'Skriv en kompis kod']), r.x + r.w / 2, y + 2, { align: 'c', color: PAL.re2 });
    const shown = (fr.code + '------').slice(0, 6);
    text(c, shown.slice(0, 3) + ' ' + shown.slice(3), r.x + r.w / 2, y + 14, { align: 'c', scale: 2, color: PAL.ink1 });
    const kw = Math.floor((r.w - 8) / 3), kh = 24;
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((k, i) => {
      const kx = r.x + (i % 3) * (kw + 4), ky = y + 40 + Math.floor(i / 3) * (kh + 4);
      button(c, kx, ky, kw, kh, k, async () => {
        if (k === '<') fr.code = fr.code.slice(0, -1);
        else if (k === 'OK') {
          if (fr.code.length !== 6) return;
          const res = await vanner.laggTill(fr.code);
          if (res?.ok) { fr.list = res.vanner || fr.list; fr.entering = false; fr.code = ''; play('gava'); say1(L(['Friend added!', 'Kompis tillagd!'])); G.st8('kompis'); } else { play('knack'); say1(res?.fel === 'kod' ? L(['No player has that code.', 'Ingen spelare har den koden.']) : res?.fel === 'egen' ? L(['That is your own code.', 'Det är din egen kod.']) : L(['Could not reach the server.', 'Kunde inte nå servern.']), 'bad'); }
        } else if (fr.code.length < 6) fr.code += k;
      }, { kind: k === 'OK' ? (fr.code.length === 6 ? 'red' : 'dark') : 'paper', noDeco: true });
    });
    button(c, r.x + 40, y + 40 + 4 * (kh + 4) + 2, r.w - 80, 20, L(['Cancel', 'Avbryt']), () => { fr.entering = false; fr.code = ''; }, { kind: 'wood' });
    return;
  }
  button(c, r.x, y, r.w, 22, L(['Add a friend with a code', 'Lägg till kompis med kod']), () => { fr.entering = true; fr.code = ''; }, { kind: 'green', icon: 'friends' });
  y += 28;
  const list = fr.list || vanner.cachad?.()?.vanner || [];
  if (!list.length) { para(c, fr.busy && !fr.list ? L(['Looking for your friends …', 'Letar efter dina kompisar …']) : L(["No friends yet. Share your code, and you will see each other's daily room and who is online.", 'Inga kompisar än. Dela din kod, så ser ni varandras dagliga rum och vem som är inne.']), r.x + 6, y + 8, r.w - 12, { color: PAL.ink3, align: 'c' }); return; }
  const rowH = 30, off = scroll(c, 'friends', r.x, y, r.w, r.y + r.h - y, list.length * rowH);
  list.forEach((f, i) => {
    const yy = y + i * rowH - off;
    panel(c, r.x, yy, r.w - 4, rowH - 3, 'paper', false);
    rect(c, r.x + 6, yy + 10, 6, 6, PAL.ink0); rect(c, r.x + 7, yy + 11, 4, 4, f.inne ? PAL.gr1 : PAL.wd1);
    text(c, f.namn || '?', r.x + 18, yy + 5, { color: PAL.ink1 });
    text(c, L(['{0} rooms', '{0} rum'], f.rang | 0) + (f.streak ? ` · ${f.streak} ` + L(['days', 'dagar']) : ''), r.x + 18, yy + 15, { color: PAL.ink3 });
    if (f.idag) { stars(c, f.idag.stjarnor | 0, r.x + r.w - 38, yy + 5); text(c, fmtS(f.idag.tips | 0), r.x + r.w - 10, yy + 15, { align: 'r', color: PAL.gr2 }); } else text(c, L(['not yet today', 'inte än i dag']), r.x + r.w - 10, yy + 10, { align: 'r', color: PAL.ink4 });
  });
  endScroll(c);
};

// ---------- inställningar ----------
function toggle(c, x, y, w, label, on, fn, ic) {
  icon(c, ic, x, y + 2);
  if (!on && /^(music|sound|bell|house)$/.test(ic)) { for (let k = 0; k < 12; k++) rect(c, x + 2 + k, y + 4 + k, 2, 1, PAL.re1); }
  text(c, label, x + 20, y + 6, { color: PAL.ink1 });
  const bx = x + w - 30;
  hit(x, y, w, 20, fn);
  rect(c, bx, y + 4, 30, 13, PAL.ink0); rect(c, bx + 1, y + 5, 28, 11, on ? PAL.gr1 : PAL.wd1);
  rect(c, bx + (on ? 17 : 1), y + 5, 12, 11, PAL.ink0); rect(c, bx + (on ? 18 : 2), y + 6, 10, 9, PAL.pa0);
}
M.settings = (c) => {
  const gc = gcState().available;   // 1.3: Game Center bara i iPhone-appen
  const r = modal(c, 232, 341 + (gc ? 27 : 0), L(['Settings', 'Inställningar']), G.close);
  let y = r.y;
  toggle(c, r.x + 2, y, r.w - 4, L(['Music', 'Musik']), musicOn(), () => setMusic(!musicOn()), 'music'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Sound', 'Ljud']), soundOn(), () => setSfx(!soundOn()), 'sound'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Ambience', 'Miljöljud']), envOn(), () => setEnv(!envOn()), 'house'); y += 23;
  toggle(c, r.x + 2, y, r.w - 4, L(['Reminders', 'Påminnelser']), notisOn(), () => setNotis(!notisOn()), 'bell'); y += 23;
  icon(c, 'language', r.x + 2, y + 2); text(c, L(['Language', 'Språk']), r.x + 22, y + 6, { color: PAL.ink1 });
  { const lw = Math.max(64, textW(langName()) + 16); button(c, r.x + r.w - 2 - lw, y + 1, lw, 18, langName(), () => { G.modal = 'lang'; }, { kind: 'paper' }); } y += 28;
  const b = (label, ic, fn, kind = 'paper') => { button(c, r.x, y, r.w, 22, label, fn, { kind, icon: ic }); y += 27; };
  b(L(['More games from 8bitcat', 'Fler spel från 8bitcat']), 'more', () => { G.modal = 'more'; G.st8('fler_spel'); }, 'green');
  b(L(['How to play', 'Så spelar du']), 'info', () => { G.modal = null; G.queue = []; startRoom(0, 'dag', { guide: true }); }, 'teal');
  b(L(['Restore purchases', 'Återställ köp']), 'restore', async () => restoreSay(await restore()));
  if (gc) b('Game Center', 'trophy', () => { G.st8('gc_visa'); gcShow('dashboard'); }, 'teal');
  b(L(['Rate the game', 'Betygsätt spelet']), 'rate', () => openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`));
  b(L(['Reset my finder code', 'Nollställ min letarkod']), 'friends', async () => {
    if (G.resetAsk !== Math.floor(G.t / 8)) { G.resetAsk = Math.floor(G.t / 8); say1(L(['Tap again to erase your code and friends from the server.', 'Tryck igen för att radera din kod och dina vänner från servern.'])); return; }
    const q = await vanner.nollstall(); G.resetAsk = null;
    say1(q.ok ? L(['Erased. You have a new code.', 'Raderat. Du har fått en ny kod.']) : L(['Could not reach the server. Try again later.', 'Kunde inte nå servern. Försök igen senare.']), q.ok ? 'good' : 'bad');
  });
  const half = (r.w - 4) / 2;
  button(c, r.x, y, half, 22, L(['Privacy', 'Integritet']), () => openUrl(WEB + 'privacy.html'), { kind: 'paper', icon: 'info' });
  button(c, r.x + half + 4, y, half, 22, 'Support', () => openUrl(WEB + 'support.html'), { kind: 'paper', icon: 'info' });
  text(c, `Dustmote Attic ${VERSION}${G.appinfo ? ' · ' + G.appinfo : ''}`, r.x + r.w / 2, r.y + r.h - 10, { align: 'c', color: PAL.ink4 });
  text(c, '8bitcat', r.x + r.w / 2, r.y + r.h - 21, { align: 'c', color: PAL.ink4 });
};

// ---------- språkvalet: de 15 språken, ett tryck byter och laddar om ----------
M.lang = (c) => {
  const r = modal(c, 220, 30 + Math.ceil(LANGS.length / 2) * 24, L(['Language', 'Språk']), () => { G.modal = 'settings'; });
  const half = (r.w - 4) / 2;
  LANGS.forEach(([id, name], k) => {
    const x = r.x + (k % 2) * (half + 4), y = r.y + Math.floor(k / 2) * 24;
    button(c, x, y, half, 20, name, () => setLang(id), { kind: id === LANG ? 'red' : 'paper' });
  });
};

// ---------- fler spel ----------
// Listan kommer från appar.8bitcat.io/flerspel (bara våra spel som är ute i App Store, utan Dustmote själv, Apples
// ikoner). Utan nät: senast hämtade listan, annars den inbyggda MORE med ikonerna i img/more/.
const BUNDLE = 'io.eightbitcat.dustmoteattic';
const reservMore = () => MORE.filter((gm) => gm.id !== APP_STORE_ID && (!gm.bara || gm.bara === LANG))
  .map((gm) => ({ id: gm.id, namn: gm[LANG] || gm.en || gm.sv, ikon: `img/more/${gm.id}.jpg`, url: `https://apps.apple.com/app/id${gm.id}?pt=129555837&ct=dustmote-flerspel&mt=8` }));
let moreList = null, moreBusy = false;
function hamtaMore() {
  if (moreBusy) return; moreBusy = true;
  const f = window.flerspel8?.hamta;
  (f ? f({ app: 'dustmote', bundle: BUNDLE, reserv: reservMore() }) : Promise.resolve(reservMore()))
    .then((l) => { const ok = (l || []).filter((a) => a && a.url && a.namn && a.bundle !== BUNDLE && String(a.id) !== APP_STORE_ID); if (ok.length) moreList = ok; })
    .catch(() => { /* reserven visas */ }).finally(() => { moreBusy = false; });
}
const moreIcons = {};
function moreIcon(src) { if (!src) return null; if (!(src in moreIcons)) { const im = new Image(); moreIcons[src] = null; im.onload = () => { moreIcons[src] = im; }; im.onerror = () => { moreIcons[src] = false; }; im.src = src; } return moreIcons[src]; }
M.more = (c) => {
  const r = modal(c, 236, 340, L(['More games', 'Fler spel']), G.close);
  if (!moreList) hamtaMore();
  const list = moreList || reservMore();
  const y0 = r.y + para(c, L(['Other games and apps from 8bitcat. A tap opens the App Store.', 'Andra spel och appar från 8bitcat. Ett tryck öppnar App Store.']), r.x + 2, r.y, r.w - 4, { color: PAL.ink3 }) * LINE + 4;
  const rowH = 38, off = scroll(c, 'more', r.x, y0, r.w, r.y + r.h - y0, list.length * rowH);
  list.forEach((gm, i) => {
    const yy = y0 + i * rowH - off;
    if (yy < y0 - rowH || yy > r.y + r.h) return;
    panel(c, r.x, yy, r.w - 4, rowH - 4, 'paper', false);
    let im = moreIcon(gm.ikon);
    if (im === false && MORE.some((m) => m.id === String(gm.id))) im = moreIcon(`img/more/${gm.id}.jpg`); // utan nät: egna ikonen
    rect(c, r.x + 3, yy + 2, 30, 30, PAL.ink0);
    if (im) { c.save(); c.imageSmoothingEnabled = true; c.drawImage(im, r.x + 4, yy + 3, 28, 28); c.restore(); }
    para(c, gm.namn, r.x + 38, yy + 6, r.w - 64, { color: PAL.ink1 });
    icon(c, 'play', r.x + r.w - 24, yy + 9);
    hit(r.x, yy, r.w - 4, rowH - 4, () => { G.st8('fler_spel_tryck'); openUrl(gm.url); });
  });
  endScroll(c);
};

// spelets egen ruta före Apples fråga om notiser (efter första städade rummet)
M.notis = (c) => {
  const r = modal(c, 220, 196, L(['The house is waking up', 'Huset vaknar']), null);
  spr(c, 'ottilia', r.x + 2, r.y + 4);
  para(c, L(['Your first room is tidy! A new daily room opens every day, and friends can beat your time. Shall I tell you when?', 'Ditt första rum är städat! Ett nytt dagens rum öppnas varje dag, och kompisar kan slå din tid. Ska jag säga till när?']), r.x + 24, r.y + 2, r.w - 26, { color: PAL.ink1 });
  para(c, L(['At most one reminder a day. Turn it off in the settings.', 'Högst en påminnelse om dagen. Stäng av i inställningarna.']), r.x + 2, r.y + 88, r.w - 4, { color: PAL.ink3, align: 'c' });
  button(c, r.x, r.y + r.h - 52, r.w, 24, L(['Yes, remind me', 'Ja, påminn mig']), () => { G.close(); askOnce(); }, { kind: 'red', icon: 'bell' });
  button(c, r.x + 30, r.y + r.h - 22, r.w - 60, 20, L(['Not now', 'Inte nu']), () => { declineAsk(); G.close(); }, { kind: 'paper' });
};
export { dot };
