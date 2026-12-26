// Dustmote Attic – start och huvudloop. Krokarna från scenen (rummet klart, tiden slut, ny dörr) delar ut belöningar,
// brev, erbjudanden, notisfrågan och betygsfrågan i tur och ordning.
import { cv, ctx, V, resize } from './gfx.js';
import { initInput, begin, end, anim } from './ui.js';
import { G, drawToast, say1 } from './app.js';
import { L } from './i18n.js';
import { S, isNew, persist, markDay, bumpStreak, owns, today, streakNow, roomsCleared, dailyRoom, modesCleared } from './state.js';
import { drawHome, drawModal, goHome, productName } from './screens.js';
import { startRoom, initSceneInput, updateScene, drawScene, current } from './scene.js';
import { unlock, music, ambience, miljo, play } from './sound.js';
import { startShop } from './shop.js';
import { startNotify, canAsk } from './notify.js';
import { happyMoment } from './rate.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { VERSION, STATS_APP } from './config.js';
import { JUL, julOpen } from './data.js';
import { gcLogin, gcScore, gcSynka, GC } from './gamecenter.js';

S.sessions = (S.sessions | 0) + 1; persist();
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); } catch { /* ingen statistik */ }
startaAppuppdatering();
const visaInfo = () => appinfo().then((i) => { G.appinfo = [i.app && `app ${i.app}`, i.vantar && `→ ${i.vantar}`].filter(Boolean).join(' '); }).catch(() => {});
visaInfo(); vidAppinfo(visaInfo);

G.invite = () => { const k = vanner.kod(); if (!k) { say1(L(['No connection to the server right now.', 'Ingen kontakt med servern just nu.']), 'bad'); return; } shareInvite(k); G.st8('bjud_in'); };
const streakReward = (st) => { if (st.milestone) { play('streak'); G.show('reward', { icon: 'streak', title: L(['{0} days of tidying!', '{0} dagar av städning!'], st.milestone), body: L(['The house is glad to see you.', 'Huset blir glatt av att se dig.']) }); } };

// ett rum är städat
G.onRoomDone = (d) => {
  markDay();
  if ((d.combo | 0) > (S.tot.combo | 0)) { S.tot.combo = d.combo | 0; persist(); }   // 1.3: bästa kombo (Game Center)
  const st = bumpStreak();
  if (d.daily) {
    const dr = dailyRoom(), prev = S.daily[dr.date];
    const best = prev?.done ? Math.min(prev.best, d.secs) : d.secs, record = !prev?.done || d.secs < prev.best;
    let dailyKeys = 0;
    if (!prev?.done) { dailyKeys = owns('husnyckel') ? 6 : 3; S.keys += dailyKeys; }
    S.daily[dr.date] = { done: true, best, stars: Math.max(prev?.stars | 0, d.stars), tries: (prev?.tries || 0) + 1 };
    persist();
    G.st8(prev?.done ? 'dagens_igen' : 'dagens_klar');
    if (d.secs > 0) gcScore(GC.lb.dagens, d.secs);   // 1.3: dagens topplista i Game Center (lägst tid vinner)
    if (record) vanner.rapportera({ dag: dr.date, stjarnor: S.daily[dr.date].stars, tips: best, ledtradar: d.hints, streak: streakNow(), rang: roomsCleared() });
    G.show('result', { ...d, n: dr.n, dailyKeys, t0: G.t });
  } else {
    G.st8(`rum_${d.room + 1}_${d.mode}_klar`);
    G.show('result', { ...d, t0: G.t });
    if (d.letter) G.show('letter', { i: d.room });
  }
  if (S.tot.rooms === 1) { G.st8('forsta_vinst'); if (canAsk()) G.show('notis'); }
  streakReward(st);
  if (d.stars === 3 || d.letter) happyMoment(d.letter ? 'brev' : 'tre', S.days.length);
  try { window.balans8?.niva(modesCleared()); } catch { /* ingen statistik */ }
  gcSynka();
};
// tiden tog slut. Nattlampan erbjuds första gången man förlorar på tid i nattläge
G.onTimeUp = (d) => {
  G.st8('tid_slut');
  if (d.mode === 'natt' && d.room >= 2 && !d.daily && S.lamps <= 0 && !S.seen.offerLampa
    && G.offer('nattlampa', L(['Night mode is hard! The Night Lamp gives +30 seconds in 10 rooms.', 'Nattläget är svårt! Nattlampan ger +30 sekunder i 10 rum.']))) {
    S.seen.offerLampa = 1; persist();
    G.st8('erbj_lampa');
  }
  G.show('timeup', d);
};
G.onDoor = (i) => { happyMoment('dorr', S.days.length); };
G.onScreen = () => {};
// ett nytt spelpass (minst 30 min i bakgrunden) får visa ett erbjudande igen
let borta = 0;
document.addEventListener('visibilitychange', () => { if (document.hidden) borta = Date.now(); else if (borta && Date.now() - borta > 18e5) G.erbjudit = false; });

