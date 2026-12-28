// Zweiter Raum: die Straße vor Haus Nummer 5 und das Nachbarhaus von Marco.
import { AUTO, autoBild, zeichneTesla } from "./autos.js";
import { zeichneMensch } from "./leute.js";
import { leinwand, stift } from "./pixel.js";

const BREITE = 1240, HOEHE = 240;
const HORIZONT = 120, GRUND = 184; // hier stehen Häuser und Autos
const TESLA_X = 172, AUDI_X = 1010;
const MARCO = { x: 998, y: 54 }; // Kopf, wenn er am Balkon steht
export const WURF = 650; // so lange fliegen die Steinchen, in Millisekunden

const DINGE = {
  haustuer: { name: "Haustür", flaeche: [82, 98, 46, 86], ziel: [105, 196], blick: "hinten" },
  hausnummer: { name: "Hausnummer", flaeche: [134, 104, 20, 22], ziel: [130, 196], blick: "hinten" },
  tesla: { name: "Tesla", flaeche: [TESLA_X + 18, 130, 174, 58], ziel: [276, 202], blick: "hinten" },
  wegweiser: { name: "Wegweiser", flaeche: [386, 96, 62, 26], ziel: [404, 198], blick: "hinten" },
  ortsschild: { name: "Ortsschild", flaeche: [310, 52, 88, 34], ziel: [346, 200], blick: "hinten" },
  zimmerfenster: { name: "Mein Fenster", flaeche: [146, 44, 58, 48], ziel: [150, 202], blick: "hinten" },
  haus: { name: "Haus Nummer 5", flaeche: [30, 4, 278, 180], ziel: [150, 202], blick: "hinten" },
  brauerei: { name: "Brauerei", flaeche: [440, 42, 170, 80], ziel: [470, 198], blick: "hinten" },
  freibad: { name: "Freibad", flaeche: [432, 122, 222, 54], ziel: [540, 196], blick: "hinten" },
  flughafenFern: { name: "Flughafen", flaeche: [640, 92, 130, 30], ziel: [660, 198], blick: "hinten" },
  grossesVentil: { name: "Großes Ventil", flaeche: [812, 126, 42, 60], ziel: [798, 198], blick: "hinten" },
  ventile: { name: "Ventile und Drehräder", flaeche: [716, 144, 144, 42], ziel: [740, 198], blick: "hinten" },
  steinchen: { name: "Steinchen", flaeche: [944, 180, 46, 13], ziel: [966, 198], blick: "hinten", sichtbar: (s) => !s.steinchenGenommen },
  marco: { name: "Marco", flaeche: [980, 48, 38, 46], ziel: [972, 206], blick: "hinten", sichtbar: (s) => s.marcoDa },
  marcoFenster: { name: "Marcos Fenster", flaeche: [962, 52, 72, 46], ziel: [972, 206], blick: "hinten" },
  klingel: { name: "Klingel", flaeche: [938, 106, 52, 30], ziel: [926, 196], blick: "hinten" },
  marcoTuer: { name: "Marcos Haustür", flaeche: [888, 98, 46, 86], ziel: [910, 196], blick: "hinten" },
  audi: { name: "Audi RS4 Avant", flaeche: [AUDI_X + 2, 126, 188, 62], ziel: [1030, 202], blick: "hinten" },
  marcoHaus: { name: "Marcos Haus", flaeche: [866, 10, 250, 174], ziel: [960, 202], blick: "hinten" },
  felder: { name: "Felder", flaeche: [318, 120, 398, 64], ziel: [560, 196], blick: "hinten" },
};

const mische = (a, b, t) => {
  const zahl = (f, i) => parseInt(f.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(zahl(a, i) * (1 - t) + zahl(b, i) * t).toString(16).padStart(2, "0")).join("");
};
const zufall = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

