// Gränssnittets grund: tryck, rullning och knappar. Allt ritas om varje bildruta; varje knapp anmäler sin yta
// med hit(), och ett tryck går till den yta som anmäldes sist (överst). block() spärrar allt under en ruta.
// Utseendet: knapparna är lackade träplattor (röd lack, teal emalj) och mässingsplåtar med nitar; rutorna är
// ekramar med gulnat papper i mitten och en pappersetikett i ett snöre som rubrik.
import { V, PAL, rect, panel, icon, rivet, tag } from './gfx.js';
import { text, textW } from './font.js';
import { play } from './sound.js';

const P = { x: -1, y: -1, down: false, sx: 0, sy: 0, moved: false, tap: null, scrollId: null, t0: 0 };
let hits = [], barrier = 0;
const scrolls = new Map();

export function initInput(cv) {
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * (V.W / r.width), y: (e.clientY - r.top) * (V.H / r.height) }; };
  cv.addEventListener('pointerdown', (e) => { const p = pos(e); Object.assign(P, { x: p.x, y: p.y, sx: p.x, sy: p.y, down: true, moved: false, scrollId: null, t0: performance.now() });
    for (const [id, s] of scrolls) if (s.live && p.x >= s.x && p.x < s.x + s.w && p.y >= s.y && p.y < s.y + s.h) { P.scrollId = id; s.v = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch { /* ok */ } e.preventDefault(); });
  cv.addEventListener('pointermove', (e) => { if (!P.down) return; const p = pos(e), dy = p.y - P.y; P.x = p.x; P.y = p.y;
    if (Math.abs(p.x - P.sx) + Math.abs(p.y - P.sy) > 5) P.moved = true;
    const s = P.scrollId && scrolls.get(P.scrollId);
    if (s && P.moved) { s.off -= dy; s.v = -dy; } });
  const up = () => { if (!P.down) return; P.down = false; if (!P.moved) P.tap = { x: P.x, y: P.y }; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { P.down = false; });
}
export const pointer = P;
export function begin() { hits = []; barrier = 0; for (const s of scrolls.values()) s.live = false; }
export function hit(x, y, w, h, fn, o = {}) {
  hits.push({ x, y, w, h, fn, clip: clipStack[clipStack.length - 1] || null, quiet: o.quiet });
  return P.down && !P.moved && inside(P.x, P.y, x, y, w, h);
}
const inside = (px, py, x, y, w, h) => px >= x && px < x + w && py >= y && py < y + h;
export function block() { barrier = hits.length; }
// tryck som inte träffade någon knapp (spelet använder det för hopp): → true om trycket togs av en knapp
export function end() {
  const tp = P.tap; P.tap = null;
  if (window.__prov && window.__dm) window.__dm.hits = hits.slice(barrier).map((h) => ({ x: h.x, y: h.y, w: h.w, h: h.h }));
  if (!tp) return false;
  for (let i = hits.length - 1; i >= barrier; i--) {
    const h = hits[i];
    if (!inside(tp.x, tp.y, h.x, h.y, h.w, h.h)) continue;
    if (h.clip && !inside(tp.x, tp.y, h.clip.x, h.clip.y, h.clip.w, h.clip.h)) continue;
    if (!h.quiet) play('klick');
    h.fn?.(tp);
    return true;
  }
  return false;
}
// ligger punkten på någon anmäld knapp? (spelet frågar innan ett tryck blir ett hopp)
export const onButton = (x, y) => hits.some((h, i) => i >= barrier && h.fn && inside(x, y, h.x, h.y, h.w, h.h));

