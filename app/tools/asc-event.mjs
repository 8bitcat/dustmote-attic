try { await import('file:///C:/GamesProjects/_lock/asc-vakt.mjs'); } catch { /* gemensam spärr för Apples timkvot, se APPSTORE-AUTOMATION.md */ }
// Händelser i App Store (In-App Events) för Dustmote Attic via API (apprapporten 18 dec, p3). Kopierad från Farm
// Dreams verktyg. Händelsen pekar på Julvinden i spelet (s5, data.js SEASON), som finns från självuppdatering 1.1.6
// och pågår till och med 6 januari 2027.
// Nyckeln (94H7H2CY53) läses bara för att signera anropen – skrivs aldrig ut.
//   node app/tools/asc-event.mjs lage
//   node app/tools/asc-event.mjs skapa julvinden --start <ISO-tid>
//   node app/tools/asc-event.mjs bilder julvinden app/store/event/julvinden   (kort.jpg 1920×1080, sida.jpg 1080×1920)
//   node app/tools/asc-event.mjs skicka julvinden
// Bilderna ritas av tools/eventbild.mjs ur spelets egen rumskompositör, utan text (samma på alla språk).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const ISS = '08e19ca3-bbeb-4a09-8096-06f1e3eb6e4b', KID = '94H7H2CY53', APP = '6846996345';
const key = fs.readFileSync('C:/Users/palss/Downloads/AuthKey_94H7H2CY53.p8', 'utf8');
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
function jwt() {
  const n = Math.floor(Date.now() / 1000);
  const h = b64({ alg: 'ES256', kid: KID, typ: 'JWT' }), p = b64({ iss: ISS, iat: n, exp: n + 1200, aud: 'appstoreconnect-v1' });
  return `${h}.${p}.${crypto.sign('sha256', Buffer.from(`${h}.${p}`), { key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;
}
const API = 'https://api.appstoreconnect.apple.com';
async function call(method, p, body, forsok = 0) {
  const r = await fetch(p.startsWith('http') ? p : API + p, { method, headers: { Authorization: `Bearer ${jwt()}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  if (r.status === 429 && forsok < 8) { await new Promise((ok) => setTimeout(ok, 20000 * (forsok + 1))); return call(method, p, body, forsok + 1); }
  const txt = await r.text();
  let j = null; try { j = JSON.parse(txt); } catch { /* tomt */ }
  if (!r.ok) { const e = new Error(`${method} ${p} → ${r.status}: ${txt.slice(0, 900)}`); e.status = r.status; throw e; }
  return j;
}
const get = (p) => call('GET', p);
async function alla(p) { const out = []; let next = p; while (next) { const j = await get(next); out.push(...(j.data || [])); next = j.links?.next || null; } return out; }
const steg = async (namn, fn) => { try { const r = await fn(); console.log(`✓ ${namn}${r ? ' – ' + r : ''}`); } catch (e) { console.log(`✗ ${namn}\n  ${e.message}`); process.exitCode = 1; } };

