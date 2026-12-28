// Vierter Raum: das Freibad mit Liegewiese, Pommestheke, Rutsche und Sprungturm.
import { AUTO, zeichneTesla } from "./autos.js";
import { zeichneMensch } from "./leute.js";
import { DAMENSPRUCH, KASSAGRUSS } from "./geschichte.js";
import { leinwand, stift } from "./pixel.js";

const BREITE = 1600, HOEHE = 300, GRUND = 244;
const TESLA_X = 12, WASSER = 214;
const BUDE_X = 604, WIRTIN = { x: 652, y: 170 };
const LIEGEN = [{ x: 1372, y: 252 }, { x: 1482, y: 252 }];
const RUTSCHTURM = 806, TURM = 1290;
const BRETT = { drei: { x: 1212, y: 156 }, fuenf: { x: 1182, y: 106 } };
const RUTSCHE = [[826, 118], [838, 126], [850, 142], [862, 152], [878, 157], [892, 166], [906, 186], [920, 200], [938, 207]];

const DINGE = {
  dreier: { name: "3-Meter-Brett", flaeche: [BRETT.drei.x, 146, 74, 34], ziel: [1306, 258], blick: "hinten" },
  fuenfer: { name: "5-Meter-Brett", flaeche: [BRETT.fuenf.x, 84, 122, 36], ziel: [1306, 258], blick: "hinten" },
  sprungturm: { name: "Sprungturm", flaeche: [1274, 76, 52, 170], ziel: [1306, 258], blick: "hinten" },
  rutsche: { name: "Rutsche", flaeche: [786, 74, 156, 142], ziel: [RUTSCHTURM, 258], blick: "hinten" },
  tesla: { name: "Tesla", flaeche: [TESLA_X, 188, 174, 60], ziel: [120, 262], blick: "hinten" },
  kassafrau: { name: "Kassafrau", flaeche: [232, 174, 42, 40], ziel: [206, 260], blick: "rechts" },
  kassa: { name: "Kassa", flaeche: [222, 150, 76, 98], ziel: [206, 260], blick: "rechts" },
  damen: { name: "Zwei Damen", flaeche: [1366, 204, 200, 50], ziel: [1466, 270], blick: "hinten" },
  pommesfrau: { name: "Pommesfrau", flaeche: [634, 162, 36, 44], ziel: [704, 258], blick: "hinten" },
  pommestheke: { name: "Pommestheke", flaeche: [BUDE_X, 104, 140, 142], ziel: [704, 260], blick: "hinten" },
  schwimmer: { name: "Becken", flaeche: [772, 188, 560, 56], ziel: [1040, 256], blick: "hinten" },
  liegewiese: { name: "Liegewiese", flaeche: [300, 172, 302, 76], ziel: [560, 262], blick: "hinten" },
};

// Wege für Turm und Rutsche: x, y, Dauer in ms, dazu Blick, Drehung (Bogenmaß) und Sprungbogen
const hinauf = (x, y) => [{ x: 1306, y: 246, ms: 200, blick: "hinten" }, { x: 1306, y, ms: (246 - y) * 13, blick: "hinten" }, { x: x + 10, y, ms: (1296 - x) * 10, blick: "links" }];
const WEGE = {
  dreierHinauf: hinauf(BRETT.drei.x, BRETT.drei.y),
  dreierSprung: [{ x: BRETT.drei.x - 44, y: WASSER + 30, ms: 950, blick: "links", bogen: 36, hocke: true, drehung: -0.45 }],
  fuenferHinauf: hinauf(BRETT.fuenf.x, BRETT.fuenf.y),
  fuenferSprung: [{ x: BRETT.fuenf.x - 60, y: WASSER + 26, ms: 1450, blick: "links", bogen: 46, hocke: true, drehung: -6.7 }],
  rutscheHinauf: [{ x: RUTSCHTURM, y: 246, ms: 200, blick: "hinten" }, { x: RUTSCHTURM, y: 118, ms: 1500, blick: "hinten" }, { x: 822, y: 118, ms: 300, blick: "rechts" }],
  rutscheHinunter: RUTSCHE.map(([x, y], i) => ({ x: x + 8, y: y + 26, ms: i ? 190 : 260, blick: "rechts", drehung: -1.15 })),
};

