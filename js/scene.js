// Scenmotorn: ett rum med zoom (nyp eller knappen), panorering, klickrutor, tidtagning, ledtrådar, nattlyktan och
// guiden första gången. Listan med de åtta föremålen ligger längst ned. Allt ritas i logiska pixlar (gfx.js V).
import { V, PAL, rect, panel, spr, sprite, sprSize, glow, dust, icon, discCanvas, ringC, ekvagg, ram } from './gfx.js';
import { text, para, textW, wrap, LINE } from './font.js';
import { hit, button, iconButton, block, dot } from './ui.js';
import { G, say1 } from './app.js';
import { L } from './i18n.js';
import { play, music, ambience, miljo } from './sound.js';
import { compose, season, itemShadow } from './room.js';
import { ROOMS, OBJ, RW, RH, TIME, MODES, roomAt, JUL, RIDDLE } from './data.js';
import { S, persist, foundObj, owns, finishRoom, collOf, collMot, collNext, tapetStil } from './state.js';

export let R = null;                         // pågående rum
export const current = () => R;
const fmtT = (t) => { t = Math.max(0, Math.ceil(t)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const PENALTY = 5;

// ---------- start ----------
export function startRoom(i, mode = 'dag', o = {}) {
  const seed = o.seed || `${i}-${mode}-${Date.now()}`;
  const comp = compose(i, seed, 8, 14, o.daily ? null : tapetStil(i));   // dagens rum: samma tapet för alla
  const order = comp.items.slice();
  if (mode === 'ord') order.sort((a, b) => (a.id < b.id ? -1 : 1)).reverse();   // omkastad lista: annan ordning än rummet
  if (mode === 'gata') order.sort((a, b) => (a.id < b.id ? -1 : 1));
  R = {
    room: i, mode, seed, daily: !!o.daily, comp, items: comp.items, order, total: TIME(i, mode), t: TIME(i, mode),
    found: 0, wrong: 0, hintsUsed: 0, z: 0, zt: 0, cam: { x: 0, y: 0 }, lantern: { x: RW / 2, y: RH / 2 }, fx: [],
    over: false, lampUsed: false, hint: null, guide: o.guide ? 0 : -1, tickAt: 11, offered: false, t0: G.t, lastWrong: -9,
    combo: 0, maxCombo: 0, lastT: null, bonus: 0,   // s1: kombo
  };
  G.go('room');
  music(mode === 'natt' ? 'natt' : 'rum'); ambience(mode === 'natt' ? 'amb_natt' : 'amb_hus'); miljo(mode === 'natt' ? 'natt' : `rum_${roomAt(i).id}`);
  if (i === JUL) G.st8('jul_start');
  if (mode === 'natt') play('lykta');
  // första skuggrummet: inget berättade att ett tryck på skuggan i listan visar namnet
  if (mode === 'gata') { R.sel = R.order[0]; if (!S.seen.tipGata) { S.seen.tipGata = 1; persist(); G.st8('gata_forsta'); } }
  if (mode === 'skugga' && !S.seen.tipSkugga) { S.seen.tipSkugga = 1; persist(); say1(L(['Tap a shadow in the list to see its name.', 'Tryck på en skugga i listan för att se namnet.'])); }
  G.st8(`rum_${i + 1}_${mode}_start`);
}

// ---------- layouten (räknas om varje bildruta, så att den följer skärmen) ----------
function layout() {
  // 44 pt eller mer: knapparna 28 och rutorna 32 bildpunkter (47 och 53 pt vid 390 bred)
  const hudY = V.top + 3, hudH = 24, btnH = 28, cellH = 32, listH = cellH * 2 + 8;
  const btnY = V.H - V.bot - btnH - 4, listY = btnY - listH - 4;
  const vy = hudY + hudH + 4, vh = listY - vy - 4, vw = Math.min(V.W - 6, V.cw + 20), vx = Math.round((V.W - vw) / 2);
  const zb = Math.max(1, Math.floor(Math.min(vw / RW, vh / RH) + 0.02));
  return { hudY, hudH, btnY, btnH, listY, listH, cellH, vx, vy, vw, vh, zb };
}
let Lay = null;
function clampCam() {
  const { vw, vh } = Lay, z = R.z;
  const mx = Math.max(0, RW - vw / z), my = Math.max(0, RH - vh / z);
  R.cam.x = Math.max(0, Math.min(mx, R.cam.x)); R.cam.y = Math.max(0, Math.min(my, R.cam.y));
}
const offX = () => Math.max(0, (Lay.vw - RW * R.z) / 2), offY = () => Math.max(0, (Lay.vh - RH * R.z) / 2);
const toRoom = (sx, sy) => ({ x: (sx - Lay.vx - offX()) / R.z + R.cam.x, y: (sy - Lay.vy - offY()) / R.z + R.cam.y });
const toScreen = (rx, ry) => ({ x: Lay.vx + offX() + (rx - R.cam.x) * R.z, y: Lay.vy + offY() + (ry - R.cam.y) * R.z });
function zoomAt(z, ax, ay) {
  const p = toRoom(ax, ay);
  R.z = Math.max(Lay.zb, Math.min(Lay.zb * 3, z));
  R.cam.x = p.x - (ax - Lay.vx - offX()) / R.z; R.cam.y = p.y - (ay - Lay.vy - offY()) / R.z;
  clampCam();
}
export function zoomStep() {
  if (!R || !Lay) return;
  const zb = Lay.zb, next = R.zt >= zb * 3 ? zb : R.zt + zb;
  R.zt = next; play('zoom');
  if (!S.seen.zoomed) { S.seen.zoomed = 1; persist(); }
  if (R.guide >= 0 && GUIDE[R.guide][0] === 'zoom') gotoStep('hint');
}

// ---------- pekfingrarna: nyp = zoom, dra = panorera (och flytta lyktan), tryck = leta ----------
const PT = new Map();
let pinch = null, multi = false, dragFrom = null;
export function initSceneInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => {
    PT.set(e.pointerId, pos(e));
    if (PT.size >= 2) { multi = true; const [a, b] = [...PT.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: R?.z || 1 }; dragFrom = null; }
    else { multi = false; const p = pos(e); dragFrom = R && Lay && inView(p.x, p.y) ? { x: p.x, y: p.y, cx: R.cam.x, cy: R.cam.y } : null; if (dragFrom && R.mode === 'natt') R.lantern = toRoom(p.x, p.y); }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!PT.has(e.pointerId)) return;
    PT.set(e.pointerId, pos(e));
    if (!R || !Lay || G.screen !== 'room' || G.modal) return;
    if (PT.size >= 2 && pinch) {
      const [a, b] = [...PT.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      zoomAt(pinch.z * d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); R.zt = R.z;
    } else if (dragFrom) {
      const p = pos(e);
      R.cam.x = dragFrom.cx - (p.x - dragFrom.x) / R.z; R.cam.y = dragFrom.cy - (p.y - dragFrom.y) / R.z; clampCam();
      // lyktan lyser 30 bildpunkter (50 pt) ovanför fingret när man drar, annars täcker fingret ljuset
      if (R.mode === 'natt') R.lantern = toRoom(p.x, Math.max(Lay.vy, p.y - 30));
    }
  });
  const up = (e) => {
    PT.delete(e.pointerId);
    if (PT.size < 2 && pinch) { pinch = null; if (R && Lay) { R.zt = Math.max(Lay.zb, Math.min(Lay.zb * 3, Math.round(R.z / Lay.zb) * Lay.zb)); if (Math.abs(R.zt - R.z) > 0.01) play('zoom', 0.6); } }
    if (PT.size === 0) { dragFrom = null; setTimeout(() => { if (PT.size === 0) multi = false; }, 60); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
}
const inView = (x, y) => Lay && x >= Lay.vx && x < Lay.vx + Lay.vw && y >= Lay.vy && y < Lay.vy + Lay.vh;

// ---------- leta ----------
function tapRoom(tp) {
  if (!R || R.over || multi) return;
  const gs = R.guide >= 0 ? GUIDE[R.guide][0] : null;
  if (gs && gs !== 'list' && gs !== 'room') return;
  const p = toRoom(tp.x, tp.y);
  if (R.mode === 'natt') R.lantern = p;
  const pad = 3 + 3 / R.z;
  let best = null, bd = 1e9;
  for (const it of R.items) {
    if (it.found) continue;
    const dx = Math.max(it.x - p.x, 0, p.x - (it.x + it.w)), dy = Math.max(it.y - p.y, 0, p.y - (it.y + it.h));
    const d = Math.hypot(dx, dy);
    if (d <= pad && d < bd) { bd = d; best = it; }
  }
  if (best) { foundIt(best); return; }
  if (G.t - R.lastWrong < 0.25) return;
  if (gs) { R.lastWrong = G.t; R.fx.push({ k: 'miss', x: p.x, y: p.y, t: G.t, free: true }); play('knack'); return; }   // guiden: inget straff
  R.lastWrong = G.t; R.wrong++; S.tot.wrong++;
  if (R.combo >= 2) R.fx.push({ k: 'bryt', x: p.x, y: p.y + 10, t: G.t });
  R.combo = 0;   // s1: ett fel tryck bryter kombon
  R.t = Math.max(0, R.t - PENALTY);
  R.fx.push({ k: 'miss', x: p.x, y: p.y, t: G.t });
  play('knack');
  if (R.wrong === 1 && !S.seen.wrongTip) { S.seen.wrongTip = 1; persist(); say1(L(['A wrong tap costs {0} seconds.', 'Ett fel tryck kostar {0} sekunder.'], PENALTY)); }
}
// s1: kombo. Nästa fynd inom COMBO s spelklocka (pausar med klockan) växer kombon; från ×2 ger varje fynd +2 s
export const COMBO = 3, COMBO_T = 2;
export const comboKeys = (n) => (n >= 5 ? 2 : n >= 3 ? 1 : 0);
const comboOn = () => R.combo >= 2 && R.lastT != null && R.lastT - R.t < COMBO && !R.over;
const FLY = 0.6;   // sekunder från fynd till att saken landar i listan (a1)
function foundIt(it) {
  it.found = true; it.ft = G.t; R.found++;
  const nyckel = foundObj(it.id); persist();
  if (nyckel) setTimeout(() => { play('gava'); say1(L(['There was a key under it! +1 key', 'Det låg en nyckel under! +1 nyckel'])); }, 300);
  // s2: den här saken gjorde en samling hel
  const g = collOf(it.id);
  if (g && S.found[it.id] === collNext(g) && collMot(g) === g.ids.length) { G.st8('samling_klar'); G.st8(`samling_klar_${g.id}`); setTimeout(() => say1(L(['Collection complete: {0}! Collect the reward in the book.', 'Samlingen är hel: {0}! Hämta belöningen i samlarboken.'], L(g.name))), 700); }
  play('ding', 1, 1 + R.found * 0.03);
  setTimeout(() => play('klick', 0.5), FLY * 1000);
  R.fx.push({ k: 'spark', x: it.x + it.w / 2, y: it.y + it.h / 2, t: G.t });
  if (R.hint?.it === it) R.hint = null;
  if (R.sel === it) { const k = R.order.indexOf(it); R.sel = [...R.order.slice(k + 1), ...R.order.slice(0, k)].find((x) => !x.found) || null; }   // s4: nästa gåta
  if (R.guide < 0) {
    R.combo = R.lastT != null && R.lastT - R.t <= COMBO ? R.combo + 1 : 1;
    if (R.combo >= 2) {
      R.t += COMBO_T; R.bonus += COMBO_T;   // får gå över starttiden; secs räknar bort bonusen
      R.maxCombo = Math.max(R.maxCombo, R.combo);
      R.fx.push({ k: 'combo', n: R.combo, x: it.x + it.w / 2, y: it.y, t: G.t });
      setTimeout(() => play('ding', 0.45, 1.3 + Math.min(R.combo, 6) * 0.06), 90);
      if (!S.seen.combo) { S.seen.combo = 1; persist(); say1(L(['Combo! Quick finds in a row give +{0} s.', 'Kombo! Snabba fynd i rad ger +{0} s.'], COMBO_T)); G.st8('kombo_forsta'); }
      if (R.combo === 5) G.st8('kombo_5');
    }
    R.lastT = R.t;   // efter bonusen, så att fönstret är COMBO s
  }
  if (R.found === 1 && !S.seen.firstFind) { S.seen.firstFind = 1; persist(); G.st8('forsta_fynd'); }
  if (R.guide >= 0 && /^(list|room)$/.test(GUIDE[R.guide][0])) gotoStep('zoom');
  if (R.found >= R.items.length) win();
}
function win() {
  R.over = true; R.winAt = G.t;
  play('puff');
  setTimeout(() => play('rekord'), 500);
  const frac = Math.min(1, R.t / R.total), stars = frac >= 0.5 ? 3 : frac >= 0.25 ? 2 : 1;
  R.stars = stars;
  setTimeout(() => {
    if (!R || G.screen !== 'room') return;
    const res = R.daily ? { stars, keys: 0, first: false, letter: false, daily: true } : finishRoom(R.room, R.mode, stars, comboKeys(R.maxCombo));
    G.onRoomDone?.({ ...res, combo: R.maxCombo, room: R.room, mode: R.mode, secs: Math.round(R.total + R.bonus - R.t), left: Math.ceil(R.t), wrong: R.wrong, hints: R.hintsUsed, daily: R.daily });
  }, 1300);
}
export function useHint() {
  if (!R || R.over) return;
  const inGuide = R.guide >= 0 && GUIDE[R.guide][0] === 'hint';
  // slut på ledtrådar: först gratisvägen, butiken högst en gång per spelpass
  if (S.hints <= 0 && !inGuide) {
    const free = L(['Free hints come with the daily gift and the daily room.', 'Gratis ledtrådar får du i dagens gåva och i dagens rum.']);
    if (!G.offer('forstoring', `${L(['Out of hints.', 'Slut på ledtrådar.'])} ${free} ${L(['The Magnifying Glass gives you 10 right away.', 'Förstoringsglaset ger dig 10 direkt.'])}`)) { say1(free); play('fel', 0.4); return; }
    G.st8('erbj_glas_knapp'); G.st8('butik_oppnad_ledtrad'); return;
  }
  const left = R.items.filter((x) => !x.found);
  if (!left.length) return;
  const it = R.mode === 'gata' && R.sel && !R.sel.found ? R.sel : left[Math.floor(Math.random() * left.length)];   // s4: gåtans sak
  if (!inGuide) { S.hints--; S.tot.hintsUsed++; R.hintsUsed++; persist(); }
  R.hint = { it, t: G.t };
  play('ledtrad');
  // kameran till föremålet om man har zoomat in
  if (R.z > Lay.zb) { R.cam.x = it.x + it.w / 2 - Lay.vw / R.z / 2; R.cam.y = it.y + it.h / 2 - Lay.vh / R.z / 2; clampCam(); }
  if (R.mode === 'natt') R.lantern = { x: it.x + it.w / 2, y: it.y + it.h / 2 };
  G.st8('ledtrad');
  if (inGuide) gotoStep('time');
}
export function useLamp() {
  if (!R || R.over || R.lampUsed || S.lamps <= 0) return;
  S.lamps--; R.lampUsed = true; R.t += 30; R.total = Math.max(R.total, R.t); persist();
  play('lykta'); say1(L(['+30 seconds', '+30 sekunder']));
  G.st8('nattlampa_anvand');
}
// fortsätt efter att tiden tagit slut (nattlampan): +30 s
export function extend() { if (!R) return; R.over = false; R.lampUsed = true; R.t = 30; R.total = Math.max(R.total, 60); R.tickAt = 11; }

// ---------- uppdatering ----------
export function updateScene(dt) {
  if (!R) return;
  Lay = layout();
  if (!R.z) { R.z = R.zt = Lay.zb; clampCam(); }
  if (R.zt < Lay.zb) R.zt = Lay.zb;
  if (Math.abs(R.zt - R.z) > 0.001 && !pinch) { const ax = Lay.vx + Lay.vw / 2, ay = Lay.vy + Lay.vh / 2; zoomAt(R.z + (R.zt - R.z) * Math.min(1, dt * 12), ax, ay); if (Math.abs(R.zt - R.z) < 0.02) zoomAt(R.zt, ax, ay); }
  clampCam();
  if (R.guide >= 0 && GUIDE[R.guide][0] === 'zoom' && R.zt > Lay.zb * 1.4 && !pinch) gotoStep('hint');
  const paused = G.modal || R.guide >= 0 || R.over;
  if (!paused) {
    R.t -= dt;
    if (R.t <= R.tickAt - 1 && R.t > 0) { R.tickAt = Math.ceil(R.t); play('tick', 0.7); }
    // Förstoringsglaset erbjuds när ett eller två föremål återstår och under 15 s är kvar (tidigast rum 3, en gång)
    const left = R.items.length - R.found;
    if (!R.offered && left <= 2 && left > 0 && R.t < 15 && R.room >= 2 && S.hints <= 0 && !S.seen.offerGlas && !R.daily
      && G.offer('forstoring', L(['So close! The Magnifying Glass points out what you are missing: 10 hints.', 'Så nära! Förstoringsglaset pekar ut det du saknar: 10 ledtrådar.']))) {
      R.offered = true; S.seen.offerGlas = 1; persist();
      G.st8('erbj_glas');
    } else if (!R.offered && left <= 2 && left > 0 && R.t < 15 && S.hints > 0) { R.offered = true; say1(L(['Stuck? Tap the magnifier for a hint.', 'Fastnat? Tryck på förstoringsglaset för en ledtråd.'])); }
    if (R.t <= 0) { R.t = 0; R.over = true; play('tid_slut'); G.onTimeUp?.({ room: R.room, mode: R.mode, found: R.found, left: R.items.length - R.found, daily: R.daily }); }
  }
  R.fx = R.fx.filter((f) => G.t - f.t < 1.2);
}

// ordläget: ett ord som är bredare än rutan delas med bindestreck
function delaOrd(s, w) {
  return wrap(s, w).flatMap((ln) => { if (textW(ln) <= w) return [ln]; let n = Math.ceil(ln.length / 2) + 1; while (n > 3 && textW(ln.slice(0, n) + '-') > w) n--; return [ln.slice(0, n) + '-', ln.slice(n)]; });
}
// ---------- ritning ----------
let nightC = null;
function nightMask(c) {
  const { vx, vy, vw, vh } = Lay;
  if (!nightC || nightC.width !== vw || nightC.height !== vh) { nightC = document.createElement('canvas'); nightC.width = vw; nightC.height = vh; }
  const n = nightC.getContext('2d');
  n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, vw, vh);
  n.fillStyle = 'rgba(10,7,16,0.95)'; { const x = Math.max(0, Math.round(offX())), y = Math.max(0, Math.round(offY())); n.fillRect(x, y, vw - 2 * x, vh - 2 * y); }
  const sp = toScreen(R.lantern.x, R.lantern.y);
  const rad = Math.min(Math.round(vw * 0.42), Math.round(46 * R.z / 4) * 4);   // i steg om 4 px (masken cachas per radie)
  n.globalCompositeOperation = 'destination-out';
  for (const [f, a] of [[1.12, 0.35], [0.96, 0.6], [0.8, 1]]) { const k = discCanvas(Math.round(rad * f), '#000'); n.globalAlpha = a; n.drawImage(k, Math.round(sp.x - vx - k.width / 2), Math.round(sp.y - vy - k.height / 2)); }
  n.globalAlpha = 1;
  c.drawImage(nightC, vx, vy);
  glow(c, sp.x, sp.y, rad * 0.8, PAL.lamp, 0.5);
}
export function drawScene(c) {
  if (!R || !Lay) return;
  const { vx, vy, vw, vh, hudY, hudH, listY, cellH, btnY, btnH } = Lay;
  ekvagg(c, V.W, V.H);   // mörk ekpanel bakom allt
  // ---- rummet ----
  c.save(); c.beginPath(); c.rect(vx, vy, vw, vh); c.clip();
  const o = toScreen(0, 0), z = R.z;
  c.imageSmoothingEnabled = false;
  c.drawImage(R.comp.base, Math.round(o.x), Math.round(o.y), Math.round(RW * z), Math.round(RH * z));
  // Julvinden: det snöar utanför fönstret
  if (R.room === JUL && season.win) {
    const w = season.win;
    for (let i = 0; i < 16; i++) { const fx = w.x + 1 + ((i * 37 + Math.sin(G.t * 1.3 + i) * 3) % (w.w - 2) + w.w) % (w.w - 2), fy = w.y + ((G.t * (8 + (i % 3) * 3) + i * 13) % w.h), p = toScreen(fx, fy); rect(c, p.x, p.y, Math.max(1, Math.round(z)), Math.max(1, Math.round(z)), '#ffffff'); }
  }
  for (const it of R.items) {
    let dy = 0;
    // a1: saken lyfter i rummet (0,15 s) och flyger sedan till sin ruta i listan (ritas efter listan)
    if (it.found) { const u = (G.t - it.ft) / 0.15; if (u >= 1) continue; dy = -Math.round(u * 5); }
    const p = toScreen(it.x, it.y); itemShadow(c, p.x, p.y, it.w, it.h, z);
    c.drawImage(sprite(it.id, 0, null, it.flip), Math.round(p.x), Math.round(p.y + dy * z), Math.round(it.w * z), Math.round(it.h * z));
  }
  if (R.mode === 'natt' && !(R.over && R.found >= R.items.length)) nightMask(c);
  else dust(c, vx, vy, vw, vh, G.t, 0.55);
  // ledtråden: en pulserande ring runt föremålet
  if (R.hint && G.t - R.hint.t < 6) {
    const it = R.hint.it, p = toScreen(it.x + it.w / 2, it.y + it.h / 2), rr = (Math.max(it.w, it.h) * 0.8 + 4 + Math.sin(G.t * 8) * 2) * Math.max(1, z * 0.8);
    ringC(c, p.x, p.y, rr + 2, PAL.re2, 1); ringC(c, p.x, p.y, rr + 1, PAL.br0, 2); ringC(c, p.x, p.y, rr - 1, PAL.br2, 1);
    glow(c, p.x, p.y, Math.round(rr / 4) * 6, PAL.lamp, 1);
  }
  for (const f of R.fx) {
    const u = (G.t - f.t), p = toScreen(f.x, f.y);
    if (f.k === 'miss' && u < 0.6) { const s = 3 + Math.round(u * 6), col = PAL.re1; for (let i = -s; i <= s; i++) { rect(c, p.x + i, p.y + i, 2, 2, col); rect(c, p.x + i, p.y - i, 2, 2, col); } if (!f.free) text(c, `-${PENALTY}s`, p.x + 6, p.y - 10 - u * 14, { color: PAL.re0, outline: PAL.ink0 }); }
    if (f.k === 'combo' && u < 1.1) text(c, `×${f.n}  +${COMBO_T}s`, p.x, p.y - 8 - Math.round(u * 16), { align: 'c', color: f.n >= 5 ? PAL.lamp : PAL.br0, outline: PAL.ink0 });
    if (f.k === 'bryt' && u < 0.8) text(c, L(['Combo lost', 'Kombon bröts']), p.x, p.y + Math.round(u * 8), { align: 'c', color: PAL.pa3, outline: PAL.ink0 });
    if (f.k === 'spark' && u < 0.9) for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + u * 2, d = 4 + u * 26; { const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; rect(c, x - 1, y, 3, 1, i % 2 ? PAL.br1 : PAL.lamp); rect(c, x, y - 1, 1, 3, i % 2 ? PAL.br1 : PAL.lamp); rect(c, x, y, 1, 1, '#fffbe6'); } }
  }
  // klart: dammet blåser bort
  if (R.over && R.found >= R.items.length) {
    const u = Math.min(1, (G.t - R.winAt) / 1.2);
    for (let i = 0; i < 26; i++) { const px = vx + ((i * 37) % vw), py = vy + ((i * 53) % vh) - u * 30; spr(c, 'puff', px, py, { f: Math.min(2, Math.floor(u * 3)), alpha: 1 - u, scale: 2 }); }
    c.save(); c.globalAlpha = 0.25 * (1 - Math.abs(u - 0.5) * 2); rect(c, vx, vy, vw, vh, PAL.lamp); c.restore();
  }
  c.restore();
  // ram runt rummet
  {   // tavelramen sitter tätt runt rummet när hela rummet syns
    const x0 = Math.max(vx, Math.round(vx + offX())), y0 = Math.max(vy, Math.round(vy + offY())), x1 = Math.min(vx + vw, Math.round(vx + offX() + RW * z)), y1 = Math.min(vy + vh, Math.round(vy + offY() + RH * z));
    // tavlan hänger i två snören när det finns plats ovanför
    if (y0 - vy > 10) for (const x of [x0 + 30, x1 - 31]) { rect(c, x, vy - 4, 1, y0 - vy + 2, PAL.br3); rect(c, x + 1, vy - 4, 1, y0 - vy + 2, PAL.ink0); rect(c, x - 1, y0 - 6, 4, 3, PAL.br1); }
    ram(c, x0, y0, x1 - x0, y1 - y0);
  }
  hit(vx, vy, vw, vh, (tp) => tapRoom(tp), { quiet: true });
  // s4: gåtan överst i rummet (tryck går igenom till rummet)
  if (R.mode === 'gata' && R.sel && !R.over) {
    const n = R.order.indexOf(R.sel) + 1, lines = wrap(`${n}. ${L(RIDDLE[R.sel.id] || OBJ[R.sel.id])}`, vw - 16).slice(0, 3), bh = lines.length * LINE + 7;
    panel(c, vx + 3, vy + 3, vw - 6, bh, 'paper', false);
    lines.forEach((ln, k) => text(c, ln, vx + vw / 2, vy + 7 + k * LINE, { align: 'c', color: PAL.ink1 }));
  }

  // ---- toppen: rummets namn, hittade och tiden ----
  panel(c, V.cx + 2, hudY, V.cw - 4, hudH, 'wood', false);
  const room = roomAt(R.room), md = MODES.find((m) => m.id === R.mode);
  text(c, R.daily ? L(['Daily room', 'Dagens rum']) : L(room.name), V.cx + 30, hudY + 4, { color: PAL.pa0 });
  text(c, L(md.name), V.cx + 30, hudY + 13, { color: PAL.br1 });
  const low = R.t <= 10 && !R.over;
  icon(c, 'clock', V.cx + V.cw - 66, hudY + 4);
  text(c, fmtT(R.t), V.cx + V.cw - 48, hudY + 8, { color: low && Math.floor(G.t * 4) % 2 ? PAL.re0 : PAL.pa0, scale: 1 });
  text(c, `${R.found}/${R.items.length}`, V.cx + V.cw / 2 + 14, hudY + 8, { align: 'c', color: PAL.br0 });
  if (comboOn()) {   // s1: kombon och tiden kvar till nästa fynd
    const left = 1 - (R.lastT - R.t) / COMBO, bw = 22, bx = V.cx + V.cw / 2 + 14 - bw / 2;
    text(c, `×${R.combo}`, V.cx + V.cw / 2 + 28, hudY + 8, { color: R.combo >= 5 ? PAL.lamp : PAL.br1 });
    rect(c, bx, hudY + 17, bw, 2, PAL.ink1); rect(c, bx, hudY + 17, Math.max(1, Math.round(bw * left)), 2, R.combo >= 5 ? PAL.lamp : PAL.br0);
  }
  iconButton(c, V.cx + 4, hudY + 2, 'pause', () => G.show('pause'), { size: 20 });

  // ---- listan ----
  const cw = Math.floor((V.cw - 8 - 9) / 4);
  panel(c, V.cx + 2, listY - 2, V.cw - 4, Lay.listH + 2, 'wood', false);
  R.order.forEach((it, i) => {
    const x = V.cx + 5 + (i % 4) * (cw + 3); let y = listY + 2 + Math.floor(i / 4) * (cellH + 2);
    const hl = R.hint?.it === it && G.t - R.hint.t < 6;
    // rutan blir klar när saken har landat, och studsar då
    const fl = it.found ? G.t - it.ft : 9, done = it.found && fl >= FLY, bo = done && fl < FLY + 0.25 ? Math.round(Math.sin((fl - FLY) / 0.25 * Math.PI) * 3) : 0;
    it.cell = { x: x + cw / 2, y: y + cellH / 2 };
    y -= bo;
    panel(c, x, y, cw, cellH, done ? 'dark' : hl || (it.found && fl > FLY - 0.1) ? 'brass' : 'paper', false);
    if (R.mode === 'gata' && !it.found) {   // s4: ett frågetecken per gåta, den valda lyser
      if (R.sel === it) panel(c, x, y, cw, cellH, 'brass', false), panel(c, x + 3, y + 3, cw - 6, cellH - 8, 'paper', false);
      text(c, '?', x + cw / 2, y + 7, { align: 'c', color: R.sel === it ? PAL.re2 : PAL.ink3, scale: 2 });
      text(c, String(i + 1), x + 4, y + cellH - 11, { color: PAL.ink4 });
    } else if (R.mode === 'ord') {
      const lines = delaOrd(L(OBJ[it.id]), cw - 6);
      lines.slice(0, 2).forEach((ln, k) => text(c, ln, x + cw / 2, y + (lines.length > 1 ? 5 : 10) + k * 10, { align: 'c', color: done ? PAL.ink4 : PAL.ink1 }));
    } else {
      const sz = sprSize(it.id, 2);
      spr(c, it.id, x + Math.round((cw - sz.w) / 2), y + Math.round((cellH - 1 - sz.h) / 2), { scale: 2, sil: R.mode === 'skugga' && !done ? PAL.ink2 : null, alpha: done ? 0.35 : 1 });
    }
    if (done) icon(c, 'check', x + cw - 16, y + cellH - 17);
    hit(x, y, cw, cellH, () => { if (it.found) return; if (R.mode === 'gata') { R.sel = it; play('klick', 0.5); return; } say1(L(OBJ[it.id])); }, { quiet: true });
  });
  // fynden i luften: en båge från rummet till rutan, i listans storlek
  for (const it of R.items) {
    if (!it.found || !it.cell) continue;
    const f = G.t - it.ft; if (f < 0.15 || f >= FLY) continue;
    const u = (f - 0.15) / (FLY - 0.15), e = u * u * (3 - 2 * u), a = toScreen(it.x + it.w / 2, it.y + it.h / 2 - 4);
    const px = a.x + (it.cell.x - a.x) * e, py = a.y + (it.cell.y - a.y) * e - Math.sin(u * Math.PI) * 30;
    glow(c, px, py, 16, PAL.lamp, 0.9);
    spr(c, it.id, px, py, { scale: u < 0.3 && R.z < 2 ? 1 : 2, center: true });
  }

  // ---- knapparna: ledtråd, zoom, nattlampa ----
  const bw = Math.floor((V.cw - 8 - 6) / 3);
  button(c, V.cx + 4, btnY, bw, btnH, `${S.hints}`, useHint, { kind: S.hints > 0 ? 'brass' : 'paper', icon: 'hint', dot: R.offered && S.hints > 0 && !R.over });
  button(c, V.cx + 4 + bw + 3, btnY, bw, btnH, `×${Math.round(R.zt / Lay.zb)}`, zoomStep, { kind: 'teal', icon: R.zt >= Lay.zb * 3 ? 'zoom_out' : 'zoom_in' });
  if (S.lamps > 0 && !R.lampUsed) button(c, V.cx + 4 + 2 * (bw + 3), btnY, bw, btnH, `+30 (${S.lamps})`, useLamp, { kind: 'red', icon: 'lamp' });
  else button(c, V.cx + 4 + 2 * (bw + 3), btnY, bw, btnH, L(['Pause', 'Paus']), () => G.show('pause'), { kind: 'wood', icon: 'pause' });

  if (R.guide >= 0) drawGuide(c);
}