// appens språk i App Store Connect
const LOC = { sv: 'sv', en: 'en-US', de: 'de-DE', fr: 'fr-FR', es: 'es-ES', it: 'it', pt: 'pt-BR', nl: 'nl-NL', nb: 'no', da: 'da', fi: 'fi', pl: 'pl', tr: 'tr', id: 'id', ms: 'ms' };
const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : null; };
const START = opt('start');
// text per språk: [namn ≤30, kort ≤50, lång ≤120] – Apple tillåter inga emojier. Namnet = spelets egen text.
export const EVENTS = {
  julvinden: {
    ref: 'Julvinden (1.1.6)', lank: 'dustmote://julvinden', badge: 'SPECIAL_EVENT', purpose: 'APPROPRIATE_FOR_ALL_USERS', priority: 'HIGH',
    publish: START, start: START, slut: '2027-01-06T22:59:00Z',
    text: {
      sv: ['Julvinden', 'Ett julrum att leta i till 6 januari', 'Ett nytt rum i jul: hitta julgranskulor, pepparkakor och julklappar vid granen och brasan. Nya gömställen varje gång.'],
      en: ['The Yule Attic', 'A Christmas room to search until 6 January', 'A holiday room: find baubles, gingerbread and presents by the tree and the fire. New hiding spots every try.'],
      de: ['Der Weihnachtsdachboden', 'Ein Weihnachtsraum bis zum 6. Januar', 'Ein neuer Raum zu Weihnachten: Finde Kugeln, Lebkuchen und Geschenke an Baum und Kamin. Jedes Mal neue Verstecke.'],
      fr: ['Le grenier de Noël', "Une pièce de Noël jusqu'au 6 janvier", "Pièce de fête : trouve boules, pains d'épice et cadeaux près du sapin et du feu. Cachettes nouvelles à chaque essai."],
      es: ['El desván navideño', 'Una sala navideña hasta el 6 de enero', 'Sala de fiestas: busca bolas, galletas y regalos junto al árbol y la chimenea. Escondites nuevos cada vez.'],
      it: ['La soffitta di Natale', 'Una stanza di Natale fino al 6 gennaio', "Stanza delle feste: trova palline, biscotti e regali vicino all'albero e al camino. Nascondigli nuovi ogni volta."],
      pt: ['O sótão de Natal', 'Uma sala de Natal até 6 de janeiro', 'Uma sala nova para as festas: ache bolas, biscoitos e presentes perto da árvore e da lareira. Esconderijos novos sempre.'],
      nl: ['De kerstzolder', 'Een kerstkamer om te zoeken tot 6 januari', 'Een feestkamer: zoek kerstballen, koekjes en cadeaus bij de boom en het vuur. Steeds nieuwe plekken.'],
      nb: ['Juleloftet', 'Et julerom å lete i til 6. januar', 'Et nytt rom til jul: finn julekuler, pepperkaker og gaver ved treet og peisen. Nye gjemmesteder hver gang.'],
      da: ['Juleloftet', 'Et juleværelse at lede i til 6. januar', 'Et nyt rum til jul: find julekugler, brunkager og gaver ved træet og pejsen. Nye gemmesteder hver gang.'],
      fi: ['Joulun ullakko', 'Jouluhuone etsittäväksi 6.1. asti', 'Uusi huone jouluksi: etsi joulupalloja, piparkakkuja ja lahjoja kuusen ja takan luota. Uudet piilot joka kerta.'],
      pl: ['Świąteczny strych', 'Świąteczny pokój do 6 stycznia', 'Nowy pokój na święta: znajdź bombki, pierniki i prezenty przy choince i kominku. Za każdym razem nowe kryjówki.'],
      tr: ['Yılbaşı çatı katı', "6 Ocak'a kadar bir yılbaşı odası", 'Yılbaşı için yeni oda: ağaç ve şömine yanında süs, kurabiye ve hediye bul. Her seferinde yeni saklanma yeri.'],
      id: ['Loteng Natal', 'Ruang Natal untuk dicari sampai 6 Januari', 'Ruang liburan: cari bola Natal, kue jahe, dan kado di dekat pohon dan perapian. Tempat sembunyi baru tiap kali.'],
      ms: ['Loteng Krismas', 'Bilik Krismas untuk dicari hingga 6 Januari', 'Bilik cuti: cari bola Krismas, biskut halia dan hadiah dekat pokok dan pendiang. Tempat sorok baharu setiap kali.'],
    },
  },
};
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [a, b, c]] of Object.entries(E.text)) {
  if ([...a].length > 30 || [...b].length > 50 || [...c].length > 120) throw new Error(`${id} ${l}: för lång text (${[...a].length}/${[...b].length}/${[...c].length})`);
}
// inga emojier (Apple) och högst 31 dagar
for (const [id, E] of Object.entries(EVENTS)) {
  if (/\p{Extended_Pictographic}/u.test(JSON.stringify(E.text))) throw new Error(`${id}: emojier i texten`);
  if (E.start && (new Date(E.slut) - new Date(E.start)) / 864e5 > 31) throw new Error(`${id}: längre än 31 dagar`);
}
for (const [id, E] of Object.entries(EVENTS)) for (const [l, [n, k, lang]] of Object.entries(E.text)) {
  if ([...n].length > 30 || [...k].length > 50 || [...lang].length > 120) throw new Error(`${id} ${l}: ${[...n].length}/30 ${[...k].length}/50 ${[...lang].length}/120`);
}

