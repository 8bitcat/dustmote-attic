// Sparläget (dustmote.save) och köpen (dustmote.kop, för sig så att inget i spelet kan ta bort ett köp).
import { ROOMS, MODES, GIFTS, NICK_A, NICK_B, DOOR, OBJ_IDS, COLL, COLL_PRIS, LUCKA_PRIS, DECOR } from './data.js';
import { rng, hash } from './gfx.js';

const KEY = 'dustmote.save', KOP_KEY = 'dustmote.kop';
const fresh = () => ({
  v: 1, keys: 0, hints: 3, lamps: 0, open: { 0: 1 }, done: {}, letters: {}, found: {},
  gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, daily: {},
  days: [], nick: '', seen: {}, coll: {}, sessions: 0, tot: { rooms: 0, objects: 0, wrong: 0, hintsUsed: 0, combo: 0 }, t0: Date.now(),
});
function read() {
  try { const f = fresh(), s = { ...f, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; s.tot = { ...f.tot, ...s.tot }; s.open = { 0: 1, ...s.open }; return s; } catch { return fresh(); }
}
export const S = read();
export const isNew = !localStorage.getItem(KEY);
export function persist() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ingen lagring */ } }

const pad = (n) => String(n).padStart(2, '0');
export const dateStr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let fake = null;
try { const q = new URLSearchParams(location.search).get('dag'); if (/^\d{4}-\d\d-\d\d$/.test(q || '')) fake = q; } catch { /* ok */ }
export const today = () => fake || dateStr();
export const addDays = (date, n) => { const d = new Date(date + 'T12:00:00'); d.setDate(d.getDate() + n); return dateStr(d); };
export function weekOf(date) { const d = new Date(date + 'T12:00:00'); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day + 3); const w1 = new Date(d.getFullYear(), 0, 4); return `${d.getFullYear()}-W${pad(1 + Math.round(((d - w1) / 864e5 - 3 + ((w1.getDay() + 6) % 7)) / 7))}`; }
export function markDay() { const t = today(); if (!S.days.includes(t)) { S.days.push(t); if (S.days.length > 400) S.days.shift(); persist(); } }

// ---------- rummen ----------
// S.done[`${rum}-${läge}`] = bästa antal stjärnor (1–3)
export const starsOf = (i, m) => S.done[`${i}-${m}`] | 0;
export const roomStars = (i) => MODES.reduce((s, m) => s + starsOf(i, m.id), 0);
export const modesDone = (i) => MODES.filter((m) => starsOf(i, m.id) > 0).length;
export const isOpen = (i) => !!S.open[i] || owns('husnyckel');
// ett läge är öppet när förra läget i samma rum är klart (dag är alltid öppet i ett öppet rum)
export const modeOpen = (i, mi) => isOpen(i) && (mi === 0 || starsOf(i, MODES[mi - 1].id) > 0);
export const nextLocked = () => { for (let i = 1; i < ROOMS.length; i++) if (!isOpen(i)) return i; return -1; };
export function unlockRoom(i) { if (isOpen(i)) return true; const c = DOOR(i); if (S.keys < c || nextLocked() !== i) return false; S.keys -= c; S.open[i] = 1; persist(); return true; }
export const totalStars = () => ROOMS.reduce((s, _, i) => s + roomStars(i), 0);
export const roomsCleared = () => ROOMS.filter((_, i) => starsOf(i, 'dag') > 0).length;
// nästa sak att göra (stora Leta-knappen): första öppna rummet utan dag, annars första öppna läget som inte är klart
export function nextPlay() {
  for (let i = 0; i < ROOMS.length; i++) if (isOpen(i) && !starsOf(i, 'dag')) return { room: i, mode: 'dag' };
  for (let i = 0; i < ROOMS.length; i++) for (let mi = 1; mi < MODES.length; mi++) if (modeOpen(i, mi) && !starsOf(i, MODES[mi].id)) return { room: i, mode: MODES[mi].id };
  let best = 0; for (let i = 0; i < ROOMS.length; i++) if (isOpen(i)) best = i;
  return { room: best, mode: 'dag' };
}
// ett rum klart: → { stars, keys, first, letter }
export function finishRoom(i, m, stars, bonus = 0) {
  const k = `${i}-${m}`, first = !S.done[k];
  S.done[k] = Math.max(S.done[k] | 0, stars);
  let keys = stars + (first ? 2 : 0);
  if (owns('husnyckel')) keys *= 2;
  keys += bonus;   // s1: kombonycklar (dubblas inte)
  S.keys += keys;
  let letter = false;
  if (m === 'dag' && !S.letters[i] && i < ROOMS.length) { S.letters[i] = 1; letter = true; }   // Julvinden har inget brev
  S.tot.rooms++;
  persist();
  return { stars, keys, first, letter, comboKeys: bonus };
}
// s2: samlingarna. collOf(id) = samlingen saken hör till, collReady() = hela men inte hämtade
export const collOf = (id) => COLL.find((g) => g.ids.includes(id));
export const collHave = (g) => g.ids.filter((id) => S.found[id]).length;
export const collReady = () => COLL.filter((g) => !S.coll[g.id] && collHave(g) === g.ids.length);
export function claimColl(g) {
  if (S.coll[g.id] || collHave(g) < g.ids.length) return false;
  S.coll[g.id] = 1; S.hints += COLL_PRIS.hints; S.keys += COLL_PRIS.keys; persist(); return true;
}
// s3: vindsluckan öppnas när alla tolv brev är lästa
export const lettersRead = () => ROOMS.filter((_, i) => S.letters[i]).length;
export const hatchReady = () => lettersRead() >= ROOMS.length && !S.hatch;
export function openHatch() { if (!hatchReady()) return false; S.hatch = 1; S.hints += LUCKA_PRIS.hints; S.keys += LUCKA_PRIS.keys; persist(); return true; }
// s6: inredningen. modesCleared = klarade läge-rum (utan Julvinden); decorVal = färgindex, -1 = gömd
export const modesCleared = () => ROOMS.reduce((n, _, i) => n + MODES.filter((m) => (S.done[`${i}-${m.id}`] | 0) > 0).length, 0);
export const decorOpen = () => DECOR.filter((d) => modesCleared() >= d.need);
export const decorVal = (d) => (S.decor && d.id in S.decor ? S.decor[d.id] : 0);
export function setDecor(d, v) { S.decor = { ...(S.decor || {}), [d.id]: v }; persist(); }
export function foundObj(id) { S.found[id] = (S.found[id] | 0) + 1; S.tot.objects++; }

