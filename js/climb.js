// Klättringen: kameran, tornet (väggar som vaknar när klockan ringer), avsatserna, farorna, Wren med draken,
// HUD:en och guiden på första våningen. Fysiken står i sim.js och tornet i world.js – här ritas och styrs det.
import { V, PAL, rect, spr, disc, glow, sky, wind, mix, rnd, icon } from './gfx.js';
import { text, textW } from './font.js';
import { hit, iconButton, button, pointer, onButton } from './ui.js';
import { G, say, moveBubble, drawBubble } from './app.js';
import { L } from './i18n.js';
import { play, music, ambience, loopOn, loopOff } from './sound.js';
import { PW, makeTower, ledgeX, crowPos, gearPos } from './world.js';
import { newWren, step, glideTime, magnetR, K } from './sim.js';
import { FLOOR_H, WORLDS, FOLK, HELLO, worldOf } from './data.js';
import { S, persist, kite, lookOf, featherMul, meters, checkpoint, questAdd, today } from './state.js';
import { dailyTower, starsFor } from './daily.js';

export const MAIN = makeTower('kitebell');
let R = null;                         // pågående klättring
export const current = () => R;
const FOLKS = ['ivy', 'cloud', 'clock', 'storm'];

// ---------- start ----------
export function startClimb(floor = checkpoint()) {
  R = newRun('main', MAIN, floor);
  G.go('climb');
  G.st8('klattra');
}
export function startDaily() {
  const d = dailyTower(today());
  R = newRun('daily', d.T, 0); R.day = d;
  G.go('climb');
  G.st8('dagens_start');
}
function newRun(mode, T, floor) {
  const W = newWren(T, floor, kite());
  const run = { mode, T, W, floor0: floor, cp: floor, cam: Math.max(-26, W.y - 60), t: 0, feathers: 0, bells: 0, deadT: null, parts: [], wake: null, flash: 0, shake: 0, press: false, glideOn: false, tut: null, fallsHere: 0, startY: W.y };
  setMusicFor(run, floor);
  ambience('amb_torn');
  if (mode === 'main' && !S.seen.tut && floor === 0) run.tut = 'hopp';
  return run;
}
function setMusicFor(run, floor) { music(worldOf(floor + 1).id === 'clock' || worldOf(floor + 1).id === 'storm' ? 'urverk' : 'klattra'); }

// ---------- input: ett tryck var som helst (utom på knappar) = hopp; hålla inne = glid ----------
let holding = false;
export function initClimbInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { if (G.screen !== 'climb' || G.modal || !R || R.deadT != null) return; const p = pos(e); if (onButton(p.x, p.y)) return; R.press = true; holding = true; });
  const up = () => { holding = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  window.addEventListener('keydown', (e) => { if (e.repeat || e.code !== 'Space' || G.screen !== 'climb' || G.modal || !R) return; R.press = true; holding = true; e.preventDefault(); });
  window.addEventListener('keyup', (e) => { if (e.code === 'Space') holding = false; });
}