const clipStack = [];
export function scroll(c, id, x, y, w, h, contentH) {
  let s = scrolls.get(id);
  if (!s) { s = { off: 0, v: 0 }; scrolls.set(id, s); }
  Object.assign(s, { x, y, w, h, live: true });
  const max = Math.max(0, contentH - h);
  if (!(P.down && P.scrollId === id)) { s.off += s.v; s.v *= 0.92; if (Math.abs(s.v) < 0.1) s.v = 0; }
  s.off = Math.max(0, Math.min(max, s.off));
  c.save(); c.beginPath(); c.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.clip();
  clipStack.push({ x, y, w, h });
  if (max > 0) { const bh = Math.max(8, Math.round(h * h / contentH)); rect(c, x + w - 2, y + Math.round((h - bh) * s.off / max), 2, bh, 'rgba(90,64,54,0.7)'); }
  return Math.round(s.off);
}
export function endScroll(c) { clipStack.pop(); c.restore(); }
export function resetScroll(id) { scrolls.delete(id); }
export function scrollTo(id, off) { const s = scrolls.get(id) || { off: 0, v: 0 }; s.off = off; scrolls.set(id, s); }

// knapptyper: red (röd lack, huvudknapp), brass (mässingsplåt), teal (emalj), wood (ek), paper, green, dark
const KINDS = {
  red: { top: PAL.re0, mid: PAL.re1, low: PAL.re2, edge: PAL.ink0, ink: PAL.pa0, gloss: true },
  brass: { top: PAL.br0, mid: PAL.br1, low: PAL.br2, edge: PAL.br4, ink: PAL.ink1, plate: true },
  teal: { top: PAL.te0, mid: PAL.te1, low: PAL.te2, edge: PAL.ink1, ink: PAL.ink1, gloss: true },
  sky: { top: PAL.te0, mid: PAL.te1, low: PAL.te2, edge: PAL.ink1, ink: PAL.ink1, gloss: true },
  wood: { top: PAL.wd1, mid: PAL.wd2, low: PAL.wd3, edge: PAL.ink1, ink: PAL.pa0, plate: true },
  stone: { top: PAL.wd1, mid: PAL.wd2, low: PAL.wd3, edge: PAL.ink1, ink: PAL.pa0, plate: true },
  paper: { top: PAL.pa0, mid: PAL.pa1, low: PAL.pa2, edge: PAL.ink3, ink: PAL.ink1 },
  cream: { top: PAL.pa0, mid: PAL.pa1, low: PAL.pa2, edge: PAL.ink3, ink: PAL.ink1 },
  green: { top: PAL.gr0, mid: PAL.gr1, low: PAL.gr2, edge: PAL.ink1, ink: PAL.ink0, gloss: true },
  dark: { top: PAL.ink3, mid: PAL.ink2, low: PAL.ink1, edge: PAL.ink0, ink: PAL.wd1 },
};
export function button(c, x, y, w, h, label, fn, o = {}) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  const K = KINDS[o.disabled ? 'dark' : o.kind || 'brass'] || KINDS.brass;
  const down = hit(x, y - 2, w, h + 2, o.disabled ? o.onDisabled || null : fn, { quiet: o.quiet || (o.disabled && !o.onDisabled) }) && !o.disabled;
  const dy = down ? 1 : 0;
  rect(c, x + 2, y + h - 1, w - 2, 2, 'rgba(14,8,6,0.5)');
  rect(c, x + 1, y + dy, w - 2, h - 1, K.edge); rect(c, x, y + 1 + dy, w, h - 3, K.edge);
  rect(c, x + 1, y + 1 + dy, w - 2, h - 3, K.mid);
  rect(c, x + 2, y + 1 + dy, w - 4, 1, K.top); rect(c, x + 1, y + 2 + dy, 1, h - 6, K.top);
  rect(c, x + 1, y + h - 4 + dy, w - 2, 2, K.low);
  if (K.gloss && !o.disabled) { rect(c, x + 3, y + 2 + dy, Math.max(2, Math.round((w - 6) * 0.4)), 1, PAL.white); }
  if (K.plate && !o.disabled && h >= 18 && !o.noDeco) { rivet(c, x + 3, y + 3 + dy); rivet(c, x + w - 5, y + 3 + dy); }
  const tw = textW(label) + (o.icon ? (label ? 18 : 16) : 0), tx = x + Math.round((w - tw) / 2), ty = y + Math.round((h - 8) / 2) + dy;
  if (tw > w - 6) (globalThis.__ofl ||= new Set()).add(`${label} (${tw}>${w - 6})`); // testet (tools/shot.mjs) listar texter som inte får plats
  if (o.icon) icon(c, o.icon, tx, y + Math.round((h - 16) / 2) + dy);
  if (label) text(c, label, tx + (o.icon ? 18 : 0), ty, { color: o.disabled ? PAL.ink4 : K.ink });
  if (o.dot) dot(c, x + w - 5, y - 2);
}
export function dot(c, x, y) { rect(c, x, y, 6, 6, PAL.ink0); rect(c, x + 1, y + 1, 4, 4, PAL.re1); rect(c, x + 1, y + 1, 2, 1, PAL.re0); }
// rund ikonknapp: en mässingsmedaljong
export function iconButton(c, x, y, name, fn, o = {}) {
  x = Math.round(x); y = Math.round(y);
  const s = o.size || 22, down = hit(x - 3, y - 3, s + 6, s + 6, fn), dy = down ? 1 : 0;
  rect(c, x + 2, y + s - 1, s - 2, 2, 'rgba(14,8,6,0.5)');
  rect(c, x + 2, y + dy, s - 4, s - 1, PAL.ink0); rect(c, x, y + 2 + dy, s, s - 5, PAL.ink0); rect(c, x + 1, y + 1 + dy, s - 2, s - 3, PAL.ink0);
  const fill = o.on ? PAL.re1 : o.kind === 'wood' ? PAL.wd2 : PAL.br2, hi = o.on ? PAL.re0 : o.kind === 'wood' ? PAL.wd1 : PAL.br1;
  rect(c, x + 2, y + 1 + dy, s - 4, s - 3, fill); rect(c, x + 1, y + 2 + dy, s - 2, s - 5, fill);
  rect(c, x + 3, y + 1 + dy, s - 6, 1, hi); rect(c, x + 1, y + 3 + dy, 1, s - 8, hi);
  icon(c, name, x + ((s - 16) >> 1), y + ((s - 16) >> 1) + dy);
  if (o.dot) dot(c, x + s - 5, y - 2);
  if (o.badge != null) { const tw = textW(String(o.badge)); rect(c, x + s - tw - 3, y + s - 9, tw + 4, 9, PAL.ink0); text(c, String(o.badge), x + s - tw - 1, y + s - 8, { color: PAL.br1 }); }
}
// mörk slöja + centrerad ekram med papper. → { x, y, w, h } för innehållet
// när rutan öppnades (main.js sätter den): rutan fälls ner som en lapp i ett snöre
export const anim = { mT: -9, t: 0 };
const backOut = (u) => { const k = 1.7; u -= 1; return 1 + u * u * ((k + 1) * u + k); };
export function modal(c, w, h, title, onClose, kind = 'wood') {
  const u = Math.min(1, Math.max(0, (anim.t - anim.mT) / 0.28)), drop = Math.round((1 - backOut(u)) * -28);
  rect(c, 0, 0, V.W, V.H, `rgba(18,10,8,${(0.74 * Math.min(1, u * 2.5)).toFixed(2)})`);
  block();
  hit(0, 0, V.W, V.H, onClose || null, { quiet: true });
  w = Math.min(w, V.cw - 8); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.round(V.top + 4 + (V.H - V.top - V.bot - h) / 2) + drop;
  if (u < 1) { rect(c, x + 18, 0, 1, y + 2, PAL.wd3); rect(c, x + w - 19, 0, 1, y + 2, PAL.wd3); }
  hit(x, y, w, h, null, { quiet: true });
  panel(c, x, y, w, h, kind);
  if (kind === 'wood') { rect(c, x + 5, y + 12, w - 10, h - 17, PAL.ink1); rect(c, x + 6, y + 13, w - 12, h - 19, PAL.pa1); rect(c, x + 6, y + 13, w - 12, 1, PAL.pa0); rect(c, x + 6, y + h - 7, w - 12, 1, PAL.pa2); }
  if (title) tag(c, V.W / 2, y - 6, title);
  if (onClose) iconButton(c, x + w - 16, y - 8, 'close', onClose, { size: 18, on: true });
  return kind === 'wood' ? { x: x + 9, y: y + 17, w: w - 18, h: h - 23 } : { x: x + 6, y: y + 12, w: w - 12, h: h - 18 };
}
