// Ljudet. Filerna i audio/sfx och audio/music görs av vår lokala AI (ACE-Step + Stable Audio, ai-ljud/dm_kedja.sh).
// Saknas en fil spelas en enkel syntton i stället, så att varje tryck alltid hörs. Musik och ljud slås av var för sig.
const KEY = 'dustmote.ljud';
const S = (() => { try { return { music: true, sfx: true, env: true, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { music: true, sfx: true, env: true }; } })();
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* ok */ } };
export const soundOn = () => S.sfx, musicOn = () => S.music, envOn = () => S.env;
// miljöljudet hörs när både «Ljud» och «Miljöljud» är på
const envHors = () => S.env && S.sfx;

let ac = null, master = null, musicGain = null, ambGain = null, glideGain = null, envGain = null;
const bufs = new Map(), missing = new Set();
const SFX = ['klick', 'oppna', 'stang', 'ding', 'knack', 'puff', 'ledtrad', 'nyckel', 'dorr', 'sida', 'tick', 'tid_slut', 'lykta', 'zoom', 'stjarna', 'kop', 'gava', 'streak', 'rekord', 'amb_hus', 'amb_natt'];
const MUSIC = ['meny', 'rum', 'natt', 'brev'];

function ctxOk() {
  if (!ac) {
    try {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.9; master.connect(ac.destination);
      musicGain = ac.createGain(); musicGain.gain.value = 0; musicGain.connect(ac.destination);
      ambGain = ac.createGain(); ambGain.gain.value = 0; ambGain.connect(ac.destination);
      glideGain = ac.createGain(); glideGain.gain.value = 0; glideGain.connect(ac.destination);
      envGain = ac.createGain(); envGain.gain.value = envHors() ? 1 : 0; envGain.connect(ac.destination);
    } catch { return false; }
  }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  return true;
}
async function loadBuf(path) {
  if (bufs.has(path)) return bufs.get(path);
  if (missing.has(path)) return null;
  try {
    const r = await fetch(path);
    // iPhone: Capacitors filserver svarar ljudfiler med status 0 (ok = false) fast filen kom (APPLE-FEL.md, Beacon Beat 5c97e93).
    if ((!r.ok && r.status !== 0)) throw 0;
    const b = await ac.decodeAudioData(await r.arrayBuffer());
    bufs.set(path, b);
    return b;
  } catch { missing.add(path); return null; }
}
export function preload() { if (!ctxOk()) return; for (const n of SFX) loadBuf(`audio/sfx/${n}.m4a`); }

// reservljud: korta synttoner. [vågform, frekvenser, längd per ton, styrka]
const SYN = {
  klick: ['square', [1100], 0.02, 0.035], oppna: ['triangle', [330, 440], 0.05, 0.07], stang: ['triangle', [440, 330], 0.05, 0.07],
  ding: ['sine', [1568, 2093], 0.09, 0.12], knack: ['square', [110, 90], 0.06, 0.09], puff: ['sawtooth', [180, 140, 110], 0.08, 0.03],
  ledtrad: ['sine', [1319, 1568, 1976, 2637], 0.06, 0.08], nyckel: ['triangle', [2349, 2093, 2637], 0.04, 0.06], dorr: ['sawtooth', [120, 160, 140, 100], 0.12, 0.03],
  sida: ['triangle', [800, 600], 0.03, 0.03], tick: ['square', [1800], 0.012, 0.04], tid_slut: ['square', [880, 880, 880, 880], 0.07, 0.07],
  lykta: ['triangle', [300, 500], 0.08, 0.05], zoom: ['sine', [500, 700], 0.04, 0.04], stjarna: ['sine', [2093, 2637], 0.05, 0.07],
  kop: ['triangle', [1047, 1319, 1568], 0.08, 0.1], gava: ['triangle', [523, 784, 1047, 1568], 0.08, 0.11],
  streak: ['triangle', [784, 988, 1175], 0.09, 0.08], rekord: ['triangle', [523, 659, 784, 1047, 1319], 0.12, 0.13],
};
function synth(name, vol) {
  const d = SYN[name]; if (!d) return;
  const [type, freqs, len, gain] = d;
  freqs.forEach((f, i) => {
    if (!f) return;
    const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime + i * len;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(gain * vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0008, t0 + len * 1.8);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + len * 2);
  });
}
export function play(name, vol = 1, rate = 1) {
  if (!S.sfx || !ctxOk()) return;
  const b = bufs.get(`audio/sfx/${name}.m4a`);
  if (!b) { loadBuf(`audio/sfx/${name}.m4a`); synth(name, vol); return; }
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; src.playbackRate.value = rate; g.gain.value = vol;
  src.connect(g); g.connect(master); src.start();
}
// figurens röst när texten skrivs fram: ett kort mummel i figurens tonläge
let lastBlip = 0;
export function blip(pitch = 'mellan') {
  if (!S.sfx || !ctxOk()) return;
  const now = performance.now();
  if (now - lastBlip < 70) return;
  lastBlip = now;
  const f = ({ lag: 150, mellan: 250, hog: 380 })[pitch] || 250;
  const o = ac.createOscillator(), g = ac.createGain(), t0 = ac.currentTime;
  o.type = 'square'; o.frequency.value = f * (0.9 + Math.random() * 0.25);
  g.gain.setValueAtTime(0.028, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.05);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + 0.06);
}

