# Übung Eventmedia – Webtechnologien mit Node.js

Vier kleine Beispiele, die aufeinander aufbauen. Jedes ist ein eigenes Projekt.

| Ordner | Was du lernst |
|---|---|
| `01_Basic` | Einen eigenen Webserver mit Node.js starten |
| `02_Socket` | Mehrere Browser in Echtzeit verbinden |
| `03_Serial_Node` | ESP **am Server**: alle Geräte im WLAN steuern einen Öffner |
| `04_WebSerial` | ESP **im Browser**: Startpunkt für dein eigenes Projekt |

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

## Mit anderen verbinden

Der Server zeigt beim Start eine zweite Adresse an (`Im WLAN: http://192.168…:8080`).
Die können andere im selben WLAN öffnen, auch auf dem Handy.

## Hardware

Der ESP schickt über USB ständig den Zustand des Tasters (`1` = gedrückt, `0` = nicht gedrückt).
Schickt man ihm `1`, schaltet er den Öffner an, bei `0` wieder aus.

- **03_Serial_Node:** Der ESP hängt am Server-Rechner. Gut, wenn ein zentraler Rechner die Hardware steuert, z. B. im Museum.
- **04_WebSerial:** Der ESP hängt am Laptop mit dem Browser. Klick auf „ESP verbinden“, fertig. Funktioniert nur in Chrome oder Edge.

## Eigenes Projekt mit KI

Kopiere `04_WebSerial` und ändere nur `www/sketch.js` und `www/index.html`.
Den Inhalt von `04_WebSerial/KI-KONTEXT.md` gibst du deinem KI-Chat mit, dann passt der Code zur Vorlage.
