// Selbst komponierte Endlosschleife im Achtziger-Krimi-Stil für die Stereoanlage:
// treibender Synthesizer-Bass, hallende Trommeln, Flächen und eine Solostimme.
// Bewusst kein Nachbau einer Serienmusik, die Seite ist öffentlich.
const SCHRITT = 60 / 124 / 4; // Sekunden pro Sechzehntel
const TAKT = 16;
// Acht Takte: Grundton des Basses und Akkord darüber (MIDI-Nummern)
const AKKORDE = [
  [38, [62, 65, 69]], [38, [62, 65, 72]], [34, [62, 65, 70]], [36, [60, 64, 67]],
  [38, [62, 65, 69]], [41, [60, 65, 69]], [31, [62, 67, 70]], [33, [61, 64, 69]],
];
const BASS = [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 10, 0, 12, 7]; // Abstand zum Grundton
const BUMM = [0, 6, 8, 14];
const KLATSCH = [4, 12];
// Solostimme: [Takt, Sechzehntel, Ton, Länge in Sechzehnteln]
const SOLO = [
  [0, 0, 81, 6], [0, 8, 79, 2], [0, 10, 77, 6], [1, 4, 74, 3], [1, 8, 76, 3], [1, 12, 77, 4],
  [2, 0, 77, 8], [2, 10, 74, 2], [2, 12, 72, 4], [3, 2, 76, 12],
  [4, 0, 81, 4], [4, 4, 84, 4], [4, 10, 81, 6], [5, 2, 79, 4], [5, 8, 77, 8],
  [6, 0, 79, 3], [6, 4, 77, 3], [6, 8, 74, 6], [7, 0, 76, 6], [7, 8, 73, 8],
];
const TROMMELWIRBEL = [[10, 190], [11, 190], [12, 150], [13, 150], [14, 110], [15, 90]]; // im letzten Takt

let ton = null, anlage = null, uhr = null, schritt = 0, naechste = 0;

const frequenz = (midi) => 440 * 2 ** ((midi - 69) / 12);

/** Baut Mischpult, Echo und Rauschen auf. Getrennt, damit man die Musik auch offline rechnen kann. */
export function baueAnlage(ctx) {
  const summe = ctx.createGain();
  summe.gain.value = 0.45;
  const bremse = ctx.createDynamicsCompressor();
  summe.connect(bremse).connect(ctx.destination);
  const echo = ctx.createDelay(1), zurueck = ctx.createGain(), anteil = ctx.createGain();
  echo.delayTime.value = SCHRITT * 3;
  zurueck.gain.value = 0.35;
  anteil.gain.value = 0.3;
  anteil.connect(echo).connect(zurueck).connect(echo);
  echo.connect(summe);
  const rauschen = ctx.createBuffer(1, ctx.sampleRate * 0.4, ctx.sampleRate);
  const daten = rauschen.getChannelData(0);
  for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;
  return { ctx, summe, anteil, rauschen };
}

function stimme(a, midi, wann, dauer, { art, laut, filter, anstieg = 0.005, hall = false, verstimmt = 0 }) {
  const quelle = a.ctx.createOscillator(), huelle = a.ctx.createGain(), sieb = a.ctx.createBiquadFilter();
  quelle.type = art;
  quelle.frequency.value = frequenz(midi);
  quelle.detune.value = verstimmt;
  sieb.type = "lowpass";
  sieb.frequency.setValueAtTime(filter, wann);
  sieb.frequency.exponentialRampToValueAtTime(filter * 0.4, wann + dauer);
  huelle.gain.setValueAtTime(0.0001, wann);
  huelle.gain.linearRampToValueAtTime(laut, wann + anstieg);
  huelle.gain.setValueAtTime(laut, wann + Math.max(anstieg, dauer * 0.6));
  huelle.gain.linearRampToValueAtTime(0.0001, wann + dauer);
  quelle.connect(sieb).connect(huelle).connect(a.summe);
  if (hall) huelle.connect(a.anteil);
  quelle.start(wann);
  quelle.stop(wann + dauer + 0.02);
}

