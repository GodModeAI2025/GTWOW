# Kronhafen · Die Gilde der Raben

Kael und Mara wollen eine Zollkutsche ausrauben. Statt Gold finden sie Steuerbescheide für längst Verstorbene. Und einen für jemanden, der morgen sterben soll.

[**Spielszene als GIF** · 3,6 s](bilder/spiel.gif) · [Vorher und nachher](PROMPT.md#bildvergleich) · [Steuerung](PROMPT.md#bedienung) · [Architektur](docs/ARCHITEKTUR.md)

## [Direkt in Kronhafen spielen](https://godmodeai2025.github.io/GTWOW/)

[![Kael vor der Kronfeste auf dem Goldmarkt](docs/Goldmarkt.jpg)](https://godmodeai2025.github.io/GTWOW/)

Der Link öffnet das Spiel direkt im Browser. Für die Offline-Version die Datei [index.html](https://raw.githubusercontent.com/GodModeAI2025/GTWOW/main/index.html) lokal speichern und in einem Browser mit WebGL 2 und aktiver Grafikbeschleunigung öffnen. Das Spiel läuft lokal, auch ohne Internet. Alle Texturen, Schriften, Klänge und die 3D-Engine sind in der Datei enthalten oder werden beim Spielen erzeugt. Es gibt keinen Server und keinen Account.

### Erste Mission
Gehe auf dem Goldmarkt mit W auf Mara unter dem gelben Ausrufezeichen zu und drücke E. Nimm den Auftrag an. Die gelbe Linie auf der Minikarte führt zum Zollwagen. Wenn du einer Patrouille entkommen willst, nutze den Rauch und reite um eine Ecke. Du kannst auch vor dem ersten Gespräch die ganze Stadt erkunden.

### Auf der Flucht

Geh zum Ausprobieren am Goldmarkt geradeaus an Mara vorbei. Rechts am Stand steht eine Marktkutsche. Geh neben den Kutscher und drücke **E**. Deine Figur zieht ihn vom Bock und steigt auf. Du kannst W schon während des Aufsteigens halten. Die erste Story-Mission verlangt die **Zollkutsche** am östlichen Ende der Straße.

Lass vor der Kurve W los. Der Wagen rollt weiter und folgt dem Pferd auf einer engeren Spur. Drücke **R**, um abzubremsen und abzusteigen. Zu Fuß hältst du **F** oder die **rechte Maustaste**, um eine Wache im Blick zu behalten. Wenn die Raute golden wird, ist sie in Reichweite. Weiche mit **S** zurück und wirke mit **1** oder Linksklick einen Zauber.

| Eingabe | Aktion |
| --- | --- |
| W / S | Vorwärts laufen oder mit dem Blick nach vorn zurückweichen |
| A / D | Nach links oder rechts laufen |
| Rechte Maustaste oder F halten | Wache anvisieren, mit A/D seitlich ausweichen und beim Zurückweichen zaubern |
| Im Sattel oder auf dem Wagen | W beschleunigt, A/D lenken, S bremst und setzt zurück. Die Leertaste bremst bis zum Stand. |
| Shift / Leertaste | Sprinten / zu Fuß springen |
| Maus ziehen / Pfeile | Kamera drehen |
| Mausrad / C | Zoom / Kamera hinter die Figur setzen |
| E | Gespräch beginnen, Fahrzeug übernehmen, aufsteigen, absteigen, Truhe öffnen |
| Q / Porträt | Nach der ersten Zusage zwischen Kael und Mara wechseln |
| 1 / kurzer Linksklick | Kettenblitz mit Kael oder Flammenkreis mit Mara |
| 2 / 3 / 4 | Spurt / Rauch / Heiltrank |
| R | Eigenes Pferd rufen oder absteigen |
| M / J / B | Stadtplan / Auftragsbuch / Handel |
| T / H / Esc | Ton / Hilfe / Pause und Grafikqualität |
| Enter / Ziffern | Erste Antwort / Antwort oder Rune auswählen |

### Touch
Im Querformat links steuern, rechts die Szene ziehen. Tippe auf das Fadenkreuz, um die Zielhilfe ein- und auszuschalten. Im Sattel und auf der Kutsche wird die Sprungtaste zur Bremse. Die Darstellung wurde in der Chrome-Emulation geprüft. Eine Abnahme auf Mobilgeräten steht aus.

### Speichern
Der Spielstand liegt unter dem Schlüssel `kronhafen-raben-v1` im lokalen Speicher des Browsers, sofern dieser ihn bei lokalen Dateien zulässt. Browserprofile, private Fenster und ein verschobener Dateipfad können einen eigenen oder nur vorübergehenden Spielstand haben. Die Pause zeigt den Speicherstatus. Ein laufendes Rennen, der aktuelle Dialog und flüchtige Effekte werden beim Neuladen beendet. Mit „Neues Spiel“ und anschließender ausdrücklicher Bestätigung kannst du von vorne anfangen.

## In der Stadt

Auf der Karte führt ein Klick zum gewünschten Ziel. Wähle „Hauptauftrag“, um zur Geschichte zurückzukehren.

- **Erkundung** · Die Stadt umfasst u. a. Goldmarkt, Osthafen, Salzkai, Gildenviertel und Nebelwald. Zwölf Truhen sind über das Stadtgebiet verteilt. Die Gebäude werden von außen bespielt.
- **Stall** · Finde die verschwundene Königin, um Rost jederzeit rufen zu können.
- **Post** · Zwei unzustellbare Liebesbriefe können den Einbruch vereinfachen.
- **Salzkai** · Bring drei stumme Glocken zum Klingen. Ihr Klang verschafft dir beim Coup einen Vorteil.
- **Brückenrennen** · Passiere alle acht Tore in 64 Sekunden. Deine Bestzeit bleibt gespeichert.
- **Hehler** · Nimm zu Fuß einen Auftrag an und übernimm die bezeichnete Kutsche mit E. Wiederholbare Aufträge bringen je 180 Gold.
- **Schenke** · Spiele um fünf Gold, übernachte oder kaufe einen Anteil für regelmäßige Einnahmen.
- **Ruf** · Hilf der Bevölkerung, um Vergünstigungen im Handel zu bekommen. Deine Entscheidungen wirken sich auf den Ruf aus.

## Quellcode und Tests

Für Änderungen werden Node.js und npm verwendet. Zum Spielen ist nur die fertige HTML-Datei erforderlich.

```sh
npm ci
npm run build
npm test
node release.cjs
```

GitHub Pages veröffentlicht die Datei `index.html` aus dem Stammverzeichnis von `main`. Der Build erzeugt diese Datei aus dem HTML-Gerüst in `src/`, den Modulen, Grafiken und Schriften. Nach Änderungen `npm run build` ausführen und die erzeugte Datei zusammen mit den Quellen einchecken.

Die Tests setzen lokal installiertes Google Chrome voraus. Sie öffnen eigene temporäre Browserprofile und erzeugen Screenshots im Projektordner.

| Datei | Inhalt |
| --- | --- |
| src/game.js | Spielschleife, Kampagne, Aufträge, Eingaben, Verfolgung, Sound und Spielstand |
| src/motion.js | Bewegungsrichtung, Beschleunigung, Bremsweg, Lenkung und Kollisionen des Gespanns |
| src/boarding.js | Aufsteigen, Kutscher vom Bock ziehen, Absteigen und Übergänge zwischen den Bewegungen |
| src/world.js | Stadt, Gebäude, Landschaft, Wetter und Kollisionen |
| src/actors.js und src/skybeast.js | Animierte Figuren, Pferde, Wagen und Flugdrache |
| src/art.js | Geometrie, Materialien, Texturen, Shader und Zusammenfassung starrer Oberflächen |
| src/nav.js | Wegfindung, Stadtplan und Minikarte |
| src/index.html und src/hud.css | Bedienelemente, Dialoge und Touch-Layout |
| motion.cjs | Rückwärtslaufen, Anvisieren, Zaubern, Übernahme, Fahrverhalten und erneutes Aufsteigen |
| smoke.cjs | Beide Coup-Varianten, drei Enden, Nebenaufträge, Festnahme und Neuladen. Überspringt Laufwege und beschleunigt ausgewählte Spielabschnitte. |
| journey.cjs | Erste Mission und acht Renntore mit Tastatursteuerung ohne Positionssprünge |
| release.cjs | Prüft die fertige HTML-Datei offline mit Desktop- und Touch-Eingaben |
| BILDER.md | Bildquellen und Generierungsanweisungen |
| SPIELDESIGN.md | Recherchierte Spielsysteme und ihre Umsetzung |

Die Browserfassung enthält die Lizenzhinweise für Three.js, Cinzel und Alegreya Sans. Die Bilddateien sind eigens erstellte Texturen und Illustrationen. Alle Figuren, Dialoge, Orte und 3D-Modelle sind für Kronhafen entworfen.