// ---------- uppdatering ----------
const H = 1 / 120;
export function updateClimb(dt) {
  if (!R || G.modal) { if (R) loopOff(); return; }
  R.t += dt;
  const W = R.W;
  if (R.deadT != null) {
    // Wren tumlar ned; sedan tillbaka vid klockan (eller resultatet i dagens torn)
    W.vy -= K.GRAV * dt; W.y += W.vy * dt; W.x += W.dir * 20 * dt;
    if (R.t - R.deadT > 1.3) afterFall();
    tickParts(dt);
    return;
  }
  let acc = dt, press = R.press; R.press = false;
  while (acc > 1e-6) {
    const h = Math.min(H, acc); acc -= h;
    const ev = step(W, { press, hold: holding }, h);
    press = false;
    for (const e of ev) onEvent(e);
    if (W.dead) break;
  }
  if (W.gliding) { loopOn('amb_glid', 0.45); R.glideAcc = (R.glideAcc || 0) + dt; if (R.glideAcc >= 1) { R.glideAcc -= 1; questAdd('glid', 1); S.tot.glide++; } } else loopOff();
  // kameran följer Wren mjukt, lite nedanför mitten
  const target = Math.max(-26, W.y - (V.H - V.top - V.bot) * 0.36);
  R.cam += (target - R.cam) * Math.min(1, dt * (W.y > R.cam ? 5 : 3));
  R.shake = Math.max(0, R.shake - dt * 3);
  R.flash = Math.max(0, R.flash - dt * 2);
  if (worldOf(Math.floor(W.y / FLOOR_H) + 1).id === 'storm' && rnd(Math.floor(R.t * 3)) > 0.985 && R.flash <= 0) R.flash = 1;
  tickParts(dt);
  tutorial();
  if (R.mode === 'main') S.best = Math.max(S.best, meters(W.best));
}
function onEvent(e) {
  const W = R.W;
  if (e.t === 'hopp') { play('hopp', 0.7, 0.95 + Math.random() * 0.1); puff(W.x, W.y, 4, PAL.cream2); if (R.tut === 'hopp') { R.tut = 'glid'; R.tutT = R.t; G.st8('tips_hopp'); } }
  else if (e.t === 'dubbelhopp') { play('dubbelhopp', 0.8); puff(W.x, W.y + 4, 6, lookOf().a); }
  else if (e.t === 'landa') { if (R.t - (R.lastLand || 0) > 0.15) play('landa', 0.4); R.lastLand = R.t; }
  else if (e.t === 'vind') { play('vind', 0.6); questAdd('vind', 1); }
  else if (e.t === 'fjader') {
    const n = featherMul(); R.feathers += n; S.feathers += n; S.tot.feathers += n; questAdd('fjadrar', n);
    play('fjader', 0.6, 0.95 + Math.min(0.3, (R.combo = (R.t - (R.lastF || 0) < 0.6 ? (R.combo || 0) + 1 : 0)) * 0.05)); R.lastF = R.t;
    R.parts.push({ x: e.x, y: e.y, vx: 0, vy: 30, life: 0.6, t: 0, kind: 'plus', txt: '+' + n });
    if (R.tut === 'fjader') R.tut = 'klocka';
    if (S.tot.feathers % 20 === 0) persist();
  } else if (e.t === 'klocka') onBell(e.floor);
  else if (e.t === 'traff') {
    R.deadT = R.t; R.shake = 1; play(e.by === 'kra' ? 'kra' : e.by === 'kugge' ? 'kugge' : 'fel'); setTimeout(() => play('fall', 0.7), 150);
    W.vy = 180; loopOff();
    R.parts.push({ x: W.x, y: W.y + 16, vx: 0, vy: 20, life: 1, t: 0, kind: 'text', txt: e.by === 'kra' ? 'KRA!' : e.by === 'kugge' ? 'KLONK!' : 'AJ!' });
    persist();
  }
}
function onBell(k) {
  if (R.mode === 'daily') {
    R.bells++; play('klocka', 0.6); wakeFx(k);
    if (R.bells === 1) questAdd('klockor', 1);
    return;
  }
  R.cp = Math.max(R.cp, k + 1);
  if (k <= S.rung) return;   // redan väckt (man startade längre ned)
  S.rung = k; S.tot.bells++; R.bells++;
  const n = 10 * featherMul(); S.feathers += n; R.feathers += n;
  play('klocka'); setTimeout(() => play('vakna', 0.8), 500);
  wakeFx(k);
  persist();
  if (R.tut === 'klocka' || R.tut === 'fjader' || R.tut === 'glid') { R.tut = null; S.seen.tut = 1; persist(); G.st8('intro_klar'); }
  G.onBell?.(k, R);
}
function wakeFx(k) {
  R.wake = { floor: k, t0: R.t };
  const y = (k + 1) * FLOOR_H;
  for (let i = 0; i < 28; i++) R.parts.push({ x: PW / 2, y: y + 30, vx: (Math.random() - 0.5) * 160, vy: 40 + Math.random() * 120, life: 1.4, t: 0, kind: 'petal', col: [PAL.gold1, PAL.red1, PAL.cream0, PAL.grn1, '#9fc4e8'][i % 5] });
  const F = R.T.floor(k);
  if (F) { say(HELLO[F.folk.say], ox() + folkX(F), sy0(F.top) - 14, 2.8); R.bubbleFloor = k; }
  setMusicFor(R, k + 1);
}
function afterFall() {
  const W = R.W;
  if (R.mode === 'daily') {
    const m = meters(W.best - R.startY);
    const run = R; R = { ...R, deadT: null, over: true };
    G.onDailyOver?.({ m, stars: starsFor(m), n: run.day.n, bells: run.bells, feathers: run.feathers });
    return;
  }
  const f = Math.floor(W.best / FLOOR_H);
  S.falls++; S.fallsAt[f] = (S.fallsAt[f] || 0) + 1; persist();
  G.onFall?.(f, S.fallsAt[f]);
  const cp = R.cp;
  R.W = newWren(R.T, cp, kite()); R.deadT = null; R.cam = Math.max(-26, R.W.y - 60); R.startY = R.W.y;
  R.parts.push({ x: R.W.x, y: R.W.y + 30, vx: 0, vy: 10, life: 1.6, t: 0, kind: 'text', txt: L(['Back at bell {0}', 'Tillbaka vid klocka {0}'], cp) });
}