function trommel(a, wann, von, bis, dauer, laut) {
  const quelle = a.ctx.createOscillator(), huelle = a.ctx.createGain();
  quelle.frequency.setValueAtTime(von, wann);
  quelle.frequency.exponentialRampToValueAtTime(bis, wann + dauer * 0.8);
  huelle.gain.setValueAtTime(laut, wann);
  huelle.gain.exponentialRampToValueAtTime(0.001, wann + dauer);
  quelle.connect(huelle).connect(a.summe);
  quelle.start(wann);
  quelle.stop(wann + dauer);
}

function zisch(a, wann, dauer, laut, tiefe) {
  const quelle = a.ctx.createBufferSource(), huelle = a.ctx.createGain(), sieb = a.ctx.createBiquadFilter();
  quelle.buffer = a.rauschen;
  sieb.type = "highpass";
  sieb.frequency.value = tiefe;
  // Lauter Nachhall, der plötzlich abreißt: der typische Trommelklang der Achtziger
  huelle.gain.setValueAtTime(laut, wann);
  huelle.gain.linearRampToValueAtTime(laut * 0.35, wann + dauer * 0.85);
  huelle.gain.linearRampToValueAtTime(0.0001, wann + dauer);
  quelle.connect(sieb).connect(huelle).connect(a.summe);
  quelle.start(wann);
  quelle.stop(wann + dauer);
}

/** Spielt genau ein Sechzehntel der Schleife zum Zeitpunkt "wann". */
export function spieleSchritt(a, nummer, wann) {
  const takt = Math.floor(nummer / TAKT) % AKKORDE.length, i = nummer % TAKT;
  const [grund, akkord] = AKKORDE[takt];
  stimme(a, grund + BASS[i], wann, SCHRITT * 0.9, { art: "sawtooth", laut: 0.34, filter: 1100 });
  if (i === 0) {
    for (const t of akkord) {
      for (const v of [-7, 7]) stimme(a, t, wann, SCHRITT * 15.5, { art: "sawtooth", laut: 0.05, filter: 1700, anstieg: 0.12, verstimmt: v });
    }
  }
  if (BUMM.includes(i)) trommel(a, wann, 150, 45, 0.18, 0.9);
  if (KLATSCH.includes(i)) {
    zisch(a, wann, 0.24, 0.4, 900);
    trommel(a, wann, 230, 140, 0.12, 0.45);
  }
  zisch(a, wann, 0.04, i % 4 === 2 ? 0.14 : 0.07, 7000);
  if (takt === AKKORDE.length - 1) {
    for (const [wo, hoehe] of TROMMELWIRBEL) if (wo === i) trommel(a, wann, hoehe, hoehe * 0.5, 0.24, 0.7);
  }
  for (const [t, wo, midi, laenge] of SOLO) {
    if (t === takt && wo === i) stimme(a, midi, wann, SCHRITT * laenge, { art: "square", laut: 0.12, filter: 3200, anstieg: 0.02, hall: true });
  }
}

const WISCHER = 2, WISCHER_DAUER = 0.8;
export const SCANNER_DAUER = WISCHER * WISCHER_DAUER; // Sekunden

/** Aufsperrgeräusch: ein Hauch, der wie ein Lauflicht einmal hin und einmal zurück wischt. */
export function scannerKlang(a, wann) {
  // Eigenes, langes Rauschen: das kurze der Trommeln würde sich hörbar wiederholen
  const luftBild = a.ctx.createBuffer(1, a.ctx.sampleRate * SCANNER_DAUER, a.ctx.sampleRate);
  const daten = luftBild.getChannelData(0);
  for (let i = 0; i < daten.length; i++) daten[i] = Math.random() * 2 - 1;

  for (let n = 0; n < WISCHER; n++) {
    const start = wann + n * WISCHER_DAUER, mitte = start + WISCHER_DAUER * 0.5, ende = start + WISCHER_DAUER;
    const hoch = n % 2 ? 1150 : 1400; // Hin- und Rückweg klingen leicht verschieden
    const huelle = a.ctx.createGain();
    huelle.gain.setValueAtTime(0.0001, start);
    huelle.gain.linearRampToValueAtTime(0.25, start + 0.1);
    huelle.gain.exponentialRampToValueAtTime(1, mitte);
    huelle.gain.exponentialRampToValueAtTime(0.2, ende - 0.1);
    huelle.gain.linearRampToValueAtTime(0.0001, ende);
    huelle.connect(a.summe);

    const luft = a.ctx.createBufferSource(), sieb = a.ctx.createBiquadFilter(), luftLaut = a.ctx.createGain();
    luft.buffer = luftBild;
    sieb.type = "bandpass";
    sieb.Q.value = 1.6;
    sieb.frequency.setValueAtTime(320, start);
    sieb.frequency.exponentialRampToValueAtTime(hoch, mitte);
    sieb.frequency.exponentialRampToValueAtTime(320, ende);
    luftLaut.gain.value = 1.7;
    luft.connect(sieb).connect(luftLaut).connect(huelle);
    luft.start(start, n * WISCHER_DAUER, WISCHER_DAUER);

    // Nur ganz leise ein weicher Ton darunter, damit es nach Gerät klingt und nicht nach Wind
    const summen = a.ctx.createOscillator(), summenLaut = a.ctx.createGain();
    summen.type = "triangle";
    summen.frequency.setValueAtTime(105, start);
    summen.frequency.exponentialRampToValueAtTime(150, mitte);
    summen.frequency.exponentialRampToValueAtTime(105, ende);
    summenLaut.gain.value = 0.1;
    summen.connect(summenLaut).connect(huelle);
    summen.start(start);
    summen.stop(ende);
  }
}