// ---------- guiden (första rummet, och «Så spelar du» i inställningarna) ----------
// Grundregel 1c: ett steg som pekar på något går vidare först när spelaren gör det (hittar saken, zoomar, tar en
// ledtråd). Bara steg som enbart förklarar (listan, klockan) har «Nästa». Rummet är öppet i steg 1 och 2.
const GUIDE = [
  ['list', ['Find these', 'Hitta de här'], ['Eight things are hidden in the room. The list at the bottom shows what to look for.', 'Åtta saker är gömda i rummet. Listan längst ned visar vad du letar efter.']],
  ['room', ['Tap to find', 'Tryck för att hitta'], ['Find this one: {0}. Tap it in the room!', 'Leta upp den här: {0}. Tryck på den i rummet!']],
  ['zoom', ['Zoom in', 'Zooma in'], ['Tap the zoom button, or pinch with two fingers, to look closer.', 'Tryck på zoomknappen, eller nyp med två fingrar, för att titta närmare.']],
  ['hint', ['Stuck?', 'Fastnat?'], ['Tap the magnifier. It points out one thing. You get new hints every day.', 'Tryck på förstoringsglaset. Det pekar ut en sak. Du får nya ledtrådar varje dag.']],
  ['time', ['Beat the clock', 'Hinn före klockan'], ['Find all eight before time runs out. A wrong tap costs 5 seconds. Faster means more stars and keys.', 'Hitta alla åtta innan tiden tar slut. Ett fel tryck kostar 5 sekunder. Snabbare ger fler stjärnor och nycklar.']],
];
export const GUIDE_STEPS = GUIDE.length;
function gotoStep(id) { if (!R || R.guide < 0) return; const k = GUIDE.findIndex((g) => g[0] === id); if (k > R.guide) R.guide = k; }
function guideDone() { if (!R) return; R.guide = -1; R.guideIt = null; G.st8('intro_klar'); S.seen.guide = 1; persist(); }
function drawGuide(c) {
  const step = GUIDE[R.guide], { vx, vy, vw, vh, listY, listH, btnY, btnH, hudY, hudH } = Lay;
  if (R.gseen !== R.guide) { R.gseen = R.guide; G.st8(`guide_steg_${R.guide + 1}`); }
  const bw = Math.floor((V.cw - 8 - 6) / 3);
  // steg 2 pekar på den största saken som inte är hittad
  if (step[0] === 'room' && (!R.guideIt || R.guideIt.found)) R.guideIt = R.items.filter((x) => !x.found).sort((a, b) => b.w * b.h - a.w * a.h)[0] || null;
  let T;
  if (step[0] === 'room' && R.guideIt) { const it = R.guideIt, a = toScreen(it.x, it.y), b = toScreen(it.x + it.w, it.y + it.h), pad = 6; T = [Math.max(vx, a.x - pad), Math.max(vy, a.y - pad), Math.min(vx + vw, b.x + pad) - Math.max(vx, a.x - pad), Math.min(vy + vh, b.y + pad) - Math.max(vy, a.y - pad)]; }
  else T = { list: [V.cx + 2, listY - 2, V.cw - 4, listH + 2], room: [vx, vy, vw, vh],
    zoom: [V.cx + 4 + bw + 3, btnY - 2, bw, btnH + 2], hint: [V.cx + 4, btnY - 2, bw, btnH + 2], time: [V.cx + V.cw - 70, hudY, 66, hudH] }[step[0]];
  // mörkt överallt utom målet (i steg 1 och 2 syns rummet också, eftersom det går att leta där)
  const sh = 'rgba(18,10,8,0.7)', open = step[0] === 'list' || step[0] === 'room';
  if (open && step[0] === 'list') { rect(c, 0, 0, V.W, vy - 2, sh); rect(c, 0, vy + vh + 2, V.W, T[1] - vy - vh - 4, sh); rect(c, 0, T[1] + T[3] + 2, V.W, V.H, sh); rect(c, 0, vy - 2, vx - 2, vh + 4, sh); rect(c, vx + vw + 2, vy - 2, V.W, vh + 4, sh); rect(c, 0, T[1] - 2, T[0] - 2, T[3] + 4, sh); rect(c, T[0] + T[2] + 2, T[1] - 2, V.W, T[3] + 4, sh); }
  else { rect(c, 0, 0, V.W, T[1] - 2, sh); rect(c, 0, T[1] + T[3] + 2, V.W, V.H, sh); rect(c, 0, T[1] - 2, T[0] - 2, T[3] + 4, sh); rect(c, T[0] + T[2] + 2, T[1] - 2, V.W, T[3] + 4, sh); }
  const pulse = Math.floor(G.t * 3) % 2 ? PAL.br0 : PAL.re1;
  rect(c, T[0] - 2, T[1] - 2, T[2] + 4, 2, pulse); rect(c, T[0] - 2, T[1] + T[3], T[2] + 4, 2, pulse); rect(c, T[0] - 2, T[1], 2, T[3], pulse); rect(c, T[0] + T[2], T[1], 2, T[3], pulse);
  block();
  hit(0, 0, V.W, V.H, null, { quiet: true });
  // det spelaren ska göra är det enda som går att trycka på
  if (open) hit(vx, vy, vw, vh, (tp) => tapRoom(tp), { quiet: true });
  if (step[0] === 'zoom') hit(T[0], T[1], T[2], T[3], () => zoomStep());
  if (step[0] === 'hint') hit(T[0], T[1], T[2], T[3], () => useHint());
  const needsNext = step[0] === 'list' || step[0] === 'time';
  // rutan med texten: ovanför eller under målet
  const msg = step[0] === 'room' ? L(step[2], R.guideIt ? L(OBJ[R.guideIt.id]) : '') : L(step[2]);
  const w = Math.min(V.cw - 16, 210), lines = wrap(msg, w - 16), h = 26 + lines.length * LINE + 24;
  const mid = T[1] + T[3] / 2, above = mid > V.H / 2;
  let y = above ? Math.max(V.top + 4, T[1] - h - 10) : Math.min(V.H - V.bot - h - 24, T[1] + T[3] + 10);
  if (step[0] === 'room') y = mid > vy + vh / 2 ? Math.max(vy + 4, T[1] - h - 12) : Math.min(vy + vh - h - 4, T[1] + T[3] + 12);
  const x = Math.round((V.W - w) / 2);
  panel(c, x, y, w, h, 'paper', false);
  G.skydd.push({ x, y, w, h }, { x: T[0], y: T[1], w: T[2], h: T[3] });   // meddelanden täcker varken rutan eller målet
  // pil mot målet
  { const ax = Math.round(Math.max(x + 10, Math.min(x + w - 10, T[0] + T[2] / 2))), b = Math.sin(G.t * 6) * 2, up = y > mid; if (!up) for (let i = 0; i < 5; i++) rect(c, ax - 4 + i, y + h + 1 + i + b, 9 - i * 2, 1, PAL.pa1); else for (let i = 0; i < 5; i++) rect(c, ax - 4 + i, y - 2 - i + b, 9 - i * 2, 1, PAL.pa1); }
  text(c, L(step[1]), x + w / 2, y + 6, { align: 'c', color: PAL.re2 });
  text(c, `${R.guide + 1}/${GUIDE.length}`, x + w - 6, y + 6, { align: 'r', color: PAL.ink4 });
  lines.forEach((ln, i) => text(c, ln, x + 8, y + 20 + i * LINE, { color: PAL.ink1 }));
  if (needsNext) button(c, x + w - 8 - 90, y + h - 23, 90, 19, R.guide < GUIDE.length - 1 ? L(['Next', 'Nästa']) : L(["Let's go!", 'Sätt igång!']), () => { if (R.guide < GUIDE.length - 1) R.guide++; else guideDone(); }, { kind: 'red' });
  // hoppa över: liten, i rutans hörn, så att den inte tävlar med det man ska göra
  const sw = Math.max(56, textW(L(['Skip guide', 'Hoppa över guiden'])) + 10);
  button(c, x + 8, y + h - 21, sw, 15, L(['Skip guide', 'Hoppa över guiden']), guideDone, { kind: 'paper', noDeco: true });
}
export function startGuide() { if (R) R.guide = 0; }
export const _scene = { tapRoom, toScreen, layout: () => Lay };