// ---------- sviten (dagar i rad med minst ett klarat rum). Förlåtande: ett frysskydd i veckan ----------
export function streakNow() {
  const t = today(), s = S.streak;
  if (!s.last) return 0;
  if (s.last === t || s.last === addDays(t, -1)) return s.n;
  if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) return s.n;
  return 0;
}
export const playedToday = () => S.streak.last === today();
export function bumpStreak() {
  const t = today(), s = S.streak;
  if (s.last === t) return { n: s.n };
  let froze = false;
  if (s.last === addDays(t, -1)) s.n++;
  else if (s.last === addDays(t, -2) && s.freeze !== weekOf(t)) { s.n++; s.freeze = weekOf(t); froze = true; } else s.n = 1;
  s.last = t; s.best = Math.max(s.best, s.n); persist();
  return { n: s.n, froze, milestone: [3, 7, 14, 30, 50, 100].includes(s.n) ? s.n : 0 };
}

// ---------- dagens gåva: sju kort, ett per dag man kommer. En missad dag tar inte bort något ----------
export const giftReady = () => S.gift.last !== today();
export function takeGift() {
  if (!giftReady()) return null;
  const gft = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1, out = { day, k: 0, h: 0 };
  const mul = 1 + Math.min(1, Math.max(0, streakNow() - 1) * 0.1);   // sviten ger 10 % mer per dag i rad, högst dubbelt
  if (gft.k) out.k += Math.round(gft.k * mul);
  if (gft.h) out.h += gft.h;
  if (gft.box) { const v = rng(hash('box' + today()))(); if (v < 0.5) out.h += 2; else out.k += 3; }
  S.keys += out.k; S.hints += out.h;
  S.gift.i++; S.gift.last = today();
  persist();
  return out;
}

// ---------- dagens rum: samma rum, läge och lista för alla samma dag ----------
export const dayNo = (date) => Math.max(1, Math.round((new Date(date + 'T12:00:00') - new Date('2026-12-01T12:00:00')) / 864e5) + 1);
export function dailyRoom(date = today()) {
  const r0 = rng(hash('dagens-' + date));
  const room = Math.floor(r0() * ROOMS.length), mode = ['dag', 'skugga', 'ord', 'dag', 'natt', 'skugga', 'dag'][new Date(date + 'T12:00:00').getDay()];
  return { date, n: dayNo(date), room, mode, seed: 'dagens-' + date };
}

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }
export const objectsFound = () => OBJ_IDS.filter((id) => S.found[id]).length;

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  husnyckel: { once: true, usd: '$3.99', icon: 'key' },
  forstoring: { once: false, usd: '$2.49', icon: 'hint' },
  nattlampa: { once: false, usd: '$1.49', icon: 'lamp' },
};
export const ORDER = ['husnyckel', 'forstoring', 'nattlampa'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) kop.own.husnyckel = true;
export const owns = (k) => !!kop.own[k];
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'forstoring') { S.hints += 10; persist(); }
  if (k === 'nattlampa') { S.lamps += 10; persist(); }
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