const zufall = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

function himmel(p) {
  ["#4a9ad8", "#62abe0", "#7dbce6", "#9bcdec", "#bcdff0", "#dcedee"].forEach((f, i, alle) => {
    p.rect(f, 0, i * 28, BREITE, 28);
    if (i) p.raster(alle[i - 1], 0, i * 28, BREITE, 3);
  });
  p.ellipse("#fff6c8", 540, 44, 21, 21);
  p.ellipse("#ffe88a", 540, 44, 16, 16);
  for (const [x, y, g] of [[120, 40, 1], [330, 70, 0.7], [760, 34, 1.1], [1010, 62, 0.8], [1240, 30, 0.7]]) {
    p.ellipse("#ffffff", x, y, Math.round(30 * g), Math.round(6 * g));
    p.ellipse("#ffffff", x - 10 * g, y - 6 * g, Math.round(13 * g), Math.round(8 * g));
    p.ellipse("#ffffff", x + 9 * g, y - 4 * g, Math.round(12 * g), Math.round(6 * g));
    p.rect("#dcebf4", x - 24 * g, y + 4 * g, Math.round(48 * g), 2);
  }
}

function wiese(p) {
  for (let i = 0; i < 102; i++) { // Bäume am Horizont
    const x = i * 16, r = 14 + Math.round(zufall(i) * 12);
    p.ellipse(i % 2 ? "#4d8a48" : "#5a9850", x, 160 - (r >> 1), r, r);
    p.ellipse("#74ae5c", x - 4, 154 - (r >> 1), r >> 1, r >> 2);
  }
  p.rect("#3c7340", 0, 158, BREITE, 18); // Hecke
  for (let x = 0; x < BREITE; x += 7) p.ellipse(x % 3 ? "#4a8546" : "#5c9850", x, 159, 5, 4);
  p.rect("#7cb850", 0, 174, BREITE, 126);
  for (let y = 174, h = 5, i = 0; y < 300; y += h, h += 3, i++) if (i % 2) p.rect("#88c458", 0, y, BREITE, h);
  for (let i = 0; i < 700; i++) {
    const y = 178 + zufall(i + 3) * 120;
    p.rect(i % 9 ? "#69a544" : "#fff6d8", zufall(i) * BREITE, y, i % 9 ? 1 : 2, i % 9 ? 3 : 2);
  }
}

function parkplatz(p) {
  p.rect("#6a6874", 0, 224, 212, 76);
  p.vieleck("#6a6874", [[212, 224], [226, 250], [226, 300], [212, 300]]);
  for (let i = 0; i < 160; i++) p.rect(i % 2 ? "#777583" : "#5e5c68", zufall(i) * 210, 226 + zufall(i + 9) * 74, 2, 1);
  p.rect("#e8e4da", 0, 224, 212, 2);
  for (const x of [4, 194]) p.vieleck("#e8e4da", [[x + 4, 226], [x + 7, 226], [x + 3, 250], [x, 250]]);
  for (let x = 6; x < 210; x += 11) p.rect("#b9854e", x, 192, 7, 32), p.rect("#d8a566", x, 192, 2, 32); // Zaun
  p.rect("#9a6a3a", 0, 200, 214, 3);
  p.rect("#9a6a3a", 0, 214, 214, 3);
}

function kassa(p) {
  p.rect("rgba(20, 40, 20, 0.3)", 222, 245, 80, 4);
  p.rect("#f6ead2", 224, 164, 72, 82);
  p.rect("#d6c4a2", 224, 164, 4, 82);
  p.rect("#2f7fb8", 224, 226, 72, 20);
  p.rect("#5aa8d8", 224, 226, 72, 2);
  p.rect("#3a4a5c", 230, 174, 44, 38);
  p.rect("#6a5a58", 232, 176, 40, 36); // drinnen
  p.rect("#ffffff", 278, 184, 16, 24);
  p.wort("5", "#c0392b", 282, 189, 3);
  p.rect("#1f5f98", 216, 146, 88, 20);
  p.rect("#4a94cc", 216, 146, 88, 2);
  p.wort("FREIBAD", "#ffffff", 232, 151, 2);
}

