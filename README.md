# Grundlagenfach Informatik

Eine kleine, responsive Sammlung interaktiver Lern-Apps zu Binärzahlen, Logikgattern, Kryptografie und Informatik-Grundlagen. Die Apps verwenden HTML, CSS und JavaScript – ohne Server, Build-Schritt oder zusätzliche Abhängigkeiten.

## Dateien

- `index.html` und `apps/dashboard.js`: Startseite mit den App-Karten.
- `style.css`: Gemeinsames Layout und Design.
- `apps/lab.html`, `apps/lab.js`, `apps/lab.css`: Baustein-Apps. `?app=` wählt PyFlow (`py`), Textzauber (`text`), Listenjagd (`list`), Chip-Schmiede (`alu`), Geheimbote (`crypto`), ByteMix (`bytes`), Query-Quest (`db`), Paketpost (`net`) oder Neuron-Funken (`ai`).
- `apps/flow-lib.js` (Bausteine samt Erklärungen in `help`), `apps/flow-core.js` (Auswertung, Palette), `apps/flow-editor.js` (Arbeitsfläche), `apps/flow-tasks.js` (Aufgaben).
- `apps/binary-converter.*` (Bit-Blitz), `apps/logic-lab.*` (Logik-Lichter), `apps/informatics-quiz.*` (Hirnsprint).
- `apps/asm.html`, `apps/asm.js`, `apps/asm.css`: CPU-Cockpit (Pseudo-Assembler). `apps/asm-core.js` enthält Befehlssatz, Maschine und Aufgaben; die Stufen stehen zusätzlich in `ClassicApps.asm` (`apps/stars.js`).
- `apps/stars.js`: Sterne, Punkte und Speicher-Link. `apps/report.*`: Zeugnis.
- `apps/alu-builder.html`, `apps/crypto-workbench.html`, `apps/module-lab.html`: Weiterleitungen für alte Links.

Jede Baustein-App ist für 1–2 Lektionen gedacht: Sie beginnt mit wenigen Grundfunktionen (`blocks`), und jede gelöste Aufgabe schaltet ihre Funktion (`fn`) als Baustein für die späteren Aufgaben frei. Funktionsnamen müssen über alle Apps eindeutig sein.

Aufgaben gibt es auf vier Stufen: Start (1 Punkt), Basis (2), Fortgeschritten (3) und Profi (5). Der Fortschritt gilt für den aktuellen Browser-Tab; über den Link im Zeugnis lässt er sich sichern und wieder öffnen (nicht fälschungssicher). Neue Aufgaben nur am Ende einer App anfügen, weil der Speicher-Link die Aufgaben über ihre Position erkennt. Alle Daten sind fiktiv.

## Lokal starten

`index.html` direkt im Browser öffnen.

Für die Tests `tests/flow.html`, `tests/asm.html` und `tests/task-tabs.html` im Browser öffnen.

## Mit GitHub Pages veröffentlichen

Dieses Repository veröffentlicht den Inhalt des Hauptverzeichnisses auf dem Branch `main` mit GitHub Pages. Änderungen an `main` werden automatisch bereitgestellt. Die Website ist unter [neukom96.github.io](https://neukom96.github.io/) erreichbar.