// reservmusik: pentatoniska slingor (midinoter, 0 = paus), melodi i åttondelar och bas i fjärdedelar
const PAT = {
  meny: { bpm: 76, bas: [53, 48, 50, 45, 46, 53, 48, 48], mel: [77, 0, 81, 84, 0, 81, 79, 0, 77, 0, 72, 74, 0, 76, 77, 0] },
  rum: { bpm: 92, bas: [50, 45, 46, 48, 50, 45, 43, 45], mel: [74, 77, 81, 77, 76, 0, 74, 0, 72, 76, 79, 76, 74, 0, 0, 0] },
  natt: { bpm: 70, bas: [45, 52, 41, 48, 43, 50, 45, 45], mel: [81, 0, 0, 76, 0, 0, 77, 0, 76, 0, 72, 0, 74, 0, 0, 0] },
  brev: { bpm: 66, bas: [43, 47, 48, 50, 43, 47, 50, 43], mel: [79, 0, 83, 0, 81, 79, 0, 78, 79, 0, 74, 0, 76, 0, 0, 0] },
};
function synthMusic(name) {
  const p = PAT[name], len = 60 / p.bpm / 2;
  let i = 0, next = ac.currentTime + 0.5;
  const note = (m, t, d, type, vol) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + d + 0.05);
  };
  const id = setInterval(() => {
    while (next < ac.currentTime + 0.3) {
      const m = p.mel[i % p.mel.length]; if (m) note(m, next, len * 1.6, 'triangle', 0.1);
      if (i % 2 === 0) note(p.bas[(i >> 1) % p.bas.length], next, len * 1.9, 'sine', 0.16);
      next += len; i++;
    }
  }, 100);
  return { stop: () => clearInterval(id) };
}