function baum(p, x, y) {
  p.rect("rgba(20, 60, 20, 0.35)", x - 40, y - 1, 84, 4);
  p.rect("#7a5436", x - 5, y - 54, 10, 54);
  p.rect("#96694a", x - 5, y - 54, 3, 54);
  for (const [dx, dy, r] of [[-22, -64, 20], [20, -66, 21], [0, -84, 24], [0, -58, 20]]) p.ellipse("#3f7f3c", x + dx, y + dy, r, r - 3);
  for (let i = 0; i < 90; i++) {
    const w = zufall(i) * 6.28, d = Math.sqrt(zufall(i + 40)) * 34;
    p.rect(i % 3 ? "#5a9c48" : "#7cba58", x + Math.cos(w) * d, y - 72 + Math.sin(w) * d * 0.75, 4, 2);
  }
}

function schirm(p, x, y, farbe, breite) {
  p.rect("#e8e4da", x, y - 44, 2, 44);
  for (let i = 0; i < 12; i++) {
    const halb = Math.round(breite * Math.sqrt((i + 1) / 12));
    for (let q = -halb; q < halb; q++) p.rect(Math.floor((q / halb) * 2.5 + 10) % 2 ? farbe : "#fff8ea", x + 1 + q, y - 56 + i);
  }
}

// Badegäste auf der Wiese, liegend auf dem Handtuch oder sitzend
function badegast(p, x, y, tuch, gewand, haar, sitzt) {
  p.rect(tuch, x - 3, y, 38, 5);
  p.rect("#fff8ea", x, y + 2, 32, 1);
  const haut = haar === "#2a1c18" ? "#c98d63" : "#eab48c";
  if (sitzt) {
    p.linie(haut, x + 9, y - 1, x + 17, y - 9, 3);
    p.linie(haut, x + 17, y - 9, x + 25, y, 3);
    p.linie(gewand, x + 8, y - 2, x + 6, y - 12, 6);
    p.linie(haut, x + 5, y - 11, x + 1, y - 1, 2);
    p.rect(haut, x + 3, y - 22, 7, 8);
    p.rect(haar, x + 2, y - 24, 8, 4);
    p.rect(haar, x + 2, y - 22, 2, 5);
  } else {
    p.rect(haut, x + 8, y - 4, 24, 4);
    p.rect(gewand, x + 9, y - 5, 12, 5);
    p.rect(haut, x + 1, y - 6, 7, 6);
    p.rect(haar, x - 1, y - 6, 3, 6);
  }
}

function liegewiese(p) {
  const gaeste = [
    [312, 188, "#d8506a", "#2f6fd6", "#6b4428", 0], [366, 184, "#3f8fd0", "#e2553f", "#2a1c18", 1], [424, 190, "#f2b134", "#3a9a68", "#e3bd62", 0],
    [484, 185, "#8a5ab8", "#f2b134", "#6b4428", 1], [540, 192, "#3aa890", "#c0485a", "#2a1c18", 0], [298, 212, "#f2b134", "#3f5fb0", "#e3bd62", 1],
    [546, 206, "#d8506a", "#2f9a8a", "#6b4428", 1], [400, 208, "#58b0d8", "#8a3a5a", "#2a1c18", 0],
  ];
  schirm(p, 420, 188, "#e2553f", 20);
  schirm(p, 536, 190, "#3f8fd0", 20);
  schirm(p, 1430, 200, "#f2b134", 22);
  schirm(p, 1560, 192, "#e2553f", 20);
  badegast(p, 1396, 200, "#58b0d8", "#3a9a68", "#6b4428", 1);
  badegast(p, 1520, 192, "#f2b134", "#2f6fd6", "#2a1c18", 0);
  badegast(p, 372, 236, "#d8506a", "#3f5fb0", "#e3bd62", 1);
  badegast(p, 440, 240, "#3aa890", "#e2553f", "#6b4428", 0);
  schirm(p, 488, 246, "#8a5ab8", 28);
  p.rect("#2f7fb8", 498, 234, 18, 11); // Kühlbox
  p.rect("#fff8ea", 497, 231, 20, 4);
  for (const g of gaeste) badegast(p, ...g);
  p.ellipse("#fff8ea", 506, 214, 4, 4); // Wasserball
  p.rect("#e2553f", 503, 211, 3, 7);
  p.rect("#2f6fd6", 508, 211, 2, 7);
  baum(p, 584, 246);
}

