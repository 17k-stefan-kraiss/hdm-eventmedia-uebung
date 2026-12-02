// 03 – HARDWARE AM SERVER
// Der ESP hängt am Rechner, auf dem Node läuft.
// Alle Browser (auch Handys im selben Netz) sehen den Taster und können den Öffner schalten.

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");
const os = require("os");

const PORT = 8080;
const SERIAL_PFAD = ""; // leer = automatisch suchen, sonst z.B. "COM3" oder "/dev/tty.usbserial-0001"

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(__dirname + "/www"));

// ---------- ESP über Serial ----------
let esp = null;
let taster = 0;

async function espVerbinden() {
  const ports = await SerialPort.list();
  console.log("Gefundene Ports:", ports.map((p) => p.path).join(", ") || "keine");

  // USB-Geräte haben eine vendorId – eingebaute Ports nicht
  const pfad = SERIAL_PFAD || ports.find((p) => p.vendorId)?.path;
  if (!pfad) {
    console.log("Kein ESP gefunden – Server läuft trotzdem weiter.");
    return;
  }

  esp = new SerialPort({ path: pfad, baudRate: 115200 });
  esp.on("open", () => console.log("ESP verbunden:", pfad));
  esp.on("error", (fehler) => console.log("Serial-Fehler:", fehler.message));

  // Der ESP schickt ständig "0" oder "1" – wir melden nur Änderungen
  const zeilen = esp.pipe(new ReadlineParser({ delimiter: "\n" }));
  zeilen.on("data", (zeile) => {
    const wert = Number(zeile.trim());
    if (wert !== taster && (wert === 0 || wert === 1)) {
      taster = wert;
      console.log("Taster:", taster);
      io.emit("taster", taster);
    }
  });
}

// ---------- Browser über Socket.IO ----------
io.on("connection", (socket) => {
  socket.emit("taster", taster); // Neue Browser bekommen sofort den aktuellen Stand

  // Ein Browser will den Öffner schalten
  socket.on("aktor", (an) => {
    console.log("Aktor:", an ? "AN" : "AUS");
    esp?.write(an ? "1\n" : "0\n");
    io.emit("aktor", an); // Allen Browsern den neuen Zustand zeigen
  });
});

server.listen(PORT, () => {
  console.log(`Server läuft: http://localhost:${PORT}`);
  for (const netz of Object.values(os.networkInterfaces()).flat()) {
    if (netz.family === "IPv4" && !netz.internal) {
      console.log(`Im Netz:      http://${netz.address}:${PORT}`);
    }
  }
  espVerbinden();
});
