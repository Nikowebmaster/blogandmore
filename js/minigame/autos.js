// Die Autos auf der Straße, von der Seite gezeichnet. Beide Zeichnungen schauen nach
// rechts, y = 0 ist der Boden; gespiegelt wird beim Einsetzen.
import { leinwand, stift } from "./pixel.js";

export const AUTO = { breite: 192, hoehe: 64 };
const BODEN = 61, LINKS = 3;

const glatt = (punkte) => punkte.map(([x, y]) => [x + LINKS, y + BODEN]);

function rad(p, mx, my, r, winkel, { felge, felgeDunkel, speichen, bremse }) {
  p.ellipse("#0b0b10", mx, my, r, r);
  p.ellipse("#24242c", mx, my, r - 1, r - 1);
  p.ellipse("#0b0b10", mx, my, r - 3, r - 3);
  if (bremse) {
    p.ellipse(felgeDunkel, mx, my, r - 4, r - 4);
    p.rect(bremse, mx + 3, my - 5, 3, 6);
  } else {
    p.ellipse(felgeDunkel, mx, my, r - 4, r - 4);
  }
  for (let i = 0; i < speichen; i++) {
    const w = winkel + (i / speichen) * Math.PI * 2;
    p.linie(felge, mx, my, mx + Math.cos(w) * (r - 4), my + Math.sin(w) * (r - 4), 2);
  }
  p.ellipse(felge, mx, my, 2, 2);
  p.rect(felgeDunkel, mx, my);
}

// Goldener Pferdekopf wie eine Schachfigur, sitzt am Kotflügel zwischen Vorderrad und Tür
const PFERD = [
  "...g.g..",
  "..hggg..",
  ".hggggg.",
  ".hgg.ggg",
  "hggggggg",
  "hggg..gg",
  ".hggg...",
  ".hgggg..",
  "hgggggg.",
];

// Tesla-Rad: fast geschlossene Felge in Anthrazit, fünf breite Speichen mit Schlitzen dazwischen
function speichenrad(p, mx, my, r, winkel) {
  p.ellipse("#0b0b10", mx, my, r, r);
  p.ellipse("#26262e", mx, my, r - 1, r - 1);
  p.ellipse("#0b0b10", mx, my, r - 3, r - 3);
  const abstand = (Math.PI * 2) / 5, felge = r - 3.4;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y);
      if (d > felge) continue;
      const w = (Math.atan2(y, x) - winkel + Math.PI * 4) % abstand;
      let farbe = "#525662";
      if (d > 3.5 && d < felge - 0.8 && w < 0.44) farbe = "#0e0e14"; // Schlitz
      else if (d > 3 && w > 1.02) farbe = "#7a7e8c"; // Lichtkante
      p.rect(farbe, mx + x, my + y);
    }
  }
  p.rect("#a4a8b4", mx, my - 1, 1, 2);
}