export function spieleScanner() {
  if (ton) scannerKlang(anlage, ton.currentTime + 0.03);
}

/** Steinchen klackern ans Fenster. */
export function spieleKlack() {
  if (!ton) return;
  for (const [n, hoehe] of [2100, 1700, 2400].entries()) trommel(anlage, ton.currentTime + 0.01 + n * 0.07, hoehe, hoehe * 0.6, 0.05, 0.3);
}

/** Der Mixer: Motor läuft hoch, brummt und läuft wieder aus. */
export function spieleMixer(dauer) {
  if (!ton) return;
  const wann = ton.currentTime + 0.02, laut = ton.createGain(), sieb = ton.createBiquadFilter();
  laut.gain.setValueAtTime(0.0001, wann);
  laut.gain.linearRampToValueAtTime(0.16, wann + 0.25);
  laut.gain.setValueAtTime(0.16, wann + dauer - 0.4);
  laut.gain.linearRampToValueAtTime(0.0001, wann + dauer);
  sieb.type = "lowpass";
  sieb.frequency.value = 1500;
  sieb.connect(laut).connect(anlage.summe);
  for (const [art, hoehe] of [["sawtooth", 118], ["square", 236.5]]) {
    const motor = ton.createOscillator();
    motor.type = art;
    motor.frequency.setValueAtTime(hoehe * 0.4, wann);
    motor.frequency.exponentialRampToValueAtTime(hoehe, wann + 0.4);
    motor.frequency.setValueAtTime(hoehe, wann + dauer - 0.4);
    motor.frequency.exponentialRampToValueAtTime(hoehe * 0.4, wann + dauer);
    motor.connect(sieb);
    motor.start(wann);
    motor.stop(wann + dauer);
  }
  for (let t = 0.2; t < dauer - 0.4; t += 0.09) zisch(anlage, wann + t, 0.09, 0.06, 1400);
}

/** Ein Bussi: kurzes Schmatzen. */
export function spieleKuss() {
  if (!ton) return;
  const wann = ton.currentTime + 0.02;
  zisch(anlage, wann, 0.05, 0.12, 2600);
  trommel(anlage, wann + 0.05, 700, 1900, 0.07, 0.3);
}

/** Ins Wasser: ein dumpfer Schlag und viel Rauschen. */
export function spielePlatsch(gross) {
  if (!ton) return;
  const wann = ton.currentTime + 0.02;
  trommel(anlage, wann, 150, 50, 0.3, 0.5 * gross);
  zisch(anlage, wann, 0.7, 0.35 * gross, 700);
  zisch(anlage, wann + 0.12, 0.9, 0.18 * gross, 1800);
}

/** Muss aus einem Klick heraus aufgerufen werden, sonst bleibt der Browser stumm. */
export function wecke() {
  const Ton = window.AudioContext ?? window.webkitAudioContext;
  if (!Ton) return;
  ton ??= new Ton();
  anlage ??= baueAnlage(ton);
  if (ton.state === "suspended" && !document.hidden) ton.resume();
}

function planeVoraus() {
  while (naechste < ton.currentTime + 0.25) {
    spieleSchritt(anlage, schritt++, naechste);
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