function pommestheke(p) {
  const x = BUDE_X;
  p.rect("rgba(20, 60, 20, 0.35)", x - 2, 245, 146, 4);
  p.rect("#fff4dc", x, 140, 140, 106);
  p.rect("#dcc8a0", x, 140, 4, 106);
  p.rect("#f2b134", x, 214, 140, 32);
  p.rect("#ffd36a", x, 214, 140, 2);
  p.rect("#b87c1c", x, 243, 140, 3);
  p.rect("#5c606a", x + 13, 158, 114, 50);
  p.rect("#f8dca0", x + 16, 161, 108, 47);
  for (let i = 0; i < 12; i++) p.rect("#ecc886", x + 16 + i * 9, 161, 1, 47);
  p.rect("#8f949e", x + 78, 186, 42, 20); // Fritteuse mit Körben
  p.rect("#c9ccd6", x + 78, 186, 42, 2);
  for (const k of [82, 102]) {
    p.rect("#5c606a", x + k, 180, 14, 8);
    for (let i = 0; i < 6; i++) p.rect(i % 2 ? "#ffd84a" : "#f2b134", x + k + 1 + i * 2, 175 + Math.round(zufall(i + k) * 4), 2, 7);
  }
  p.rect("#fff8ea", x + 80, 164, 38, 9);
  p.wort("EIS", "#2f6fd6", x + 93, 166);
  p.rect("#c49a62", x + 8, 207, 124, 6);
  p.rect("#e0ba80", x + 8, 207, 124, 1);
  p.rect("#c0392b", x + 58, 198, 4, 9);
  p.rect("#f4f4f8", x + 65, 198, 4, 9);
  for (let i = 0; i < 11; i++) { // Markise
    p.rect(i % 2 ? "#fff8ea" : "#2f7fb8", x - 7 + i * 14, 138, 14, 17);
    p.rect(i % 2 ? "#fff8ea" : "#2f7fb8", x - 5 + i * 14, 155, 10, 3);
  }
  p.rect("#1f5f98", x + 20, 110, 100, 28);
  p.rect("#ffd84a", x + 22, 112, 96, 24);
  p.wort("POMMES", "#c0392b", x + 32, 117, 3);
  // Pommestüte als Stammtafel
  p.vieleck("#c0392b", [[x + 60, 222], [x + 80, 222], [x + 77, 240], [x + 63, 240]]);
  for (let i = 0; i < 6; i++) p.rect(i % 2 ? "#fff0a0" : "#fff8ea", x + 61 + i * 3, 217 + (i % 3), 2, 6);
}

function becken(p) {
  p.rect("#d8cdb8", 752, 246, BREITE - 752, 54); // Fliesen
  p.vieleck("#d8cdb8", [[752, 246], [752, 300], [726, 300]]);
  p.rect("#e8dfcc", 1362, 246, BREITE - 1362, 2);
  for (let x = 760; x < BREITE; x += 24) p.linie("#beb29c", x + 8, 246, x - 12, 299);
  for (const y of [258, 276]) p.rect("#beb29c", 742, y, BREITE - 742, 1);
  p.vieleck("#f4ecdc", [[790, 188], [1330, 188], [1350, 248], [764, 248]]);
  p.vieleck((y) => (y < 200 ? "#4ab8d8" : y < 216 ? "#3aa8d0" : y < 230 ? "#2f98c8" : "#2888bc"), [[798, 193], [1322, 193], [1338, 242], [776, 242]]);
  for (const x of [930, 1050, 1160]) for (let i = 0; i < 12; i++) p.rect(i % 2 ? "#fff8ea" : "#e2553f", x - i * 0.8, 194 + i * 4, 2, 3); // Leinen
  p.rect("#c9ccd6", 1232, 236, 2, 14); // Beckenleiter
  p.rect("#c9ccd6", 1248, 236, 2, 14);
  p.rect("#c9ccd6", 1232, 241, 17, 1);
}