// ---------- partiklar (i världskoordinater) ----------
function puff(x, y, n, col) { for (let i = 0; i < n; i++) R.parts.push({ x, y, vx: (Math.random() - 0.5) * 50, vy: Math.random() * 20, life: 0.35, t: 0, kind: 'dot', col }); }
function tickParts(dt) { for (const p of R.parts) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.kind === 'petal') { p.vy -= 120 * dt; p.vx *= 0.98; } } R.parts = R.parts.filter((p) => p.t < p.life); }

// ---------- guiden på första våningen (pekar på det riktiga: hela skärmen, fjädern, klockan) ----------
function tutorial() {
  const W = R.W;
  if (!R.tut) return;
  if (R.tut === 'glid' && W.glideT > 0.35) { R.tut = 'fjader'; G.st8('tips_glid'); }
  if (R.tut === 'fjader' && W.y > FLOOR_H * 0.55) R.tut = 'klocka';
}
export function skipTutorial() { if (R) R.tut = null; S.seen.tut = 1; persist(); G.st8('intro_hoppa'); }

// ---------- ritning ----------
const ox = () => Math.round((V.W - PW) / 2);
const base = () => V.H - V.bot - 34;                       // skärmens y för kamerans nedre kant
const sy0 = (y) => Math.round(base() - (y - R.cam));        // världens y → skärmens y
const woke = (f) => (R.mode === 'main' ? f <= S.rung : (R.wake && f <= R.wake.floor) || false);

