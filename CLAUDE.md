# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

Teaching material for a 3h Webtech exercise in the HdM Stuttgart "Eventmedia" course. Students have little coding experience and are expected to extend the last example via vibecoding. All code, comments, UI text and docs are in German, and identifiers are German too (`senden`, `wennTaster`, …); keep that.

Guiding principle: each example is one small, readable starting point. No commented-out alternative variants, no abstractions, no build step, no frameworks. If something extra is wanted, students ask an AI to add it.

`main` is always the current semester. Older semesters are archived as branches (`ws2425`, `ws2526`: the latter incl. node-serialport multiplayer game and Johnny-Five example). Before restructuring for a new semester, branch off the current state as `wsYYZZ` first.

## Running

Each numbered folder is an independent npm project; all listen on port 8080 (one at a time). No lint/test setup.

```bash
cd 04_WebSerial && npm install && npm start
```

Servers print their LAN address(es) so other devices (phones) can join.

## Progression

1. `01_Basic` – Express static server with two routes.
2. `02_Socket` – Socket.IO shared mouse cursors (`maus` broadcast, `weg` on disconnect).
3. `03_Serial_Node` – **hardware at the server**: `serialport` reads the ESP, server emits `taster` on change and writes `1\n`/`0\n` on `aktor` events. Auto-picks the first port with a `vendorId` unless `SERIAL_PFAD` is set; keeps running without an ESP.
4. `04_WebSerial` – **hardware in the browser** and the template for student projects. `server.js` is a generic relay (`socket.onAny` → `socket.broadcast.emit`) that students never touch. `www/lib/esp.js` hides Web Serial + Socket.IO behind globals `wennTaster`, `aktor`, `aktorPuls`, `senden`, `empfangen`, adds a status bar, Space-key simulation of the button, auto-reconnect via `navigator.serial.getPorts()`, and a 5 s safety auto-off for the actuator. Students edit only `www/sketch.js` / `www/index.html`. `KI-KONTEXT.md` is the prompt students paste into an AI chat; keep it in sync with the `esp.js` API.

Clients load Socket.IO from `/socket.io/socket.io.js` (served by the server), nothing is vendored.

## Hardware (ESP firmware given by the course lead)

ESP32, 115200 baud, button on pin 16 (INPUT_PULLUP), relay on pin 17. Firmware `Serial.println`s the button state (`0`/`1`) every ~10 ms, i.e. continuously, so consumers must detect changes themselves. It reads commands with `readStringUntil('\n')` + `trim()`, so always send `"1\n"` / `"0\n"`. The relay stays on until `0` is received.

Web Serial works only in Chrome/Edge and only in a secure context (`http://localhost`), not via the LAN IP. A serial port can be opened by only one program at a time (close Arduino IDE serial monitor).

`XX_Presentations/` holds lecture PDFs; `test/` is a local scratch folder.
