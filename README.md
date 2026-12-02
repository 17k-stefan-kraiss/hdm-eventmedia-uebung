# Übung Eventmedia – Webtechnologien mit Node.js

Fünf kleine Beispiele, die aufeinander aufbauen. Jedes ist ein eigenes Projekt.

| Ordner | Was du lernst | Node nötig? |
|---|---|---|
| `01_Basic` | Einen eigenen Webserver mit Node.js starten | ja |
| `02_Socket` | Mehrere Browser in Echtzeit verbinden | ja |
| `03_Serial_Node` | ESP **am Server**: alle Geräte im Netz steuern einen Öffner | ja |
| `04_WebSerial` | ESP **im Browser**: eine einzige HTML-Datei, kein Server | nein |
| `05_Projekt` | ESP im Browser **und** vernetzt: Startpunkt für dein eigenes Projekt | ja (ohne geht's auch, dann nicht vernetzt) |

## Starten

Node.js installieren: https://nodejs.org (Probleme unter Windows? Siehe `Install-Node.md`).

Im Terminal in den Ordner wechseln, einmal installieren, dann starten:

```bash
cd 02_Socket
npm install
npm start
```

Dann im Browser `http://localhost:8080` öffnen. Beenden mit `Strg + C`.
Alle Beispiele nutzen Port 8080, es läuft also immer nur eines gleichzeitig.

`04_WebSerial/index.html` brauchst du nicht zu starten: einfach per Doppelklick in Chrome oder Edge öffnen.

## Mit anderen verbinden

Der Server zeigt beim Start eine zweite Adresse an (`Im Netz: http://192.168…:8080`).
Die können andere im selben Netzwerk öffnen, auch auf dem Handy.

## Hardware

Der ESP schickt über USB ständig den Zustand des Tasters (`1` = gedrückt, `0` = nicht gedrückt).
Schickt man ihm `1`, schaltet er den Öffner an, bei `0` wieder aus.

- **Hardware am Server (03):** Der ESP hängt am Rechner, auf dem Node läuft. Gut, wenn ein zentraler Rechner die Hardware steuert, z. B. im Museum.
- **Hardware im Browser (04, 05):** Der ESP hängt am Laptop mit dem Browser. Klick auf „ESP verbinden“, fertig. Funktioniert nur in Chrome oder Edge.

## Eigenes Projekt mit KI

Kopiere `05_Projekt` und ändere nur `www/sketch.js` und `www/index.html`.
Den Inhalt von `05_Projekt/KI-KONTEXT.md` gibst du deinem KI-Chat mit, dann passt der Code zur Vorlage.
