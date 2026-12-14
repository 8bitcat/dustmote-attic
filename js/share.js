// Delningsbilden för dagens torn: tornet med höjden och stjärnorna, utan att visa banan.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars med webbvyns navigator.share.
import { PAL, rect, spr, sky } from './gfx.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow, lookOf } from './state.js';
import { APP_STORE_ID } from './config.js';

export function shareText(r) {
  const st = '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0));
  return L(["Kitebell Tower – today's tower #{0}\n{1}  {2} m\nCan you climb higher?", 'Kitebell Tower – dagens torn #{0}\n{1}  {2} m\nKlättrar du högre?'], r.n, st, r.m) + `\nhttps://apps.apple.com/app/id${APP_STORE_ID}`;
}
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  sky(c, 0, 0, W, H, ['#f6b98a', '#f2d3a8', '#f4ecd6']);
  // tornet: en stenpelare som fylls med guld upp till höjden
  const tx = 84, tw = 48, base = 196, top = 46, frac = Math.min(1, r.m / 1000), hy = Math.round(base - (base - top) * frac);
  rect(c, tx - 1, top - 1, tw + 2, base - top + 2, PAL.ink0);
  rect(c, tx, top, tw, base - top, PAL.st3);
  for (let y = top + 6; y < base; y += 8) { rect(c, tx, y, tw, 1, PAL.st4); for (let x = tx + ((y / 8) % 2 ? 4 : 12); x < tx + tw; x += 16) rect(c, x, y - 7, 1, 7, PAL.st4); }
  rect(c, tx + 2, hy, tw - 4, base - hy, 'rgba(242,177,52,0.45)');
  rect(c, tx - 6, hy, tw + 12, 2, PAL.red1);
  spr(c, 'wren', tx + tw / 2 - 6, hy - 13, { f: 5 });
  spr(c, 'kite', tx + tw / 2 - 6, hy - 30, { swap: { X: lookOf().a, O: lookOf().b } });
  spr(c, 'bell', tx + tw / 2 - 7, top - 16, { swap: { Y: PAL.gold1 } });
  text(c, 'KITEBELL TOWER', W / 2, 6, { align: 'c', scale: 2, color: PAL.cream0, outline: PAL.ink0 });
  text(c, L(["Today's tower #{0}", 'Dagens torn #{0}'], r.n), W / 2, 26, { align: 'c', color: PAL.ink1 });
  text(c, `${r.m} m`, 40, 90, { align: 'c', scale: 2, color: PAL.red2, outline: PAL.cream0 });
  for (let i = 0; i < 3; i++) text(c, i < r.stars ? '★' : '☆', 26 + i * 12, 112, { color: i < r.stars ? PAL.gold2 : PAL.st2, outline: PAL.ink0 });
  const sn = streakNow();
  if (sn > 1) text(c, L(['{0} days in a row', '{0} dagar i rad'], sn), 176, 96, { align: 'c', color: PAL.red2 });
  text(c, L(['Can you climb higher?', 'Klättrar du högre?']), 176, 110, { align: 'c', color: PAL.ink1 });
  const big = document.createElement('canvas'); big.width = W * 5; big.height = H * 5;
  const b = big.getContext('2d'); b.imageSmoothingEnabled = false; b.drawImage(k, 0, 0, W * 5, H * 5);
  return big;
}
export async function shareResult(r) {
  const cv = shareCanvas(r), msg = shareText(r);
  try { window.stats8?.h('dela'); } catch { /* ok */ }
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try {
    if (P?.Filesystem && P?.Share) {
      const data = cv.toDataURL('image/png').split(',')[1];
      const f = await P.Filesystem.writeFile({ path: 'kitebell-torn.png', data, directory: 'CACHE' });
      await P.Share.share({ text: msg, files: [f.uri] });
      return true;
    }
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'kitebell-torn.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ text: msg, files: [file] }); return true; }
    if (navigator.share) { await navigator.share({ text: msg }); return true; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kitebell-torn.png'; a.click();
    return true;
  } catch { return false; }
}
export async function shareInvite(link, code) {
  const msg = L(['Climb with me in Kitebell Tower! My climber code: {0}', 'Klättra med mig i Kitebell Tower! Min klätterkod: {0}'], code);
  const P = window.Capacitor?.isNativePlatform?.() ? window.Capacitor.Plugins : null;
  try { if (P?.Share) await P.Share.share({ text: msg, url: link }); else if (navigator.share) await navigator.share({ text: msg, url: link }); else await navigator.clipboard?.writeText(msg + ' ' + link); return true; } catch { return false; }
}