function himmelUndFelder(p) {
  const himmel = ["#3d4f8f", "#5b62a3", "#8a70a8", "#c27f9b", "#ee9a78", "#ffb75c", "#ffd37a"];
  himmel.forEach((f, i) => {
    p.rect(f, 0, i * 18, BREITE, 18);
    if (i) p.raster(himmel[i - 1], 0, i * 18, BREITE, 3);
  });
  p.ellipse("#ffe9a0", 392, 108, 13, 13);
  for (const [x, y, b] of [[330, 30, 46], [350, 34, 70], [500, 22, 60], [620, 52, 90], [650, 56, 40], [760, 26, 70], [1130, 40, 60], [700, 78, 50]]) {
    p.rect("#ffc9a0", x, y, b, 2);
    p.rect("#ffe0b8", x + 6, y - 1, b - 20, 1);
  }
  for (let x = 0; x < BREITE; x++) {
    const h = 5 + Math.sin(x / 47) * 3 + Math.sin(x / 19) * 1.5;
    p.rect("#94698c", x, HORIZONT - Math.round(h), 1, 12);
  }
  // Felder: Streifen laufen auf einen Fluchtpunkt zu
  const farben = ["#c9a24a", "#7d9148", "#a9803f", "#8fa351", "#d8b45c", "#6c7f3e"];
  for (let y = HORIZONT; y < GRUND + 6; y++) {
    const tiefe = (y - HORIZONT + 5) / 70;
    for (let x = 0; x < BREITE; x += 1) {
      const u = (x - 560) / tiefe / 90, feld = Math.floor(u / 1.7 + (y < 132 ? 0.5 : 0));
      const furche = Math.abs((u * 6) % 1) < 0.22;
      let farbe = farben[((feld * 5) % 6 + 6 + (y < 132 ? 2 : 0)) % 6];
      if (furche) farbe = mische(farbe, "#4a3a2a", 0.28);
      p.rect(y < 136 ? mische(farbe, "#d79a86", (136 - y) / 34) : farbe, x, y);
    }
  }
  for (let i = 0; i < 26; i++) { // Büsche am Feldrain
    const x = 330 + i * 16 + zufall(i) * 9;
    p.ellipse("#5d6b45", Math.round(x), 132, 3 + Math.round(zufall(i + 9) * 3), 2);
  }
}

function flughafen(p) { // weit weg, deshalb klein und blass
  p.rect("#7d5f86", 668, 112, 78, 8);
  p.rect("#8f6e92", 668, 111, 78, 1);
  for (let x = 671; x < 744; x += 5) p.rect("#ffd98a", x, 115, 3, 1);
  p.rect("#7d5f86", 700, 107, 26, 5);
  p.rect("#6d5078", 654, 98, 3, 22);
  p.rect("#6d5078", 651, 94, 9, 5);
  p.rect("#ffe9a0", 652, 96, 7, 1);
  for (let x = 640; x < 770; x += 7) p.rect("#ffe9a0", x, 121, 1, 1);
}

function brauerei(p) { // angedeutet, im Dunst
  const w = "#93626a", d = "#7a4f5c", h = "#ab7876";
  p.rect(d, 584, 48, 9, 74); // Schlot
  p.rect(h, 584, 48, 2, 74);
  p.rect("#6a4252", 583, 46, 11, 4);
  for (const y of [60, 74]) p.rect("#c99a8c", 584, y, 9, 2);
  p.rect(w, 470, 82, 108, 40);
  for (let x = 470; x < 578; x += 18) p.vieleck(d, [[x, 82], [x + 18, 82], [x + 18, 72]]); // Sheddach
  for (let x = 475; x < 575; x += 12) {
    p.rect("#5e4058", x, 101, 7, 12);
    p.rect("#ffd98a", x + 1, 103, 5, 4);
  }
  p.rect(h, 470, 82, 108, 1);
  for (const x of [444, 455]) { // Gärtanks
    p.rect("#b7a3b4", x, 74, 9, 48);
    p.rect("#d2c0c8", x + 1, 74, 2, 48);
    p.ellipse("#b7a3b4", x + 4, 74, 4, 3);
    p.rect("#8f7a94", x, 90, 9, 1);
  }
  p.ellipse("#b8704a", 602, 112, 8, 11); // Kupferkessel
  p.rect("#b8704a", 600, 94, 4, 8);
  p.ellipse("#dc9a6a", 599, 108, 2, 4);
  p.rect("#f3e6cc", 500, 87, 50, 11); // Schild mit Bierkrug
  p.wort("BRAUEREI", "#7a2e2e", 503, 90);
  p.rect("#e8a83a", 541, 90, 5, 6);
  p.rect("#ffffff", 540, 88, 7, 2);
  p.rect("#7a2e2e", 546, 91, 2, 1);
  p.rect("#7a2e2e", 547, 92, 1, 2);
  p.rect("#7a2e2e", 546, 94, 2, 1);
}

/* Freibad vor der Brauerei: weit genug weg, dass man die Leute nur schemenhaft erkennt */

