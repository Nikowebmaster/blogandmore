// Die Autos auf der Straße, von der Seite gezeichnet. Beide Zeichnungen schauen nach
// rechts, y = 0 ist der Boden; gespiegelt wird beim Einsetzen.
import { leinwand, stift } from "./pixel.js";

export const AUTO = { breite: 192, hoehe: 72 };
const BODEN = 69, LINKS = 3;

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

// BMW X6 der ersten Generation (E71) nach den Werksmaßen, 1 Pixel = 25 mm:
// 4877 lang, 1690 hoch, Radstand 2933. Tiefergelegt auf viel zu großen Felgen.
function x6(p, { winkel }) {
  const X = (x) => LINKS + x, Y = (y) => BODEN - y;
  p.rect("rgba(20, 10, 24, 0.45)", X(3), BODEN, 188, 3);
  p.vieleck((y) => (BODEN - y < 13 ? "#050508" : BODEN - y < 29 ? "#0e0e14" : "#15151c"), glatt([
    [8, -7], [2, -12], [0, -20], [0, -31], [3, -37], [4, -44], [1, -48], [7, -50], [17, -53], [35, -59], [54, -64], [73, -66.5], [91, -67],
    [104, -65], [118, -58.5], [135, -49.5], [150, -49], [166, -47], [179, -44], [188, -40], [192.5, -34], [193.5, -18], [192, -10], [186, -7],
  ]));
  // Motorhaube und Schulter spiegeln den Himmel
  p.vieleck("#343947", glatt([[136, -48.5], [150, -48], [166, -46], [178, -43], [160, -43.5], [136, -45]]));
  p.vieleck("#262a36", glatt([[8, -46], [40, -47], [90, -47], [130, -46], [130, -42], [60, -41.5], [10, -41]]));
  p.linie("#5a6074", X(8), Y(46), X(52), Y(46));
  p.linie("#5a6074", X(52), Y(46), X(132), Y(46));
  p.linie("#5a6074", X(50), Y(62), X(74), Y(66));
  p.linie("#5a6074", X(74), Y(66), X(92), Y(66));
  p.linie("#444a5c", X(20), Y(36), X(176), Y(35)); // Sicke auf Höhe der Türgriffe
  p.vieleck("#1f222c", glatt([[66, -24], [136, -24], [134, -17], [68, -17]]));
  // Seitenfenster: hinten hoch auslaufend, vorne unter dem Spiegel
  p.vieleck("#050508", glatt([[21, -47.5], [36, -55.5], [54, -61], [73, -64], [90, -64.5], [102, -62.5], [115, -56.5], [130, -47], [90, -46], [50, -46]]));
  const glas = (y) => (BODEN - y > 54 ? "#3c3f66" : "#2a2844");
  p.vieleck("#6a6a98", glatt([[91, -62.5], [101, -61], [113, -55.5], [125, -48], [91, -47]]));
  p.vieleck(glas, glatt([[52, -58.5], [72, -62.5], [87, -63], [87, -46], [52, -46.5]]));
  p.vieleck(glas, glatt([[27, -48.5], [37, -54], [48, -57.5], [48, -47]]));
  // Turkish-Airlines-Aufkleber in den zwei hintersten Fenstern
  p.wort("TURKISH", "#ffffff", X(57), Y(58));
  p.wort("AIRLINES", "#ffffff", X(54), Y(52));
  p.ellipse("#e02030", X(41), Y(51), 4, 3);
  p.linie("#ffffff", X(38), Y(50), X(42), Y(52));
  p.linie("#ffffff", X(42), Y(52), X(44), Y(50));
  // Türfugen, Griffe, Spiegel
  p.linie("#050508", X(89), Y(45), X(88), Y(12));
  p.linie("#050508", X(130), Y(46), X(133), Y(30));
  p.linie("#050508", X(133), Y(30), X(132), Y(12));
  p.linie("#050508", X(51), Y(46), X(61), Y(27));
  for (const x of [61, 96]) p.rect("#7a8098", X(x), Y(39), 13, 2), p.rect("#050508", X(x), Y(37), 13, 1);
  p.vieleck("#1c1c24", glatt([[115, -53], [127, -53], [128, -48], [118, -45], [114, -47]]));
  p.rect("#5a6074", X(116), Y(53), 10, 1);
  p.rect("#aeb2bd", X(66), Y(12), 70, 2); // Trittbrett
  p.rect("#5c606a", X(66), Y(10), 70, 1);
  // Bullige Front: Scheinwerfer, Niere, Schürze mit Nebelleuchte
  p.vieleck("#dfe8f6", glatt([[168, -40], [182, -40], [190, -35], [189, -31], [175, -34]]));
  p.rect("#8fa0c0", X(172), Y(39), 8, 1);
  p.rect("#ffd98a", X(181), Y(37), 3, 3);
  p.rect("#2b2e38", X(191), Y(33), 3, 14);
  p.rect("#8d919c", X(191), Y(33), 1, 14);
  p.rect("#2b2e38", X(179), Y(17), 14, 6);
  p.rect("#dfe8f6", X(183), Y(16), 4, 3);
  // Heck: Rückleuchte um die Ecke, Abrisskante, Endrohr
  p.vieleck("#b3202c", glatt([[4, -43], [19, -43], [22, -39], [12, -35], [3, -35]]));
  p.rect("#ff8a7a", X(6), Y(41), 13, 1);
  p.rect("#5a6074", X(2), Y(48), 9, 1);
  p.rect("#c9ccd6", X(2), Y(11), 8, 3);
  for (const x of [43, 159]) {
    for (let y = 7; y < 37; y++) { // ausgestellte Radläufe, unten offen
      const bogen = (r) => Math.round(Math.sqrt(Math.max(0, r * r - (y - 17) ** 2)));
      p.rect("#2a2d38", X(x) - bogen(20), Y(y), bogen(20) * 2 + 1, 1);
      if (y < 35) p.rect("#050508", X(x) - bogen(18), Y(y), bogen(18) * 2 + 1, 1);
    }
    p.ellipse("#101016", X(x), Y(16), 16, 16);
    p.ellipse("#9a9fac", X(x), Y(16), 14, 14); // Felgenrand, kaum noch Reifen
    p.ellipse("#1a1b22", X(x), Y(16), 12, 12);
    p.rect("#d0202c", X(x + 3), Y(23), 3, 8);
    for (let i = 0; i < 5; i++) { // fünf Doppelspeichen in Anthrazit
      const w = winkel + (i / 5) * Math.PI * 2;
      for (const d of [-0.24, 0.24]) {
        p.linie("#8b909e", X(x) + Math.cos(w) * 3, Y(16) + Math.sin(w) * 3, X(x) + Math.cos(w + d) * 12, Y(16) + Math.sin(w + d) * 12, 2);
      }
    }
    p.ellipse("#4a4e5a", X(x), Y(16), 3, 3);
    p.rect("#f4f6fa", X(x) - 1, Y(17), 2, 2);
  }
}