function tesla(p, { winkel, licht }) {
  p.rect("rgba(20, 10, 24, 0.45)", LINKS + 3, BODEN, 165, 3);
  // Umriss: flache Haube, Kabine weit vorne, Dach fällt in einem Zug zur Abrisskante
  p.vieleck((y) => (BODEN - y < 9 ? "#08080d" : "#14151d"), glatt([[157, -6], [169.5, -10], [170, -20], [170, -23.5], [167, -26.5], [164, -28.5], [159.5, -30.5], [153, -33.5], [145, -35.5], [136.5, -36.5], [128, -37], [123, -40], [117.5, -43], [110, -47], [100, -51], [90, -53.5], [80, -55], [68.5, -55.5], [57, -55], [47, -54], [37, -52], [27, -48.5], [18.5, -45], [11, -42], [3, -40.5], [3.5, -37.5], [2.5, -31.5], [2, -25.5], [0, -22.5], [1, -15], [3.5, -11.5], [16, -7.5], [43.5, -5.5], [127.5, -5.5]]));
  // Spiegelungen im schwarzen Lack
  p.vieleck("#2a2e3e", glatt([[164.5, -27.5], [153, -32.5], [136.5, -35.5], [122.5, -36], [122.5, -33], [141.5, -33], [156.5, -29.5]]));
  p.vieleck("#2a2e3e", glatt([[121, -35.5], [76, -37.5], [32.5, -39.5], [13.5, -39.5], [13.5, -36.5], [33.5, -34.5], [76, -31.5], [121, -31.5]]));
  p.vieleck("#3e445a", glatt([[121, -35.5], [76, -37.5], [32.5, -39.5], [13.5, -39.5], [13.5, -38.5], [76, -35.5], [121, -34]]));
  p.vieleck("#1e212c", glatt([[13.5, -31.5], [2.5, -30.5], [1, -21.5], [2.5, -16], [12, -17.5]]));
  p.vieleck("#4a5068", glatt([[115, -14], [96.5, -16.5], [76, -18], [48.5, -18.5], [52, -16.5], [76, -15.5], [96.5, -14.5]]));
  p.linie("#5c6480", LINKS + 108, BODEN - 48, LINKS + 80, BODEN - 56);
  p.linie("#5c6480", LINKS + 80, BODEN - 56, LINKS + 57, BODEN - 55);
  p.linie("#5c6480", LINKS + 57, BODEN - 55, LINKS + 30, BODEN - 50);
  // Fenster, die B-Säule neigt sich nach hinten
  const glas = (y) => (BODEN - y > 48 ? "#6a6a98" : BODEN - y > 43 ? "#a47c98" : "#5c5676");
  p.vieleck("#08080d", glatt([[118, -36.5], [108, -43], [100, -48], [90, -51.5], [80, -53], [68.5, -53.5], [57, -53.5], [46, -52], [37, -50], [25, -45], [30.5, -42], [38.5, -40.5], [76.5, -37.5]]));
  p.vieleck(glas, glatt([[114.5, -37], [107, -42.5], [99.5, -47], [89.5, -50.5], [81, -52], [72.5, -52.5], [76.5, -39], [105, -37.5]]));
  p.vieleck(glas, glatt([[67, -52.5], [57, -52], [47, -51], [39, -49], [40, -41], [71, -39.5]]));
  p.vieleck(glas, glatt([[36.5, -48.5], [32, -47], [27, -45], [31.5, -43], [37, -42]]));
  p.linie("#d9c6d8", LINKS + 87, BODEN - 49, LINKS + 93, BODEN - 41);
  p.linie("#d9c6d8", LINKS + 57, BODEN - 51, LINKS + 61, BODEN - 42);
  p.linie("#050508", LINKS + 122, BODEN - 36, LINKS + 121, BODEN - 12);
  p.linie("#050508", LINKS + 75, BODEN - 38, LINKS + 76, BODEN - 12);
  p.linie("#050508", LINKS + 32, BODEN - 39, LINKS + 38, BODEN - 27);
  p.linie("#050508", LINKS + 38, BODEN - 27, LINKS + 46, BODEN - 12);
  for (const [x, o] of [[79, 34], [38, 36]]) p.rect("#0a0a10", LINKS + x, BODEN - o, 9, 2), p.rect("#626a86", LINKS + x, BODEN - o + 1, 9, 1); // versenkte Türgriffe
  p.vieleck("#0c0c12", glatt([[115, -37.5], [113, -41.5], [110, -42.5], [105.5, -41], [105.5, -36.5], [111.5, -35.5]])); // Spiegel
  p.linie("#5c6480", LINKS + 112, BODEN - 42, LINKS + 107, BODEN - 41);
  // Flacher Scheinwerfer, zieht sich schmal in den Kotflügel
  p.vieleck(licht ? "#ffffff" : "#c4cddf", glatt([[166.5, -25.5], [164.5, -28], [158, -31], [150.5, -33.5], [153, -31.5], [161, -27.5]]));
  // Heckleuchte: grauer Keil, nur innen rot
  p.vieleck("#8b90a0", glatt([[13.5, -38], [3, -37.5], [2.5, -31.5], [6.5, -32.5]]));
  p.vieleck(licht ? "#ff5a4a" : "#b3202c", glatt([[9.5, -36.5], [4, -36], [3.5, -33], [6.5, -33.5]]));
  if (licht) {
    p.rect("rgba(255, 246, 214, 0.55)", LINKS + 165, BODEN - 29, 6, 5);
    p.rect("rgba(255, 90, 74, 0.5)", LINKS - 1, BODEN - 38, 5, 7);
  }
  p.rect("#2f323b", LINKS + 163, BODEN - 13, 6, 2); // Lufteinlass vorne
  p.bild(PFERD, { g: "#ffd24a", h: "#c8922a" }, LINKS + 123, BODEN - 36);
  for (const x of [29, 143]) {
    p.ellipse("#050508", LINKS + x, BODEN - 14, 15, 15);
    speichenrad(p, LINKS + x, BODEN - 13, 13, winkel);
  }
}