const HAUT = ["#d99a78", "#b87858", "#e8b494", "#96604a"];
const BADESACHEN = ["#c0485a", "#3f72b0", "#d8a03a", "#5f8a5a", "#8a5a9a"];
const RUTSCHE = [[634, 111], [622, 115], [614, 122], [620, 129], [612, 136], [600, 142], [590, 146]];
const BECKEN = [[522, 142], [604, 142], [612, 159], [508, 159]];

function liegend(p, x, y, n) {
  p.rect(["#e8dcc8", "#c98a8a", "#8fa8c8", "#d8c07a"][n % 4], x - 1, y + 1, 11, 3); // Handtuch
  const haut = HAUT[(n * 3) % 4];
  p.rect("#5a4038", x, y, 2, 1);
  p.rect(haut, x, y + 1, 9, 1);
  p.rect(haut, x + 2, y, 3, 1);
  p.rect(BADESACHEN[n % 5], x + 5, y, 2, 2);
}

function stehend(p, x, y, n) {
  const haut = HAUT[n % 4];
  p.rect("#5a4038", x, y - 9, 2, 1);
  p.rect(haut, x, y - 8, 2, 8);
  p.rect(haut, x - 1, y - 6, 4, 1);
  p.rect(BADESACHEN[(n * 2) % 5], x, y - 4, 2, 2);
}

function sonnenschirm(p, x, y, farbe) {
  p.rect("#8f7a70", x, y - 11, 1, 12);
  for (let i = 0; i < 4; i++) p.rect(i % 2 ? "#f0e2d0" : farbe, x - 1 - i * 2, y - 14 + i, 3 + i * 4, 1);
}

function freibad(p) {
  // Zufahrt vom Gehsteig bis zum Eingang
  p.vieleck("#6a6470", [[426, 190], [472, 190], [463, 158], [445, 158]]);
  p.linie("#9a8f92", 426, 189, 445, 158);
  p.linie("#9a8f92", 471, 189, 462, 158);
  for (const [y, h] of [[161, 2], [167, 4], [175, 5], [184, 5]]) p.rect("#d8d0c8", 452 - Math.round((y - 158) / 8), y, 2, h);
  // Liegewiese mit Hecke dahinter
  p.vieleck((y) => mische("#7fa04a", "#b8a86a", Math.max(0, (150 - y) / 34)), [[470, 133], [640, 133], [656, 176], [474, 176]]);
  for (let x = 472; x < 640; x += 5) p.ellipse("#66794a", x, 133, 3, 2);
  // Becken mit hellem Rand
  p.vieleck("#e8dccb", [[519, 140], [607, 140], [616, 161], [504, 161]]);
  p.vieleck((y) => mische("#4fb0c8", "#a8c8d0", Math.max(0, (152 - y) / 16)), BECKEN);
  // Rutschenturm und Rutsche
  p.rect("#7a6a78", 632, 112, 2, 36);
  p.rect("#7a6a78", 641, 112, 2, 36);
  for (let y = 116; y < 148; y += 4) p.rect("#a898a0", 634, y, 7, 1);
  p.rect("#c0485a", 630, 102, 15, 2);
  p.rect("#7a6a78", 631, 104, 1, 8);
  p.rect("#7a6a78", 643, 104, 1, 8);
  p.rect("#a898a0", 630, 111, 15, 2);
  for (const [x, y] of [[614, 124], [612, 137]]) p.rect("#7a6a78", x, y, 1, 150 - y);
  for (let i = 1; i < RUTSCHE.length; i++) {
    const [x1, y1] = RUTSCHE[i - 1], [x2, y2] = RUTSCHE[i];
    p.linie("#2f7fa8", x1, y1 + 2, x2, y2 + 2, 3);
    p.linie("#6fc0d8", x1, y1, x2, y2, 2);
  }
  // Eingang mit Kassa
  p.rect("#e2cfb4", 440, 143, 28, 16);
  p.rect("#c4ae92", 440, 143, 2, 16);
  p.rect("#5a5068", 449, 148, 9, 11);
  p.rect("#ffd98a", 461, 148, 5, 4);
  p.rect("#2f7fa8", 437, 134, 34, 9);
  p.wort("FREIBAD", "#ffffff", 441, 136);
  for (const [x, y, f] of [[486, 146, "#c0485a"], [490, 175, "#3f72b0"], [638, 174, "#d8a03a"]]) sonnenschirm(p, x, y, f);
  [[476, 147], [490, 141], [492, 149], [480, 156], [494, 157], [482, 165], [504, 173], [520, 166], [534, 171], [552, 166], [566, 172], [584, 167], [600, 172], [625, 164], [628, 173], [622, 155]]
    .forEach(([x, y], n) => liegend(p, x, y, n));
  [[512, 141], [640, 165], [547, 139]].forEach(([x, y], n) => stehend(p, x, y, n + 1));
}

