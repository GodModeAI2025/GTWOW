# Kronhafen · Die Gilde der Raben

Kael und Mara wollen eine Zollkutsche ausrauben. Statt Gold finden sie Steuerbescheide für längst Verstorbene. Und einen für jemanden, der morgen sterben soll.

## [Direkt in Kronhafen spielen](https://godmodeai2025.github.io/GTWOW/)

[![Kael vor der Kronfeste auf dem Goldmarkt](docs/Goldmarkt.jpg)](https://godmodeai2025.github.io/GTWOW/)

Der Link öffnet das Spiel direkt im Browser. Für die Offline-Version die Datei [index.html](https://raw.githubusercontent.com/GodModeAI2025/GTWOW/main/index.html) lokal speichern und in einem Browser mit WebGL 2 und aktiver Grafikbeschleunigung öffnen. Das Spiel läuft lokal, auch ohne Internet. Alle Texturen, Schriften, Klänge und die 3D-Engine sind in der Datei enthalten oder werden beim Spielen erzeugt. Es gibt keinen Server und keinen Account.

### Erste Mission
Gehe auf dem Goldmarkt mit W auf Mara unter dem gelben Ausrufezeichen zu und drücke E. Nimm den Auftrag an. Die gelbe Linie auf der Minikarte führt zum Zollwagen. Wenn du einer Patrouille entkommen willst, nutze den Rauch und reite um eine Ecke. Du kannst auch vor dem ersten Gespräch die ganze Stadt erkunden.

| Eingabe | Aktion |
| --- | --- |
| W A S D | Relativ zur Blickrichtung bewegen, reiten oder fahren |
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
Im Querformat links steuern, rechts die Szene ziehen. E, Sprung, Fähigkeiten und Menüs sind antippbar. Die Darstellung wurde in der Chrome-Emulation geprüft. Eine Abnahme auf Mobilgeräten steht aus.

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
| src/world.js | Stadt, Gebäude, Landschaft, Wetter und Kollisionen |
| src/actors.js und src/skybeast.js | Animierte Figuren, Pferde, Wagen und Flugdrache |
| src/art.js | Geometrie, Materialien, Texturen, Shader und Zusammenfassung starrer Oberflächen |
| src/nav.js | Wegfindung, Stadtplan und Minikarte |
| src/index.html und src/hud.css | Bedienelemente, Dialoge und Touch-Layout |
| smoke.cjs | Beide Coup-Varianten, drei Enden, Nebenaufträge, Festnahme und Neuladen. Überspringt Laufwege und beschleunigt ausgewählte Spielabschnitte. |
| journey.cjs | Erste Mission und acht Renntore mit Tastatursteuerung ohne Positionssprünge |
| release.cjs | Prüft die fertige HTML-Datei offline mit Desktop- und Touch-Eingaben |
| BILDER.md | Bildquellen und Generierungsanweisungen |
| SPIELDESIGN.md | Recherchierte Spielsysteme und ihre Umsetzung |

Die Browserfassung enthält die Lizenzhinweise für Three.js, Cinzel und Alegreya Sans. Die Bilddateien sind eigens erstellte Texturen und Illustrationen. Alle Figuren, Dialoge, Orte und 3D-Modelle sind für Kronhafen entworfen.