function audi(p, { winkel }) {
  const lack = (y) => {
    const h = BODEN - y;
    return h > 50 ? "#a9adb4" : h > 39 ? "#8d9199" : h > 35 ? "#c3c7ce" : h > 24 ? "#969aa3" : h > 14 ? "#7b7f88" : "#5d6169";
  };
  p.rect("rgba(20, 10, 24, 0.45)", LINKS + 2, BODEN, 182, 3);
  // Kombi: langes Dach, steiles Heck, hohe Motorhaube
  p.vieleck(lack, glatt([
    [3, -7], [1, -14], [1, -28], [4, -37], [8, -42], [18, -53], [24, -55.5], [50, -56.5], [84, -56.5], [104, -54],
    [120, -48], [136, -41], [156, -38], [172, -34], [181, -29], [185, -22], [185, -8], [180, -6],
  ]));
  const glas = (y) => (BODEN - y > 49 ? "#4a4a72" : BODEN - y > 45 ? "#74607e" : "#35324a");
  p.vieleck(glas, glatt([[14, -42], [23, -51], [34, -53], [84, -53.5], [102, -51.5], [116, -46.5], [127, -41], [80, -40]]));
  for (const [x1, x2] of [[44, 38], [84, 81]]) p.linie("#1a1a22", LINKS + x1, BODEN - 53, LINKS + x2, BODEN - 41, 3);
  p.linie("#e6e9ee", LINKS + 22, BODEN - 58, LINKS + 92, BODEN - 58); // Dachreling in Alu
  for (const x of [26, 56, 88]) p.rect("#c9ccd6", LINKS + x, BODEN - 58, 3, 2);
  p.linie("#e6e9ee", LINKS + 16, BODEN - 40, LINKS + 126, BODEN - 39); // Fensterleiste
  p.linie("#6a6e77", LINKS + 6, BODEN - 32, LINKS + 176, BODEN - 30); // Tornadolinie
  p.linie("#5d6169", LINKS + 56, BODEN - 17, LINKS + 132, BODEN - 15);
  for (const [x, o] of [[82, 40], [122, 39], [57, 28]]) p.linie("#4a4d55", LINKS + x, BODEN - o, LINKS + x, BODEN - 10);
  for (const x of [62, 103]) p.rect("#d4d7de", LINKS + x, BODEN - 35, 11, 2);
  p.rect("#d8dbe2", LINKS + 113, BODEN - 44, 9, 5); // Alu-Spiegel
  p.rect("#5d6169", LINKS + 113, BODEN - 40, 9, 1);
  p.rect("#8d9199", LINKS + 15, BODEN - 56, 14, 2); // Dachspoiler
  // Ausgestellte Radkästen
  for (const x of [39, 150]) {
    for (let y = -17; y <= 7; y++) {
      const halb = Math.round(18 * Math.sqrt(1 - Math.min(1, (y / 17.5) ** 2)));
      p.rect(y < 5 ? "#8d9199" : "#5d6169", LINKS + x - halb, BODEN - 14 + y, halb * 2 + 1, 1);
      p.rect("#c3c7ce", LINKS + x - halb, BODEN - 14 + y, y < -8 ? 3 : 1, 1);
      p.rect("#c3c7ce", LINKS + x + halb, BODEN - 14 + y, 1, 1);
    }
  }
  p.vieleck("#eef3fb", glatt([[163, -33], [172, -31], [181, -25], [177, -24], [166, -27]]));
  p.vieleck("#17171f", glatt([[182, -26], [186, -22], [186, -13], [182, -12]])); // Kühlergrill
  p.rect("#c9ccd6", LINKS + 184, BODEN - 27, 2, 1);
  p.rect("#17171f", LINKS + 172, BODEN - 13, 12, 5); // Lufteinlass
  p.vieleck("#b3202c", glatt([[1, -36], [5, -38], [17, -36], [15, -31], [1, -30]]));
  p.rect("#ff7a6a", LINKS + 3, BODEN - 34, 9, 1);
  p.rect("#17171f", LINKS + 2, BODEN - 11, 14, 4); // Diffusor mit ovalem Endrohr
  p.rect("#d8dbe2", LINKS, BODEN - 11, 6, 4);
  p.rect("#17171f", LINKS, BODEN - 10, 4, 2);
  p.rect("#c0392b", LINKS + 126, BODEN - 27, 3, 3); // RS-Zeichen
  p.rect("#f4f4f8", LINKS + 130, BODEN - 27, 6, 3);
  const felge = { felge: "#d4d7de", felgeDunkel: "#3a3c44", speichen: 7, bremse: "#d0202c" };
  for (const x of [39, 150]) {
    p.ellipse("#0c0c12", LINKS + x, BODEN - 14, 15, 15);
    rad(p, LINKS + x, BODEN - 13, 13, winkel, felge);
  }
  p.rect("#3a3c44", LINKS + 55, BODEN - 8, 78, 3);
}

