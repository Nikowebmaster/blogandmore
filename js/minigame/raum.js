// Der Startraum: Zimmer mit Bett, Schreibtisch, Kasten und Kommode. Wird komplett per Code gezeichnet.
import { leinwand, stift } from "./pixel.js";

export const RAUM_BREITE = 640;
export const RAUM_HOEHE = 160;
export const BODEN = { links: 16, rechts: 624, oben: 129, unten: 155 };

const WAND = "#6aa596", WAND_STREIF = "#74b0a0", WAND_DUNKEL = "#4d8577";
const HOLZ = "#8d5a34", HOLZ_HELL = "#b27a48", HOLZ_DUNKEL = "#5f3a22", HOLZ_TIEF = "#3e2517";
const LEISTE = "#efe0c0", LEISTE_DUNKEL = "#c4ae86";

// Antippbare Dinge. flaeche: x, y, Breite, Höhe (oder Funktion des Zustands).
// ziel: wohin die Figur dafür geht. leuchtet: auch ohne Licht zu erkennen.
export const DINGE = {
  schluessel: { name: "Schlüssel", flaeche: [233, 67, 9, 9], ziel: [206, 130], blick: "hinten", sichtbar: (s) => !s.schluesselGenommen },
  kaktus: { name: "Kaktus", flaeche: [215, 62, 28, 26], ziel: [206, 130], blick: "hinten" },
  zange: { name: "Grillzange", flaeche: [130, 87, 44, 8], ziel: [116, 131], blick: "hinten", sichtbar: (s) => s.ladeOffen && !s.zangeGenommen },
  schublade: { name: "Schublade", flaeche: [126, 91, 52, 13], ziel: [116, 131], blick: "hinten" },
  anlage: { name: "Stereoanlage", flaeche: [122, 54, 60, 31], ziel: [116, 131], blick: "hinten" },
  kommode: { name: "Kommode", flaeche: [122, 85, 60, 41], ziel: [116, 131], blick: "hinten" },
  rucksack: { name: "Rucksack", flaeche: [296, 101, 20, 27], ziel: [290, 134], blick: "rechts", sichtbar: (s) => !s.rucksack },
  messer: { name: "Buttermesser", flaeche: [278, 143, 32, 12], ziel: [256, 146], blick: "rechts", sichtbar: (s) => s.teppichOffen && !s.messerGenommen },
  // amBoden: beim normalen Gehen zählt der Teppich als Boden
  teppich: { name: "Teppich", flaeche: [264, 132, 46, 23], ziel: [252, 146], blick: "rechts", amBoden: true },
  outfitAlltag: { name: "Weste und Jeans", flaeche: [70, 41, 15, 60], ziel: [56, 130], blick: "hinten", sichtbar: (s) => s.kastenOffen && s.kleidung !== "alltag" },
  outfitHemd: { name: "Hemd und Sakkohose", flaeche: [85, 41, 15, 60], ziel: [56, 130], blick: "hinten", sichtbar: (s) => s.kastenOffen && s.kleidung !== "hemd" },
  outfitBade: { name: "Badehose und Schlapfen", flaeche: [100, 41, 15, 60], ziel: [56, 130], blick: "hinten", sichtbar: (s) => s.kastenOffen && s.kleidung !== "bade" },
  lichtschalter: { name: "Lichtschalter", flaeche: [384, 56, 16, 21], ziel: [374, 131], blick: "hinten", leuchtet: true },
  geld: { name: "Geld", flaeche: [453, 77, 9, 8], ziel: [424, 131], blick: "hinten", sichtbar: (s) => s.buchOffen && !s.geldGenommen },
  buch: { name: "Buch", flaeche: (s) => (s.buchAmTisch ? [439, 77, 23, 12] : [447, 91, 17, 6]), ziel: [424, 131], blick: "hinten", sichtbar: (s) => s.buchAmTisch || s.pultladeOffen },
  pultlade: { name: "Schreibtischlade", flaeche: [445, 94, 22, 13], ziel: [424, 131], blick: "hinten" },
  handy: { name: "Handy", flaeche: [391, 80, 13, 9], ziel: [380, 131], blick: "hinten", sichtbar: (s) => !s.handyGenommen },
  computer: { name: "PC", flaeche: [405, 54, 33, 35], ziel: [390, 131], blick: "hinten", leuchtet: true },
  fernseher: { name: "Fernseher", flaeche: [482, 48, 60, 52], ziel: [468, 131], blick: "hinten", leuchtet: true },
  tvkasten: { name: "Fernsehkastl", flaeche: [478, 100, 68, 26], ziel: [468, 131], blick: "hinten" },
  flughafen: { name: "Fenster zum Flughafen", flaeche: [552, 14, 82, 76], ziel: [560, 130], blick: "hinten", leuchtet: true },
  poster: { name: "Knight-Rider-Poster", flaeche: [313, 18, 62, 46], ziel: [344, 131], blick: "hinten" },
  kasten: { name: "Kasten", flaeche: [66, 28, 52, 98], ziel: [56, 130], blick: "hinten" },
  bett: { name: "Bett", flaeche: [302, 78, 80, 49], ziel: [342, 131], blick: "hinten" },
  schreibtisch: { name: "Schreibtisch", flaeche: [390, 89, 78, 38], ziel: [430, 131], blick: "hinten" },
  tuer: { name: "Tür", flaeche: [16, 34, 46, 91], ziel: [40, 129], blick: "hinten" },
  fenster: { name: "Fenster", flaeche: [198, 14, 96, 74], ziel: [262, 129], blick: "hinten", leuchtet: true },
  heizung: { name: "Heizung", flaeche: [208, 96, 76, 26], ziel: [262, 129], blick: "hinten" },
};

export function dingBei(x, y, zustand, toleranz = 0) {
  const treffer = Object.entries(DINGE).filter(([, d]) => !d.sichtbar || d.sichtbar(zustand));
  for (let t = 0; t <= toleranz; t += 3) {
    for (const [id, { flaeche }] of treffer) {
      const [fx, fy, b, h] = typeof flaeche === "function" ? flaeche(zustand) : flaeche;
      if (x >= fx - t && x < fx + b + t && y >= fy - t && y < fy + h + t) return id;
    }
  }
  return null;
}