// Was sich im Freibad bewegt: Rutscher, Spritzer, Schwimmer, Ballspieler
function badebetrieb(p, zeit) {
  for (let n = 0; n < 3; n++) {
    const t = (zeit / 3600 + n / 3) % 1;
    if (t < 0.7) {
      const weg = (t / 0.7) * (RUTSCHE.length - 1), i = Math.floor(weg), u = weg - i;
      const [x1, y1] = RUTSCHE[i], [x2, y2] = RUTSCHE[i + 1];
      const x = Math.round(x1 + (x2 - x1) * u), y = Math.round(y1 + (y2 - y1) * u);
      p.rect("#5a4038", x + 1, y - 7, 3, 2);
      p.rect(HAUT[n], x + 1, y - 5, 3, 4);
      p.rect(HAUT[n], x - 4, y - 2, 5, 2);
      p.rect(BADESACHEN[n], x, y - 2, 3, 2);
    } else if (t < 0.85) {
      const u = (t - 0.7) / 0.15;
      for (let i = -3; i <= 3; i++) p.rect("#eefaff", 585 + i * (1 + u * 2), 147 - Math.sin(u * Math.PI) * (8 - Math.abs(i) * 2), 1, 2);
    }
  }
  [[530, 147], [546, 153], [562, 146], [524, 155], [572, 155]].forEach(([x, y], n) => {
    const sx = Math.round(x + Math.sin(zeit / 1700 + n * 2) * 6), sy = y + (Math.floor(zeit / 450 + n) % 2);
    p.rect("#5a4038", sx, sy - 2, 2, 1);
    p.rect(HAUT[n % 4], sx, sy - 1, 2, 2);
    p.rect("#d8f0f4", sx - 2, sy + 1, 6, 1);
  });
  for (let i = 0; i < 6; i++) p.rect("#d8f0f4", 520 + ((i * 37 + Math.floor(zeit / 500) * 5) % 78), 144 + ((i * 5) % 13), 3, 1);
  // Zwei spielen Ball auf der Wiese
  const u = (zeit % 1800) / 1800, hin = u < 0.5 ? u * 2 : 2 - u * 2;
  stehend(p, 536, 169 - (hin < 0.15 ? 1 : 0), 0);
  stehend(p, 580, 168 - (hin > 0.85 ? 1 : 0), 2);
  p.rect("#f4e8d8", Math.round(539 + hin * 38), Math.round(162 - Math.sin(hin * Math.PI) * 9), 2, 2);
}

// Wegweiser gleich hinter dem Tesla, der Pfeil zeigt zum Nachbarhaus
function wegweiser(p) {
  p.rect("#5c606a", 392, 94, 3, 96);
  p.rect("#a9adb4", 392, 94, 1, 96);
  p.rect("#4a4d55", 390, 188, 7, 2);
  p.vieleck("#17171f", [[386, 98], [438, 98], [449, 108.5], [438, 119], [386, 119]]);
  p.vieleck("#f4f4f8", [[388, 100], [437, 100], [446, 108.5], [437, 117], [388, 117]]);
  p.wort("MARCO", "#17171f", 391, 104, 2);
}

// Österreichische Ortstafel: weiß, blauer Rand, schwarze Schrift, auf zwei Stehern
function ortsschild(p) {
  for (const x of [322, 383]) {
    p.rect("#5c606a", x, 50, 3, 140);
    p.rect("#a9adb4", x, 50, 1, 140);
    p.rect("#4a4d55", x - 2, 188, 7, 2);
  }
  p.rect("#17171f", 309, 53, 90, 32);
  p.rect("#f8f8fc", 310, 54, 88, 30);
  p.rect("#1f4fa8", 311, 55, 86, 28);
  p.rect("#f8f8fc", 314, 58, 80, 22);
  p.wort("SCHWECHAT", "#17171f", 316, 64, 2);
}

