// Game Center i iPhone-appen (1.3, bonus 12): topplistor, prestationer och Game Center-rutan. Den nativa delen är den
// lokala pluginen app/plugins/dustmote-gamecenter (window.Capacitor.Plugins.GameCenter), samma som Frostline Angler.
// Topplistorna och prestationerna skapas i App Store Connect med app/tools/asc-gamecenter.mjs ur app/gamecenter.json –
// samma id:n som i GC och PRESTATIONER nedan.
//
//   gcLogin()               vid start, utan await: tyst inloggning. Apple visar själv sin banner; spelet väntar aldrig.
//   gcScore(board, value)   board = nyckel i GC.lb ('stjarnor') eller hela id:t ('dustmote.stjarnor')
//   gcAchieve(id, pct=100)  id = nyckel i GC.ach eller hela id:t; procent 0–100 (delvis klar går bra)
//   gcShow(kind)            'dashboard' | 'leaderboards' | 'achievements' | en topplista (nyckel eller id)
//   gcState()               { available, authenticated, name } just nu (synkront)
//   gcSynka()               skickar alla prestationers läge och topplistorna stjärnor och kombo (bara det som ändrats)
// Alla är no-ops på webben, när Game Center är avstängt, utloggat eller utan nät. De kastar aldrig, och varje anrop
// har en tidsgräns. Resultat och prestationer som kommer före inloggningen ligger i en liten kö och skickas efteråt
// (också om spelaren loggar in senare, i Inställningar).
import { S, totalStars, roomsCleared, lettersRead, modesCleared } from './state.js';
import { ROOMS, COLL, JUL } from './data.js';

const P_ = 'dustmote.';
export const GC = {
  // topplistor (vendorIdentifier i App Store Connect = id:t här)
  lb: {
    stjarnor: P_ + 'stjarnor', // stjärnor i hela huset (högst 180)
    dagens: P_ + 'dagens',     // dagens rum, snabbaste tiden i sekunder (återkommande, nollas varje dygn 00:00 UTC)
    kombo: P_ + 'kombo',       // bästa kombo någonsin
  },
  ach: {},
};
// prestationerna: id (utan prefix), mal() = 0–1. Samma id och poäng som app/gamecenter.json (achievements).
const harLage = (lage) => Object.keys(S.done).some((k) => k.endsWith('-' + lage) && (S.done[k] | 0) > 0 && !k.startsWith(JUL + '-'));
const dagensKlara = () => Object.values(S.daily || {}).filter((d) => d?.done).length;
const kvot = (a, b) => Math.max(0, Math.min(1, a / b));
export const PRESTATIONER = [
  { id: 'forsta', mal: () => kvot(roomsCleared(), 1) },
  { id: 'tre_rum', mal: () => kvot(roomsCleared(), 3) },
  { id: 'alla_rum', mal: () => kvot(roomsCleared(), ROOMS.length) },
  { id: 'tre_stjarnor', mal: () => (Object.values(S.done).some((v) => (v | 0) >= 3) ? 1 : 0) },
  { id: 'natt', mal: () => (harLage('natt') ? 1 : 0) },
  { id: 'gata', mal: () => (harLage('gata') ? 1 : 0) },
  { id: 'stjarnor_90', mal: () => kvot(totalStars(), 90) },
  { id: 'stjarnor_180', mal: () => kvot(totalStars(), ROOMS.length * 15) },
  { id: 'brev_12', mal: () => kvot(lettersRead(), ROOMS.length) },
  { id: 'lucka', mal: () => (S.hatch ? 1 : 0) },
  { id: 'samling', mal: () => kvot(Object.keys(S.coll || {}).length, 1) },
  { id: 'samlingar', mal: () => kvot(Object.keys(S.coll || {}).length, COLL.length) },
  { id: 'kombo_5', mal: () => kvot(S.tot.combo | 0, 5) },
  { id: 'svit_7', mal: () => kvot(S.streak?.best | 0, 7) },
  { id: 'dagens_10', mal: () => kvot(dagensKlara(), 10) },
  { id: 'julvinden', mal: () => ((S.done[`${JUL}-dag`] | 0) > 0 ? 1 : 0) },
  { id: 'inred', mal: () => kvot(modesCleared(), 20) },
];
for (const p of PRESTATIONER) GC.ach[p.id] = P_ + p.id;
// topplistor där senaste värdet gäller i kön (ingen här), övriga: bästa värdet
const SENASTE = new Set();
// topplistor där lägst är bäst (tid)
const STIGANDE = new Set([GC.lb.dagens]);

const TID = { login: 8000, skicka: 6000, visa: 4000 };
const KEY = 'dustmote.gc';
const plug = () => {
  try {
    if (window.__gcTest) return window.__gcTest;   // låtsaspluginen i proven
    const C = window.Capacitor;
    return C?.isNativePlatform?.() ? C.Plugins?.GameCenter || null : null;
  } catch { return null; }
};
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* ok */ } };
// ett löfte med tidsgräns som aldrig avvisas
const med = (fn, ms, reserv) => new Promise((res) => {
  let klar = false;
  const t = setTimeout(() => { if (!klar) { klar = true; res(reserv); } }, ms);
  try {
    Promise.resolve(fn()).then((v) => { if (!klar) { klar = true; clearTimeout(t); res(v); } },
      () => { if (!klar) { klar = true; clearTimeout(t); res(reserv); } });
  } catch { klar = true; clearTimeout(t); res(reserv); }
});
const lbId = (b) => (typeof b === 'string' ? GC.lb[b] || b : '');
const achId = (a) => (typeof a === 'string' ? GC.ach[a] || a : '');