export function drawClimb(c) {
  if (!R) return;
  const t = G.t, W = R.W, X = ox(), shake = R.shake > 0 ? Math.round((Math.random() - 0.5) * 4 * R.shake) : 0;
  const midF = Math.max(0, Math.floor((R.cam + 200) / FLOOR_H)), wo = worldOf(midF + 1);
  // himlen (syns genom fönstren och vid sidorna)
  sky(c, 0, 0, V.W, V.H, wo.sky);
  wind(c, 0, 0, V.W, V.H, t, 0.25, PAL.cream0, R.cam * 0.2);
  c.save(); c.translate(shake, 0);
  // våningarna som syns
  const yTop = R.cam + (base() - 0) + 40, yBot = R.cam - 60;
  const f0 = Math.max(0, Math.floor(yBot / FLOOR_H)), f1 = Math.floor(yTop / FLOOR_H);
  const g0 = sy0(0);
  if (g0 < V.H) { rect(c, 0, g0, V.W, V.H - g0, PAL.grn2); rect(c, 0, g0, V.W, 3, PAL.grn1); for (let i = 0; i < 40; i++) rect(c, Math.floor(rnd(i * 5 + 3) * V.W), g0 + 8 + Math.floor(rnd(i * 7 + 1) * Math.max(1, V.H - g0 - 8)), 2, 1, PAL.grn3); }
  for (let f = f0; f <= f1; f++) drawWall(c, f, X);
  for (let f = f0; f <= f1; f++) drawFloor(c, f, X);
  drawWren(c, X);
  // partiklar
  for (const p of R.parts) {
    const px = X + p.x, py = sy0(p.y), a = 1 - p.t / p.life;
    if (p.kind === 'dot') rect(c, px, py, 1, 1, p.col);
    else if (p.kind === 'petal') rect(c, px, py, 2, 2, p.col);
    else if (p.kind === 'plus') text(c, p.txt, px, py, { align: 'c', color: PAL.gold1, outline: PAL.ink0 });
    else if (p.kind === 'text') { c.save(); c.globalAlpha = Math.min(1, a * 2); text(c, p.txt, Math.max(V.cx + 30, Math.min(V.cx + V.cw - 30, px)), py, { align: 'c', color: PAL.cream0, outline: PAL.ink0 }); c.restore(); }
  }
  c.restore();
  if (R.flash > 0.6) rect(c, 0, 0, V.W, V.H, `rgba(255,255,255,${(R.flash - 0.6) * 1.2})`);
  if (R.bubbleFloor != null) { const F = R.T.floor(R.bubbleFloor); if (F) moveBubble(X + folkX(F), sy0(F.top) - 14); }
  drawBubble(c);
  drawHud(c);
}

