// 02 – SOCKET.IO: Mehrere Browser in Echtzeit verbinden

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const os = require("os");

const PORT = 8080;

const app = express();
const server = http.createServer(app); // Ein Server für Webseiten UND Socket
const io = new Server(server);

app.use(express.static(__dirname + "/www")); // Alle Dateien aus "www" ausliefern

// Jemand öffnet die Seite
io.on("connection", (socket) => {
  console.log("Verbunden:", socket.id);

  // Mausposition empfangen und an ALLE ANDEREN weitergeben
  socket.on("maus", (daten) => {
    socket.broadcast.emit("maus", { id: socket.id, x: daten.x, y: daten.y });
  });

  // Jemand schließt die Seite → allen anderen Bescheid geben
  socket.on("disconnect", () => {
    io.emit("weg", socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server läuft: http://localhost:${PORT}`);
  // Adresse für andere Geräte im selben Netzwerk
  for (const netz of Object.values(os.networkInterfaces()).flat()) {
    if (netz.family === "IPv4" && !netz.internal) {
      console.log(`Im Netz:      http://${netz.address}:${PORT}`);
    }
  }
});