const finns = async () => alla(`/v1/apps/${APP}/appEvents?limit=50`);
const [cmd, a1, a2] = argv;
if (cmd === 'lage') {
  for (const e of await finns()) {
    console.log(e.id, e.attributes.referenceName, e.attributes.eventState, e.attributes.badge);
    // bildernas läge per språk (COMPLETE = klar hos Apple)
    const lage = {};
    for (const l of await alla(`/v1/appEvents/${e.id}/localizations?limit=50`)) {
      for (const s of await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`)) {
        const k = `${s.attributes.appEventAssetType} ${s.attributes.assetDeliveryState?.state}`;
        (lage[k] ||= []).push(l.attributes.locale);
      }
    }
    for (const [k, v] of Object.entries(lage)) console.log(`  ${k}: ${v.length} (${v.join(' ')})`);
  }
}
if (cmd === 'skapa') {
  // bara länderna där appen finns (Kina m.fl. är otillgängliga och ska inte få händelsen heller)
  const tillg = (await get(`/v1/apps/${APP}/appAvailabilityV2`)).data;
  const terr = (await alla(`/v2/appAvailabilities/${tillg.id}/territoryAvailabilities?limit=200&include=territory`))
    .filter((t) => t.attributes.available).map((t) => t.relationships?.territory?.data?.id).filter(Boolean);
  if (terr.length < 10) throw new Error(`för få länder (${terr.length}) – kolla tillgängligheten`);
  console.log(`länder: ${terr.length}${terr.includes('CHN') ? ' (MED Kina)' : ' (utan Kina)'}`);
  const har = await finns();
  if (a1 && !EVENTS[a1]) throw new Error(`okänd händelse: ${a1}`);
  if (!START && Object.entries(EVENTS).some(([id, E]) => (!a1 || id === a1) && !E.start)) throw new Error('ange --start <ISO-tid>, t.ex. --start 2026-12-22T08:00:00Z (dagen 1.2 är ute)');
  for (const [id, E] of Object.entries(EVENTS).filter(([id]) => !a1 || id === a1)) {
    let ev = har.find((x) => x.attributes.referenceName === E.ref);
    const attrs = { referenceName: E.ref, deepLink: E.lank, badge: E.badge, primaryLocale: 'en-US', priority: E.priority, purpose: E.purpose, purchaseRequirement: 'NO_COST_ASSOCIATED',
      territorySchedules: [{ territories: terr, publishStart: E.publish, eventStart: E.start, eventEnd: E.slut }] };
    await steg(`händelse ${id}`, async () => {
      if (ev) { await call('PATCH', `/v1/appEvents/${ev.id}`, { data: { type: 'appEvents', id: ev.id, attributes: attrs } }); return `uppdaterad ${ev.id}`; }
      ev = (await call('POST', '/v1/appEvents', { data: { type: 'appEvents', attributes: attrs, relationships: { app: { data: { type: 'apps', id: APP } } } } })).data;
      return `skapad ${ev.id}`;
    });
    if (!ev) continue;
    const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
    for (const [l, [name, shortDescription, longDescription]] of Object.entries(E.text)) {
      const locale = LOC[l], f = lok.find((x) => x.attributes.locale === locale);
      await steg(`  ${id} ${locale}`, async () => {
        if (f) { await call('PATCH', `/v1/appEventLocalizations/${f.id}`, { data: { type: 'appEventLocalizations', id: f.id, attributes: { name, shortDescription, longDescription } } }); return 'uppdaterad'; }
        await call('POST', '/v1/appEventLocalizations', { data: { type: 'appEventLocalizations', attributes: { locale, name, shortDescription, longDescription }, relationships: { appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
        return 'ny';
      });
    }
  }
}
if (cmd === 'bilder') {
  const E = EVENTS[a1], mapp = a2;
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte – kör skapa först');
  const lok = await alla(`/v1/appEvents/${ev.id}/localizations?limit=50`);
  for (const l of lok) {
    for (const [typ, fil] of [['EVENT_CARD', 'kort.jpg'], ['EVENT_DETAILS_PAGE', 'sida.jpg']]) {
      const loc = l.attributes.locale, egen = path.join(mapp, loc, fil), fall = path.join(mapp, fil);
      const f = fs.existsSync(egen) ? egen : fall;
      await steg(`  ${a1} ${loc} ${typ}`, async () => {
        const gamla = await alla(`/v1/appEventLocalizations/${l.id}/appEventScreenshots?limit=10`);
        for (const g of gamla.filter((x) => x.attributes.appEventAssetType === typ)) await call('DELETE', `/v1/appEventScreenshots/${g.id}`);
        const buf = fs.readFileSync(f);
        const res = (await call('POST', '/v1/appEventScreenshots', { data: { type: 'appEventScreenshots', attributes: { fileName: path.basename(f), fileSize: buf.length, appEventAssetType: typ }, relationships: { appEventLocalization: { data: { type: 'appEventLocalizations', id: l.id } } } } })).data;
        for (const op of res.attributes.uploadOperations) {
          const h = Object.fromEntries(op.requestHeaders.map((x) => [x.name, x.value]));
          const r = await fetch(op.url, { method: op.method, headers: h, body: buf.subarray(op.offset, op.offset + op.length) });
          if (!r.ok) throw new Error(`uppladdning ${r.status}`);
        }
        await call('PATCH', `/v1/appEventScreenshots/${res.id}`, { data: { type: 'appEventScreenshots', id: res.id, attributes: { uploaded: true } } });
        return path.relative(mapp, f);
      });
    }
  }
}
if (cmd === 'skicka') {
  const E = EVENTS[a1];
  const ev = (await finns()).find((x) => x.attributes.referenceName === E?.ref);
  if (!ev) throw new Error('händelsen finns inte');
  await steg(`${a1} → App Review`, async () => {
    const sub = await call('POST', '/v1/reviewSubmissions', { data: { type: 'reviewSubmissions', attributes: { platform: 'IOS' }, relationships: { app: { data: { type: 'apps', id: APP } } } } });
    await call('POST', '/v1/reviewSubmissionItems', { data: { type: 'reviewSubmissionItems', relationships: { reviewSubmission: { data: { type: 'reviewSubmissions', id: sub.data.id } }, appEvent: { data: { type: 'appEvents', id: ev.id } } } } });
    await call('PATCH', `/v1/reviewSubmissions/${sub.data.id}`, { data: { type: 'reviewSubmissions', id: sub.data.id, attributes: { submitted: true } } });
    return `inskickad (${sub.data.id})`;
  });
}
if (cmd === 'inskick') {
  // öppna inskick för appen; --stada avbryter tomma (utan poster) som blivit kvar efter ett misslyckat försök
  for (const r of await alla(`/v1/reviewSubmissions?filter[app]=${APP}&filter[platform]=IOS&limit=50`)) {
    if (['COMPLETE', 'CANCELING'].includes(r.attributes.state)) continue;
    const poster = await alla(`/v1/reviewSubmissions/${r.id}/items?limit=50`);
    console.log(r.id, r.attributes.state, r.attributes.submittedDate || '', `poster ${poster.length}`);
    if (a1 === '--stada' && !poster.length && r.attributes.state === 'READY_FOR_REVIEW') {
      // Apple låter inte tomma utkast avbrytas (409 not cancellable) – de skadar inte och kan återanvändas vid nästa inskick
      try { await call('PATCH', `/v1/reviewSubmissions/${r.id}`, { data: { type: 'reviewSubmissions', id: r.id, attributes: { canceled: true } } }); console.log('  avbruten (tom)'); }
      catch { console.log('  tomt utkast, går inte att avbryta (ofarligt)'); }
    }
  }
}