// musik och bakgrundsljud: en slinga i taget av varje, mjuk övergång
const loops = { music: { name: null, src: null, gain: () => musicGain, vol: 0.34 }, amb: { name: null, src: null, gain: () => ambGain, vol: 0.3 }, glide: { name: null, src: null, gain: () => glideGain, vol: 0.5 } };
async function setLoop(kind, name, path) {
  const L = loops[kind];
  if (L.name === name) return;
  L.name = name;
  if (!ctxOk()) return;
  const g = L.gain(), t = ac.currentTime;
  g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.25);
  const old = L.src; L.src = null;
  if (old) setTimeout(() => { try { old.stop(); } catch { /* ok */ } }, 900);
  if (!name) return;
  const b = await loadBuf(path);
  if (L.name !== name) return;
  if (!b) {
    // ingen musikfil (AI-musiken kommer med självuppdateringen): en enkel syntslinga, så att musiken ändå hörs
    if (kind === 'music' && PAT[name]) { L.src = synthMusic(name); g.gain.setTargetAtTime(S.music ? L.vol : 0, ac.currentTime + 0.4, 0.5); }
    return;
  }
  const src = ac.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g);
  src.start(ac.currentTime + (kind === 'glide' ? 0 : 0.6)); L.src = src;
  const on = kind === 'music' ? S.music : S.sfx;
  g.gain.setTargetAtTime(on ? L.vol : 0, ac.currentTime + (kind === 'glide' ? 0.02 : 0.6), kind === 'glide' ? 0.08 : 0.5);
}
export const music = (name) => setLoop('music', name, `audio/music/${name}.m4a`);
export const ambience = (name) => setLoop('amb', name, `audio/sfx/${name}.m4a`);
// en extra slinga (används inte i 1.0)
export function loopOn(name, vol = 0.5) { loops.glide.vol = vol; setLoop('glide', name, `audio/sfx/${name}.m4a`); }
export function loopOff() { setLoop('glide', null, null); }
export function setMusic(on) { S.music = !!on; persist(); if (ac) musicGain.gain.setTargetAtTime(on && loops.music.src ? loops.music.vol : 0, ac.currentTime, 0.2); }
export function setSfx(on) { S.sfx = !!on; persist(); if (ac) { ambGain.gain.setTargetAtTime(on && loops.amb.src ? loops.amb.vol : 0, ac.currentTime, 0.2); glideGain.gain.setTargetAtTime(on && loops.glide.src ? loops.glide.vol : 0, ac.currentTime, 0.1); } envChanged(); }
export function setEnv(on) { S.env = !!on; persist(); envChanged(); }

