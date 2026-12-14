# Beslut (Carl frågas inte – rekommenderat val, en rad per beslut)

## 14 dec
- 2026-12-14 07:40 Startsignalen kom från Kontrolltornet. Sessionen heter dustmote-attic-6e i ListAgents (verktyget kan inte döpa om sessionen själv).
- 2026-12-14 Namnet Dustmote Attic var ledigt: Apple ID 6846996345, bundle-id io.eightbitcat.dustmoteattic (App ID 4QWF8DZLPU). App Privacy och DSA satta av ny-app.mjs.
- 2026-12-14 Förlaga för appskalet: Kitebell Tower (samma konceptfabrik, inskickad 1.0). Kopierat: köp, notiser, statistik (stats8), betygsfråga, kompisserver, självuppdatering, hemmabygge (ios-linux) och ASC-verktyg. Spelet, menyerna och grafiken skrivs nytt för Dustmote Attic.
- 2026-12-14 Grafiken handpixlas i kod (som Kitebell, Santa Surfer och Pebblepond): rummen komponeras av ett skript av möbler, väggar och föremålssprites, så att varje föremål får en exakt klickruta. GPU-kön har ~16 jobb före (många timmar), och en enhetlig handpixlad stil passar bättre i 16-bitarsformatet än skalade AI-bilder. Konceptets Z-Image-bakgrunder kan komma senare via självuppdateringen.
- 2026-12-14 Musik och ljud görs lokalt med ACE-Step (4 låtar: meny, rum, natt, brev) och Stable Audio (21 ljud) via GPU-kön (job-000051, rad 35). Kedjan ai-ljud/dm_kedja.sh väntar själv på sin tur. Tills dess spelar spelet syntljud som reserv; AI-ljudet går ut med självuppdateringen. Orpheus-uppläsning av breven kommer inte i 1.0.
- 2026-12-14 Språk: engelska och svenska, som de andra 8bitcat-spelen.