const MODELLE = { tesla, audi, x6 };
const BREITER = { x6: 204 }; // Autos, die länger sind als AUTO.breite
const fertig = new Map();

/** Autobild; stufe dreht die Räder (0 bis 5). */
export function autoBild(modell, { stufe = 0, licht = false, nachLinks = false } = {}) {
  const schluessel = [modell, stufe, licht, nachLinks].join();
  if (!fertig.has(schluessel)) {
    const breite = BREITER[modell] ?? AUTO.breite;
    const canvas = leinwand(breite, AUTO.hoehe);
    const ctx = canvas.getContext("2d");
    if (nachLinks) {
      ctx.translate(breite, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(autoBild(modell, { stufe, licht }), 0, 0);
    } else {
      MODELLE[modell](stift(ctx), { winkel: 0.3 + stufe * 0.314, licht });
    }
    fertig.set(schluessel, canvas);
  }
  return fertig.get(schluessel);
}

/**
 * Der Tesla blinkt beim Aufsperren, fährt über die Straße nach links davon und kommt von rechts an.
 * vonLinks: Parkplatz ohne Durchfahrt, er kommt von links und schiebt wieder zurück hinaus.
 */
export function zeichneTesla(ctx, s, zeit, x, y, { vonLinks = false } = {}) {
  const blinkt = s.teslaBlinkt && Math.floor(zeit / 220) % 2 === 0;
  let weg = 0, spur = 0; // spur: 0 = geparkt, 1 = auf der Fahrbahn
  if (s.teslaFaehrtSeit !== null) {
    const t = Math.max(0, zeit - s.teslaFaehrtSeit) / 1000;
    weg = t ** 2 * -130;
    spur = Math.min(1, t * 1.6);
  } else if (s.teslaKommtSeit !== null) {
    const rest = 1 - Math.min(1, Math.max(0, zeit - s.teslaKommtSeit) / ANKUNFT);
    weg = rest ** 2 * (vonLinks ? -420 : 420);
    spur = Math.min(1, rest * 1.8);
  }
  if (weg < -700) return;
  const stufe = (Math.floor(weg / 3) % 4 + 4) % 4;
  ctx.drawImage(autoBild("tesla", { stufe, licht: blinkt || spur > 0, nachLinks: !vonLinks }), Math.round(x + weg), Math.round(y + spur * (vonLinks ? 12 : 38)));
}
export const ANKUNFT = 1700; // Millisekunden
