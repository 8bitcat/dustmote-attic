# HANDOVER – Dustmote Attic (16 dec 2026)

## Läget
- **App Store:** 1.1 ute sedan 15 dec (App Store-sidan på 15 språk). Ingen version ligger hos Apple.
- **Självuppdatering:** 1.1.1 ute (15 dec): delning med App Store-länken och «Fler spel» från appar.8bitcat.io.
- **Självuppdatering 1.1.2 ute (16 dec):** ljudfixen för iPhone (status 0 från Capacitors filserver, ab00402). Prov: `node tools/ljud-status0.mjs` (och `--gammal` som ska underkännas).
  Spelet har ännu inga ljudfiler (ingen `audio/`), så på telefonen hörs fortfarande syntljudet. Fixen gör att AI-ljudet faktiskt spelas när det kommer.
- **Kvar:** AI-ljudet (4 låtar + 21 ljud) som självuppdatering **1.1.3** (inte 1.1.2, det numret är använt).
- **Ljudjobbet job-000051 är PAUSAT** (stoppvakten 16 dec 06:39: ingen process, PID 106740 finns inte längre). `ai-ljud/` ligger i `D:\GamesProjects\ai-ljud\` (inte i det här repot). Ta upp det igen med `jobb.mjs kor job-000051 …` enligt nedan när kön tillåter.

## Ljudjobbet (körs fristående, inte i någon Claude-session)
- Jobb **job-000051** (gpu:35) i grafikkortskön, startat 09:51 med `jobb.mjs kor` som fristående process, **PID 106740** (node).
  - Kommando: `node jobb.mjs kor job-000051 --vakta ai-ljud/ut-dm --vakta ai-ljud/ut-dm-kedja.log -- bash ai-ljud/dm_jobb.sh`
  - `dm_jobb.sh` kör `dm_kedja.sh` (grafikkortet, ~55 min) och sedan `dm_valj.py auto` (val och kodning, utan grafikkort).
  - Loggar: `ai-ljud/ut-dm-jobb.log` (kor), `ai-ljud/ut-dm-kedja.log` (kedjan), `ai-ljud/ut-dm-valj.log` (valet).
  - `kor` markerar jobbet klart eller fel själv och släpper grafikkortet.
- Kolla: `node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs visa job-000051`.

## När tornet väcker dig (jobbet klart)
1. Kolla att `ut-dm-kedja.log` slutar med «ALLT KLART» och att `ut-dm-valj.log` saknar fel.
2. Kolla att ljuden ligger i spelets `audio/` och låter rätt: kör `node tools/shot.mjs sv` och `node tools/utan-nat.mjs`.
3. Släpp: `node tools/slapp.mjs 1.1.3 "Musik och ljud"` i `D:\GamesProjects\dustmote-attic`. Pushen går via `tools/push.sh` (8bitcat-kontot).
4. Kolla att `https://8bitcat.github.io/dustmote-attic/version.json` visar 1.1.3 och att zip-filen svarar 200.
5. Har kedjan inte redan gjort det: ta bort raden «Dustmote-ljud» i `_lock/KO.md` och skriv «din tur» till nästa.
6. Uppdatera BESLUT.md, `fasText` i `studio/fabrik/koncept/k-202612132017-3.json` och minnet. Rapportera till appstore-oversikt-4e.

## Om jobbet fallerar
- Kedjan hoppar över färdiga filer, så den kan startas om på samma sätt: Start-Process med kommandot ovan.
- Kör aldrig `gen_dm_*.py` direkt, bara via kedjan och kön.