// invånaren står på klockavsatsen bredvid klockan (inte under den)
const folkX = (F) => (Math.abs(F.folk.x - PW / 2) < 26 ? F.folk.x + (F.folk.x < PW / 2 ? -40 : 40) : F.folk.x);
// bakväggen för våning f: stenblock och fönster; grå och sömnig tills dess klocka ringt, sedan varm och färgad
function drawWall(c, f, X) {
  const F = R.T.floor(f); if (!F) return;
  const yA = sy0(F.top), yB = sy0(F.y0), w = WORLDS[F.world];
  let awake = woke(f) ? 1 : 0;   // våning f vaknar när dess klocka (högst upp) ringer
  if (R.wake && R.wake.floor === f) awake = Math.min(1, (R.t - R.wake.t0) / 1.2);
  const stone = mix(mix(PAL.st5, PAL.ink2, 0.5), w.wall, awake), seam = mix(PAL.ink1, mix(w.wall, PAL.ink1, 0.35), awake);
  const top = Math.max(yA, -2), bot = Math.min(yB, V.H + 2);
  if (bot <= top) return;
  rect(c, X, top, PW, bot - top, stone);
  // förband
  for (let y = yB - 10, row = 0; y > yA; y -= 10, row++) {
    if (y < -10 || y > V.H + 10) continue;
    rect(c, X, y, PW, 1, seam);
    for (let x = (row % 2 ? 8 : 20); x < PW; x += 24) rect(c, X + x, y, 1, 10, seam);
  }
  // fönster (himlen syns igenom; sover = mörkblå)
  for (let i = 0; i < 3; i++) {
    const wy = yA + 70 + i * 140, wx = X + (i % 2 ? PW - 52 : 22);
    if (wy < -60 || wy > V.H + 10) continue;
    rect(c, wx - 1, wy - 1, 32, 46, PAL.ink0);
    rect(c, wx, wy + 6, 30, 38, awake > 0.5 ? mix(w.sky[0], w.sky[1], 0.4) : PAL.ink2);
    rect(c, wx + 4, wy + 2, 22, 4, awake > 0.5 ? mix(w.sky[0], w.sky[1], 0.4) : PAL.ink2); rect(c, wx + 8, wy, 14, 2, awake > 0.5 ? w.sky[0] : PAL.ink2);
    rect(c, wx + 14, wy, 2, 44, PAL.ink1); rect(c, wx, wy + 22, 30, 2, PAL.ink1);
    if (awake > 0.5) { rect(c, wx + 2, wy + 8, 3, 3, PAL.cream0); }
  }
  // världens dekor på väckta våningar: murgröna, blomkrukor, kugghjul i väggen, skiffer
  if (awake > 0.3) {
    for (let i = 0; i < 6; i++) {
      const dx = X + Math.floor(rnd(f * 31 + i) * (PW - 10)), dy = yA + 20 + Math.floor(rnd(f * 17 + i) * (FLOOR_H - 60));
      if (dy < -10 || dy > V.H) continue;
      if (F.world === 0) { for (let k = 0; k < 5; k++) spr(c, 'ivy', dx + (k % 2) * 3, dy + k * 4); }
      else if (F.world === 1) spr(c, 'pot', dx, dy);
      else if (F.world === 2) { const a = t0() * (i % 2 ? 1 : -1); disc(c, dx + 6, dy + 6, 7, PAL.gold3); disc(c, dx + 6, dy + 6, 5, PAL.gold2); rect(c, dx + 6 + Math.round(Math.cos(a) * 4), dy + 6 + Math.round(Math.sin(a) * 4), 2, 2, PAL.gold0); disc(c, dx + 6, dy + 6, 2, PAL.gold4); }
      else { rect(c, dx, dy, 14, 6, PAL.st5); rect(c, dx + 1, dy + 1, 12, 1, PAL.st4); }
    }
  }
  // våningsnumret på en mässingsplåt vid golvet
  const lab = String(f + 1), lw = textW(lab) + 8;
  if (yB - 26 > -12 && yB - 26 < V.H) { rect(c, X + 4, yB - 26, lw, 12, PAL.gold4); rect(c, X + 5, yB - 25, lw - 2, 10, awake ? PAL.gold1 : PAL.st4); text(c, lab, X + 4 + lw / 2, yB - 24, { align: 'c', color: PAL.ink1 }); }
}
const t0 = () => G.t;