// BMW X6 der ersten Generation: hoch gebaut, Coupé-Dach, tiefergelegt auf viel zu großen Felgen
function x6(p, { winkel }) {
  p.rect("rgba(20, 10, 24, 0.45)", LINKS + 2, BODEN, 174, 3);
  p.vieleck((y) => (BODEN - y < 9 ? "#07070b" : "#131319"), glatt([
    [5, -5], [1, -12], [0, -26], [2, -36], [3, -43], [12, -45.5], [26, -50.5], [44, -55.5], [62, -58.5], [78, -59], [92, -57.5],
    [106, -52.5], [120, -45.5], [136, -42.5], [154, -41], [167, -38.5], [174, -34], [177, -26], [177, -8], [172, -5],
  ]));
  // Lackspiegelungen
  p.vieleck("#2c303c", glatt([[6, -42], [50, -41], [118, -41], [150, -38], [150, -35], [110, -36], [50, -36], [6, -37]]));
  p.linie("#5a6074", LINKS + 6, BODEN - 41, LINKS + 118, BODEN - 40);
  p.linie("#5a6074", LINKS + 120, BODEN - 43, LINKS + 160, BODEN - 37);
  p.linie("#5a6074", LINKS + 40, BODEN - 54, LINKS + 78, BODEN - 58);
  p.linie("#3a3f4e", LINKS + 58, BODEN - 17, LINKS + 126, BODEN - 15, 2);
  p.vieleck("#07070b", glatt([[19, -44], [32, -50.5], [47, -54.5], [64, -57], [80, -57], [93, -55.5], [106, -50.5], [119, -42.5], [90, -41.5], [50, -42]]));
  const glas = (y) => (BODEN - y > 50 ? "#3c3f66" : "#2a2844");
  p.vieleck("#6a6a98", glatt([[88, -55.5], [93, -54.5], [105, -49.5], [115, -43.5], [88, -43]]));
  p.vieleck(glas, glatt([[49, -53.5], [64, -56], [84, -56], [84, -43], [49, -43]]));
  p.vieleck(glas, glatt([[24, -44.5], [33, -49.5], [46, -53], [46, -43.5]]));
  // Turkish-Airlines-Aufkleber in den zwei hintersten Fenstern
  p.wort("TURKISH", "#ffffff", LINKS + 54, BODEN - 54);
  p.wort("AIRLINES", "#ffffff", LINKS + 51, BODEN - 48);
  p.ellipse("#e02030", LINKS + 40, BODEN - 48, 4, 4);
  p.linie("#ffffff", LINKS + 37, BODEN - 47, LINKS + 41, BODEN - 49);
  p.linie("#ffffff", LINKS + 41, BODEN - 49, LINKS + 43, BODEN - 47);
  for (const [x, o] of [[86, 42], [120, 42], [52, 30]]) p.linie("#050508", LINKS + x, BODEN - o, LINKS + x - (x === 52 ? -3 : 1), BODEN - 9);
  for (const x of [62, 98]) p.rect("#6a7086", LINKS + x, BODEN - 36, 11, 2);
  p.rect("#1c1c24", LINKS + 113, BODEN - 47, 10, 6);
  p.rect("#5a6074", LINKS + 113, BODEN - 47, 9, 1);
  p.vieleck("#dfe8f6", glatt([[158, -35], [168, -33], [175, -27], [165, -27]])); // Scheinwerfer mit Lichtringen
  p.rect("#ffd98a", LINKS + 166, BODEN - 31, 3, 3);
  p.rect("#8d919c", LINKS + 176, BODEN - 27, 2, 9); // Niere
  p.vieleck("#b3202c", glatt([[2, -39], [18, -38], [15, -34], [6, -32], [1, -30]]));
  p.rect("#ff8a7a", LINKS + 4, BODEN - 37, 9, 1);
  p.rect("#c9ccd6", LINKS, BODEN - 9, 7, 3); // Endrohr
  for (const x of [39, 144]) {
    p.ellipse("#050508", LINKS + x, BODEN - 16, 18, 17);
    p.ellipse("#0b0b10", LINKS + x, BODEN - 16, 16, 16);
    p.ellipse("#e6e9ee", LINKS + x, BODEN - 16, 14, 14); // Chromrand, kaum noch Reifen
    p.ellipse("#24262e", LINKS + x, BODEN - 16, 12, 12);
    p.rect("#d0202c", LINKS + x + 3, BODEN - 22, 3, 7);
    for (let i = 0; i < 10; i++) {
      const w = winkel + (i / 10) * Math.PI * 2;
      p.linie(i % 2 ? "#f4f6fa" : "#b8bcc8", LINKS + x, BODEN - 16, LINKS + x + Math.cos(w) * 12, BODEN - 16 + Math.sin(w) * 12, 2);
    }
    p.ellipse("#1f4fa8", LINKS + x, BODEN - 16, 2, 2);
    p.rect("#ffffff", LINKS + x - 1, BODEN - 17);
  }
}