function wandUndBoden(p) {
  p.rect(WAND, 0, 0, RAUM_BREITE, 126);
  for (let x = 6; x < RAUM_BREITE; x += 16) p.rect(WAND_STREIF, x, 8, 7, 112);
  p.raster(WAND_DUNKEL, 0, 8, RAUM_BREITE, 5);
  p.rect(LEISTE, 0, 0, RAUM_BREITE, 6);
  p.rect(LEISTE_DUNKEL, 0, 6, RAUM_BREITE, 2);
  p.rect(LEISTE, 0, 119, RAUM_BREITE, 6);
  p.rect(LEISTE_DUNKEL, 0, 125, RAUM_BREITE, 1);

  p.rect("#a86f42", 0, 126, RAUM_BREITE, 34);
  // Dielen laufen perspektivisch auf die Raummitte zu
  for (let i = -30; i <= 34; i++) p.linie("#84522e", 240 + i * 16, 126, 240 + i * 24, 160);
  for (const y of [133, 143, 154]) {
    for (let x = (y * 7) % 60; x < RAUM_BREITE; x += 74) p.rect("#84522e", x, y, 20, 1);
  }
  p.raster("#7a4a2a", 0, 126, RAUM_BREITE, 3);
}

function tuer(p, s) {
  p.rect(HOLZ_TIEF, 13, 31, 52, 94);
  p.rect(LEISTE, 14, 32, 50, 93);
  p.rect(LEISTE_DUNKEL, 17, 35, 44, 90);
  if (s.tuerOffen) {
    p.rect("#2a2440", 18, 36, 42, 89); // Stiegenhaus
    p.rect("#3b3358", 18, 36, 42, 50);
    p.rect("#ffd98a", 34, 44, 8, 5);
    p.raster("#6b5a70", 28, 49, 20, 12);
    for (let i = 0; i < 5; i++) p.rect(i % 2 ? "#6d6680" : "#8b84a0", 26 + i * 6, 112 - i * 9, 34 - i * 6, 9);
    p.rect("#554d70", 18, 121, 42, 4);
    p.rect(HOLZ, 18, 36, 8, 89);
    p.rect(HOLZ_DUNKEL, 25, 36, 1, 89);
    p.rect("#f2c84b", 23, 82, 2, 3);
    return;
  }
  p.rect(HOLZ, 18, 36, 42, 89);
  p.rect(HOLZ_HELL, 18, 36, 42, 1);
  for (const [y, h] of [[42, 34], [86, 32]]) {
    for (const x of [23, 41]) {
      p.rect(HOLZ_DUNKEL, x, y, 14, h);
      p.rect("#9b663d", x + 1, y + 1, 13, h - 1);
      p.rect(HOLZ_HELL, x + 14, y, 1, h);
    }
  }
  p.rect("#17171f", 38, 58, 3, 3); // Türspion
  p.rect("#b98d24", 54, 78, 4, 9);
  p.rect("#f2c84b", 51, 79, 6, 2);
  p.rect("#17171f", 55, 83, 2, 2);
}

const OUTFIT_AM_BUEGEL = {
  alltag: (p, x) => {
    p.rect("#7a7d86", x, 47, 13, 20);
    p.rect("#25252e", x + 2, 46, 9, 22);
    for (let j = 49; j < 68; j += 4) p.rect("#454552", x + 2, j, 9, 1);
    p.rect("#3a6ea8", x + 2, 69, 9, 28);
    p.rect("#24150d", x + 6, 75, 1, 22);
  },
  hemd: (p, x) => {
    p.rect("#bcc8de", x, 47, 13, 20);
    p.rect("#f1f4fb", x + 2, 46, 9, 22);
    p.rect("#7f8dac", x + 6, 49, 1, 18);
    p.rect("#5a3a20", x + 2, 68, 9, 1);
    p.rect("#565a6e", x + 2, 69, 9, 28);
    p.rect("#24150d", x + 6, 75, 1, 22);
  },
  bade: (p, x) => {
    p.rect("#ffd37a", x + 1, 47, 11, 2);
    p.rect("#e2553f", x + 1, 49, 11, 12);
    p.rect("#24150d", x + 6, 54, 1, 7);
    p.rect("#ffd37a", x + 3, 52, 2, 1);
    p.rect("#ffd37a", x + 8, 56, 2, 1);
    for (const d of [1, 7]) { // Schlapfen baumeln darunter
      p.rect("#1d3f80", x + d, 68, 5, 12);
      p.rect("#4f8ce8", x + d, 71, 5, 3);
    }
  },
};

function kasten(p, s) {
  p.raster(WAND_DUNKEL, 118, 34, 3, 90);
  p.rect(HOLZ_TIEF, 66, 30, 52, 96);
  p.rect(HOLZ_HELL, 64, 28, 56, 3);
  p.rect(HOLZ, 68, 33, 48, 89);
  if (s.kastenOffen) {
    p.rect("#24150d", 69, 34, 46, 85);
    p.rect("#b9b3a4", 69, 42, 46, 1);
    // Drei Outfits am Kleiderbügel; was er gerade trägt, fehlt hier
    ["alltag", "hemd", "bade"].forEach((name, i) => {
      const x = 71 + i * 15;
      p.rect("#d8d2c2", x + 6, 40, 1, 4);
      p.linie("#d8d2c2", x + 6, 43, x + 1, 46);
      p.linie("#d8d2c2", x + 6, 43, x + 11, 46);
      if (s.kleidung !== name) OUTFIT_AM_BUEGEL[name](p, x);
    });
    p.rect("#b0774a", 74, 104, 22, 15);
    p.rect("#cf9763", 74, 104, 22, 2);
    p.rect("#ffffff", 100, 113, 12, 5);
    p.rect("#c0392b", 100, 117, 12, 1);
    for (const x of [62, 116]) { // aufgeklappte Türen
      p.rect(HOLZ_DUNKEL, x, 32, 6, 91);
      p.rect("#a06a3e", x + 1, 33, 4, 89);
    }
  } else {
    for (const x of [69, 93]) {
      p.rect(HOLZ_DUNKEL, x, 34, 22, 87);
      p.rect("#a06a3e", x + 1, 35, 20, 85);
      p.rect(HOLZ_HELL, x + 1, 35, 20, 1);
      p.rect(HOLZ, x + 4, 40, 14, 32);
      p.rect(HOLZ, x + 4, 78, 14, 36);
      p.rect(HOLZ_DUNKEL, x + 4, 40, 14, 1);
      p.rect(HOLZ_DUNKEL, x + 4, 78, 14, 1);
    }
    p.rect("#f2c84b", 88, 72, 2, 7);
    p.rect("#f2c84b", 94, 72, 2, 7);
  }
  p.rect(HOLZ_TIEF, 68, 123, 5, 4);
  p.rect(HOLZ_TIEF, 111, 123, 5, 4);
}

