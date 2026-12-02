const socket = io(); // Verbindung zum Server aufbauen

// Eigene Maus bewegen → an den Server senden
window.addEventListener("pointermove", (e) => {
  socket.emit("maus", { x: e.clientX, y: e.clientY });
});

// Maus von jemand anderem empfangen → anzeigen
socket.on("maus", (daten) => {
  let punkt = document.getElementById(daten.id);

  // Neue Person? Dann einen Punkt mit Zufallsfarbe anlegen
  if (!punkt) {
    punkt = document.createElement("div");
    punkt.id = daten.id;
    punkt.className = "maus";
    punkt.style.background = `hsl(${Math.random() * 360}, 80%, 60%)`;
    document.body.appendChild(punkt);
  }

  punkt.style.left = daten.x + "px";
  punkt.style.top = daten.y + "px";
});

// Person hat die Seite geschlossen → Punkt entfernen
socket.on("weg", (id) => {
  document.getElementById(id)?.remove();
});