function vorplatz(p) {
  for (const [x, b] of [[0, 420], [858, 382]]) { // Einfahrten
    p.rect("#a59a92", x, 180, b, 12);
    for (let i = 0; i < b; i += 22) p.rect("#8f847e", x + i, 180, 1, 12);
  }
  p.rect("#7d9148", 700, 176, 158, 16); // Marcos Garten
  for (let i = 0; i < 90; i++) p.rect(i % 2 ? "#8fa351" : "#66793a", 700 + zufall(i) * 157, 177 + zufall(i + 40) * 13, 1, 2);
  p.rect("#bdb3ab", 0, 190, BREITE, 24); // Gehsteig
  p.rect("#d2c9c0", 0, 190, BREITE, 1);
  for (let x = -20; x < BREITE; x += 26) p.linie("#a2978f", x + 8, 190, x, 213);
  p.rect("#a2978f", 0, 201, BREITE, 1);
  p.rect("#8f847e", 0, 213, BREITE, 3);
  p.rect("#4b4956", 0, 216, BREITE, 24); // Fahrbahn
  for (let i = 0; i < 500; i++) p.rect(i % 2 ? "#575564" : "#42404c", zufall(i) * BREITE, 217 + zufall(i + 7) * 23, 2, 1);
  for (let x = 10; x < BREITE; x += 60) p.rect("#e2ddd2", x, 235, 30, 2);
}

function fensterAussen(p, x, y, b, h, glas = "#5b628f") {
  p.rect("#fff8ea", x - 2, y - 2, b + 4, h + 4);
  p.rect(glas, x, y, b, h);
  p.linie("#c99ab0", x + 3, y + h - 6, x + b * 0.45, y + 2);
  p.rect("#fff8ea", x + Math.floor(b / 2) - 1, y, 2, h);
  p.rect("#c4ae86", x - 4, y + h + 2, b + 8, 3);
}

function haus5(p, s) {
  p.rect("#ead7ac", 40, 40, 260, 144);
  p.rect("#d8c190", 40, 40, 4, 144);
  p.rect("#f6e8c6", 296, 40, 4, 144);
  for (let i = 0; i < 60; i++) p.rect("#dfc99a", 46 + zufall(i) * 246, 46 + zufall(i + 30) * 126, 4, 1);
  p.rect("#b9a883", 40, 172, 260, 12); // Sockel
  p.rect("#c9b58c", 40, 94, 260, 3);
  // Ziegeldach mit Rauchfang
  p.rect("#a5573d", 236, 0, 22, 26);
  p.rect("#7d3c2a", 236, 0, 4, 26);
  p.vieleck("#a8462f", [[28, 40], [62, 2], [278, 2], [312, 40]]);
  for (let y = 6; y < 40; y += 6) {
    const e = (40 - y) * 0.9;
    for (let x = 30 + e + (y % 12 ? 4 : 0); x < 310 - e; x += 8) p.rect("#873322", x, y, 6, 1);
  }
  p.rect("#6a2a1c", 26, 39, 288, 4);
  // Sein Zimmer im ersten Stock: Licht, Vorhänge und Kaktus wie drinnen
  const hell = !s.lichtAus;
  fensterAussen(p, 150, 50, 50, 38, hell ? "#ffd98a" : "#2a2848");
  for (const x of [150, 193]) for (let i = 0; i < 7; i++) p.rect(i % 2 ? "#b84a3a" : hell ? "#d9634c" : "#8e2f2f", x + i, 50, 1, 38);
  p.ellipse("#2f6b35", 166, 80, 5, 4);
  p.rect("#ff7eb0", 165, 75, 2, 2);
  p.rect("#b45632", 162, 84, 9, 4);
  fensterAussen(p, 70, 52, 34, 36);
  fensterAussen(p, 238, 52, 40, 36, hell ? "#ffcf80" : "#2a2848");
  fensterAussen(p, 178, 112, 38, 34);
  fensterAussen(p, 244, 112, 38, 34);
  // Haustür
  p.rect("#fff8ea", 80, 96, 50, 88);
  p.rect("#5f3a22", 84, 100, 42, 82);
  p.rect("#8d5a34", 86, 102, 38, 80);
  for (const [x, y, b, h] of [[90, 138, 13, 38], [107, 138, 13, 38]]) p.rect("#6f4427", x, y, b, h), p.rect("#a06a3e", x + b - 1, y, 1, h);
  p.rect("#3a3a5e", 90, 108, 30, 24);
  p.rect("#ffd98a", 92, 110, 26, 20);
  p.rect("#8d5a34", 104, 108, 2, 24);
  p.rect("#f2c84b", 118, 144, 3, 8);
  p.rect("#a2978f", 78, 182, 54, 4);
  p.rect("#c9beb5", 78, 182, 54, 1);
  // Hausnummer: weiße 5 auf blauem Emailschild
  p.rect("#f4f4f8", 135, 105, 19, 22);
  p.rect("#1f3f8f", 136, 106, 17, 20);
  p.wort("5", "#ffffff", 140, 109, 3);
  p.rect("#17171f", 99, 90, 12, 3); // Lampe über der Tür
  p.rect("#ffe9a0", 101, 93, 8, 3);
}

