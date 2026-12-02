/* ------ SOCKET.IO Multiplayer ------ */
var socket = io();

let players = [];
let sensorRaw = 0;
let sensorMax = 1000;

socket.on("state", function (data) {
  players = data.players;
  sensorRaw = data.sensorRaw;
  sensorMax = data.sensorMax;
});

// Send normalized mouse position to server
function mouseMoved() {
  socket.emit("move", {
    x: mouseX / width,
    y: mouseY / height,
  });
}

// ––– Game Logic –––
// The Arduino sensor value controls where the target zone sits (horizontally).
// All players must keep their cursor inside the zone at the same time to score.

const ZONE_RADIUS = 80;     // px radius of the target zone
const PLAYER_RADIUS = 18;   // px radius of each player dot

function getZoneCenter() {
  // map raw sensor value against running max so the range auto-scales
  const zx = map(sensorRaw, 0, sensorMax, ZONE_RADIUS, width - ZONE_RADIUS);
  const zy = height / 2;
  return { x: zx, y: zy };
}

function isInsideZone(px, py, zone) {
  const dx = px - zone.x;
  const dy = py - zone.y;
  return Math.sqrt(dx * dx + dy * dy) < ZONE_RADIUS - PLAYER_RADIUS;
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  textAlign(CENTER, CENTER);
}

function draw() {
  background(20);

  if (players.length === 0) {
    fill(120);
    textSize(20);
    noStroke();
    text("Waiting for players to connect...", width / 2, height / 2);
    return;
  }

  const zone = getZoneCenter();

  // Check if all players are inside the zone
  let allInside = true;
  for (let p of players) {
    const px = p.x * width;
    const py = p.y * height;
    if (!isInsideZone(px, py, zone)) {
      allInside = false;
      break;
    }
  }

  // --- Draw sensor bar (left side) ---
  const barH = height * 0.6;
  const barY = (height - barH) / 2;
  noStroke();
  fill(50);
  rect(20, barY, 20, barH, 4);
  fill(allInside ? color(0, 255, 120) : color(255, 180, 0));
  const fillH = (sensorRaw / sensorMax) * barH;
  rect(20, barY + barH - fillH, 20, fillH, 4);
  fill(160);
  textSize(11);
  text("sensor", 30, barY - 14);
  text(Math.round(sensorRaw), 30, barY + barH + 14);

  // --- Draw target zone ---
  const zoneAlpha = allInside ? 255 : 160;
  noFill();
  stroke(allInside ? color(0, 255, 120, zoneAlpha) : color(255, 255, 255, 80));
  strokeWeight(allInside ? 4 : 2);
  // Pulsing ring when all inside
  const pulse = allInside ? sin(frameCount * 0.15) * 10 : 0;
  ellipse(zone.x, zone.y, (ZONE_RADIUS + pulse) * 2, (ZONE_RADIUS + pulse) * 2);

  // Subtle fill
  noStroke();
  fill(allInside ? color(0, 255, 120, 25) : color(255, 255, 255, 15));
  ellipse(zone.x, zone.y, ZONE_RADIUS * 2, ZONE_RADIUS * 2);

  // Zone label
  fill(allInside ? color(0, 255, 120) : color(180));
  noStroke();
  textSize(12);
  text("target", zone.x, zone.y + ZONE_RADIUS + 16);

  // --- Draw players ---
  for (let p of players) {
    const px = p.x * width;
    const py = p.y * height;
    const inside = isInsideZone(px, py, zone);

    // Shadow / glow
    noStroke();
    const c = color(p.color);
    fill(red(c), green(c), blue(c), 60);
    ellipse(px, py, PLAYER_RADIUS * 3, PLAYER_RADIUS * 3);

    // Body
    fill(c);
    stroke(inside ? color(255) : color(80));
    strokeWeight(inside ? 3 : 1.5);
    ellipse(px, py, PLAYER_RADIUS * 2, PLAYER_RADIUS * 2);

    // Name label
    noStroke();
    fill(220);
    textSize(11);
    text(p.name, px, py - PLAYER_RADIUS - 8);
  }

  // --- SUCCESS overlay ---
  if (allInside) {
    noStroke();
    // Translucent banner
    fill(0, 255, 120, 30);
    rect(0, height / 2 - 50, width, 100);

    fill(0, 255, 120);
    textSize(52);
    text("ALL IN!", width / 2, height / 2);
  }

  // --- HUD ---
  noStroke();
  fill(100);
  textSize(13);
  text(`${players.length} player${players.length !== 1 ? "s" : ""} connected`, width / 2, height - 20);
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
