// esp.js – Hilfsdatei für ESP (Web Serial) und Vernetzung (Socket.IO)
// Diese Datei muss man nicht verändern. Eigener Code gehört in sketch.js.
//
// Befehle für sketch.js:
//   wennTaster((gedrueckt) => { ... })   Taster am ESP gedrückt (true) / losgelassen (false)
//   aktor(true) / aktor(false)           Öffner an / aus
//   aktorPuls(1000)                      Öffner für 1000 ms an, dann aus
//   senden("name", daten)                Nachricht an alle anderen Browser
//   empfangen("name", (daten) => { ... }) Nachricht von anderen Browsern
//
// Ohne ESP: Leertaste = Taster. Der Öffner wird unten rechts angezeigt.

const MAX_AN_ZEIT = 5000; // Sicherheit: Öffner geht nach spätestens 5 s aus

// Ohne Server (Datei per Doppelklick geöffnet) gibt es kein Socket.IO → nur ESP, keine Vernetzung
const socket = typeof io === "function" ? io() : null;
const tasterFunktionen = [];
let gedrueckt = false;
let schreiber = null;
let aktorAn = false;
let aktorTimer = null;

// ---------- Befehle ----------

function wennTaster(funktion) {
  tasterFunktionen.push(funktion);
}

function aktor(an) {
  aktorAn = Boolean(an);
  schreiber?.write(new TextEncoder().encode(aktorAn ? "1\n" : "0\n"));
  clearTimeout(aktorTimer);
  if (aktorAn) aktorTimer = setTimeout(() => aktor(false), MAX_AN_ZEIT);
  statusAnzeigen();
}

function aktorPuls(millisekunden = 1000) {
  aktor(true);
  clearTimeout(aktorTimer);
  aktorTimer = setTimeout(() => aktor(false), Math.min(millisekunden, MAX_AN_ZEIT));
}

function senden(name, daten) {
  socket?.emit(name, daten);
}

function empfangen(name, funktion) {
  socket?.on(name, funktion);
}

// ---------- Ab hier: Technik im Hintergrund ----------

function tasterSetzen(wert) {
  if (wert === gedrueckt) return; // Der ESP sendet ständig – nur Änderungen melden
  gedrueckt = wert;
  statusAnzeigen();
  tasterFunktionen.forEach((funktion) => funktion(gedrueckt));
}

async function espVerbinden(port) {
  try {
    await port.open({ baudRate: 115200 });
  } catch (fehler) {
    statusAnzeigen("Port belegt? Anderes Programm schließen.");
    return;
  }
  schreiber = port.writable.getWriter();
  statusAnzeigen();

  const leser = port.readable.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  try {
    while (true) {
      const { value, done } = await leser.read();
      if (done) break;
      const zeilen = (rest + value).split("\n");
      rest = zeilen.pop();
      for (const zeile of zeilen) {
        const wert = zeile.trim();
        if (wert === "1" || wert === "0") tasterSetzen(wert === "1");
      }
    }
  } catch (fehler) {
    // ESP wurde abgesteckt
  }
  schreiber = null;
  statusAnzeigen();
}

// Kleine Statusleiste unten rechts
const leiste = document.createElement("div");
leiste.style.cssText =
  "position:fixed;right:12px;bottom:12px;display:flex;gap:8px;align-items:center;" +
  "padding:8px 12px;border-radius:8px;background:#222;color:#fff;font:14px sans-serif;z-index:9999";
document.body.appendChild(leiste);

function statusAnzeigen(meldung) {
  const verbunden = schreiber !== null;
  leiste.innerHTML = `
    ${verbunden ? "" : '<button id="esp-verbinden">ESP verbinden</button>'}
    <span>${meldung || (verbunden ? "ESP verbunden" : "Simulation: Leertaste = Taster")}</span>
    ${socket ? "" : '<span style="color:#888">ohne Server</span>'}
    <span>Taster ${gedrueckt ? "●" : "○"}</span>
    <span style="color:${aktorAn ? "#4f4" : "#888"}">Öffner ${aktorAn ? "AN" : "AUS"}</span>`;
  document.getElementById("esp-verbinden")?.addEventListener("click", async () => {
    try {
      espVerbinden(await navigator.serial.requestPort());
    } catch (fehler) {
      // Auswahl abgebrochen
    }
  });
}

if (!("serial" in navigator)) {
  statusAnzeigen(
    isSecureContext
      ? "Kein Web Serial – bitte Chrome oder Edge nutzen"
      : "Web Serial nur über http://localhost"
  );
  document.getElementById("esp-verbinden")?.remove();
} else {
  statusAnzeigen();
  // Schon einmal erlaubter ESP? Dann automatisch verbinden
  navigator.serial.getPorts().then((ports) => ports[0] && espVerbinden(ports[0]));
}

// Simulation: Leertaste drücken = Taster drücken (außer beim Tippen in Textfeldern)
function istLeertaste(e) {
  return e.code === "Space" && !["INPUT", "TEXTAREA"].includes(e.target.tagName);
}
window.addEventListener("keydown", (e) => {
  if (!istLeertaste(e)) return;
  e.preventDefault();
  if (!e.repeat) tasterSetzen(true);
});
window.addEventListener("keyup", (e) => {
  if (!istLeertaste(e)) return;
  e.preventDefault();
  tasterSetzen(false);
});
