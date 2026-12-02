# KI-Kontext: Projektvorlage ESP + Web Serial + Socket.IO

Kopiere diesen ganzen Text in deinen KI-Chat (ChatGPT, Claude, Copilot …) und schreibe darunter, was du bauen willst.

---

Ich arbeite an einem kleinen Web-Projekt mit Hardware. Bitte halte dich an diese Regeln:

## Aufbau

- `server.js`: Node.js-Server (Express + Socket.IO). Liefert den Ordner `www` aus und leitet **jede** Socket-Nachricht an alle anderen Browser weiter. **Nicht verändern.**
- `www/lib/esp.js`: Hilfsdatei für Web Serial und Socket.IO. **Nicht verändern.**
- `www/index.html`: Seite mit HTML und CSS. Darf verändert werden.
- `www/sketch.js`: Eigener JavaScript-Code. Hier passiert alles.

## Regeln für den Code

- Nur einfaches JavaScript im Browser, kein React, kein Build-Tool, kein `import`.
- Zusätzliche Bibliotheken (z. B. p5.js, Tone.js) nur per `<script src="https://...">` in `index.html` einbinden.
- Bitte immer die **komplette** Datei ausgeben, nicht nur Ausschnitte.
- Kommentare kurz und auf Deutsch.

## Befehle aus `esp.js` (global verfügbar)

```js
wennTaster((gedrueckt) => { ... });  // Taster am ESP: true = gedrückt, false = losgelassen (nur bei Änderung)
aktor(true);                          // Öffner an
aktor(false);                         // Öffner aus
aktorPuls(1000);                      // Öffner 1000 ms an, dann automatisch aus
senden("name", daten);                // Nachricht an ALLE ANDEREN Browser (nicht an sich selbst)
empfangen("name", (daten) => { ... }); // Nachricht von anderen Browsern empfangen
```

- `daten` kann eine Zahl, ein Text oder ein Objekt sein. Eventnamen frei wählbar, aber nicht `connect` oder `disconnect`.
- Aus Sicherheitsgründen geht der Öffner nach spätestens 5 Sekunden automatisch aus.
- Ohne ESP simuliert die **Leertaste** den Taster. Der Öffner-Zustand erscheint unten rechts in der Statusleiste.

## Hardware

- ESP mit einem Taster (Eingang) und einem Relais mit elektrischem Öffner (Ausgang, Stift dreht sich um 90°).
- Verbindung per USB, Web Serial im Browser (nur Chrome oder Edge, über `http://localhost:8080` oder `www/index.html` per Doppelklick).
- Andere Geräte (Handys, Laptops) können über `http://<IP-des-Laptops>:8080` mitmachen – ohne ESP, aber mit `senden`/`empfangen`.
- Ohne laufenden Server (Datei per Doppelklick) funktionieren Taster und Öffner, `senden`/`empfangen` tun dann aber nichts.

---

## Was ich bauen möchte

(Hier deine Idee beschreiben, z. B. „Zähle, wie oft der Taster gedrückt wurde, und zeige die Zahl groß an. Bei 10 soll der Öffner aufgehen.")
