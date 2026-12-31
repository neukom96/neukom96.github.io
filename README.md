# Grundlagenfach Informatik

Eine kleine, responsive Sammlung interaktiver Lern-Apps zu Binärzahlen, Logikgattern, Kryptografie und Informatik-Grundlagen. Die Apps verwenden HTML, CSS und JavaScript – ohne Server, Build-Schritt oder zusätzliche Abhängigkeiten.

## Dateien

- `index.html`: Dashboard und Links zu den Apps.
- `style.css`: Gemeinsames Layout und Design.
- `apps/binary-converter.html` und `apps/binary-converter.js`: Binär-Umrechner.
- `apps/logic-lab.html` und `apps/logic-lab.js`: Logikgatter.
- `apps/alu-builder.html` und `apps/alu-builder.js`: Top-down-Drag-and-drop-Arbeitsfläche mit festen Ein- und Ausgängen zum Verbinden von Logikgattern, Addierern und einer kleinen ALU.
- `apps/crypto-workbench.html`, `apps/crypto-workbench.css` und `apps/crypto-workbench.js`: Drag-and-drop-Arbeitsfläche für die Caesar-Chiffre mit Buchstaben-Zahlen-Codierung, modularer Konstantenaddition, Rückcodierung und Live-Testfällen.
- `apps/module-lab.html`, `apps/module-lab.css`, `apps/module-lab.js` und `apps/module-graph.js`: Modul-Werkstätten zu Funktionen, Codierung, Datenbanken, Netzwerken und künstlichen Neuronen. Das Thema wird über den Link im Dashboard ausgewählt; alle Tabellendaten sind fiktiv.
- `apps/informatics-quiz.html` und `apps/informatics-quiz.js`: Informatik-Quiz.
- `apps/stars.js`: Gemeinsame, auf den Browser-Tab beschränkte Sternespeicherung.

Jede Werkstatt und das Quiz bieten mindestens acht Aufgaben, darunter Knobelaufgaben. Die Aufgabentabs zeigen den Titel sowie einen leeren oder erhaltenen Stern. In der Funktions-Werkstatt lassen sich zusätzlich Funktionen mit mehreren benannten Eingängen und verzweigten Verbindungen auf einer Arbeitsfläche zusammensetzen. Übungen prüfen mehrere Beispiele unmittelbar; bei der ALU und der Chiffren-Werkstatt bestätigt die Prüftaste die Lösung. Sterne werden einmal pro Aufgabe im Sitzungsspeicher des aktuellen Browser-Tabs gezählt und nicht dauerhaft gespeichert. In der ALU können gesperrte Aufgaben angesehen werden; ihre Bearbeitung wird nacheinander freigeschaltet. Die ALU-Schaltungen und freigeschalteten Module werden beim Neuladen zurückgesetzt. Die Aufgaben verwenden ausschliesslich fiktive Daten.

## Lokal starten

`index.html` direkt im Browser öffnen.

Für die Tests `tests/module-graph.html` und `tests/task-tabs.html` im Browser öffnen.

## Mit GitHub Pages veröffentlichen

Dieses Repository veröffentlicht den Inhalt des Hauptverzeichnisses auf dem Branch `main` mit GitHub Pages. Änderungen an `main` werden automatisch bereitgestellt. Die Website ist unter [neukom96.github.io](https://neukom96.github.io/) erreichbar.
