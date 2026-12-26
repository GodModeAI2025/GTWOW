# Architektur von Kronhafen · Die Gilde der Raben

## Grafik und Steuerung · 26. Dezember 2026

In einem sehr flachen Touchfenster bis 286 Pixel Höhe steht der Kompass etwas höher und kleiner. Ton und Pause bleiben direkt erreichbar. Der Schutzrand am unteren Bildschirmrand gilt für alle Tasten der Aktionsleiste. Unter 316 Pixeln Höhe rückt der Steuerknüppel nach unten, damit der Text des Auftrags lesbar bleibt.

Three.js teilt sich die vorhandenen Texturen für Farbe und Relief. Die Kamera und der linke Steuerkreis haben eigene Kontaktkennungen. Das Spielfeld empfängt Spielgesten, im Menü bleiben Scrollen und Zoomen möglich.

Laufen und Blickrichtung brauchen getrennte Finger. Die Aktion leuchtet in Reichweite eines Ziels auf. Der Verlust des Fensterfokus setzt das Steuerkreuz zurück.

Die Umsetzung liegt in [`src/game.js`](../src/game.js), [`src/art.js`](../src/art.js), [`src/world.js`](../src/world.js), [`motion.cjs`](../motion.cjs).

Bei laufender Uhr in Chrome auf einem Mac mit M5 Max ergaben sich bei 1.280 × 720 Pixeln 60,2 Bilder pro Sekunde vor und 60,2 nach der Änderung. Bei 844 × 390 Pixeln mit emulierter Berührung und doppelter Pixeldichte waren es 60,1 und 60,0. Gezählt wurden über jeweils 3,1 Sekunden Browserbilder mit WebGL-Zeichnung. Das ist eine kurze Messung auf diesem Mac.

Die [Vergleichsbilder und die Prüfschritte](../PROMPT.md#bildvergleich) gehören zur Dokumentation. Das Spiel lädt das GIF nie. Die Tests öffneten die HTML-Datei lokal und über HTTP in Chromium, Firefox und WebKit. Die schmale Ansicht ist eine Simulation.

Die Hinweise aus [Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) und [GameDev Skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) wurden für die Reihenfolge der Prüfung genutzt. Erst eine Spielaktion ausführen, dann Eingabe und Rückmeldung getrennt beurteilen. Die vorhandenen Browserprüfungen übernehmen die Wiederholung. Dafür braucht die Spielseite keinen zusätzlichen Dienst.
