// Hier kommt dein eigener Code hin. Alle Befehle stehen in KI-KONTEXT.md.

const kreis = document.getElementById("kreis");
const knopf = document.getElementById("knopf");

// Taster am ESP → Kreis einfärben und allen anderen Bescheid geben
wennTaster((gedrueckt) => {
  kreis.classList.toggle("an", gedrueckt);
  senden("taster", gedrueckt);
});

// Taster von einem anderen Browser → hier auch anzeigen
empfangen("taster", (gedrueckt) => {
  kreis.classList.toggle("an", gedrueckt);
});

// Knopf → Öffner 1 Sekunde auslösen, hier und bei allen anderen
knopf.addEventListener("click", () => {
  aktorPuls(1000);
  senden("oeffnen");
});

empfangen("oeffnen", () => {
  aktorPuls(1000);
});
