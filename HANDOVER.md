# HANDOVER – Dustmote Attic (18 dec 2026, kväll)

## Läget
- **App Store:** 1.1 ute sedan 15 dec. **1.2 (bygge 3) inskickad 18 dec ~03:07** i reviewSubmission 754c522b (WAITING_FOR_REVIEW,
  AFTER_APPROVAL): nya skärmbilder och texter på 15 språk, Miljo-tillägget med Sonniss-slingorna. TestFlight: Carl INSTALLED.
  Kolla läget med `node app/tools/asc-app.mjs inskick`. Ett tomt utkast 7d1ebe0f går inte att avbryta och gör ingen skada.
- **Självuppdatering:** 1.1.1 ute (15 dec): delning med App Store-länken och «Fler spel» från appar.8bitcat.io.
- **Självuppdatering 1.1.2 ute (16 dec):** ljudfixen för iPhone (status 0 från Capacitors filserver, ab00402). Prov: `node tools/ljud-status0.mjs` (och `--gammal` som ska underkännas).
  Spelet har ännu inga ljudfiler (ingen `audio/`), så på telefonen hörs fortfarande syntljudet. Fixen gör att AI-ljudet faktiskt spelas när det kommer.
- **Självuppdatering 1.1.3 «Miljöljud» (17 dec):** miljöslingorna från Carls ja på «Slingor att godkänna» (16 dec 22:20):
  trähuset som knarrar (huset och alla rum på dagen), brasan i Biblioteket och vinden i fönstren på natten. Egen kanal,
  reglaget «Miljöljud» i Inställningar. Köket med kylskåp och vinden på natten är Sonniss-filer: de ligger bara lokalt och
  kommer med nästa App Store-bygge (se «Inför nästa bygge»). Utan dem blir natten trähuset och köket bara trähuset.
  Prov: `node tools/miljo-prov.mjs` (tre lägen) och `node tools/prov-mix.mjs --rum bibliotek|kok|natt|hus` (nivåerna).
- **Självuppdatering 1.1.4 «Guiden och vägen vidare» (18 dec):** apprapportens UX-del (u1–u5, m1–m3, p1): guiden där spelaren
  gör (grundregel 1c), brevet och notisfrågan visas efter resultatet (G.then), skylt för nästa dörr, Paus i rummet, tiden-slut
  visar det som var kvar, lyktan ovanför fingret och mätningen av guiden, butiken och köpen.