// 3x5-Pixel-Buchstaben für Poster und Stereoanlage
const BUCHSTABEN = {
  K: ["x.x", "xx.", "x..", "xx.", "x.x"], N: ["xx.", "x.x", "x.x", "x.x", "x.x"],
  I: ["xxx", ".x.", ".x.", ".x.", "xxx"], G: ["xxx", "x..", "x.x", "x.x", "xxx"],
  H: ["x.x", "x.x", "xxx", "x.x", "x.x"], T: ["xxx", ".x.", ".x.", ".x.", ".x."],
  R: ["xx.", "x.x", "xx.", "x.x", "x.x"], D: ["xx.", "x.x", "x.x", "x.x", "xx."],
  E: ["xxx", "x..", "xx.", "x..", "xxx"], C: ["xxx", "x..", "x..", "x..", "xxx"],
  S: ["xxx", "x..", "xxx", "..x", "xxx"],
};

function poster(p) {
  p.raster(WAND_DUNKEL, 315, 64, 62, 2);
  p.rect("#e8e2f2", 313, 18, 62, 46);
  p.rect("#0d0a1c", 315, 20, 58, 42);
  ["#1d1440", "#3a1a5c", "#6e2268", "#b0305c", "#e8553f"].forEach((f, i) => p.rect(f, 315, 28 + i * 3, 58, 3));
  for (let i = 0; i < 9; i++) p.rect("#ffd37a", 344 - Math.round(Math.sqrt(81 - (8 - i) ** 2)), 34 + i, Math.round(Math.sqrt(81 - (8 - i) ** 2)) * 2, 1);
  p.rect("#0d0a1c", 315, 43, 58, 19);
  for (let i = -5; i <= 5; i++) {
    for (let y = 44; y < 62; y++) {
      const x = Math.round(344 + i * (5 + ((y - 44) / 17) * 7));
      if (x >= 315 && x < 373) p.rect("#5a2a78", x, y);
    }
  }
  for (const y of [46, 50, 56]) p.rect("#5a2a78", 315, y, 58, 1);
  // Schwarzes Auto von vorne
  p.rect("#2c2c3a", 334, 41, 20, 1);
  p.rect("#17171f", 333, 42, 22, 2);
  p.rect("#4a5a78", 335, 42, 18, 3);
  p.rect("#17171f", 331, 44, 26, 2);
  p.rect("#2c2c3a", 328, 46, 32, 3);
  p.rect("#4a4a5c", 330, 46, 28, 1);
  p.rect("#101018", 327, 49, 34, 5);
  p.rect("#30303e", 327, 53, 34, 1);
  p.rect("#ffe9a0", 329, 51, 4, 1);
  p.rect("#ffe9a0", 355, 51, 4, 1);
  p.rect("#050508", 328, 54, 6, 3);
  p.rect("#050508", 354, 54, 6, 3);
  p.rect("#4a0c12", 338, 49, 12, 1); // Leuchtband, das Licht darin läuft in zeichneRaum
  const wort = (text, x, y) => [...text].forEach((b, i) => p.bild(BUCHSTABEN[b], { x: "#ff4a3a" }, x + i * 4, y));
  wort("KNIGHT", 320, 21);
  wort("RIDER", 347, 21);
}

function kommode(p, s) {
  p.rect(HOLZ_TIEF, 122, 85, 60, 41);
  p.rect(HOLZ_HELL, 121, 84, 62, 3);
  p.rect(HOLZ, 124, 88, 56, 35);
  for (const y of [90, 105]) {
    if (y === 90 && s.ladeOffen) continue;
    p.rect(HOLZ_DUNKEL, 126, y, 52, 13);
    p.rect("#a06a3e", 127, y, 50, 12);
    p.rect(HOLZ_HELL, 127, y, 50, 1);
    p.rect("#f2c84b", 148, y + 5, 8, 2);
  }
  if (s.ladeOffen) {
    p.rect("#24150d", 126, 88, 52, 8);
    if (!s.zangeGenommen) {
      p.linie("#d8dde6", 133, 92, 168, 89);
      p.linie("#9aa3b2", 133, 92, 168, 94);
      p.rect("#c0392b", 130, 90, 7, 4);
    }
    p.rect(HOLZ_DUNKEL, 123, 95, 58, 13);
    p.rect("#b0774a", 124, 95, 56, 12);
    p.rect("#cf9763", 124, 95, 56, 1);
    p.rect("#f2c84b", 148, 100, 8, 2);
    p.raster(HOLZ_TIEF, 126, 108, 52, 3);
  }
  p.rect(HOLZ_TIEF, 125, 123, 4, 4);
  p.rect(HOLZ_TIEF, 175, 123, 4, 4);
  anlage(p);
}

// Technics-Turm: Plattenspieler, Verstärker, Kassettendeck, links und rechts die Boxen
function anlage(p) {
  for (const x of [121, 170]) {
    p.rect("#0c0c12", x, 57, 13, 27);
    p.rect("#5a3a26", x, 57, 13, 1);
    p.rect("#23232d", x + 1, 58, 11, 25);
    p.ellipse("#3d3d4b", x + 6, 63, 3, 3);
    p.ellipse("#8b8b9c", x + 6, 63, 1, 1);
    p.ellipse("#3d3d4b", x + 6, 74, 5, 5);
    p.ellipse("#14141b", x + 6, 74, 4, 4);
    p.ellipse("#6a6a7c", x + 6, 74, 1, 1);
  }
  p.rect("#0c0c12", 135, 60, 34, 24);
  p.rect("#c9ccd6", 135, 60, 34, 3); // Plattenspieler
  p.rect("#8f93a3", 135, 62, 34, 1);
  p.rect("#23232d", 138, 58, 21, 2);
  p.rect("#e4e6ee", 163, 56, 3, 4);
  p.linie("#e4e6ee", 164, 56, 156, 57);
  p.rect("#2b2b36", 136, 64, 32, 7);
  const schrift = { x: "#f2f3f8" };
  [..."TECHNICS"].forEach((b, i) => p.bild(BUCHSTABEN[b], schrift, 136 + i * 4, 65));
  p.rect("#2b2b36", 136, 72, 32, 11);
  p.rect("#101018", 138, 73, 15, 5); // Pegelanzeige
  p.rect("#101018", 138, 79, 15, 3);
  p.rect("#8b8b9c", 141, 80, 2, 1);
  p.rect("#8b8b9c", 148, 80, 2, 1);
  p.ellipse("#c9ccd6", 161, 77, 3, 3);
  p.rect("#23232d", 161, 74, 1, 3);
}