function leiter(p, x, oben, unten) {
  for (const dx of [-8, 7]) p.rect("#8f949e", x + dx, oben - 22, 2, unten - oben + 22), p.rect("#e4e8f0", x + dx, oben - 22, 1, unten - oben + 22);
  for (let y = oben; y < unten; y += 8) p.rect("#c9ccd6", x - 6, y, 13, 2);
}

function rutschturm(p) {
  for (const x of [790, 828]) p.rect("#5c7088", x, 120, 4, 128), p.rect("#8aa0b8", x, 120, 1, 128);
  p.linie("#5c7088", 793, 200, 829, 160);
  leiter(p, RUTSCHTURM, 120, 247);
  p.rect("#c0392b", 786, 118, 50, 4);
  for (const [x, y] of [[862, 156], [892, 170], [918, 202]]) p.rect("#5c7088", x, y, 3, 230 - y);
  for (let i = 1; i < RUTSCHE.length; i++) {
    const [x1, y1] = RUTSCHE[i - 1], [x2, y2] = RUTSCHE[i];
    p.linie("#b87c1c", x1, y1 + 4, x2, y2 + 4, 6);
    p.linie("#ffd84a", x1, y1, x2, y2, 6);
    p.linie("#8fd8f0", x1, y1 - 2, x2, y2 - 2, 2);
  }
}

function sprungturm(p) {
  p.rect("rgba(60, 50, 30, 0.3)", 1272, 246, 56, 4);
  for (const x of [1276, 1294]) p.rect("#aab4c2", x, 106, 6, 141), p.rect("#dfe6ee", x, 106, 2, 141);
  for (let y = 120; y < 240; y += 30) p.linie("#8a96a6", 1281, y + 24, 1295, y);
  leiter(p, 1306, 108, 247);
  for (const [{ x, y }, zahl] of [[BRETT.drei, "3"], [BRETT.fuenf, "5"]]) {
    p.rect("#e4e8f0", x, y, 1316 - x, 3);
    p.rect("#7f8a9a", x, y + 3, 1316 - x, 2);
    p.rect("#3f8fd0", x, y, 22, 2);
    for (const gx of [1262, 1286, 1314]) p.rect("#5c7088", gx, y - 24, 1, 24);
    p.rect("#5c7088", 1262, y - 24, 53, 2);
    p.rect("#1f5f98", 1246, y + 5, 22, 17);
    p.wort(zahl + "M", "#ffffff", 1248, y + 9, 2);
  }
}