- **Självuppdateringar 18 dec (apprapportens alla 23 förslag):** 1.1.5 «Animationer» (a1–a6), 1.1.6 «Julvinden» (s5, rum 13
  18 dec–6 jan, `?jul=1` tvingar på, `?jul=0` av), 1.1.7 «Kombo» (s1 + djuplänken dustmote://julvinden), 1.1.8 «Samlingar» (s2),
  1.1.9 «Ottilias gåta» (s3, brev 13 «Vindsluckan»), 1.1.10 «Gåtläget» (s4, femte läget, 52 gåtor), 1.1.11 «Inred huset» (s6),
  1.2.0 = App Store-bygget 1.2 (p2: ny första skärmbild, nyckelord, vintertexter, tillägget Miljo med Sonniss-slingorna i app-skalet).
- **App Store-händelsen «The Yule Attic»** (id 6848888100, 18 dec–6 jan) skickades in 18 dec. Verktyg: `app/tools/asc-event.mjs`
  (`lage`, `skapa`, `bilder`, `skicka`, `inskick [--stada]`), bilderna ur rummet med `tools/eventbild.mjs`.
- **PPO-ikontest (p2) väntar:** alternativa ikoner måste ligga i byggets asset-katalog («include all app icon assets»), och det har
  hembygget med xtool inte visat att det klarar. Testa först skärmbilderna med PPO, som inte kräver bygge (grundregel 13).
- **Kvar:** AI-ljudet (4 låtar + 21 ljud) som självuppdatering med **nästa lediga nummer** (kolla `version.json`; 1.1.2–1.1.11 och 1.2.0 är använda). När AI-effekterna
  kommer: mät om med `node tools/prov-mix.mjs` och skriv in den nya effektmedianen i `EFF` i js/sound.js, annars hamnar
  miljöslingorna fel mot de nya (starkare) effekterna.
- **Ljudjobbet job-000051 är PAUSAT** (stoppvakten 16 dec 06:39: ingen process, PID 106740 finns inte längre). `ai-ljud/` ligger i `D:\GamesProjects\ai-ljud\` (inte i det här repot). Ta upp det igen med `jobb.mjs kor job-000051 …` enligt nedan när kön tillåter.

## Inför nästa bygge

**Gjort i bygget 1.2 (18 dec):** punkterna 1–2 nedan är inkopplade (ios-linux/mall/MiljoPlugin.swift, forbered.sh, xtool.yml,
kontroll i bygg.sh). Står kvar som beskrivning.

**Sonniss-slingorna läses från appens egna filer (regeln från App Store-läget 17 dec, gäller tills Carl säger annat).**
`kok_kyl` och `vind_fonster_vissel` har Sonniss-licensen och får inte spridas som lösa filer: repot och GitHub Pages
är publika och självuppdateringens zip ligger där. De står i .gitignore, app/build.mjs filtrerar bort dem ur app/www
(alltså också ur `cap sync`:s public/) och app/paket.mjs stoppar om de ändå hamnar i paketet. Bygg inget nytt bara för
det här, utan gör det i nästa bygge som ändå görs. Förlaga: Hollowmere (d83ef27).

1. **Filerna:** hämta dem från `D:\GamesProjects\ljudbibliotek\slingor\inomhus\kok_kyl.m4a` och
   `…\slingor\vader\vind_fonster_vissel.m4a` till `audio/miljo/` (lokalt, ignoreras av git). I `ios-linux/forbered.sh`:
   kopiera dem till `$UT/res/miljo/` och lägg `- res/miljo` under `resources:` i `ios-linux/mall/xtool.yml`.
2. **Tillägget Miljo:** en liten Swift-fil i `ios-linux/mall/` (som de andra pluginerna i `XtoolPluginer.swift`),
   `@objc(MiljoPlugin) public class MiljoPlugin: CAPPlugin, CAPBridgedPlugin` med jsName `Miljo` och metoden `sokvag`,
   som svarar `call.resolve(["sokvag": Bundle.main.resourceURL!.appendingPathComponent("miljo").path])`. Lägg
   `MiljoPlugin.self` i `XtoolPluginer.klasser`, `MiljoPlugin` i packageClassList i capacitor.config.json och kopiera
   filen till `Sources/$APPNAMN/` i forbered.sh. bygg.sh kollar då själv att pluginen finns i binären.
3. **js/sound.js är redan klar:** `envPath()` frågar `Capacitor.Plugins.Miljo.sokvag()` för filer med `sonniss: true`
   och laddar `Capacitor.convertFileSrc('file://' + sokvag + '/' + fil + '.m4a')`. Saknas tillägget eller filen faller
   lagret tillbaka på trähuset (natten) eller hoppas över (köket). loadBuf godtar status 0.
4. **Prov:** `node tools/miljo-prov.mjs` (läget «skal» låtsas tillägget och kollar att Sonniss-filerna aldrig hämtas
   från audio/miljo/). Kolla `unzip -l app-paket/dustmote-<v>.zip | grep miljo` (bara de två CC0-filerna), att .ipa:n
   har `miljo/kok_kyl.m4a` och `miljo/vind_fonster_vissel.m4a`, och på TestFlight att köket och natten hörs även efter
   en självuppdatering (starta två gånger).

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
3. Mät om miljöslingorna (`EFF`, se ovan). Släpp: `node tools/slapp.mjs <nästa lediga> "Musik och ljud"` i `D:\GamesProjects\dustmote-attic`. Pushen går via `tools/push.sh` (8bitcat-kontot).
4. Kolla att `https://8bitcat.github.io/dustmote-attic/version.json` visar den nya versionen och att zip-filen svarar 200.
5. Har kedjan inte redan gjort det: ta bort raden «Dustmote-ljud» i `_lock/KO.md` och skriv «din tur» till nästa.
6. Uppdatera BESLUT.md, `fasText` i `studio/fabrik/koncept/k-202612132017-3.json` och minnet. Rapportera till appstore-oversikt-4e.

## Om jobbet fallerar
- Kedjan hoppar över färdiga filer, så den kan startas om på samma sätt: Start-Process med kommandot ovan.
- Kör aldrig `gen_dm_*.py` direkt, bara via kedjan och kön.
