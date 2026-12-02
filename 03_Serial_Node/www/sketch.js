const socket = io();
const kreis = document.getElementById("taster");
const knopf = document.getElementById("oeffner");
let aktorAn = false;

// Taster am ESP wurde gedrückt oder losgelassen
socket.on("taster", (wert) => {
  kreis.classList.toggle("an", wert === 1);
});

// Klick auf den Knopf → Server schaltet den Öffner
knopf.addEventListener("click", () => {
  socket.emit("aktor", !aktorAn);
});

// Server meldet den neuen Zustand (auch wenn ein anderer Browser geklickt hat)
socket.on("aktor", (an) => {
  aktorAn = an;
  knopf.textContent = an ? "Öffner: AN" : "Öffner: AUS";
});