function gelaender(p) {
  p.rect("#2b2e35", 966, 78, 64, 2);
  for (let x = 966; x < 1031; x += 6) p.rect("#2b2e35", x, 80, 1, 15);
}

function steinchen(p) {
  for (const [x, y, b] of [[948, 187, 3], [953, 185, 2], [957, 188, 4], [963, 186, 3], [968, 188, 2], [972, 185, 4], [978, 187, 3], [983, 188, 2]]) {
    p.rect("#6f6a72", x, y + 1, b, 2);
    p.rect("#d8d2cc", x, y, b, 1);
    p.rect("#a8a2a4", x, y + 1, b - 1, 1);
  }
}

function marcosHaus(p) {
  p.rect("#dcdfe4", 872, 48, 238, 136);
  p.rect("#c3c7cf", 872, 48, 4, 136);
  p.rect("#8a6a52", 872, 48, 78, 46); // Holzfassade oben
  for (let y = 52; y < 94; y += 5) p.rect("#6f523e", 872, y, 78, 1);
  p.rect("#9aa0aa", 872, 172, 238, 12);
  p.vieleck("#3f444d", [[862, 48], [934, 6], [1048, 6], [1120, 48]]);
  p.vieleck("#555b66", [[934, 6], [1048, 6], [1052, 9], [930, 9]]);
  for (let y = 14; y < 48; y += 6) p.rect("#343840", 862 + (48 - y) * 1.72, y, 258 - (48 - y) * 3.44, 1);
  p.rect("#2b2e35", 860, 47, 262, 4);
  fensterAussen(p, 892, 56, 36, 32);
  fensterAussen(p, 976, 56, 44, 34, "#ffd98a");
  fensterAussen(p, 1052, 56, 36, 34);
  gelaender(p);
  p.rect("#7d828c", 962, 94, 72, 4);
  // Garage hinter dem Audi
  p.rect("#8d929c", 1022, 108, 80, 76);
  for (let y = 112; y < 184; y += 8) p.rect("#7a7f89", 1022, y, 80, 1);
  // Haustür
  p.rect("#f4f4f8", 886, 96, 50, 88);
  p.rect("#2f5a4a", 890, 100, 42, 82);
  p.rect("#3f7460", 892, 102, 38, 80);
  for (const y of [110, 128, 146]) p.rect("#a8c4d4", 898, y, 20, 10);
  p.rect("#d8dbe2", 924, 136, 3, 18);
  p.rect("#8f847e", 884, 182, 54, 4);
  // Klingelschild
  p.rect("#5c4a1c", 939, 107, 50, 28);
  p.rect("#d8b04a", 938, 106, 50, 28);
  p.rect("#f3da8c", 938, 106, 50, 1);
  p.wort("MARCO", "#2a1c08", 942, 109, 2);
  p.ellipse("#8a6a1c", 963, 127, 4, 4);
  p.ellipse("#fff8ea", 963, 126, 3, 3);
  p.rect("#c0392b", 963, 126, 1, 1);
}

// Handrad von schräg vorne: Ring, Speichen, Nabe
function handrad(p, x, y, rx, ry, farbe, dunkel, drehung = 0.4, speichen = 5) {
  for (let i = 0; i < 48; i++) {
    const w = (i / 48) * Math.PI * 2;
    p.rect(dunkel, x + Math.cos(w) * rx, y + Math.sin(w) * ry + 1, 3, 3);
  }
  for (let i = 0; i < speichen; i++) {
    const w = drehung + (i / speichen) * Math.PI * 2;
    p.linie(dunkel, x + 1, y + 1, x + 1 + Math.cos(w) * rx, y + 1 + Math.sin(w) * ry, 1);
  }
  for (let i = 0; i < 48; i++) {
    const w = (i / 48) * Math.PI * 2;
    p.rect(farbe, x + Math.cos(w) * rx, y + Math.sin(w) * ry, 2, 2);
  }
  p.rect("#d8dbe2", x, y, 3, 3);
}