const MODELLE = { tesla, audi, x6 };
const fertig = new Map();

/** Autobild; stufe dreht die Räder (0 bis 5). */
export function autoBild(modell, { stufe = 0, licht = false, nachLinks = false } = {}) {
  const schluessel = [modell, stufe, licht, nachLinks].join();
  if (!fertig.has(schluessel)) {
    const canvas = leinwand(AUTO.breite, AUTO.hoehe);
    const ctx = canvas.getContext("2d");
    if (nachLinks) {
      ctx.translate(AUTO.breite, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(autoBild(modell, { stufe, licht }), 0, 0);
    } else {
      MODELLE[modell](stift(ctx), { winkel: 0.3 + stufe * 0.314, licht });
    }
    fertig.set(schluessel, canvas);
  }
  return fertig.get(schluessel);
}

/** Der Tesla blinkt beim Aufsperren, fährt über die Straße nach links davon und kommt von rechts an. */
export function zeichneTesla(ctx, s, zeit, x, y) {
  const blinkt = s.teslaBlinkt && Math.floor(zeit / 220) % 2 === 0;
  let weg = 0, spur = 0; // spur: 0 = geparkt, 1 = auf der Fahrbahn
  if (s.teslaFaehrtSeit !== null) {
    const t = Math.max(0, zeit - s.teslaFaehrtSeit) / 1000;
    weg = t ** 2 * -130;
    spur = Math.min(1, t * 1.6);
  } else if (s.teslaKommtSeit !== null) {
    const rest = 1 - Math.min(1, Math.max(0, zeit - s.teslaKommtSeit) / ANKUNFT);
    weg = rest ** 2 * 420;
    spur = Math.min(1, rest * 1.8);
  }
  if (weg < -700) return;
  const stufe = (Math.floor(weg / 3) % 4 + 4) % 4;
  ctx.drawImage(autoBild("tesla", { stufe, licht: blinkt || spur > 0, nachLinks: true }), Math.round(x + weg), Math.round(y + spur * 38));
}
export const ANKUNFT = 1700; // Millisekunden