function drawFloor(c, f, X) {
  const F = R.T.floor(f); if (!F) return;
  const t = R.W.t;
  // uppvindar
  for (const z of F.winds) {
    const zx = X + z.x, zy = sy0(z.y + z.h), zh = z.h;
    if (zy > V.H || zy + zh < 0) continue;
    c.save(); c.globalAlpha = 0.18; rect(c, zx, zy, z.w, zh, PAL.cream0); c.restore();
    for (let k = 0; k < 4; k++) {
      const py = zy + zh - ((G.t * 50 + k * zh / 4) % zh);
      const cx = zx + z.w / 2;
      for (let s = 0; s < 4; s++) { rect(c, cx - s - 1, py + s, 1, 1, PAL.cream0); rect(c, cx + s, py + s, 1, 1, PAL.cream0); }
    }
  }
  // avsatserna
  for (const l of F.ledges) {
    const lx = X + Math.round(ledgeX(l, t)), ly = sy0(l.y);
    if (ly < -20 || ly > V.H + 20) continue;
    if (l.base) drawBase(c, F, l, X, ly);
    else drawLedge(c, F, l, lx, ly);
  }
  // klockan hänger ovanför klockavsatsen (= golvet för våning f+1); här ritas klockan för våning f
  const by = sy0(F.top) - 34, bx = X + PW / 2;
  if (by > -40 && by < V.H + 10) {
    const rung = woke(f), swing = R.wake && R.wake.floor === f && R.t - R.wake.t0 < 2.4 ? 1 + (Math.floor((R.t - R.wake.t0) * 6) % 2) : 0;
    rect(c, bx - 24, by - 6, 48, 4, PAL.gold4); rect(c, bx - 24, by - 6, 48, 1, PAL.gold2);
    rect(c, bx - 1, by - 2, 2, 4, PAL.ink0);
    if (rung) glow(c, bx, by + 8, 22, PAL.lamp, 0.8);
    spr(c, 'bell', bx - 7, by + 1, { f: swing, swap: { Y: rung ? PAL.gold1 : PAL.st2, u: rung ? PAL.gold0 : PAL.st1, z: rung ? PAL.gold3 : PAL.st4 } });
    if (!rung && R.mode === 'main' && f === S.rung + 1 && Math.floor(G.t * 2) % 2) text(c, '!', bx + 10, by + 2, { color: PAL.red1, outline: PAL.ink0 });
  }
  // fjädrarna (magneten drar dem lite mot Wren)
  const mr = magnetR(R.W.kite), W = R.W;
  for (const fe of F.feathers) {
    if (W.got.has(F.f + ':' + fe.i)) continue;
    let fx = fe.x, fy = fe.y + Math.sin(G.t * 3 + fe.i) * 1.5;
    const d = Math.hypot(fx - W.x, fy - W.y - 5);
    if (mr && d < mr + 9) { const u = 1 - d / (mr + 9); fx += (W.x - fx) * u * 0.5; fy += (W.y + 5 - fy) * u * 0.5; }
    const sx = X + fx - 3, sy = sy0(fy) - 4;
    if (sy < -10 || sy > V.H) continue;
    spr(c, 'feather', sx, sy, { f: Math.floor(G.t * 2 + fe.i) % 6 === 0 ? 1 : 0 });
  }
  // kugghjul
  for (const g of F.gears) { const p = gearPos(g, t); drawGear(c, X + p.x, sy0(p.y), g.r, p.a); }
  // kråkor
  for (const cr of F.crows) { const p = crowPos(cr, t); const sx = X + p.x - 6, sy = sy0(p.y) - 5; if (sy > -12 && sy < V.H) spr(c, 'crow', sx, sy, { f: Math.floor(G.t * 6 + cr.ph) % 2, flip: p.dir < 0 }); }
  // invånaren på väckta våningar (står på golvet)
  if (woke(f)) { const sp = FOLK[FOLKS[F.world]].spr, fy = sy0(F.top) - 12; if (fy > -12 && fy < V.H) spr(c, sp, X + folkX(F) - 6, fy, { f: Math.floor(G.t * 1.5 + f) % 4 === 0 ? 1 : 0, flip: folkX(F) > PW / 2 }); }
}
function drawBase(c, F, l, X, ly) {
  const kind = F.kind, awake = F.f === 0 || woke(F.f - 1);
  rect(c, X - 30, ly, PW + 60, 10, PAL.ink0);
  rect(c, X - 30, ly + 1, PW + 60, 8, awake ? (kind === 'brass' ? PAL.gold3 : PAL.st4) : PAL.st5);
  rect(c, X - 30, ly + 1, PW + 60, 2, awake ? (kind === 'brass' ? PAL.gold1 : PAL.st2) : PAL.st4);
  for (let x = 6; x < PW; x += 16) rect(c, X + x, ly + 3, 1, 6, PAL.ink1);
}
function drawLedge(c, F, l, lx, ly) {
  const w = l.w, kind = F.kind;
  const C = { stone: [PAL.st2, PAL.st3, PAL.st4], cloud: [PAL.cream0, '#dfe9f3', '#b9cbe0'], brass: [PAL.gold1, PAL.gold2, PAL.gold3], slate: [PAL.st3, PAL.st4, PAL.st5] }[kind] || [PAL.st2, PAL.st3, PAL.st4];
  rect(c, lx - 1, ly - 1, w + 2, 9, PAL.ink0);
  rect(c, lx, ly, w, 7, C[1]); rect(c, lx, ly, w, 2, C[0]); rect(c, lx, ly + 6, w, 1, C[2]);
  if (kind === 'stone' || kind === 'slate') for (let x = 7; x < w - 2; x += 12) rect(c, lx + x, ly + 2, 1, 5, C[2]);
  if (kind === 'brass') for (let x = 3; x < w - 2; x += 10) { rect(c, lx + x, ly + 3, 2, 2, PAL.gold0); }
  if (kind === 'cloud') { disc(c, lx + 4, ly + 2, 4, C[0]); disc(c, lx + w - 4, ly + 2, 4, C[0]); disc(c, lx + w / 2, ly, 5, C[0]); }
  if (kind === 'stone' && F.world === 0 && w > 30) { spr(c, 'ivy', lx + 4, ly + 6); spr(c, 'ivy', lx + 6, ly + 10); }
  if (l.mv) { rect(c, lx + 4, ly - 30, 1, 30, PAL.ink3); rect(c, lx + w - 5, ly - 30, 1, 30, PAL.ink3); }
  if (l.spike) {
    const sx = lx + (l.spike[0] - l.x), sw = l.spike[1] - l.spike[0];
    for (let x = 0; x + 5 <= sw; x += 5) { for (let k = 0; k < 4; k++) rect(c, sx + x + k * 0.5 + (k > 1 ? 0 : 0), ly - 4 + k, 5 - k * 1, 1, k === 0 ? PAL.cream0 : PAL.st1); rect(c, sx + x + 2, ly - 5, 1, 1, PAL.ink0); }
    rect(c, sx, ly - 1, sw, 1, PAL.ink1);
  }
}
// kugghjul: skiva + tänder som roterar
function drawGear(c, x, y, r, a) {
  if (y < -20 || y > V.H + 20) return;
  disc(c, x, y, r + 1, PAL.ink0);
  for (let i = 0; i < 8; i++) { const an = a + i * Math.PI / 4, tx = x + Math.cos(an) * (r + 1), ty = y + Math.sin(an) * (r + 1); rect(c, tx - 2, ty - 2, 4, 4, PAL.ink0); rect(c, tx - 1, ty - 1, 2, 2, PAL.gold2); }
  disc(c, x, y, r, PAL.gold2); disc(c, x, y, r - 2, PAL.gold1); disc(c, x, y, 3, PAL.gold4);
  rect(c, x + Math.round(Math.cos(a) * (r - 4)) - 1, y + Math.round(Math.sin(a) * (r - 4)) - 1, 2, 2, PAL.gold0);
}

