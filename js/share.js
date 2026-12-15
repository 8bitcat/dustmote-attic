// Delningsbilden för dagens rum: rummets tid och stjärnor, utan att visa var sakerna ligger.
// I appen delas bilden med iOS delningsruta (Filesystem + Share) om de finns, annars med webbvyns navigator.share.
import { PAL, rect, spr, glow } from './gfx.js';
import { text } from './font.js';
import { L } from './i18n.js';
import { streakNow } from './state.js';
import { APP_STORE_ID } from './config.js';

const fmtS = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
// Allt som delas till en kompis pekar på appens riktiga App Store-länk (aldrig en webbsida).
export const APP_LANK = `https://apps.apple.com/app/id${APP_STORE_ID}`;
const dela = (text) => window.flerspel8?.dela({ id: APP_STORE_ID, text, titel: 'Dustmote Attic' }) ?? Promise.resolve('avbruten');
export function shareText(r, utanLank = false) {
  const st = '★'.repeat(r.stars || 0) + '☆'.repeat(3 - (r.stars || 0));
  return L(["Dustmote Attic – daily room #{0}\n{1}  all 8 found in {2}\nCan you find them faster?", 'Dustmote Attic – dagens rum #{0}\n{1}  alla 8 hittade på {2}\nHittar du dem fortare?'], r.n, st, fmtS(r.secs | 0)) + (utanLank ? '' : `\n${APP_LANK}`);
}
export function shareCanvas(r) {
  const W = 216, H = 216, k = document.createElement('canvas'); k.width = W; k.height = H;
  const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
  for (let y = 0; y < H; y++) rect(c, 0, y, W, 1, y < 150 ? (y % 9 === 0 ? '#5a4036' : '#7a5c4c') : '#8a6a4f');
  glow(c, 108, 120, 70, PAL.lamp, 1.5);
  spr(c, 'ottilia', 20, 60, { scale: 2 });
  spr(c, 'heir', 150, 110, { scale: 3 });
  text(c, 'DUSTMOTE ATTIC', W / 2, 8, { align: 'c', scale: 2, color: PAL.br1, outline: PAL.ink0 });
  text(c, L(['Daily room #{0}', 'Dagens rum #{0}'], r.n), W / 2, 28, { align: 'c', color: PAL.pa0, outline: PAL.ink0 });
  text(c, fmtS(r.secs | 0), 108, 70, { align: 'c', scale: 3, color: PAL.pa0, outline: PAL.ink0 });
  for (let i = 0; i < 3; i++) text(c, i < r.stars ? '★' : '☆', 84 + i * 18, 104, { scale: 2, color: i < r.stars ? PAL.br1 : PAL.wd1, outline: PAL.ink0 });
  const sn = streakNow();
  if (sn > 1) text(c, L(['{0} days in a row', '{0} dagar i rad'], sn), W / 2, 176, { align: 'c', color: PAL.pa0, outline: PAL.ink0 });
  text(c, L(['Can you find them faster?', 'Hittar du dem fortare?']), W / 2, 194, { align: 'c', color: PAL.br0, outline: PAL.ink0 });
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
      const f = await P.Filesystem.writeFile({ path: 'dustmote-rum.png', data, directory: 'CACHE' });
      await P.Share.share({ text: msg, files: [f.uri] });
      return true;
    }
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'dustmote-rum.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { await navigator.share({ text: msg, files: [file] }); return true; }
  } catch (e) { if (/cancel|abort/i.test(String(e?.message || e?.name))) return false; }
  // utan bild: texten och App Store-länken via flerspel8 (delningsruta, annars kopierad)
  return (await dela(shareText(r, true))) !== 'avbruten';
}
// Inbjudan: koden står i texten, länken går till App Store. Kompisen skriver in koden under Kompisar.
export async function shareInvite(code) {
  const msg = L(['Search with me in Dustmote Attic! My finder code: {0}', 'Leta med mig i Dustmote Attic! Min letarkod: {0}'], code);
  return (await dela(msg)) !== 'avbruten';
}