function fenster(p) {
  p.rect(HOLZ_TIEF, 196, 12, 100, 78);
  p.rect(LEISTE, 197, 13, 98, 76);
  const himmel = ["#3d4f8f", "#5b62a3", "#8a70a8", "#c27f9b", "#ee9a78", "#ffb75c", "#ffd37a"];
  himmel.forEach((f, i) => {
    p.rect(f, 201, 17 + i * 8, 90, 8);
    if (i) p.raster(himmel[i - 1], 201, 17 + i * 8, 90, 2);
  });
  p.ellipse("#fff0b0", 222, 63, 7, 7);
  p.rect("#ffc9a0", 206, 34, 20, 1);
  p.rect("#ffc9a0", 212, 36, 26, 1);
  p.rect("#ffd9b0", 262, 28, 18, 1);
  // Dächer von Wien: hinten der Dom, vorne Häuser
  const dom = "#6d4a72";
  p.rect(dom, 255, 60, 14, 14);
  for (let i = 0; i < 24; i++) p.rect(dom, 253 - Math.floor(i / 9), 38 + i, 1 + Math.floor(i / 9) * 2, 1);
  p.rect(dom, 251, 58, 6, 16);
  const haeuser = [[201, 68, 14], [215, 71, 12], [227, 66, 13], [240, 70, 15], [255, 67, 10], [265, 71, 14], [279, 65, 12]];
  haeuser.forEach(([x, y, b], i) => {
    p.rect(i % 2 ? "#46325c" : "#523a66", x, y, b, 85 - y);
    p.rect("#35264a", x, y, b, 1);
    for (let f = 0; f < 4; f++) if ((i + f) % 3) p.rect("#ffd37a", x + 2 + (f % 2) * 5, y + 4 + Math.floor(f / 2) * 6, 2, 3);
  });
}

function fensterRahmen(p) {
  p.rect(LEISTE, 244, 14, 4, 74);
  p.rect(LEISTE_DUNKEL, 247, 17, 1, 68);
  p.rect(LEISTE_DUNKEL, 201, 16, 90, 1);
  p.rect(LEISTE, 192, 86, 108, 4);
  p.rect(LEISTE_DUNKEL, 192, 90, 108, 2);
  p.raster(WAND_DUNKEL, 194, 92, 104, 3);
  // Vorhänge
  for (const [x, d] of [[188, 1], [290, -1]]) {
    for (let i = 0; i < 13; i++) p.rect(i % 4 === 1 ? "#d9634c" : i % 4 === 3 ? "#8e2f2f" : "#b84a3a", x + i, 11, 1, 102 + (i * d > 0 ? i % 3 : 0));
  }
  p.rect(HOLZ_DUNKEL, 184, 9, 124, 2);
  p.rect("#f2c84b", 181, 8, 4, 4);
  p.rect("#f2c84b", 307, 8, 4, 4);
  // Heizung
  p.rect("#b9b3a4", 208, 97, 76, 24);
  for (let x = 209; x < 283; x += 6) p.rect("#f4eedd", x, 96, 4, 25);
  p.rect("#d6cfbd", 208, 100, 76, 1);
  p.rect("#d6cfbd", 208, 116, 76, 1);
}

function kaktus(p, s) {
  p.rect("#8e4326", 218, 79, 16, 8);
  p.rect("#c8683f", 217, 77, 18, 3);
  p.rect("#b45632", 219, 80, 13, 6);
  p.ellipse("#2f6b35", 226, 70, 10, 7);
  p.ellipse("#4a9048", 225, 69, 8, 6);
  for (const x of [219, 223, 227, 231]) p.rect("#2f6b35", x, 65, 1, 11);
  for (let i = 0; i < 16; i++) p.rect("#f6e58d", 216 + ((i * 7) % 20), 63 + ((i * 5) % 13));
  p.rect("#ff7eb0", 224, 61, 4, 3);
  p.rect("#ffd1e3", 225, 61, 2, 1);
  if (!s.schluesselGenommen) {
    p.rect("#f2c84b", 234, 68, 4, 4);
    p.rect("#5b3a12", 235, 69, 2, 2);
    p.rect("#f2c84b", 235, 72, 2, 6);
    p.rect("#f2c84b", 237, 74, 2, 1);
    p.rect("#f2c84b", 237, 77, 2, 1);
  }
}

function bett(p, s) {
  p.raster("#5e3a22", 302, 125, 84, 4);
  p.rect(HOLZ_TIEF, 376, 76, 8, 51); // Kopfteil
  p.rect(HOLZ, 377, 77, 6, 49);
  p.rect(HOLZ_HELL, 377, 77, 6, 1);
  p.rect(HOLZ_TIEF, 302, 92, 6, 35); // Fußteil
  p.rect(HOLZ, 303, 93, 4, 33);
  p.rect(HOLZ_HELL, 303, 93, 4, 1);
  p.rect(HOLZ_DUNKEL, 308, 114, 68, 7);
  p.rect(HOLZ, 308, 114, 68, 2);
  p.rect("#24150d", 308, 121, 68, 4);
  p.rect("#c4ae86", 308, 102, 68, 12); // Matratze
  p.rect("#fff4dc", 308, 99, 68, 11);
  p.rect("#b9c6dc", 355, 90, 20, 11); // Polster
  p.rect("#f4f7ff", 355, 89, 20, 9);
  p.rect("#d7e0f0", 358, 93, 13, 1);
  // Decke, nicht ganz ordentlich gemacht
  p.rect("#1f3f6b", 308, 95, 46, 20);
  p.rect("#2f5a92", 308, 94, 45, 19);
  for (let x = 313; x < 350; x += 9) p.rect("#c0392b", x, 94, 3, 19);
  for (const y of [98, 106]) p.rect("#5b8cc8", 308, y, 45, 1);
  p.rect("#5b8cc8", 309, 93, 43, 1);
  p.rect("#fff4dc", 349, 94, 5, 17);
  p.rect("#2f5a92", 318, 113, 13, 4);
  p.rect("#1f3f6b", 318, 116, 13, 1);
  if (s.broesel) {
    for (let i = 0; i < 26; i++) {
      p.rect(i % 3 ? "#ffc94a" : "#e08a2a", 311 + ((i * 17) % 58), 91 + ((i * 7) % 12), i % 4 ? 1 : 2, 1);
    }
  }


  if (!s.rucksack) {
    p.raster("#5e3a22", 293, 126, 26, 3);
    p.rect("#0d0d12", 296, 104, 20, 23);
    p.rect("#0d0d12", 298, 102, 16, 2);
    p.rect("#2a2a35", 297, 105, 18, 21);
    p.rect("#4a4a5a", 299, 107, 14, 1);
    p.rect("#17171d", 299, 114, 14, 10);
    p.rect("#5c5c6e", 299, 114, 14, 1);
    p.rect("#59c24a", 305, 110, 3, 2);
    p.rect("#4a4a5a", 303, 100, 6, 1);
    p.rect("#4a4a5a", 302, 101, 1, 2);
    p.rect("#4a4a5a", 309, 101, 1, 2);
  }
}