let inne = false, namn = '', loginLofte = null, lyssnar = false;
const ko = { lb: new Map(), ach: new Map() };   // id → värde/procent som väntar på inloggning

function lage(s) {
  inne = !!s?.authenticated;
  namn = inne ? String(s.displayName || '') : '';
  if (inne) toma().catch(() => {});
}

export function gcState() { return { available: !!plug(), authenticated: inne, name: namn }; }

export function gcLogin() {
  const P = plug();
  if (!P?.login) return Promise.resolve({ available: false, authenticated: false });
  if (!lyssnar && P.addListener) {
    lyssnar = true;
    try { Promise.resolve(P.addListener('authChanged', (s) => lage(s))).catch(() => {}); } catch { /* ok */ }
  }
  if (!loginLofte) {
    loginLofte = med(() => P.login(), TID.login, null).then((s) => {
      if (!s) { loginLofte = null; return { available: true, authenticated: false, error: 'timeout' }; }  // försök igen nästa gång
      lage(s);
      return s;
    });
  }
  return loginLofte;
}

// kön: skicka allt som väntar när spelaren är inloggad
let tommer = false;
async function toma() {
  const P = plug();
  if (tommer || !P || !inne) return;
  tommer = true;
  try {
    for (const [id, v] of [...ko.lb]) {
      ko.lb.delete(id);
      const r = await med(() => P.submitScore({ leaderboardId: id, value: v }), TID.skicka, null);
      if (!r?.ok) { lagg(ko.lb, id, v, SENASTE.has(id)); break; }   // nät borta: försök vid nästa tillfälle
    }
    for (const [id, p] of [...ko.ach]) {
      ko.ach.delete(id);
      if (!(await skickaAch(P, id, p))) { lagg(ko.ach, id, p, false); break; }
    }
  } finally { tommer = false; }
}
function lagg(m, id, v, senaste) {
  if (m.size >= 40 && !m.has(id)) return;   // liten kö, aldrig obegränsad
  m.set(id, senaste || !m.has(id) ? v : STIGANDE.has(id) ? Math.min(m.get(id), v) : Math.max(m.get(id), v));
}

export async function gcScore(board, value) {
  try {
    const P = plug(), id = lbId(board), v = Math.round(Number(value));
    if (!P?.submitScore || !id || !Number.isFinite(v) || v < 0) return false;
    if (!inne) { lagg(ko.lb, id, v, SENASTE.has(id)); return false; }
    const r = await med(() => P.submitScore({ leaderboardId: id, value: v }), TID.skicka, null);
    if (r?.ok) return true;
    lagg(ko.lb, id, v, SENASTE.has(id));
    return false;
  } catch { return false; }
}

// prestationer som redan är skickade (per Game Center-spelare), så att 100 % inte skickas om och om igen
async function skickaAch(P, id, p) {
  const s = read(), nyckel = (namn || '?').toLowerCase();
  const sant = s.ach?.[nyckel]?.[id] || 0;
  if (p <= sant) return true;
  const r = await med(() => P.reportAchievement({ achievementId: id, percent: p }), TID.skicka, null);
  if (!r?.ok) return false;
  const n = read();
  n.ach ||= {}; n.ach[nyckel] ||= {}; n.ach[nyckel][id] = Math.max(p, n.ach[nyckel][id] || 0);
  write(n);
  return true;
}

export async function gcAchieve(ach, percent = 100) {
  try {
    const P = plug(), id = achId(ach), p = Math.max(0, Math.min(100, Number(percent)));
    if (!P?.reportAchievement || !id || !Number.isFinite(p)) return false;
    if (!inne) { lagg(ko.ach, id, p, false); return false; }
    if (await skickaAch(P, id, p)) return true;
    lagg(ko.ach, id, p, false);
    return false;
  } catch { return false; }
}

export async function gcShow(kind = 'dashboard') {
  try {
    const P = plug();
    if (!P?.show) return false;
    if (!inne) await med(() => gcLogin(), 2500, null);   // visar Apples inloggningsruta om spelaren inte är inloggad
    const arg = ['dashboard', 'leaderboards', 'achievements'].includes(kind) ? { kind } : { kind: 'leaderboards', leaderboardId: lbId(kind) };
    const r = await med(() => P.show(arg), TID.visa, null);
    return !!r?.shown;
  } catch { return false; }
}

// hela läget på en gång: prestationer (procent, bara när det växt) och topplistorna stjärnor och kombo
const skickat = {};
export function gcSynka() {
  try {
    for (const p of PRESTATIONER) {
      const pct = Math.floor(p.mal() * 100);
      if (pct > 0 && (skickat[p.id] | 0) < pct) { skickat[p.id] = pct; gcAchieve(GC.ach[p.id], pct); }
    }
    for (const [b, v] of [[GC.lb.stjarnor, totalStars()], [GC.lb.kombo, S.tot.combo | 0]]) if (v > 0 && skickat[b] !== v) { skickat[b] = v; gcScore(b, v); }
  } catch { /* Game Center får aldrig stoppa spelet */ }
}