// ---------- miljöljud: slingor under allt annat, på en egen kanal (Carls ja på «Slingor att godkänna» 16 dec) ----------
// Kvistgården är ett gammalt trähus som knarrar (golvet under amb_hus i huset och i alla rum på dagen). Biblioteket har
// en brasa och köket ett kylskåp ovanpå. På natten visslar vinden i fönstren (golvet under amb_natt).
// Nivåerna (tools/prov-mix.mjs, BESLUT.md 17 dec): varje lager ligger `under` dB under effekternas median EFF: trähuset
// 14 dB, natten 13,5 dB (mätt 13,3), köket 16 dB och brasan 18 dB. `niva` är filens nivå i spelet med gain 1, mätt på
// samma sätt som effekterna (LUFS stämmer dåligt här: knarret är glest och mäts starkare i LUFS än det låter i spelet).
// EFF är syntreservens effekter. När AI-effekterna kommer (1.1.3) mäts EFF om med prov-mix och skrivs in här.
// Filer med sonniss: true får inte spridas som lösa filer (licensen). De ligger bara i App Store-bygget, i app-skalet
// utanför självuppdateringens paket (.gitignore, app/build.mjs, app/paket.mjs, HANDOVER.md «Inför nästa bygge»).
// Saknas en fil tar lagret nästa kandidat eller hoppas över: på webben och i paketet blir natten trähuset och köket
// bara trähuset.
export const EFF = -34.5;
const TRA = { id: 'tra', under: 14, in: 2, val: [{ f: 'vind_knarr_tra', niva: -26.8 }] };
const ENV = {
  hus: [TRA],
  rum_bibliotek: [TRA, { id: 'brasa', under: 18, in: 2, val: [{ f: 'brasa_oppen_spis_2', niva: -21.2 }] }],
  rum_jul: [TRA, { id: 'brasa', under: 18, in: 2, val: [{ f: 'brasa_oppen_spis_2', niva: -21.2 }] }],   // brasan i Julvinden
  rum_kok: [TRA, { id: 'kyl', under: 16, in: 2, val: [{ f: 'kok_kyl', niva: -20.2, sonniss: true }] }],
  natt: [{ id: 'natt', under: 13.5, in: 2, val: [{ f: 'vind_fonster_vissel', niva: -20.6, sonniss: true }, { f: 'vind_knarr_tra', niva: -26.8 }] }],
};
export const SONNISS = Object.values(ENV).flat().flatMap((l) => l.val).filter((v) => v.sonniss).map((v) => v.f).filter((f, i, a) => a.indexOf(f) === i);
// I App Store-bygget ligger Sonniss-filerna i app-skalet (tillägget Miljo, kommer i nästa bygge). Saknas tillägget
// (webben, självuppdateringen i äldre byggen) hämtas de från audio/miljo/, där de bara finns lokalt.
let skal = null;
async function envPath(v) {
  if (v.sonniss) {
    try {
      const C = window.Capacitor, P = C?.Plugins?.Miljo;
      if (P && C.convertFileSrc) { skal ??= (await P.sokvag()).sokvag; if (skal) return C.convertFileSrc('file://' + skal.replace(/\/?$/, '/') + v.f + '.m4a'); }
    } catch { /* ok: tillägget saknas */ }
  }
  return `audio/miljo/${v.f}.m4a`;
}
const envLayers = new Map();   // id → { src, g, f, v, path }
let envName = null, envGen = 0;
// läget: 'hus' (huset och menyerna), 'rum_<id>' (ett rum på dagen) eller 'natt'. Rum utan egna lager är bara trähuset.
export async function miljo(name) {
  if (name && !ENV[name]) name = name.startsWith('rum_') ? 'hus' : null;
  if (envName === name) return;
  envName = name;
  const gen = ++envGen;
  if (!ctxOk()) return;
  const lagren = ENV[name] || [];
  // lager som finns kvar i nästa läge med samma fil spelar vidare (trähuset mellan huset och rummen); resten tonas ut 1,5 s
  for (const [id, L] of envLayers) {
    const ny = lagren.find((l) => l.id === id && l.val.some((v) => v.f === L.f));
    if (ny) { L.keep = gen; continue; }
    const t = ac.currentTime;
    L.g.gain.cancelScheduledValues(t); L.g.gain.setValueAtTime(L.g.gain.value, t); L.g.gain.linearRampToValueAtTime(0, t + 1.5);
    setTimeout(() => { try { L.src.stop(); } catch { /* ok */ } L.g.disconnect(); }, 1700);
    envLayers.delete(id);
  }
  envChanged();
  await Promise.all(lagren.map(async (lager) => {
    if (envLayers.get(lager.id)?.keep === gen) return;
    for (const v of lager.val) {
      const path = await envPath(v);
      const b = await loadBuf(path);
      if (gen !== envGen) return;
      if (!b) continue;
      const src = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.05;
      const vol = 10 ** ((EFF - lager.under - v.niva) / 20);
      src.buffer = b; src.loop = true; src.connect(g); g.connect(envGain);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + lager.in);
      src.start(t, Math.random() * b.duration);   // slumpat ställe i slingan, så att den inte låter likadant varje gång
      envLayers.set(lager.id, { src, g, f: v.f, v: vol, path });
      return;
    }
  }));
}
function envChanged() { if (ac) envGain.gain.setTargetAtTime(envHors() ? 1 : 0, ac.currentTime, 0.2); }
// iOS: ljudet får starta först efter ett tryck
export function unlock() { if (ctxOk()) preload(); }
// appen i bakgrunden: allt ljud pausas (även miljöslingorna) och fortsätter där det var
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else ac.resume().catch(() => {}); });
export const _sound = {
  SFX, MUSIC, ENV,
  nodes: () => ({ ac, master, musicGain, ambGain, envGain }),
  env: () => ({ name: envName, on: envHors(), lager: [...envLayers].map(([id, L]) => ({ id, f: L.f, v: L.v, path: L.path, gain: L.g.gain.value })) }),
  envNodes: () => Object.fromEntries([...envLayers].map(([id, L]) => [id, L.g])),
  music: () => loops.music.name,
};