// ---------- start ----------
let ready = false;
resize(); initInput(cv); initSceneInput(cv);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 200));
const firstTouch = () => { unlock(); if (ready) music(G.screen === 'room' ? (current()?.mode === 'natt' ? 'natt' : 'rum') : 'meny'); window.removeEventListener('pointerdown', firstTouch); };
window.addEventListener('pointerdown', firstTouch);

function boot() {
  ready = true;
  markDay();
  startShop((k) => { if (k) G.show('reward', { icon: 'check', title: productName(k), body: L(['Thank you! Your purchase is ready.', 'Tack! Ditt köp är klart.']) }); });
  startNotify((djup) => { if (G.screen !== 'room' && djup === 'dagens') G.show('dagens'); });
  ambience('amb_hus'); music('meny'); miljo('hus');
  // 1.3: Game Center – tyst inloggning, spelet väntar aldrig. Samlingar, luckan och inredningen fångas av intervallet
  gcLogin().then(() => gcSynka()).catch(() => {});
  setInterval(gcSynka, 20000);
  // första starten går rakt in i farstun med guiden (ingen inloggning, inga frågor)
  if (isNew && !S.seen.first) { S.seen.first = 1; persist(); G.st8('intro_start'); startRoom(0, 'dag', { guide: true }); }
  // djuplänk dustmote://v/<kod> lägger till en kompis
  try {
    const App = window.Capacitor?.Plugins?.App;
    // p3: dustmote://julvinden (App Store-händelsen) öppnar säsongsrummet direkt, om spelaren står i huset
    const jul = (u) => { if (!/julvinden/i.test(u || '') || !julOpen() || G.screen !== 'home' || G.modal || G.queue.length) return false; G.st8('jul_lank'); startRoom(JUL, 'dag'); return true; };
    App?.getLaunchUrl?.().then((r) => jul(r?.url)).catch(() => {});
    App?.addListener?.('appUrlOpen', async (e) => { if (jul(e?.url)) return; const k = vanner.kodUrLank?.(e?.url || ''); if (!k) return; const res = await vanner.laggTill(k); if (res?.ok) { say1(L(['Friend added!', 'Kompis tillagd!'])); G.show('friends'); } });
  } catch { /* ok */ }
}
boot();

let last = performance.now();
// a3: rutor fälls ner (ui.anim) och byten mellan huset och rummet tonar in på 0,3 s
let lastScreen = G.screen, scrT = -9, lastModal = null;
// ?fart=4 snabbar upp tiden (bara för proven)
const FART = (() => { try { const f = Number(new URLSearchParams(location.search).get('fart')); return f > 0 && f <= 20 ? f : 1; } catch { return 1; } })();
function frame(now) {
  requestAnimationFrame(frame);   // först: ett fel i en bildruta får aldrig stanna spelet
  const dt = Math.min(0.05, (now - last) / 1000) * FART; last = now; G.t += dt;
  if (!document.hidden) window.balans8?.tick(dt);
  ctx.reset?.(); ctx.imageSmoothingEnabled = false;
  begin(); G.skydd = [];
  if (G.screen !== lastScreen) { lastScreen = G.screen; scrT = G.t; }
  if (G.modal !== lastModal) { lastModal = G.modal; anim.mT = G.t; }
  anim.t = G.t;
  if (G.screen === 'room') { updateScene(dt); drawScene(ctx); } else drawHome(ctx);
  if (G.t - scrT < 0.3) { ctx.save(); ctx.globalAlpha = 0.85 * (1 - (G.t - scrT) / 0.3); ctx.fillStyle = '#120a08'; ctx.fillRect(0, 0, V.W, V.H); ctx.restore(); }
  if (G.modal) drawModal(ctx);
  drawToast(ctx);
  window.__overlay?.(ctx);   // bara App Store-bilderna (tools/storebilder.mjs) sätter den
  end();
}
requestAnimationFrame(frame);
// för proven (tools/*.mjs)
window.__dm = { G, S, V, current, startRoom, goHome, persist, today, get ready() { return ready; } };
