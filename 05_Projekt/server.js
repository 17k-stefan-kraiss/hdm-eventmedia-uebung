// 05 – PROJEKTVORLAGE: HARDWARE IM BROWSER (Web Serial) + VERNETZUNG
// Dieser Server muss nicht verändert werden.
// Er liefert die Webseite aus und leitet jede Nachricht an alle anderen Browser weiter.

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");

const PORT = 8080;

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(__dirname + "/www"));

io.on("connection", (socket) => {
  // Egal welche Nachricht: an alle anderen weitergeben
  socket.onAny((name, daten) => {
    socket.broadcast.emit(name, daten);
  });
});

server.listen(PORT, () => {
  console.log(`Server läuft: http://localhost:${PORT}   ← hier funktioniert Web Serial`);
  for (const netz of Object.values(os.networkInterfaces()).flat()) {
    if (netz.family === "IPv4" && !netz.internal) {
      console.log(`Im Netz:      http://${netz.address}:${PORT}   ← für Handys & andere Laptops`);
    }
  }
});