function liegendesVentil(p, x, y, farbe, dunkel) { // Absperrschieber mit zwei Flanschen
  p.rect(dunkel, x, y - 9, 4, 14);
  p.rect(dunkel, x + 24, y - 9, 4, 14);
  p.rect(farbe, x + 1, y - 9, 2, 13);
  p.rect(farbe, x + 25, y - 9, 2, 13);
  p.rect(farbe, x + 4, y - 6, 20, 9);
  p.rect(dunkel, x + 4, y + 1, 20, 2);
  p.rect(dunkel, x + 10, y - 13, 8, 7);
  p.rect("#c9ccd6", x + 13, y - 19, 2, 7);
}

function marcosGarten(p) {
  p.raster("#55652f", 716, 184, 140, 3);
  // Ein paar alte Rohre
  p.rect("#7a7f89", 722, 160, 46, 6);
  p.rect("#a9adb4", 722, 160, 46, 2);
  p.rect("#4a4d55", 766, 158, 4, 10);
  p.ellipse("#2b2e35", 723, 163, 2, 3);
  p.rect("#8a5a3a", 728, 167, 52, 6);
  p.rect("#b07a50", 728, 167, 52, 2);
  p.rect("#5e3a22", 778, 165, 4, 10);
  liegendesVentil(p, 742, 182, "#3f72b0", "#28507f");
  handrad(p, 756, 160, 9, 4, "#e2553f", "#8e2f2f");
  liegendesVentil(p, 784, 180, "#4a9048", "#2f6b35");
  handrad(p, 798, 158, 8, 4, "#f2b134", "#a8741c", 0.1, 4);
  handrad(p, 727, 180, 9, 5, "#3f72b0", "#1f3f6b", 0.9);
  handrad(p, 778, 184, 7, 4, "#e2553f", "#8e2f2f", 0.2, 4);
  p.rect("#d8b04a", 812, 184, 7, 4); // Messingkleinteile
  p.rect("#f3da8c", 812, 184, 7, 1);
  p.rect("#c0392b", 811, 181, 9, 2);
  p.ellipse("#8b8b9c", 718, 187, 5, 2);
  p.ellipse("#4a4d55", 718, 187, 2, 1);
}

function grossesVentil(p, s, zeit) {
  p.rect("#5c4a30", 824, 183, 26, 4);
  p.rect("#7a3a2c", 832, 158, 11, 26); // Steigrohr
  p.rect("#b0523c", 833, 158, 4, 26);
  p.rect("#7a3a2c", 828, 168, 19, 4);
  p.rect("#b0523c", 828, 168, 19, 1);
  p.ellipse("#7a3a2c", 837, 156, 9, 8);
  p.ellipse("#b0523c", 835, 154, 5, 5);
  p.rect("#7a3a2c", 843, 153, 12, 7); // Auslauf
  p.rect("#5a2a20", 853, 151, 3, 11);
  p.rect("#c9ccd6", 836, 141, 3, 9);
  const dreht = s.ventilOffen ? zeit / 900 : 0.3;
  handrad(p, 836, 138, 14, 6, "#e2553f", "#8e2f2f", dreht, 6);
  if (!s.ventilOffen) return;
  for (let i = 0; i < 34; i++) { // Wasserstrahl
    const t = ((zeit / 620 + i / 34) % 1);
    const x = 857 + t * (13 + (i % 5)), y = 156 + t * t * 30;
    p.rect(i % 3 ? "#8fd0ee" : "#e4f6ff", x, y, 2, 2);
  }
  p.ellipse("rgba(143, 208, 238, 0.7)", 872, 188, 13 + Math.round(Math.sin(zeit / 300)), 2);
}

function baum(p, x, y, r) {
  p.rect("#4a2f20", x - 3, y - r, 6, r + 8);
  p.rect("#6b4630", x - 3, y - r, 2, r + 8);
  for (const [dx, dy, q] of [[0, -r * 1.7, 0.85], [-r * 0.7, -r * 1.2, 0.7], [r * 0.7, -r * 1.2, 0.7], [0, -r, 0.75]]) {
    p.ellipse("#3f5a35", Math.round(x + dx), Math.round(y + dy), Math.round(r * q), Math.round(r * q));
  }
  for (let i = 0; i < 46; i++) {
    const w = zufall(i + x) * 6.28, d = zufall(i + x + 5) * r * 1.1;
    p.rect(i % 3 ? "#5d7a45" : "#c98a3a", x + Math.cos(w) * d - 2, y - r * 1.35 + Math.sin(w) * d, 3, 2);
  }
}

