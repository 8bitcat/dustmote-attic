# Dustmote Attic

*Gömda föremål* · koncept k-202612132017-3 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-14 07:39:08

> Spelaren letar efter gömda föremål i stökiga pixelrum i ett gammalt uppfinnarhus och ställer i ordning ett rum i taget.

Spelaren har ärvt Kvistgården efter sin gammelfaster, en uppfinnare som sparade allt. Varje rum gömmer föremål som berättar en bit av hennes liv. Ju mer spelaren hittar, desto mer kan hen städa, laga och flytta in.

## Så spelas det
- Välj ett rum i husvyn
- Listan visar 8 föremål längst ned, som bild eller skugga
- Nyp för att zooma och tryck på föremålen i rummet
- Ett felaktigt tryck kostar några sekunder
- Den som hittar allt före tidens slut får stjärnor och nycklar
- Ett minnesbrev från gammelfastern öppnas
- Lås upp nästa rum, eller spela samma rum i nattläge

## Kärnloop
- Leta efter och tryck på föremålen i listan
- Klara rummet innan tiden tar slut
- Få nycklar och minnesbitar
- Laga och öppna nästa rum

## Huvudskärmen (skiss)
```
+----------------------------+
| Biblioteket  6/8   0:47    |
|  _______________________   |
| | ### books  o  ###  [] |  |
| |  @ lampa    %   ~~~   |  |
| | [kista]   ? (zoom)    |  |
| |_______________________|  |
|                            |
| Hitta:                     |
| [ugglesigill] [fickur] [x] |
| [nyckel]  [glas]  [fjader] |
| [Ledtråd 3]  [Hus] [Butik] |
+----------------------------+
```

## Progression
Huset har 12 rum med fyra lägen var: dag, natt, bara skuggor och omkastad lista. Husvyn visar nästa låsta dörr och hur många nycklar den kräver. I samlarboken fylls föremål och minnesbrev på, och de färdiga rummen kan inredas.

## Skäl att komma tillbaka
- Dagens rum, med blandade föremål och samma lista för alla
- Samlarboken och gammelfasterns brev, där nästa kapitel saknas
- Ett halvt inrett hus och en förlåtande streak med frysskydd

## Notiser
- Lokal: «Det knakar på vinden – ett nytt rum har öppnats»
- Lokal: «Dagens föremål: den förlorade fickklockan»
- Server: «Sara hittade allt i Biblioteket på 41 sekunder»

## Så får vi folk att betala
Alla rum går att spela gratis med nycklar som tjänas i spelet. Köpen ger ledtrådar och extra tid, och öppnar nya rum snabbare. Spelare av gömda föremål betalar gärna för att slippa fastna på det sista föremålet.

- Förstoringsglas (29 kr): 10 ledtrådar som pekar ut ett föremål – erbjuds: När ett eller två föremål återstår och mindre än 15 sekunder är kvar
- Husnyckeln (49 kr): Öppnar alla kommande rum direkt och ger dubbla nycklar – erbjuds: Efter rum 3, när den första låsta dörren visas
- Nattlampa (19 kr): +30 sekunder i 10 rum – erbjuds: Första gången spelaren förlorar på tid i nattläge

Första erbjudandet: När tiden håller på att ta slut med ett föremål kvar, tidigast i rum 3. Inga annonser. Varje rum går att klara utan ledtrådar, och nycklarna tjänas genom att spela.

## Stil
Detaljrik 16-bitars pixelgrafik med varmt dammigt ljus. Rummen är fulla av böcker, kugghjul, mässingsinstrument, kistor, fågelburar och torkade blommor. Spelarens figur bär en lykta, och gammelfastern syns på porträtt och i brev.

Palett: #2a1d1a, #8a6a4f, #f2e2c0, #c9463d, #5fa8a0

## Ljud
Stillsam pianomusik med speldosa och klockor som tickar (ACE-Step). Ett mjukt ding vid rätt föremål, ett dovt knack vid fel och ett damm-pust när ett rum blir klart. Gammelfasterns brev läses upp med Orpheus.

## Motor
Ny scenmotor med zoom, klickrutor och tidtagning. Rummen komponeras av ett skript från en Z-Image-bakgrund och placerade föremålssprites, så att varje föremål har en exakt klickruta. Husvyn och rumsupplåsningen kommer från School Tycoon.

## Konkurrensen i App Store (App Store-data)
- June's Journey: Hidden Objects (wooga gmbh): 328614 betyg, 4.6★, Free
- Hidden Objects: Puzzle Games (AZUR INTERACTIVE GAMES LIMITED): 296724 betyg, 4.6★, Free
- Hidden Object Games: Seek It (NimbleMind Network Inc.): 200074 betyg, 4.9★, Free
- Find Hidden Objects - Spot It! (YOLO OYUN YAZILIM VE PAZARLAMA ANONIM SIRKETI): 186357 betyg, 4.9★, Free
- Found It! Hidden Object Game (Lion Studios Plus LLC): 162899 betyg, 4.8★, Free

## Risker
- Pixelföremål kan bli för små att träffa på en telefon, så zoom och generösa klickrutor krävs
- Genren kräver mycket grafik per rum
- AI-bilderna måste komponeras så att föremålen syns utan att vara uppenbara

## Varför
Gömda föremål har en stor, lojal och betalningsvillig publik, men nästan inga spel i pixelgrafik. Vår bild-AI och föremålsskriptet gör det billigt att fylla huset med nya rum.

Konceptsidan med bilder: https://claude.ai/artifact/Eiz97cNP9WB3rakyb721o8