function schreibtisch(p, s) {
  p.rect(HOLZ_TIEF, 390, 89, 78, 5);
  p.rect(HOLZ_HELL, 390, 88, 78, 3);
  p.rect(HOLZ, 392, 94, 4, 33);
  p.rect(HOLZ_DUNKEL, 446, 94, 20, 33);
  for (const y of [96, 106, 116]) p.rect(HOLZ, 447, y, 18, 9), p.rect("#f2c84b", 453, y + 4, 5, 1);
  p.raster(HOLZ_TIEF, 396, 119, 50, 6);
  // Der PC-Tower steht unter dem Tisch
  p.rect("#8d8470", 432, 96, 13, 30);
  p.rect("#d8cdb2", 431, 95, 13, 31);
  p.rect("#a89d84", 433, 98, 9, 3);
  p.rect("#17171f", 434, 104, 7, 1);
  p.rect("#a89d84", 435, 111, 5, 5);
  for (const y of [119, 121, 123]) p.rect("#8d8470", 433, y, 9, 1);
  if (s.pultladeOffen) {
    p.rect("#24150d", 447, 93, 18, 6);
    if (!s.buchAmTisch) {
      p.rect("#7a1f2b", 449, 92, 14, 6);
      p.rect("#f2c84b", 451, 94, 10, 1);
      p.rect("#efe6cf", 462, 93, 1, 4);
    }
    p.rect(HOLZ_DUNKEL, 445, 98, 22, 10);
    p.rect("#b0774a", 446, 98, 20, 9);
    p.rect("#cf9763", 446, 98, 20, 1);
    p.rect("#f2c84b", 453, 102, 6, 2);
    p.raster(HOLZ_TIEF, 447, 108, 18, 2);
  }
  if (s.buchOffen) { // aufgeschlagen, rechts das ausgeschnittene Fach
    p.rect("#7a1f2b", 439, 78, 23, 10);
    p.rect("#fff4dc", 440, 77, 10, 10);
    p.rect("#fff4dc", 451, 77, 10, 10);
    p.rect("#c4ae86", 450, 77, 1, 10);
    for (const y of [79, 81, 83, 85]) p.rect("#a89d84", 442, y, 7, 1);
    p.rect("#3e2517", 453, 79, 7, 6);
    if (!s.geldGenommen) {
      p.rect("#e08a3a", 453, 80, 7, 4);
      p.rect("#ffc98a", 453, 80, 7, 1);
      p.rect("#fff4dc", 456, 80, 1, 4);
    }
  } else if (s.buchAmTisch) {
    p.rect("#7a1f2b", 440, 82, 20, 6);
    p.rect("#a8323f", 440, 82, 20, 1);
    p.rect("#efe6cf", 442, 84, 18, 3);
    p.rect("#c4ae86", 442, 85, 18, 1);
    p.rect("#f2c84b", 440, 83, 1, 4);
  }
  // PC: Röhrenmonitor, Tastatur, Maus und Tower
  p.rect("#8d8470", 406, 55, 32, 26);
  p.rect("#d8cdb2", 405, 54, 32, 25);
  p.rect("#efe6cf", 405, 54, 32, 1);
  p.rect("#17171f", 408, 57, 26, 18);
  p.rect("#59c24a", 431, 76, 2, 1);
  p.rect("#a89d84", 414, 81, 15, 2);
  p.rect("#c5b999", 411, 83, 21, 2);
  p.rect("#8d8470", 404, 86, 30, 3);
  p.rect("#d8cdb2", 404, 85, 30, 2);
  for (let x = 405; x < 433; x += 3) p.rect("#8d8470", x, 86, 2, 1);
  p.rect("#d8cdb2", 438, 86, 4, 2);
  p.rect("#3f6fb0", 463, 82, 5, 6); // Häferl
  p.rect("#6f9bd1", 463, 82, 5, 1);
  if (!s.handyGenommen) {
    p.rect("#0c0c12", 392, 85, 11, 3);
    p.rect("#7fd4f2", 393, 85, 9, 1);
  }
  // Drehsessel
  p.raster("#5e3a22", 408, 129, 24, 2);
  p.rect("#17171f", 410, 98, 20, 13);
  p.rect("#c0392b", 411, 97, 18, 13);
  p.rect("#d9634c", 411, 97, 18, 1);
  p.rect("#17171f", 408, 113, 24, 5);
  p.rect("#c0392b", 409, 112, 22, 4);
  p.rect("#45454f", 419, 117, 2, 9);
  p.rect("#45454f", 411, 126, 18, 2);
  for (const x of [410, 419, 428]) p.rect("#17171f", x, 128, 2, 2);
}

// Alter Röhrenfernseher auf einem Kastl
function fernseher(p) {
  p.rect(HOLZ_TIEF, 478, 101, 68, 26);
  p.rect(HOLZ_HELL, 477, 100, 70, 3);
  p.rect("#4e2f1c", 481, 105, 62, 8);
  p.rect("#17171f", 486, 107, 24, 6); // Videorekorder
  p.rect("#3d3d4b", 488, 108, 12, 2);
  p.rect("#59e08a", 503, 109, 5, 2);
  for (const [i, f] of ["#c0392b", "#3f72b0", "#f2b134", "#efe0c0", "#4a9048"].entries()) p.rect(f, 518 + i * 4, 106, 3, 7);
  p.rect(HOLZ, 481, 115, 30, 9);
  p.rect(HOLZ, 513, 115, 30, 9);
  p.rect("#f2c84b", 495, 118, 3, 2);
  p.rect("#f2c84b", 526, 118, 3, 2);
  p.linie("#8b8b9c", 511, 57, 500, 44); // Antenne
  p.linie("#8b8b9c", 511, 57, 524, 46);
  p.rect("#e4e6ee", 499, 43, 2, 2);
  p.rect("#e4e6ee", 524, 45, 2, 2);
  p.rect("#2a1a10", 483, 57, 58, 41);
  p.rect("#6b4227", 483, 57, 58, 39);
  p.rect("#8d5a34", 483, 57, 58, 1);
  p.rect("#17171f", TV.x - 2, TV.y - 2, TV.b + 4, TV.h + 4);
  p.rect("#c9ccd6", 533, 62, 5, 5);
  p.rect("#c9ccd6", 533, 70, 5, 5);
  p.rect("#17171f", 535, 62, 1, 3);
  for (const y of [80, 82, 84, 86, 88]) p.rect("#2a1a10", 533, y, 6, 1);
  p.rect(HOLZ_TIEF, 488, 98, 5, 2);
  p.rect(HOLZ_TIEF, 531, 98, 5, 2);
}

const TV = { x: 487, y: 61, b: 42, h: 32 };
const tvBild = leinwand(TV.b, TV.h);

const AGENT = [
  "...xxx...", "...xxx...", "...sss...", "....s....", "..xxwxx..", ".xxxwxxx.", ".xxxrxxx.", ".xxxwxxx.",
  ".xxxxxxx.", ".x.xxx.x.", "...xxx...", "..xx.xx..", "..xx.xx..", "..xx.xx..", "..xx.xx..", ".xxx.xxx.",
];

