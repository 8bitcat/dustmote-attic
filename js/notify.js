// Notiserna (grundreglerna: lokala påminnelser + push från vår egen server dustmote.8bitcat.io).
// - Lokalt, schemalagt när appen går i bakgrunden: dagens torn nästa dag vid den tid man brukar spela (texterna
//   roterar), en vänlig rad om sviten på kvällen (den nollas aldrig), och en sista efter 3 och 7 dagar. Högst 2 per dag,
//   aldrig 21–08, och ingenting efter 14 dagar utan appen.
// - Frågan ställs efter första städade rummet: först spelets egen ruta (screens.js «notis»), sedan Apples.
// - Pushkoden går till servern via vanner.reg({ token }) – servern skickar «Sara hittade allt i dagens rum på 0:41».
import { L, LANG } from './i18n.js';
import { S, streakNow, today, nick, roomsCleared, dailyRoom, nextLocked } from './state.js';
import { vanner } from './vanner.js';
import { ROOMS, OBJ } from './data.js';
import { compose } from './room.js';

const KEY = 'dustmote.notis';
const plugins = () => { try { return window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins || {} : {}; } catch { return {}; } };
const TESTN = (() => { try { return new URLSearchParams(location.search).has('testnotis'); } catch { return false; } })();
const LN = () => plugins().LocalNotifications || (TESTN ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null);
const PN = () => plugins().PushNotifications || null;
const DAY = 864e5;
const IDS = { knock: 501, streak: 502, back3: 503, back7: 504 };
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
function read() { try { return { asked: false, token: '', hour: 18, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { asked: false, token: '', hour: 18 }; } }
const N = read();
const persistN = () => { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch { /* ok */ } };

export const KNOCKS = [
  ['It creaks in the attic – the daily room is ready.', 'Det knakar på vinden – dagens rum är redo.'],
  ['Aunt Ottilia hid something new in the house today.', 'Faster Ottilia har gömt något nytt i huset i dag.'],
  ['The clocks in Kvistgården are ticking. Eight things are waiting to be found.', 'Klockorna på Kvistgården tickar. Åtta saker väntar på att bli hittade.'],
  ['A dusty corner needs you. Bring your lantern!', 'Ett dammigt hörn behöver dig. Ta med lyktan!'],
  ['A new gift is waiting on the hall table.', 'En ny gåva väntar på bordet i farstun.'],
  ['Your friends are searching today\'s room. Can you be faster?', 'Dina kompisar letar i dagens rum. Hinner du fortare?'],
];
function allowed(ms) { const d = new Date(ms); if (d.getHours() >= 21) { d.setDate(d.getDate() + 1); d.setHours(9, 0, 0, 0); } else if (d.getHours() < 8) d.setHours(9, 0, 0, 0); return d.getTime(); }
const at = (daysAhead, h, m = 0) => { const d = new Date(); d.setDate(d.getDate() + daysAhead); d.setHours(h, m, 0, 0); return d.getTime(); };

// alla notiser som borde ligga i kö just nu: [{ id, prio, t, body }]
export function plan(now = Date.now()) {
  const out = [], done = S.streak.last === today(), sn = streakNow(), h = Math.min(20, Math.max(9, N.hour | 0));
  const dayNo = Math.floor(now / DAY);
  if (sn >= 2) out.push({ id: IDS.streak, prio: 0, t: at(done ? 1 : 0, 19, 30), body: L(['You have tidied the house on {0} days. Another room is waiting when you feel like it.', 'Du har städat huset {0} dagar. Ett rum till väntar när du har lust.'], sn) });
  // varannan dag: dagens föremål (det första i morgondagens lista), annars en roterande text
  let knock = L(KNOCKS[(dayNo + 1) % KNOCKS.length]);
  if ((dayNo + 1) % 2 === 0) { try { const d = new Date(now + DAY), ds = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dr = dailyRoom(ds), it = compose(dr.room, dr.seed).items[0]; if (it) knock = L(["Today's object: the lost {0}. It is somewhere in {1}.", 'Dagens föremål: {0} som försvunnit. Det finns någonstans i {1}.'], L(OBJ[it.id]).toLowerCase(), L(ROOMS[dr.room].name)); } catch { /* ok */ } }
  out.push({ id: IDS.knock, prio: 1, t: at(1, h, 5), body: knock });
  const nl = nextLocked();
  out.push({ id: IDS.back3, prio: 2, t: at(3, h, 5), body: nl > 0 ? L(['It creaks behind the door to {0}. Someone has to look inside.', 'Det knakar bakom dörren till {0}. Någon måste titta in.'], L(ROOMS[nl].name)) : L(["Aunt Ottilia's house is gathering dust. Bring your lantern!", 'Faster Ottilias hus samlar damm. Ta med lyktan!']) });
  out.push({ id: IDS.back7, prio: 2, t: at(7, h, 5), body: L(['The clocks in Kvistgården have missed you all week.', 'Klockorna på Kvistgården har saknat dig hela veckan.']) });
  for (const n of out) { n.t = allowed(n.t); n.title = 'Dustmote Attic'; }
  const perDay = new Map(), keep = [];
  for (const n of out.sort((a, b) => a.prio - b.prio)) { const d = new Date(n.t).toDateString(), k = perDay.get(d) || 0; if (k < 2) { perDay.set(d, k + 1); keep.push(n); } }
  return keep.filter((n) => n.t > now && n.t < now + 14 * DAY).sort((a, b) => a.t - b.t);
}
async function granted() { const ln = LN(); if (!ln) return false; try { return (await ln.checkPermissions())?.display === 'granted'; } catch { return false; } }
async function clearLocal() { const ln = LN(); if (!ln?.cancel) return; try { await ln.cancel({ notifications: Object.values(IDS).map((id) => ({ id })) }); } catch { /* ok */ } }
async function schedule() {
  const ln = LN(); if (!ln?.schedule || N.on === false || !(await granted())) return;
  try {
    await clearLocal();
    const list = plan();
    if (list.length) await ln.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, extra: { djup: n.id === IDS.knock ? 'dagens' : 'huset' }, schedule: { at: new Date(n.t), allowWhileIdle: true } })) });
  } catch (e) { console.warn('notiser:', e?.message || e); }
}
// servern får veta att vi finns (och pushkoden om lov getts); anropas vid start och när appen kommer fram
export function tellServer() {
  try { vanner.reg({ namn: nick(), sprak: LANG, rang: roomsCleared(), streak: streakNow(), ...(N.token ? { token: N.on === false ? null : N.token } : {}) }); } catch { /* inget nät */ }
}
async function registerPush() {
  const pn = PN(); if (!pn) return;
  try { const p = await pn.checkPermissions(); if (p?.receive === 'prompt') await pn.requestPermissions(); if ((await pn.checkPermissions())?.receive === 'granted') await pn.register(); } catch { /* ok */ }
}
// Apples ruta, en gång (efter spelets egen ruta)
export async function askOnce() {
  const ln = LN(); if (N.asked) return;
  N.asked = true; persistN();
  if (!ln) return;
  try { if ((await ln.checkPermissions())?.display === 'prompt') { const r = await ln.requestPermissions(); st8(r?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } } catch { /* ok */ }
  registerPush();
}
export const canAsk = () => !N.asked && !!LN();
export function declineAsk() { N.asked = true; N.on = false; persistN(); st8('notis_nej'); }
export const notisOn = () => N.asked && N.on !== false;
export function setNotis(on) {
  N.on = !!on; persistN();
  if (on && !N.asked) askOnce(); else if (on) registerPush();
  if (!on) clearLocal();
  tellServer();
}
export function startNotify(onOpen) {
  const ln = LN(), pn = PN();
  N.hour = new Date().getHours(); persistN();
  if (ln?.addListener) ln.addListener('localNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.extra?.djup || 'huset'); });
  if (pn?.addListener) {
    pn.addListener('registration', (tok) => { if (tok?.value) { N.token = tok.value; persistN(); tellServer(); } });
    pn.addListener('pushNotificationActionPerformed', (a) => { st8('notis_oppnad'); onOpen?.(a?.notification?.data?.djup || 'dagens'); });
    if (N.asked && N.on !== false) registerPush();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) schedule(); else { clearLocal(); tellServer(); } });
  clearLocal(); tellServer();
}
export const _notis = { N, plan };
