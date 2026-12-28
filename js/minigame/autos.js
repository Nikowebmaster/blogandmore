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

function tesla(p, { winkel, licht }) {
  const lack = (y) => {
    const h = BODEN - y;
    return h > 38 ? "#1a1c26" : h > 34 ? "#3d4358" : h > 31 ? "#262a38" : h > 16 ? "#14151d" : h > 12 ? "#20232f" : "#0c0c12";
  };
  p.rect("rgba(20, 10, 24, 0.45)", LINKS + 2, BODEN, 182, 3);
  // Durchgehende Coupé-Linie, kurze Haube, kein Grill
  p.vieleck(lack, glatt([
    [4, -7], [1, -14], [1, -24], [3, -33], [7, -39], [22, -42], [36, -47], [52, -52], [70, -55.5], [88, -56.5], [104, -55],
    [118, -50], [138, -40], [156, -36], [170, -32], [180, -26], [185, -19], [185, -11], [181, -6],
  ]));
  // Glas bis weit nach hinten, der Abendhimmel spiegelt sich
  const glas = (y) => (BODEN - y > 49 ? "#5a5a86" : BODEN - y > 45 ? "#8a6a8c" : "#4a4664");
  p.vieleck(glas, glatt([[33, -42], [46, -47], [60, -51], [76, -53.5], [90, -54], [103, -52], [115, -47.5], [128, -41], [100, -40], [60, -40.5]]));
  p.linie("#0c0c12", LINKS + 82, BODEN - 53, LINKS + 80, BODEN - 41, 3); // B-Säule
  p.linie("#0c0c12", LINKS + 47, BODEN - 47, LINKS + 53, BODEN - 41, 2);
  p.linie("#d9c6d8", LINKS + 92, BODEN - 51, LINKS + 86, BODEN - 43);
  p.linie("#4a5068", LINKS + 10, BODEN - 40, LINKS + 60, BODEN - 39); // Schulterlinie
  p.linie("#4a5068", LINKS + 60, BODEN - 39, LINKS + 136, BODEN - 38);
  p.linie("#5c6480", LINKS + 138, BODEN - 39, LINKS + 166, BODEN - 32);
  for (const [x, o] of [[80, 39], [120, 38], [56, 30]]) p.linie("#06060a", LINKS + x, BODEN - o, LINKS + x - (x === 56 ? -2 : 1), BODEN - 11);
  for (const x of [62, 101]) p.rect("#5c6480", LINKS + x, BODEN - 34, 11, 1); // versenkte Türgriffe
  p.rect("#0c0c12", LINKS + 113, BODEN - 43, 8, 4); // Spiegel
  p.rect("#4a5068", LINKS + 113, BODEN - 43, 7, 1);
  p.vieleck(licht ? "#ffffff" : "#cfd8ea", glatt([[164, -30], [172, -29], [181, -23], [178, -22], [168, -25]]));
  p.vieleck(licht ? "#ff5a4a" : "#b3202c", glatt([[2, -34], [6, -37], [20, -38], [18, -35], [8, -33], [5, -28], [2, -28]]));
  if (licht) {
    p.rect("rgba(255, 246, 214, 0.55)", LINKS + 181, BODEN - 27, 5, 6);
    p.rect("rgba(255, 90, 74, 0.5)", LINKS - 2, BODEN - 37, 4, 8);
  }
  p.rect("#0c0c12", LINKS + 178, BODEN - 12, 7, 3);
  const felge = { felge: "#6a6e7a", felgeDunkel: "#2f323b", speichen: 9 };
  for (const x of [39, 151]) {
    p.ellipse("#06060a", LINKS + x, BODEN - 14, 15, 15);
    rad(p, LINKS + x, BODEN - 13, 13, winkel, felge);
  }
  p.rect("#0c0c12", LINKS + 54, BODEN - 8, 82, 3);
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

const MODELLE = { tesla, audi };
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
      MODELLE[modell](stift(ctx), { winkel: 0.3 + stufe * 0.18, licht });
    }
    fertig.set(schluessel, canvas);
  }
  return fertig.get(schluessel);
}