// Eine Dame auf der Liege, Kopf links; zeit lässt den Fuß wippen
function sonnendame(p, { x, y }, { haar, anzug, hut, spricht, zeit }) {
  p.rect("rgba(20, 60, 20, 0.35)", x - 2, y, 80, 3);
  for (const dx of [12, 62]) p.rect("#e8e4da", x + dx, y - 11, 3, 11);
  p.rect("#fff8ea", x + 22, y - 14, 54, 4);
  p.linie("#fff8ea", x + 24, y - 13, x + 4, y - 32, 4);
  p.linie(hut ? "#f2a0a8" : "#8fd0c8", x + 26, y - 15, x + 7, y - 33, 2);
  p.rect(hut ? "#f2a0a8" : "#8fd0c8", x + 24, y - 16, 50, 2);
  const haut = hut ? "#e2a679" : "#f0bd94", dunkel = hut ? "#bd8058" : "#cc946c";
  const wippt = Math.floor(zeit / 480) % 4 === 0 ? 1 : 0;
  // hinteres Bein ausgestreckt, vorderes angewinkelt
  p.linie(dunkel, x + 32, y - 19, x + 70, y - 18, 4);
  p.rect(dunkel, x + 70, y - 23 - wippt, 3, 6);
  p.linie(haut, x + 32, y - 21, x + 49, y - 32, 5);
  p.linie(haut, x + 49, y - 32, x + 58, y - 18, 4);
  p.rect(haut, x + 57, y - 19, 7, 3);
  p.linie(anzug, x + 31, y - 21, x + 16, y - 32, 8); // Badeanzug
  p.linie(haut, x + 14, y - 35, x + 13, y - 36, 5);
  p.linie(haut, x + 17, y - 34, x + 25, y - 25, 3); // Arm
  p.linie(haut, x + 25, y - 25, x + 34, y - 26, 3);
  // Kopf im Profil, Gesicht zur Sonne
  p.ellipse(haar, x + 7, y - 41, 7, 7);
  p.linie(haar, x + 2, y - 40, x + 1, y - 29, 5);
  p.ellipse(haut, x + 10, y - 42, 5, 6);
  p.rect(haut, x + 15, y - 42, 2, 2);
  p.rect("#1c1a28", x + 9, y - 45, 7, 3); // Sonnenbrille
  p.rect("#7a8ad0", x + 11, y - 45, 2, 1);
  p.rect(spricht ? "#7a2a34" : "#c4505a", x + 12, y - 39, 3, spricht ? 2 : 1);
  if (hut) {
    p.linie("#f4dfa0", x - 1, y - 46, x + 18, y - 49, 3);
    p.vieleck("#f4dfa0", [[x + 2, y - 47], [x + 4, y - 55], [x + 11, y - 56], [x + 14, y - 49]]);
    p.linie("#c0392b", x + 3, y - 48, x + 13, y - 50, 2);
  }
}

let fertig = null;
function standbild() {
  if (fertig) return fertig;
  fertig = leinwand(BREITE, HOEHE);
  const p = stift(fertig.getContext("2d"));
  himmel(p);
  wiese(p);
  parkplatz(p);
  kassa(p);
  liegewiese(p);
  pommestheke(p);
  becken(p);
  rutschturm(p);
  sprungturm(p);
  return fertig;
}

const SCHWIMMER = [[850, 226, "#6b4428", 0], [968, 206, "#e3bd62", 1], [1004, 230, "#2a1c18", 0], [1078, 212, "#c0392b", 1], [1230, 204, "#2f6fd6", 0]];

function wasser(p, zeit) {
  for (let i = 0; i < 70; i++) { // Glitzern
    const y = 195 + zufall(i) * 45, x = 804 + zufall(i + 50) * 515 + Math.sin(zeit / 700 + i) * 5;
    if (zufall(i + Math.floor(zeit / 420)) > 0.45) p.rect(i % 3 ? "#8fdcf0" : "#e8fbff", x, y, 4 + (i % 4) * 2, 1);
  }
  SCHWIMMER.forEach(([x, y, haar, zieht], i) => {
    const sx = Math.round(x + (zieht ? Math.sin(zeit / 2600 + i) * 28 : 0)), sy = y + Math.round(Math.sin(zeit / 380 + i * 2));
    p.ellipse("#eab48c", sx, sy - 5, 5, 6);
    p.rect(haar, sx - 5, sy - 12, 11, 5);
    p.rect("#2a1c18", sx - 2, sy - 5), p.rect("#2a1c18", sx + 3, sy - 5);
    p.rect("#2f98c8", sx - 8, sy, 17, 3);
    p.rect("#c8f0fa", sx - 9 + (Math.floor(zeit / 300) % 2), sy, 18, 1);
    if (zieht) p.linie("#eab48c", sx + 7, sy - 1, sx + 13, sy - 5 - Math.round(Math.sin(zeit / 260) * 4), 3);
  });
}