function drawWren(c, X) {
  const W = R.W, look = lookOf(), swap = { X: look.a, O: look.b };
  const x = X + Math.round(W.x), y = sy0(W.y), flip = W.dir < 0;
  let f = W.ground ? Math.floor(G.t * 8) % 2 : W.gliding ? 3 : 2;
  if (R.deadT != null) f = 4;
  const open = !W.ground && R.deadT == null;
  if (open) {
    // draken öppen ovanför, linorna till händerna och svansen fladdrar bakom
    const kx = x - 6 - W.dir * 3, ky = y - 32 - (W.gliding ? 2 : 0);
    const tail = look.tail;
    for (let i = 0; i < 9; i++) rect(c, kx + 6 - W.dir * (i * 2 + 2), ky + 12 + i * 2 + Math.round(Math.sin(G.t * 10 + i) * 1.5), 2, 2, tail[i % tail.length]);
    c.strokeStyle = PAL.ink1; c.lineWidth = 1; c.beginPath(); c.moveTo(kx + 6.5, ky + 12); c.lineTo(x - 2.5, y - 10); c.moveTo(kx + 6.5, ky + 12); c.lineTo(x + 2.5, y - 10); c.stroke();
    spr(c, 'kite', kx, ky, { swap });
  } else if (R.deadT == null) spr(c, 'kitepack', x - 3 - W.dir * 5, y - 15, { swap });
  spr(c, 'wren', x - 6, y - 12, { f, flip });
  // glidkraften: en liten mätare ovanför när hon glider
  if (W.gliding || (!W.ground && W.stam < glideTime(W.kite) - 0.01)) {
    const fr = W.stam / glideTime(W.kite), bw = 18;
    rect(c, x - bw / 2 - 1, y + 3, bw + 2, 4, PAL.ink0); rect(c, x - bw / 2, y + 4, Math.round(bw * fr), 2, fr > 0.3 ? '#9fc4e8' : PAL.red1);
  }
}

