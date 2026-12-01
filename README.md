# Valo Enemy Tracker

Gemeinsam auf Valorant-Maps markieren, wo die Gegner zuletzt waren – live mit mehreren Personen.

- **Aktuelle Runde:** startet jede Runde mit leerer Map. Agenten per Drag & Drop (oder antippen → Map antippen) platzieren. Mehrere Markierungen desselben Agenten in einer Runde werden als Laufweg verbunden, die neueste ist groß.
- **All-Time Heatmap:** alle Markierungen eines Raums auf einer Map. Je öfter Gegner an einer Stelle waren, desto heißer (blau → grün → gelb → rot). Filter nach Agent(en), Gegner-Seite (Angriff/Verteidigung) und Spiel. Hover zeigt, welche Agenten dort waren. „Top-Positionen“ listet die häufigsten Callouts.
- Alle aktuellen Competitive-Maps inklusive Callouts. Die Daten kommen automatisch von [valorant-api.com](https://valorant-api.com), neue Maps und Agenten erscheinen also von selbst.
- Runde, Spiel und Seite werden im Raum geteilt. Die Gegner-Seite wechselt automatisch ab Runde 13 und in der Overtime.
- Räume per Code: Wer denselben Code bzw. Link hat, sieht dieselben Daten.

## 0. Lokal starten (Windows)

Im Projektordner `devserver.bat` doppelklicken oder in der Konsole `devserver` eingeben. Der Browser öffnet sich auf <http://localhost:8080/>. Anderer Port: `devserver 5500`. Beenden mit Strg+C.
Voraussetzung: Python **oder** Node.js ist installiert. Ein direktes Öffnen von `index.html` per Doppelklick funktioniert nicht, weil Browser JavaScript-Module nur über einen Server laden.

## 1. Auf GitHub Pages veröffentlichen

1. Auf GitHub ein neues Repository anlegen (z. B. `valo-tracker`).
2. Den Inhalt dieses Ordners hochladen (Web-Upload: „Add file → Upload files“, oder per git):
   ```bash
   git init && git add . && git commit -m "Valo Tracker"
   git branch -M main
   git remote add origin https://github.com/DEINNAME/valo-tracker.git
   git push -u origin main
   ```
3. Im Repo: **Settings → Pages → Source: „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save**.
4. Nach ca. 1 Minute läuft die Seite unter `https://DEINNAME.github.io/valo-tracker/`.

Ohne Schritt 2 unten läuft die Seite im **lokalen Modus** (gelbes Badge): Sie funktioniert dann, aber nur in deinem Browser.

## 2. Firebase einrichten (für mehrere Personen gleichzeitig, kostenlos)

GitHub Pages kann keine Daten speichern. Dafür nutzt die Seite die **Firebase Realtime Database**. Der kostenlose „Spark“-Tarif reicht locker.

1. <https://console.firebase.google.com> → **Projekt hinzufügen** (Google Analytics kann aus bleiben).
2. Links **Build → Realtime Database → Datenbank erstellen** → Standort z. B. `europe-west1` → **im gesperrten Modus starten**.
3. Tab **Regeln**: den kompletten Inhalt von `database.rules.json` hineinkopieren → **Veröffentlichen**.
4. Zahnrad **Projekteinstellungen → Allgemein → Meine Apps → Web-App (`</>`)** hinzufügen (Hosting nicht nötig). Das angezeigte `firebaseConfig`-Objekt kopieren.
5. In `js/config.js` `null` durch dieses Objekt ersetzen. **Prüfe, dass `databaseURL` enthalten ist.** Falls nicht: die URL oben auf der Realtime-Database-Seite kopieren und ergänzen.
6. Committen und pushen. Fertig: Das gelbe Badge verschwindet, oben steht „x online“.

> Der Firebase-`apiKey` ist kein Geheimnis und darf öffentlich im Repo stehen. Den Schutz übernehmen die Regeln in `database.rules.json`: Sie erlauben nur gültige Markierungen und kein Löschen ganzer Räume. Wer einen Raum-Code kennt, kann darin markieren. Wähle für euer Team also einen nicht erratbaren Code (Button „Neuer Raum“).

## Bedienung

| Aktion | So geht's |
|---|---|
| Gegner markieren | Agent rechts (Handy: Leiste unten) auf die Map ziehen – oder Agent antippen, dann Map antippen |
| Marker verschieben | Marker ziehen |
| Marker löschen | Marker anklicken → „Löschen“ |
| Nächste Runde | „Nächste Runde ▶“ (die Map ist dann leer, alles bleibt in der Heatmap) |
| Gegner-Seite korrigieren | „Gegner sind gerade: Angriff / Verteidigung“ |
| Neues Spiel | „Neues Spiel starten“ (Runde 1, Heatmap behält alles) |
| Heatmap filtern | Tab „All-Time Heatmap“ → Agenten anklicken, Seite/Zeitraum wählen |
| Team einladen | „Link kopieren“ und teilen |

## Dateien

```
index.html            Seite
css/style.css         Design
js/app.js             Logik (Maps, Drag & Drop, Heatmap)
js/store.js           Datenspeicher (Firebase oder lokal)
js/config.js          Firebase-Konfiguration (hier eintragen)
database.rules.json   Sicherheitsregeln für Firebase
```

Fan-Projekt, nicht mit Riot Games verbunden. Map- und Agentenbilder werden zur Laufzeit von valorant-api.com geladen.