// Kurze Schleife im Stil des berühmten Vorspanns: Punkt, Pistolenlauf, Agent, roter Vorhang, 007
function zeigeFilm(zeit) {
  const p = stift(tvBild.getContext("2d")), t = (zeit % 10000) / 1000;
  p.rect("#050508", 0, 0, TV.b, TV.h);
  if (t < 1.4) {
    p.ellipse("#ffffff", Math.round(t * 32) - 2, 16, 4, 4);
  } else if (t < 7.6) {
    p.rect("#3c3c46", 0, 0, TV.b, TV.h);
    for (let i = 0; i < 12; i++) { // gedrehte Züge des Laufs
      const w = (i / 12) * Math.PI * 2;
      for (let r = 14; r < 28; r++) p.rect(i % 2 ? "#17171f" : "#777784", 21 + Math.cos(w + r / 14) * r, 16 + Math.sin(w + r / 14) * r, 3, 3);
    }
    p.ellipse("#17171f", 21, 16, 15, 15);
    p.ellipse("#f4f4f8", 21, 16, 13, 13);
    const farben = { x: "#0c0c12", s: "#e0a27a", w: "#ffffff", r: "#0c0c12" };
    const x = t < 4 ? Math.round(6 + ((t - 1.4) / 2.6) * 11) : 17;
    p.bild(AGENT, farben, x, 9);
    if (t < 4 && Math.floor(t * 5) % 2) p.rect("#f4f4f8", x + 1, 24, 2, 1);
    if (t >= 4) { // er dreht sich um und zielt
      p.rect("#0c0c12", 13, 14, 6, 2);
      p.rect("#4a4a55", 10, 13, 4, 1);
      if (t > 4.5 && t < 4.75) p.ellipse("#ffd37a", 8, 13, 2, 2);
    }
    if (t > 5) { // roter Vorhang fließt herunter
      for (let i = 0; i < TV.b; i++) p.rect("#b3121f", i, 0, 1, Math.max(0, Math.round((t - 5) * 16 + Math.sin(i * 0.9) * 3)));
    }
  } else {
    p.rect("#b3121f", 0, 0, TV.b, TV.h);
    const null0 = ["xxxxx", "xx.xx", "xx.xx", "xx.xx", "xx.xx", "xx.xx", "xx.xx", "xx.xx", "xxxxx"];
    const sieben = ["xxxxx", "xxxxx", "...xx", "..xxx", "..xx.", ".xxx.", ".xx..", ".xx..", ".xx.."];
    for (const [dx, f] of [[1, "#4a0610"], [0, "#ffd97a"]]) {
      p.bild(null0, { x: f }, 8 + dx, 11 + dx);
      p.bild(null0, { x: f }, 15 + dx, 11 + dx);
      p.bild(sieben, { x: f }, 22 + dx, 11 + dx);
      p.rect(f, 27 + dx, 11 + dx, 9, 1); // Lauf
      p.rect(f, 27 + dx, 13 + dx, 6, 1);
      p.rect(f, 29 + dx, 14 + dx, 1, 2);
    }
  }
  for (let y = Math.floor(zeit / 60) % 3; y < TV.h; y += 3) p.rect("rgba(0, 0, 0, 0.18)", 0, y, TV.b, 1);
  return tvBild;
}

// Zweites Fenster mit Blick auf den Flughafen
const FF = { x: 557, y: 18, b: 72, h: 66 };
const ffBild = leinwand(FF.b, FF.h);
let ffHinten = null;

function flughafenHintergrund() {
  if (ffHinten) return ffHinten;
  ffHinten = leinwand(FF.b, FF.h);
  const p = stift(ffHinten.getContext("2d"));
  const himmel = ["#3d4f8f", "#5b62a3", "#8a70a8", "#c27f9b", "#ee9a78", "#ffb75c"];
  himmel.forEach((f, i) => {
    p.rect(f, 0, i * 8, FF.b, 8);
    if (i) p.raster(himmel[i - 1], 0, i * 8, FF.b, 2);
  });
  p.rect("#ffc9a0", 8, 13, 18, 1);
  p.rect("#ffc9a0", 40, 21, 24, 1);
  for (let x = 0; x < FF.b; x++) p.rect("#6d4a72", x, 44 - Math.round(Math.sin(x / 11) * 2), 1, 8); // Hügel
  p.rect("#46325c", 38, 40, 34, 9); // Terminal
  p.rect("#35264a", 38, 40, 34, 1);
  for (let x = 40; x < 71; x += 4) p.rect("#ffd37a", x, 43, 3, 2);
  p.rect("#523a66", 28, 28, 4, 21); // Tower
  p.rect("#35264a", 25, 23, 10, 6);
  p.rect("#ffe9a0", 26, 25, 8, 2);
  p.rect("#35264a", 29, 19, 1, 4);
  p.rect("#4d6a4a", 0, 48, FF.b, 18);
  p.rect("#3d3d4b", 0, 51, FF.b, 9); // Piste
  p.rect("#5a5a68", 0, 51, FF.b, 1);
  for (let x = 2; x < FF.b; x += 9) p.rect("#f4f4f8", x, 55, 5, 1);
  return ffHinten;
}

const FLUGZEUG = [
  "w...............",
  "ww..............",
  "rww.............",
  "rwwwwwwwwwwwww..",
  "gwfwfwfwfwfwfwcw",
  ".gggggwwwggggg..",
  ".....www........",
  "....ww..........",
];
const FLUGZEUG_HOCH = [ // Nase nach oben
  "............cw..",
  "w.........wfww..",
  "ww......wfwwg...",
  "rww...wfwwg.....",
  "rwwwwfwwwg......",
  ".gwfwwwg........",
  "..ggwwww........",
  "......www.......",
];
const FLUG_FARBEN = { w: "#f4f4f8", r: "#c0392b", g: "#a8adbd", f: "#3f5f8a", c: "#24384a" };