const fmtM = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
function drawHud(c) {
  const W = R.W, y = V.top + 4, x = V.cx + 4, w = V.cw - 8;
  rect(c, x, y, w, 22, 'rgba(20,22,42,0.78)'); rect(c, x, y + 22, w, 1, PAL.gold3);
  const fl = Math.floor(W.y / FLOOR_H) + 1, m = R.mode === 'daily' ? meters(W.best - R.startY) : meters(W.y);
  if (R.mode === 'daily') text(c, L(["TODAY'S TOWER #{0}", 'DAGENS TORN #{0}'], R.day.n), x + 6, y + 3, { color: PAL.gold1 });
  else text(c, L(['FLOOR {0}', 'VÅNING {0}'], fl), x + 6, y + 3, { color: PAL.gold1 });
  text(c, fmtM(m) + ' m', x + 6, y + 12, { color: PAL.cream0 });
  icon(c, 'feather', x + w - 82, y + 3);
  text(c, String(R.mode === 'daily' ? R.feathers : S.feathers), x + w - 64, y + 8, { color: PAL.cream0 });
  iconButton(c, x + w - 24, y + 1, 'pause', () => G.show('pause'), { size: 20, kind: 'stone' });
  // guiden på första våningen
  if (R.tut && R.deadT == null) {
    const msg = { hopp: ['TAP to jump', 'TRYCK för att hoppa'], glid: ['HOLD while falling to glide with the kite', 'HÅLL INNE när du faller för att glida'], fjader: ['Feathers buy kite parts in the workshop', 'Fjädrar köper drakdelar i ateljén'], klocka: ['Ring the bell at the top of the floor!', 'Ring i klockan högst upp på våningen!'] }[R.tut];
    const by = V.H - V.bot - 52;
    rect(c, V.cx + 10, by, V.cw - 20, 30, 'rgba(244,236,214,0.94)'); rect(c, V.cx + 10, by, V.cw - 20, 1, PAL.gold2); rect(c, V.cx + 10, by + 29, V.cw - 20, 1, PAL.gold2);
    text(c, L(msg), V.W / 2, by + 5, { align: 'c', color: PAL.ink1 });
    if (R.tut === 'hopp' || R.tut === 'glid') { const p = Math.floor(G.t * 3) % 2; rect(c, V.W / 2 - 3, by - 14 + p * 2, 6, 8, PAL.cream0); rect(c, V.W / 2 - 2, by - 22 + p * 2, 4, 8, PAL.cream0); rect(c, V.W / 2 - 4, by - 14 + p * 2, 1, 6, PAL.ink1); }
    if (R.tut === 'klocka') { const bx = ox() + PW / 2, bys = sy0(FLOOR_H) - 44; if (bys > V.top + 30) text(c, 'v', bx, bys - 6 + Math.round(Math.sin(G.t * 6) * 2), { align: 'c', color: PAL.red1, outline: PAL.cream0, scale: 2 }); }
    button(c, V.cx + V.cw - 82, by + 16, 68, 12, L(['Skip guide', 'Hoppa över']), skipTutorial, { kind: 'cream', quiet: false });
  } else if (R.mode === 'main' && S.rung < 2 && W.ground && !R.tut) {
    text(c, L(['TAP = jump   HOLD = glide', 'TRYCK = hopp   HÅLL = glid']), V.W / 2, V.H - V.bot - 14, { align: 'c', color: PAL.ink1, outline: PAL.cream0 });
  }
}
export const _climb = { get R() { return R; } };