let fertig = null, fertigFuer = "";
function standbild(s) {
  const schluessel = String(s.lichtAus);
  if (fertig && schluessel === fertigFuer) return fertig;
  fertig = leinwand(BREITE, HOEHE);
  const p = stift(fertig.getContext("2d"));
  himmelUndFelder(p);
  flughafen(p);
  brauerei(p);
  freibad(p);
  vorplatz(p);
  baum(p, 14, 182, 24);
  haus5(p, s);
  baum(p, 402, 180, 15);
  ortsschild(p);
  wegweiser(p);
  marcosHaus(p);
  marcosGarten(p);
  baum(p, 1214, 182, 26);
  fertigFuer = schluessel;
  return fertig;
}

const FLIEGER = ["w.....", "ww....", "wwwwww", ".www..", "..w..."];

function zeichne(ctx, s, zeit) {
  const p = stift(ctx);
  ctx.drawImage(standbild(s), 0, 0);
  // Ferner Flugverkehr: einer steigt nach rechts weg, einer sinkt von links herein
  const t = (zeit % 18000) / 18000;
  if (t < 0.5) p.bild(FLIEGER, { w: "#f4eef4" }, Math.round(720 + t * 420), Math.round(114 - Math.max(0, t - 0.08) * 190));
  else p.bild(FLIEGER, { w: "#f4eef4" }, Math.round(480 + (t - 0.5) * 440), Math.round(Math.min(115, 60 + (t - 0.5) * 118)));
  if (Math.floor(zeit / 600) % 2) p.rect("#ff5a4a", 655, 92, 1, 2);
  for (let i = 0; i < 7; i++) { // Dampf aus der Brauerei
    const u = (zeit / 7000 + i / 7) % 1;
    p.ellipse(`rgba(255, 236, 226, ${0.4 * (1 - u)})`, Math.round(588 + u * 34 + Math.sin(u * 7 + i) * 3), Math.round(43 - u * 34), Math.round(3 + u * 6), Math.round(2 + u * 4));
  }
  if (s.musikAn) { // die Anlage läuft oben noch
    for (const v of [0, 1300]) {
      const u = ((zeit + v) % 2600) / 2600, x = 176 + Math.round(Math.sin(u * 9) * 4) + v / 130, y = 48 - Math.round(u * 34);
      p.rect("#fff4dc", x, y, 3, 2);
      p.rect("#fff4dc", x + 2, y - 5, 1, 5);
      p.rect("#fff4dc", x + 3, y - 5, 2, 1);
    }
  }
  badebetrieb(p, zeit);
  grossesVentil(p, s, zeit);
  if (!s.steinchenGenommen) steinchen(p);
  if (s.marcoDa) {
    p.rect("#4a3a4c", 976, 56, 44, 34); // offene Balkontür, drinnen ist es dämmrig
    p.rect("#6a4f58", 976, 56, 7, 34);
    zeichneMensch(ctx, p, "marco", MARCO.x, MARCO.y, 94, {
      spricht: s.redet === "marco" && Math.floor(zeit / 130) % 2 === 0, blinzelt: zeit % 2900 < 500, winkt: s.marcoWinkt ? zeit : null,
    });
    gelaender(p);
  }
  ctx.drawImage(autoBild("audi"), AUDI_X, GRUND + 5 - AUTO.hoehe);
  zeichneTesla(ctx, s, zeit, TESLA_X, GRUND + 5 - AUTO.hoehe);
  if (s.steinFliegtSeit !== null) { // Steinchen fliegen im Bogen ans Fenster
    const t = Math.min(1, Math.max(0, zeit - s.steinFliegtSeit) / WURF);
    for (const [dx, dy] of [[0, 0], [5, 4], [-3, 6]]) {
      p.rect("#d8d0c8", 984 + t * 14 + dx, 140 - t * 66 - Math.sin(t * Math.PI) * 14 + dy, 2, 2);
    }
  }
}

export const STRASSE = {
  breite: BREITE, hoehe: HOEHE,
  boden: { links: 18, rechts: 1222, oben: 194, unten: 234 },
  tempo: 95,
  dinge: DINGE,
  zeichne,
  sprecher: { marco: { x: MARCO.x, y: MARCO.y - 4 } },
  beschreibung: "Straße am Abend: Haus Nummer 5 mit schwarzem Tesla, Felder, Brauerei und Flughafen im Hintergrund, davor ein gut besuchtes Freibad, daneben Marcos Haus mit grauem Audi",
};