function zeigeFlughafen(zeit) {
  const ctx = ffBild.getContext("2d"), p = stift(ctx), t = (zeit % 16000) / 1000;
  ctx.drawImage(flughafenHintergrund(), 0, 0);
  const an = Math.floor(zeit / 500) % 2;
  p.rect(an ? "#ff5a4a" : "#7a2530", 29, 18, 1, 1);
  for (let x = 1; x < FF.b; x += 8) p.rect((x + Math.floor(zeit / 200)) % 3 ? "#ffe9a0" : "#ffffff", x, 60, 1, 1);
  let x, y, bild = FLUGZEUG, rollt = false;
  if (t < 7) { // Start: anrollen, beschleunigen, abheben
    x = -16 + t * t * 2.1;
    const luft = Math.max(0, x - 26);
    y = 47 - luft * 0.75;
    rollt = luft === 0;
    if (luft > 3) bild = FLUGZEUG_HOCH;
  } else if (t > 8) { // Landung: hereinschweben, aufsetzen, ausrollen
    const u = t - 8;
    x = -18 + 27 * u - 1.35 * u * u;
    y = Math.min(47, 14 + (x + 18) * 0.75);
    rollt = y === 47;
    if (rollt && x < 38) p.rect("#d8d8e0", x + 3, 55, 5, 1), p.rect("#d8d8e0", x, 54, 3, 1); // Reifenrauch
  } else return ffBild;
  p.bild(bild, FLUG_FARBEN, Math.round(x), Math.round(y));
  if (rollt) p.rect("#17171f", x + 5, 55, 2, 1), p.rect("#17171f", x + 12, 54, 1, 2);
  if (an) p.rect("#ff5a4a", x + 7, y + 7, 1, 1);
  return ffBild;
}

function flughafenRahmen(p) {
  p.rect(HOLZ_TIEF, 552, 13, 82, 1);
  for (const [x, y, b, h] of [[553, 14, 80, 4], [553, 84, 80, 3], [553, 14, 4, 72], [629, 14, 4, 72]]) p.rect(LEISTE, x, y, b, h);
  p.rect(LEISTE_DUNKEL, 557, 17, 72, 1);
  p.rect(LEISTE, 549, 86, 88, 4);
  p.rect(LEISTE_DUNKEL, 549, 90, 88, 2);
  p.raster(WAND_DUNKEL, 551, 92, 84, 3);
}

// Teppich in leichter Perspektive. Unter der rechten vorderen Ecke liegt etwas.
export const HUEGEL = { x: 278, y: 142 };
const TEPPICH = { oben: 131, unten: 153 };
const ECKE = [[270, 153], [304, 139], [309, 154]]; // dieses Stück lässt sich umklappen
const ECKE_GEKLAPPT = [[270, 153], [304, 139], [272, 137]];

function imDreieck(x, y, [a, b, c]) {
  const seite = (p, q) => (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]);
  const w = [seite(a, b), seite(b, c), seite(c, a)];
  return w.every((v) => v >= 0) || w.every((v) => v <= 0);
}

function teppichFarbe(x, y) {
  const f = (y - TEPPICH.oben) / (TEPPICH.unten - TEPPICH.oben);
  const rand = Math.min(x - (190 - 10 * f), 298 + 10 * f - x), hoch = Math.min(y - TEPPICH.oben, TEPPICH.unten - y);
  if (rand < 0 || hoch < 0) return null;
  if (rand < 3) return y % 2 ? "#efcf8e" : null; // Fransen
  if (rand < 6 || hoch < 1) return "#6b2430";
  if (rand < 11 || hoch < 3) return "#b03a3f";
  if (rand < 13 || hoch < 4) return "#efcf8e";
  // Rautenmuster in der Mitte
  const raute = Math.abs(((x - 244 + 330) % 22) - 11) + Math.abs(y - 142) * 1.4;
  return raute < 4 ? "#efcf8e" : raute < 8 ? "#e08a4a" : raute < 10 ? "#6b2430" : "#b03a3f";
}

function teppich(p, s) {
  const huegel = !s.teppichOffen && !s.messerGenommen;
  for (let y = TEPPICH.oben - 4; y <= TEPPICH.unten; y++) {
    for (let x = 178; x <= 310; x++) {
      if (s.teppichOffen && imDreieck(x, y, ECKE)) continue;
      const dx = (x - HUEGEL.x) / 15, dy = (y - HUEGEL.y) / 7, d = dx * dx + dy * dy;
      const hebt = huegel && d < 1;
      // Über dem Hügel verschiebt sich das Muster nach oben, dazu Licht und Schatten
      const farbe = teppichFarbe(x, y + (hebt ? Math.round((1 - d) * 3) : 0));
      if (!farbe) continue;
      p.rect(farbe, x, y);
      const licht = dx * 0.6 + dy; // von links oben beleuchtet
      if (hebt && licht < -0.25 && d < 0.8) p.rect("rgba(255, 232, 190, 0.28)", x, y);
      if (huegel && d < 1.2 && d > 0.45 && licht > 0.35) p.rect("rgba(40, 8, 24, 0.5)", x, y);
    }
  }
  if (!s.teppichOffen) return;
  for (let y = 135; y <= 155; y++) {
    for (let x = 266; x <= 310; x++) {
      if (imDreieck(x, y - 2, ECKE_GEKLAPPT) && !imDreieck(x, y, ECKE_GEKLAPPT)) p.rect("rgba(40, 8, 24, 0.4)", x, y);
      if (imDreieck(x, y, ECKE_GEKLAPPT)) p.rect((x + y) % 3 ? "#cdb084" : "#b89a6c", x, y);
    }
  }
  p.linie("#8f7448", 270, 153, 304, 139);
  p.linie("#efcf8e", 272, 137, 304, 139);
  if (!s.messerGenommen) {
    p.linie("#5e3a22", 284, 153, 305, 148);
    p.linie("#e4e8f0", 292, 149, 305, 146, 2);
    p.linie("#ffffff", 293, 149, 304, 146);
    p.linie("#2b2b36", 283, 152, 291, 150, 2);
  }
}

let fertig = null, fertigFuer = "";

function standbild(s) {
  const schluessel = JSON.stringify(s);
  if (schluessel === fertigFuer) return fertig;
  fertig = leinwand(RAUM_BREITE, RAUM_HOEHE);
  const p = stift(fertig.getContext("2d"));
  wandUndBoden(p);
  tuer(p, s);
  kasten(p, s);
  kommode(p, s);
  fenster(p);
  fertigFuer = schluessel;
  return fertig;
}

let vorne = null, vorneFuer = "";
// Alles, was vor dem bewegten Fensterblick liegt
function vorderbild(s) {
  const schluessel = JSON.stringify(s);
  if (schluessel === vorneFuer) return vorne;
  vorne = leinwand(RAUM_BREITE, RAUM_HOEHE);
  const p = stift(vorne.getContext("2d"));
  fensterRahmen(p);
  kaktus(p, s);
  poster(p);
  bett(p, s);
  schreibtisch(p, s);
  fernseher(p);
  flughafenRahmen(p);
  teppich(p, s);
  vorneFuer = schluessel;
  return vorne;
}

