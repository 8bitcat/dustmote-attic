// Sparläget (kitebell.save) och köpen (kitebell.kop, för sig så att inget i spelet kan ta bort ett köp).
import { PARTS, LOOKS, GIFTS, QUESTS, NICK_A, NICK_B, FLOOR_H, PX_PER_M } from './data.js';
import { rng, hashStr } from './world.js';

const KEY = 'kitebell.save', KOP_KEY = 'kitebell.kop';
const fresh = () => ({
  v: 1, feathers: 0, rung: -1, parts: { glid: 0, dubbel: 0, magnet: 0 }, look: 'lapp', looks: { lapp: 1 },
  best: 0, gift: { i: 0, last: '' }, streak: { n: 0, last: '', best: 0, freeze: '' }, daily: {}, quests: { d: '', list: [] },
  days: [], nick: '', seen: {}, sessions: 0, fallsAt: {}, falls: 0, tot: { bells: 0, feathers: 0, glide: 0 }, t0: Date.now(),
});
function read() {
  try { const f = fresh(), s = { ...f, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; s.parts = { ...f.parts, ...s.parts }; s.tot = { ...f.tot, ...s.tot }; return s; } catch { return fresh(); }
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
export const meters = (y) => Math.max(0, Math.floor(y / PX_PER_M));

// ---------- tornet ----------
export const checkpoint = () => S.rung + 1;                 // våningsindex man börjar på (golvet ovanför senaste klockan)
export const floorsWoken = () => S.rung + 1;
export const bestM = () => Math.max(S.best, meters(checkpoint() * FLOOR_H));

// ---------- draken ----------
export const kite = () => ({ glide: S.parts.glid, dubbel: S.parts.dubbel, magnet: S.parts.magnet, silk: !!kop.own.silke });
export const partCost = (id) => { const p = PARTS.find((x) => x.id === id), lv = S.parts[id] | 0; return lv < p.cost.length ? p.cost[lv] : null; };
export function buyPart(id) { const c = partCost(id); if (c == null || S.feathers < c) return false; S.feathers -= c; S.parts[id]++; persist(); return true; }
// den billigaste delen som inte är full (dag 7-gåvan och mysterielådan ger en nivå av den)
export function cheapestPart() { let best = null; for (const p of PARTS) { const c = partCost(p.id); if (c != null && (!best || c < best.c)) best = { id: p.id, c }; } return best?.id || null; }
export const hasLook = (k) => !!S.looks[k] || (k === 'regnbage' && !!kop.own.silke);
export const lookOf = () => LOOKS[hasLook(S.look) ? S.look : 'lapp'];
export const featherMul = () => (kop.own.nyckel ? 2 : 1);

// ---------- sviten (dagar i rad med minst en ringd klocka eller dagens torn). Förlåtande: ett frysskydd i veckan ----------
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
  const g = GIFTS[S.gift.i % 7], day = (S.gift.i % 7) + 1, out = { day, f: 0 };
  // sviten ger 10 % mer per dag i rad, högst dubbelt
  const mul = 1 + Math.min(1, Math.max(0, streakNow() - 1) * 0.1);
  if (g.f) out.f += Math.round(g.f * mul);
  if (g.box) { const r = rng(hashStr('box' + today()))(); if (r < 0.3 && cheapestPart()) { out.part = cheapestPart(); S.parts[out.part]++; } else out.f += 60 + Math.round(r * 120); }
  if (g.part) { const p = cheapestPart(); if (p) { out.part = p; S.parts[p]++; } else out.f += 300; if (!S.looks.sol) { S.looks.sol = 1; out.look = 'sol'; } }
  S.feathers += out.f;
  S.gift.i++; S.gift.last = today();
  persist();
  return out;
}

// ---------- invånarnas uppdrag: tre om dagen, samma för alla samma dag ----------
export function quests() {
  const t = today();
  if (S.quests.d !== t) {
    const r = rng(hashStr('uppdrag-' + t)), pool = QUESTS.slice(), list = [], keys = new Set();
    while (list.length < 3 && pool.length) {
      const q = pool.splice(Math.floor(r() * pool.length), 1)[0], k = q.key || q.id;
      if (keys.has(k)) continue;
      keys.add(k); list.push({ id: q.id, have: 0, taken: false });
    }
    S.quests = { d: t, list }; persist();
  }
  return S.quests.list.map((q) => ({ ...QUESTS.find((x) => x.id === q.id), ...q }));
}
// räkna upp ett uppdrag: kind = 'klockor' | 'fjadrar' | 'glid' | 'vind' | 'dagens' | 'hojd' (hojd: sätt i stället för att lägga till)
export function questAdd(kind, n = 1) {
  quests();
  let done = null;
  for (const q of S.quests.list) {
    const Q = QUESTS.find((x) => x.id === q.id), k = Q.key || Q.id;
    if (k !== kind) continue;
    const before = q.have;
    q.have = kind === 'hojd' ? Math.max(q.have, n) : q.have + n;
    if (before < Q.n && q.have >= Q.n) done = Q;
  }
  persist();
  return done;
}
export function takeQuest(id) {
  const q = S.quests.list.find((x) => x.id === id), Q = QUESTS.find((x) => x.id === id);
  if (!q || q.taken || q.have < Q.n) return 0;
  q.taken = true; S.feathers += Q.f; persist();
  return Q.f;
}
export const questReady = () => quests().some((q) => !q.taken && q.have >= q.n);

// ---------- smeknamn ----------
export function nick() { if (!S.nick) rollNick(); return S.nick; }
export function rollNick() { S.nick = NICK_A[Math.floor(Math.random() * NICK_A.length)] + ' ' + NICK_B[Math.floor(Math.random() * NICK_B.length)]; persist(); return S.nick; }

// ---------- köpen ----------
// usd = reservpriset som visas tills StoreKit har svarat (StoreKit visar spelarens egen valuta)
export const PRODUCTS = {
  nyckel: { once: true, usd: '$3.99', icon: 'key' },
  silke: { once: true, usd: '$1.99', icon: 'kite' },
  fjaderkorg: { once: false, usd: '$1.49', icon: 'basket' },
};
export const ORDER = ['nyckel', 'silke', 'fjaderkorg'];
function readKop() { try { const k = JSON.parse(localStorage.getItem(KOP_KEY) || '{}'); return { own: k.own || {}, tx: k.tx || [] }; } catch { return { own: {}, tx: [] }; } }
export const kop = readKop();
export function persistKop() { try { localStorage.setItem(KOP_KEY, JSON.stringify(kop)); } catch { /* ok */ } }
let unlockAll = false;
try { unlockAll = !window.Capacitor?.isNativePlatform?.() && new URLSearchParams(location.search).has('allt'); } catch { /* ok */ }
if (unlockAll) { kop.own.nyckel = true; kop.own.silke = true; }
export const owns = (k) => !!kop.own[k];
export function grantProduct(k) {
  const p = PRODUCTS[k];
  if (!p) return false;
  if (p.once && kop.own[k]) return false;
  if (p.once) kop.own[k] = true;
  if (k === 'fjaderkorg') { S.feathers += 800; persist(); }
  if (k === 'silke') { S.look = 'regnbage'; persist(); }
  persistKop();
  return true;
}
export function revokeProduct(k) { if (kop.own[k]) { delete kop.own[k]; persistKop(); } }