function platsch(p, s, zeit) {
  if (!s.platsch) return;
  const { seit, x, y, gross } = s.platsch, t = (zeit - seit) / 1000;
  if (t < 0 || t > 1.1) return;
  for (let i = 0; i < 26 * gross; i++) {
    const w = (zufall(i) - 0.5) * 90 * gross, h = 60 + zufall(i + 30) * 90 * gross;
    const py = y - h * t + 170 * t * t;
    const dick = gross > 1.4 ? 3 + (i % 3) * 2 : 3;
    if (py < y + 3) p.rect(i % 3 ? "#c8f0fa" : "#ffffff", x + w * t, py, dick, dick);
  }
  if (gross > 1.4 && t < 0.7) { // Wassersäule der Arschbombe
    const h = Math.round(Math.sin((t / 0.7) * Math.PI) * 48 * gross), b = Math.round(9 * gross);
    for (let i = -b; i < b; i += 3) {
      const hoehe = Math.round(h * (1 - Math.abs(i) / b) * (0.7 + zufall(i + 60) * 0.3));
      p.rect(i % 2 ? "#e8fbff" : "#a8e4f4", x + i, y - hoehe, 3, hoehe);
    }
  }
  const r = Math.round(10 + t * 34 * gross);
  p.rect("#e8fbff", x - r, y, r * 2, 2);
  p.rect("#8fdcf0", x - r + 5, y + 3, r * 2 - 10, 1);
}

// Die Kassafrau sitzt hinter einem Schiebefenster, das sie zum Grüßen aufmacht
function kassafenster(ctx, p, s, zeit) {
  zeichneMensch(ctx, p, "kassafrau", 252, 184, 212, { spricht: s.redet === "kassafrau" && Math.floor(zeit / 130) % 2 === 0, blinzelt: zeit % 3500 < 130 });
  const t = Math.min(1, Math.max(0, zeit - s.kassaSeit) / 350), offen = s.kassaAuf ? t : 1 - t;
  const b = Math.round(40 - offen * 34);
  p.rect("rgba(156, 200, 220, 0.62)", 232, 176, b, 36);
  p.rect("#e4eef4", 232 + b - 2, 176, 2, 36);
  if (b > 20) p.linie("rgba(255, 255, 255, 0.7)", 236, 206, 236 + Math.min(18, b - 8), 182, 2);
  p.rect("#c49a62", 226, 211, 50, 4);
  p.rect("#e0ba80", 226, 211, 50, 1);
}

function zeichne(ctx, s, zeit) {
  const p = stift(ctx);
  ctx.drawImage(standbild(), 0, 0);
  wasser(p, zeit);
  platsch(p, s, zeit);
  kassafenster(ctx, p, s, zeit);
  zeichneMensch(ctx, p, "pommesfrau", WIRTIN.x, WIRTIN.y, 207, { spricht: s.redet === "pommesfrau" && Math.floor(zeit / 130) % 2 === 0, blinzelt: zeit % 3300 < 130 });
  const mund = Math.floor(zeit / 130) % 2 === 0;
  sonnendame(p, LIEGEN[0], { haar: "#e3bd62", anzug: "#c0304a", hut: false, spricht: s.redet === "blonde" && mund, zeit });
  sonnendame(p, LIEGEN[1], { haar: "#4a2c1e", anzug: "#1f7f8f", hut: true, spricht: s.redet === "bruenette" && mund, zeit: zeit + 700 });
  zeichneTesla(ctx, s, zeit, TESLA_X, GRUND + 5 - AUTO.hoehe, { vonLinks: true });
}

export const FREIBAD = {
  breite: BREITE, hoehe: HOEHE,
  boden: { links: 18, rechts: 1580, oben: 254, unten: 294 },
  tempo: 105,
  dinge: DINGE,
  zeichne,
  wege: WEGE,
  vorbei: [{ x: 192, tu: KASSAGRUSS }, { x: 1236, tu: DAMENSPRUCH }],
  sprecher: {
    kassafrau: { x: 252, y: 176 },
    pommesfrau: { x: WIRTIN.x, y: WIRTIN.y - 8 },
    blonde: { x: LIEGEN[0].x + 10, y: LIEGEN[0].y - 54 }, bruenette: { x: LIEGEN[1].x + 10, y: LIEGEN[1].y - 60 },
  },
  beschreibung: "Freibad an einem Sommertag: Parkplatz mit Tesla, Liegewiese mit Badegästen, Pommestheke, Becken mit gelber Rutsche, Sprungturm mit 3-Meter- und 5-Meter-Brett und daneben zwei Damen auf Liegen",
};
