// Kleine selbst komponierte Endlosschleife für die Stereoanlage, direkt im Browser erzeugt.
const SCHRITT = 0.135; // Sekunden pro Sechzehntel
const BASS = [45, 0, 45, 57, 0, 45, 0, 55, 41, 0, 41, 53, 0, 41, 0, 52, 43, 0, 43, 55, 0, 43, 0, 50, 40, 0, 40, 52, 0, 40, 52, 56];
const MELODIE = [69, 0, 0, 72, 0, 76, 0, 0, 77, 0, 76, 0, 72, 0, 0, 0, 74, 0, 0, 71, 0, 67, 0, 0, 68, 0, 71, 0, 76, 0, 0, 0];

let ton = null, ausgang = null, uhr = null, schritt = 0, naechste = 0;

/** Muss aus einem Klick heraus aufgerufen werden, sonst bleibt der Browser stumm. */
export function wecke() {
  const Ton = window.AudioContext ?? window.webkitAudioContext;
  if (!Ton) return;
  if (!ton) {
    ton = new Ton();
    ausgang = ton.createGain();
    ausgang.gain.value = 0.14;
    ausgang.connect(ton.destination);
  }
  if (ton.state === "suspended" && !document.hidden) ton.resume();
}

function note(midi, art, laut, dauer, wann) {
  const quelle = ton.createOscillator(), huelle = ton.createGain();
  quelle.type = art;
  quelle.frequency.value = 440 * 2 ** ((midi - 69) / 12);
  huelle.gain.setValueAtTime(laut, wann);
  huelle.gain.exponentialRampToValueAtTime(0.001, wann + dauer);
  quelle.connect(huelle).connect(ausgang);
  quelle.start(wann);
  quelle.stop(wann + dauer);
}

function trommel(wann) {
  const quelle = ton.createOscillator(), huelle = ton.createGain();
  quelle.frequency.setValueAtTime(150, wann);
  quelle.frequency.exponentialRampToValueAtTime(45, wann + 0.12);
  huelle.gain.setValueAtTime(1, wann);
  huelle.gain.exponentialRampToValueAtTime(0.001, wann + 0.16);
  quelle.connect(huelle).connect(ausgang);
  quelle.start(wann);
  quelle.stop(wann + 0.16);
}

function planeVoraus() {
  while (naechste < ton.currentTime + 0.25) {
    const i = schritt % 32;
    if (i % 4 === 0) trommel(naechste);
    if (BASS[i]) note(BASS[i], "sawtooth", 0.35, 0.16, naechste);
    if (MELODIE[i]) note(MELODIE[i], "square", 0.22, 0.32, naechste);
    schritt++;
    naechste += SCHRITT;
  }
}

export function schalteMusik(an) {
  clearInterval(uhr);
  uhr = null;
  if (!ton || !an) return;
  schritt = 0;
  naechste = ton.currentTime + 0.05;
  uhr = setInterval(planeVoraus, 60);
}

// Im Hintergrund soll nichts weiterdudeln
document.addEventListener("visibilitychange", () => {
  if (ton) document.hidden ? ton.suspend() : ton.resume();
});
