// Serialport
const { SerialPort } = require("serialport");
const { ReadlineParser } = require("@serialport/parser-readline");

/*
Serial Ports ausgeben am Mac:
  ls /dev/tty.*
  ls /dev/cu.*

Windows:
  Gerätemanager > Anschlüsse (COM & LPT) > Arduino Port suchen
*/

// --- Express and Socket.io Server Setup
const express = require("express");
const path = require("path");
const app = express();
const http = require("http");
const server = http.createServer(app);
const SERVER_PORT = 8080;

app.get("/", function (req, res) {
  res.sendFile(path.join(__dirname, "/www/multiplayer.html"));
});

app.use(express.static("www"));

server.listen(SERVER_PORT, () => {
  console.log("Multiplayer Server started at http://localhost:" + SERVER_PORT);
});

const { Server } = require("socket.io");
const io = new Server(server);

// --- Game State ---
// clients: Map<socketId, { x, y, color, name }>
const clients = new Map();

// Raw sensor value from Arduino (starts at 0, no fixed ceiling).
// sensorMax tracks the highest value seen so far for auto-scaling.
let sensorRaw = 0;
let sensorMax = 1000; // initial guess, grows as needed

const COLORS = [
  "#FF6B6B",
  "#4ECDC4",
  "#45B7D1",
  "#FFA07A",
  "#98D8C8",
  "#F7DC6F",
  "#BB8FCE",
  "#85C1E2",
];
let colorIndex = 0;

function getNextColor() {
  return COLORS[colorIndex++ % COLORS.length];
}

// --- Serial Port (Arduino) ---
// Uncomment and set the correct path when an Arduino is connected.
// The Arduino should send analog sensor values as floats (0.00–1.00) over Serial.

const port = new SerialPort({
  path: "/dev/tty.usbserial-0001", // adjust path
  baudRate: 115200,
});
const parser = port.pipe(new ReadlineParser({ delimiter: "\r\n" }));

parser.on("data", (data) => {
  const parsed = parseFloat(data);
  if (!isNaN(parsed) && parsed >= 0) {
    sensorRaw = parsed;
    if (parsed > sensorMax) sensorMax = parsed;
    broadcastState();
  }
});

port.on("error", (err) => console.error("Serial error:", err.message));

// Simulate sensor when no Arduino is connected (remove when using real hardware)
// let simTime = 0;
// setInterval(() => {
//   simTime += 0.02;
//   sensorRaw = ((Math.sin(simTime) + 1) / 2) * 4000; // oscillates 0–4000
//   if (sensorRaw > sensorMax) sensorMax = sensorRaw;
//   broadcastState();
// }, 50);

// --- Broadcast ---
function broadcastState() {
  const playersArray = Array.from(clients.entries()).map(([id, data]) => ({
    id,
    x: data.x,
    y: data.y,
    color: data.color,
    name: data.name,
  }));

  io.emit("state", {
    players: playersArray,
    sensorRaw,
    sensorMax,
  });
}

// --- Socket.io ---
io.on("connection", (socket) => {
  console.log("Client connected:", socket.id);

  const playerNumber = clients.size + 1;

  clients.set(socket.id, {
    x: 0.5,
    y: 0.5,
    color: getNextColor(),
    name: `Player ${playerNumber}`,
  });

  broadcastState();

  // Client sends normalized mouse position {x: 0–1, y: 0–1}
  socket.on("move", (data) => {
    const client = clients.get(socket.id);
    if (!client) return;
    client.x = Math.max(0, Math.min(1, data.x));
    client.y = Math.max(0, Math.min(1, data.y));
    broadcastState();
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
    clients.delete(socket.id);
    broadcastState();
  });
});
