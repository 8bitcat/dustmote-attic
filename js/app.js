// Det gemensamma navet: vilken skärm som visas, vilken ruta som ligger överst, små meddelanden och invånarnas
// pratbubblor. Modulerna pratar med varandra genom G i stället för att importera varandra i cirkel.
import { V, PAL, rect, panel } from './gfx.js';
import { text, wrap, textW, LINE } from './font.js';
import { L } from './i18n.js';
import { play } from './sound.js';

export const G = {
  t: 0, skydd: [], screen: 'home', data: null, modal: null, mdata: null, queue: [], after: null,
  go(screen, data = null) { G.screen = screen; G.data = data; G.modal = null; G.onScreen?.(screen); },
  // rutor som ska visas efter varandra (belöning, erbjudande …): nästa visas när den förra stängs
  show(modal, data = null) { if (G.modal) G.queue.push([modal, data]); else { G.modal = modal; G.mdata = data; play('oppna'); } },
  close() {
    G.modal = null; G.mdata = null; const n = G.queue.shift();
    if (n) { G.modal = n[0]; G.mdata = n[1]; play('oppna'); return; }
    play('stang', 0.6);
    // det som väntar på att kön blir tom (byta skärm, starta nästa rum) körs först nu
    const f = G.after; G.after = null; f?.();
  },
  // stäng rutan och gör fn när rutorna i kön (brevet, notisfrågan …) har visats. Annars försvann de med G.go.
  then(fn) { G.after = fn; G.close(); },
  // erbjudanden som visar sig själva: högst ett per spelpass (nollas i main.js efter en längre paus). → true om det visades
  erbjudit: false,
  offer(mark, pitch) { if (G.erbjudit) return false; G.erbjudit = true; G.show('shop', { mark, pitch }); return true; },
  st8(h) { try { window.stats8?.h(h); } catch { /* ingen statistik */ } },
};

// ---------- små meddelanden överst ----------
let toast = null;
export function say1(msg, kind = 'info') { toast = { msg, kind, t: G.t }; }
// Guiden och små lappar anmäler sina rutor i G.skydd varje bildruta. Ett meddelande läggs på närmaste lediga plats (helst nedanför) och
// täcker aldrig dem. Finns ingen ledig plats: null, och meddelandet väntar tills guiden har gått vidare.
export function friPlats(x, w, h, onskad) {
  const min = V.top + 2, max = V.H - V.bot - h - 2, mark = 3, rutor = G.modal ? [] : G.skydd;
  const krock = (y) => rutor.some((r) => x < r.x + r.w + mark && x + w > r.x - mark && y < r.y + r.h + mark && y + h > r.y - mark);
  const alla = [onskad, ...rutor.flatMap((r) => [Math.ceil(r.y + r.h) + 6, Math.floor(r.y) - h - 6])];
  const fria = alla.filter((y, i) => !krock(y) && (i === 0 || (y >= min && y <= max)));
  return fria.length ? fria.sort((a, b) => (a < onskad) - (b < onskad) || Math.abs(a - onskad) - Math.abs(b - onskad))[0] : null;
}
export function drawToast(c) {
  if (!toast) return;
  const age = G.t - toast.t;
  if (age > 2.6) { toast = null; return; }
  const lines = wrap(toast.msg, V.cw - 40), w = Math.max(...lines.map((l) => textW(l))) + 16, h = lines.length * LINE + 9;
  const x = Math.round(V.W / 2 - w / 2), plats = friPlats(x, w, h, V.top + 40);
  if (plats === null) { toast.t = G.t; return; }   // guiden tar all plats: vänta
  const y = plats + (G.skydd.length ? 0 : Math.round(Math.max(0, 1 - age * 8) * -20));   // glider inte in när guiden syns, då kunde den åka över guidens ruta
  panel(c, x, y, w, h, toast.kind === 'bad' ? 'dark' : 'paper', false);
  lines.forEach((l, i) => text(c, l, V.W / 2, y + 5 + i * LINE, { align: 'c', color: toast.kind === 'bad' ? PAL.re0 : PAL.ink1 }));
}

// ---------- pratbubbla från en invånare: say(text, x, y) där (x,y) är munnen (skärmkoordinater) ----------
let bubble = null;
export function say(msg, x, y, secs = 2.4) { bubble = { msg: L(msg), x, y, t: G.t, secs }; }
export function moveBubble(x, y) { if (bubble) { bubble.x = x; bubble.y = y; } }
export function drawBubble(c) {
  if (!bubble) return;
  const age = G.t - bubble.t;
  if (age > bubble.secs) { bubble = null; return; }
  const lines = wrap(bubble.msg, 120), w = Math.max(...lines.map((l) => textW(l))) + 10, h = lines.length * LINE + 6;
  let x = Math.round(bubble.x - w / 2), y = Math.round(bubble.y - h - 6);
  x = Math.max(V.cx + 2, Math.min(V.cx + V.cw - w - 2, x)); y = Math.max(V.top + 2, y);
  rect(c, x + 1, y, w - 2, h, PAL.ink0); rect(c, x, y + 1, w, h - 2, PAL.ink0);
  rect(c, x + 1, y + 1, w - 2, h - 2, PAL.pa0);
  const tx = Math.max(x + 4, Math.min(x + w - 6, Math.round(bubble.x)));
  rect(c, tx, y + h - 1, 3, 2, PAL.pa0); rect(c, tx + 1, y + h + 1, 1, 2, PAL.ink0); rect(c, tx - 1, y + h - 1, 1, 2, PAL.ink0); rect(c, tx + 3, y + h - 1, 1, 2, PAL.ink0);
  lines.forEach((l, i) => text(c, l, x + 5, y + 4 + i * LINE, { color: PAL.ink1 }));
}
export const bubbleUp = () => !!bubble;