// Gut sichtbarer Schalter; im Finstern leuchtet er
function lichtschalter(p, s, zeit) {
  if (s.lichtAus) {
    const puls = 0.16 + 0.05 * Math.sin(zeit / 400);
    for (const r of [17, 13, 9]) p.ellipse(`rgba(255, 170, 70, ${puls})`, 391, 66, r, r);
  }
  p.rect("#5c4a30", 385, 58, 14, 18);
  p.rect(s.lichtAus ? "#ffd9a0" : "#fffaf0", 384, 57, 14, 18);
  p.rect(s.lichtAus ? "#e09a4a" : "#c4ae86", 387, 60, 8, 12);
  if (s.lichtAus) {
    p.rect("#fff0c8", 388, 61, 6, 5);
    p.rect("#ffc46a", 388, 66, 6, 5);
    p.rect("#ff5a2a", 390, 68, 2, 2);
  } else {
    p.rect("#e2d6ba", 388, 61, 6, 5);
    p.rect("#ffffff", 388, 66, 6, 5);
    p.rect("#ff7a4a", 390, 62, 2, 2);
  }
}

// Finsternis über dem Zimmer. Fenster, Fernseher und Bildschirm bleiben heller.
let finster = null, finsterFuer = "";
function finsternis(s) {
  const schluessel = JSON.stringify(s);
  if (schluessel === finsterFuer) return finster;
  finster = leinwand(RAUM_BREITE, RAUM_HOEHE);
  const c = finster.getContext("2d");
  c.fillStyle = "rgba(5, 5, 18, 0.9)";
  c.fillRect(0, 0, RAUM_BREITE, RAUM_HOEHE);
  const hell = [[201, 17, 43, 69, 0.6], [248, 17, 43, 69, 0.6], [557, 18, 72, 66, 0.55], [408, 57, 26, 18, 0.15]];
  if (s.fernseherAn) hell.push([TV.x, TV.y, TV.b, TV.h, 0], [476, 127, 74, 20, 0.75]);
  if (s.musikAn) hell.push([138, 73, 15, 5, 0]);
  if (!s.handyGenommen) hell.push([393, 85, 9, 1, 0.2]);
  for (const [x, y, b, h, alpha] of hell) {
    c.clearRect(x, y, b, h);
    c.fillStyle = `rgba(5, 5, 18, ${alpha})`;
    c.fillRect(x, y, b, h);
  }
  finsterFuer = schluessel;
  return finster;
}

/** Zeichnet den Raum; zeit in Millisekunden steuert alles Bewegte. */
export function zeichneRaum(ctx, s, zeit) {
  const p = stift(ctx);
  ctx.drawImage(standbild(s), 0, 0);

  // Riesenrad im Fenster
  const rx = 273, ry = 55, drehung = zeit / 9000;
  for (let i = 0; i < 8; i++) {
    const w = drehung + (i * Math.PI) / 4;
    const w2 = w + Math.PI / 4;
    p.linie("#7a4668", rx, ry, rx + Math.cos(w) * 12, ry + Math.sin(w) * 12);
    p.linie("#4b2d52", rx + Math.cos(w) * 12, ry + Math.sin(w) * 12, rx + Math.cos(w2) * 12, ry + Math.sin(w2) * 12);
  }
  for (let i = 0; i < 8; i++) {
    const w = drehung + (i * Math.PI) / 4;
    p.rect("#c0392b", rx + Math.cos(w) * 12 - 1, ry + Math.sin(w) * 12, 3, 2);
  }
  p.linie("#4b2d52", rx, ry, rx - 5, 72);
  p.linie("#4b2d52", rx, ry, rx + 5, 72);

  ctx.drawImage(zeigeFlughafen(zeit), FF.x, FF.y);
  ctx.drawImage(vorderbild(s), 0, 0);

  // Stereoanlage: Platte dreht sich, Pegel zucken, Noten steigen auf
  if (s.musikAn) {
    p.rect("#8b8b9c", 139 + (Math.floor(zeit / 80) % 19), 58, 2, 1);
    p.rect("#ff5a4a", 166, 65, 1, 1);
    for (let i = 0; i < 5; i++) {
      const pegel = 1 + Math.floor((Math.sin(zeit / (90 + i * 23) + i * 2) + 1) * 2);
      for (let j = 0; j < pegel; j++) p.rect(j > 2 ? "#ff5a4a" : "#59e08a", 139 + i * 3, 77 - j, 2, 1);
    }
    if (zeit % 480 < 140) for (const x of [127, 176]) p.ellipse("#4b4b5c", x, 74, 3, 3);
    for (const [x, versatz] of [[128, 0], [150, 900], [174, 1700]]) {
      const t = ((zeit + versatz) % 2600) / 2600;
      const nx = x + Math.round(Math.sin(t * 9) * 3), ny = 52 - Math.round(t * 34);
      p.rect("#fff4dc", nx, ny, 3, 2);
      p.rect("#fff4dc", nx + 2, ny - 5, 1, 5);
      p.rect("#fff4dc", nx + 3, ny - 5, 2, 1);
    }
  }
  // Schlüssel blitzt ab und zu auf
  if (!s.schluesselGenommen && zeit % 2600 < 220) {
    p.rect("#ffffff", 236, 65, 1, 5);
    p.rect("#ffffff", 234, 67, 5, 1);
  }
  if (s.fernseherAn) {
    ctx.drawImage(zeigeFilm(zeit), TV.x, TV.y);
    ctx.fillStyle = `rgba(150, 190, 255, ${0.07 + 0.02 * Math.sin(zeit / 90)})`;
    ctx.fillRect(476, 127, 74, 20);
    ctx.fillRect(484, 147, 58, 6);
  } else {
    p.rect("#26302f", TV.x, TV.y, TV.b, TV.h);
    p.linie("#43504e", TV.x + 5, TV.y + 12, TV.x + 14, TV.y + 3, 2);
  }
  if (!s.handyGenommen && zeit % 3000 < 500) p.rect("#ffffff", 393, 85, 9, 1); // neue Nachricht
  // Lauflicht am Auto im Poster
  const lauf = Math.floor(zeit / 90) % 20, stelle = lauf < 10 ? lauf : 20 - lauf;
  p.rect("#a01820", 338 + Math.max(0, stelle - 1), 49, stelle ? 4 : 3, 1);
  p.rect("#ff5a4a", 338 + stelle, 49, 2, 1);
  // PC-Bildschirm
  p.rect("#1f5fa8", 408, 57, 26, 18);
  p.rect("#e8e2d0", 412, 61, 18, 9);
  p.rect("#24408f", 412, 61, 18, 2);
  p.rect("#8d8470", 414, 66, 14, 2);
  p.rect("#59c24a", 414, 66, Math.floor(zeit / 900) % 14, 2);
  if (zeit % 500 < 250) p.rect("#59c24a", 440, 107, 1, 1);
  if (s.lichtAus) ctx.drawImage(finsternis(s), 0, 0);
  lichtschalter(p, s, zeit);
}
