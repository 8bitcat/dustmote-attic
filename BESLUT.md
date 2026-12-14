# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 14 dec
- 2026-12-14 07:40 Startsignalen kom från Kontrolltornet. Sessionen heter dustmote-attic-6e i ListAgents (verktyget kan inte döpa om sessionen själv).
- 2026-12-14 Namnet Dustmote Attic var ledigt: Apple ID 6846996345, bundle-id io.eightbitcat.dustmoteattic (App ID 4QWF8DZLPU). App Privacy och DSA satta av ny-app.mjs.
- 2026-12-14 Förlaga för appskalet: Kitebell Tower (samma konceptfabrik, inskickad 1.0). Kopierat: köp, notiser, statistik (stats8), betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux) och ASC-verktyg. Spelet, menyerna och grafiken skrivs nytt för Dustmote Attic.
- 2026-12-14 Grafiken handpixlas i kod (som Kitebell, Santa Surfer och Pebblepond): rummen komponeras av ett skript av möbler, väggar och föremålssprites, så att varje föremål får en exakt klickruta. GPU-kön har ~16 jobb före (många timmar), och en enhetlig handpixlad stil passar bättre i 16-bitarsformatet än skalade AI-bilder. Konceptets Z-Image-bakgrunder kan komma senare via självuppdateringen.
- 2026-12-14 Musik och ljud görs lokalt med ACE-Step (4 låtar: meny, rum, natt, brev) och Stable Audio (21 ljud) via GPU-kön (job-000051, rad 35). Kedjan ai-ljud/dm_kedja.sh väntar själv på sin tur. Tills dess spelar spelet syntljud som reserv; AI-ljudet går ut med självuppdateringen. Orpheus-uppläsning av breven kommer inte i 1.0.
- 2026-12-14 Språk: engelska och svenska, som de andra 8bitcat-spelen.
- 2026-12-14: Köpen har Sverige som basland med konceptets priser: Husnyckeln 49 kr (engångsköp), Förstoringsglas 29 kr och Nattlampa 19 kr (förbrukningsbara). Apple räknar om priserna för andra länder. Alla länder utom Kina.
- 2026-12-14: Kategorin är Spel → Pussel + Casual och åldersgränsen 4+. App Privacy: spelinnehåll och användar-id för appens funktion, plus anonym statistik. Ingenting är kopplat till personen och ingenting spåras.
- 2026-12-14: Erbjudandena kommer tidigast i rum 3. Förstoringsglaset visas från rum 3, Husnyckeln vid den fjärde dörren och Nattlampan när tiden tar slut i nattläget från rum 3. Varje erbjudande visas en gång.
- 2026-12-14: Servern dustmote.8bitcat.io är driftsatt (Cloudflare gratisnivå, ingen ny kostnad). Kompis-pushen lyder «{namn} hittade allt i dagens rum på m:ss». Servertestet är godkänt.
- 2026-12-14: Ny ikon: ett förstoringsglas över en gyllene nyckel på en dammig vind med ett ljusstreck. Den är ritad i kod med spelets egen nyckel-sprite, utan alfakanal.
- 2026-12-14: 1.0 (1) är inskickad till App Review med de tre köpen i samma inskick (reviewSubmission 4cb3a7aa-e42d-427b-91ed-337b08c8ae1e). Den släpps automatiskt när den godkänts (AFTER_APPROVAL). Regeln är att inte fråga Carl före inskick.
- 2026-12-14: 1.0 skickades in med spelets syntljud. AI-musiken och AI-ljuden ligger i grafikkortets kö (job-000051, rad 35, ai-ljud/dm_kedja.sh) och släpps som självuppdatering (tools/slapp.mjs) efter godkännandet, som Frostline gjorde. Det är rekommenderat val, eftersom kön har många timmar kvar.
- 2026-12-14: Grafiken är gjord med egna skript i koden (js/sprites.js, js/room.js, tools/ikon.html), inte med AI-bilder. Spelet finns på engelska och svenska. Fler språk (15) kommer i nästa uppdatering.
- 2026-12-14 13:05: «Pusha alla» från tornet. 1.0 är redan inskickad (WAITING_FOR_REVIEW), så det finns inget nytt bygge att göra. Rekommenderat val: vänta på granskningen och på grafikkortskön (rad 35, cirka 16 jobb före). AI-ljudet och de 15 språken släpps tillsammans som självuppdatering 1.0.1. Inget av det kräver ett nytt App Store-bygge.
