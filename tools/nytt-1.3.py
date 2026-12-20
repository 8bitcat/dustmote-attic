# What's New för App Store 1.3 (Game Center) på de 15 språken → kodblocket efter **What's New** i app/appstore*.md
import re
NYTT = {
 'appstore-en.md': "Game Center is here:\n• 17 achievements with hand-drawn medals\n• Leaderboards for stars, best combo and the Daily Room\n• World in the Daily Room shows the fastest times everywhere\n• Sharing opens the iPhone share sheet",
 'appstore.md': "Game Center är här:\n• 17 prestationer med handritade medaljer\n• Topplistor för stjärnor, bästa kombo och dagens rum\n• Världen i dagens rum visar de snabbaste tiderna i hela världen\n• Dela öppnar iPhones delningsruta",
 'appstore-de-DE.md': "Game Center ist da:\n• 17 Erfolge mit handgezeichneten Medaillen\n• Bestenlisten für Sterne, beste Kombo und den Raum des Tages\n• Welt im Raum des Tages zeigt die schnellsten Zeiten weltweit\n• Teilen öffnet das iPhone-Teilen-Menü",
 'appstore-fr-FR.md': "Game Center est là :\n• 17 succès avec des médailles dessinées à la main\n• Classements des étoiles, du meilleur combo et de la pièce du jour\n• Monde, dans la pièce du jour, montre les temps les plus rapides du monde entier\n• Partager ouvre la feuille de partage de l'iPhone",
 'appstore-es-ES.md': "Llega Game Center:\n• 17 logros con medallas dibujadas a mano\n• Clasificaciones de estrellas, mejor combo y sala del día\n• Mundo, en la sala del día, muestra los tiempos más rápidos de todo el mundo\n• Compartir abre el menú de compartir del iPhone",
 'appstore-it.md': "Arriva Game Center:\n• 17 obiettivi con medaglie disegnate a mano\n• Classifiche di stelle, miglior combo e stanza del giorno\n• Mondo, nella stanza del giorno, mostra i tempi più veloci in tutto il mondo\n• Condividi apre il foglio di condivisione dell'iPhone",
 'appstore-pt-BR.md': "Chegou o Game Center:\n• 17 conquistas com medalhas desenhadas à mão\n• Placares de estrelas, melhor combo e sala do dia\n• Mundo, na sala do dia, mostra os tempos mais rápidos do mundo todo\n• Compartilhar abre a folha de compartilhamento do iPhone",
 'appstore-nl-NL.md': "Game Center is er:\n• 17 prestaties met handgetekende medailles\n• Ranglijsten voor sterren, beste combo en de kamer van de dag\n• Wereld in de kamer van de dag toont de snelste tijden overal\n• Delen opent het deelmenu van de iPhone",
 'appstore-da.md': "Game Center er her:\n• 17 præstationer med håndtegnede medaljer\n• Ranglister for stjerner, bedste kombo og dagens rum\n• Verden i dagens rum viser de hurtigste tider i hele verden\n• Del åbner iPhonens delingsmenu",
 'appstore-no.md': "Game Center er her:\n• 17 prestasjoner med håndtegnede medaljer\n• Topplister for stjerner, beste kombo og dagens rom\n• Verden i dagens rom viser de raskeste tidene i hele verden\n• Del åpner iPhones delingsark",
 'appstore-fi.md': "Game Center on täällä:\n• 17 saavutusta käsin piirretyin mitalein\n• Tulostaulut tähdille, parhaalle kombolle ja päivän huoneelle\n• Maailma päivän huoneessa näyttää nopeimmat ajat kaikkialta\n• Jaa avaa iPhonen jakovalikon",
 'appstore-pl.md': "Nadchodzi Game Center:\n• 17 osiągnięć z ręcznie rysowanymi medalami\n• Rankingi gwiazdek, najlepszego kombo i pokoju dnia\n• Świat w pokoju dnia pokazuje najszybsze czasy na całym świecie\n• Udostępnij otwiera menu udostępniania iPhone'a",
 'appstore-tr.md': "Game Center geldi:\n• Elle çizilmiş madalyalarla 17 başarı\n• Yıldızlar, en iyi kombo ve günün odası için lider tabloları\n• Günün odasındaki Dünya, her yerden en hızlı süreleri gösterir\n• Paylaş, iPhone paylaşım menüsünü açar",
 'appstore-id.md': "Game Center telah hadir:\n• 17 pencapaian dengan medali gambar tangan\n• Papan peringkat untuk bintang, kombo terbaik, dan ruang harian\n• Dunia di ruang harian menampilkan waktu tercepat di seluruh dunia\n• Bagikan membuka lembar berbagi iPhone",
 'appstore-ms.md': "Game Center sudah tiba:\n• 17 pencapaian dengan pingat lukisan tangan\n• Papan pendahulu untuk bintang, kombo terbaik dan bilik harian\n• Dunia dalam bilik harian menunjukkan masa terpantas di seluruh dunia\n• Kongsi membuka helaian perkongsian iPhone",
}
for f, t in NYTT.items():
    p = 'app/' + f
    raw = open(p, encoding='utf8', newline='').read()
    crlf = '\r\n' in raw
    s = raw.replace('\r\n', '\n')
    m = re.search(r"(\*\*What's New\*\*[^\n]*\n```\n)([\s\S]*?)(\n```)", s)
    assert m, f
    s = s[:m.start(2)] + t + s[m.end(2):]
    if crlf: s = s.replace('\n', '\r\n')
    open(p, 'w', encoding='utf8', newline='').write(s)
    print(f, len(t))
