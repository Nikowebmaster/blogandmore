// Dritter Raum: der Kebabstand an der Ecke, daneben der Parkplatz.
import { AUTO, autoBild, zeichneTesla } from "./autos.js";
import { zeichneGast, zeichneMensch } from "./leute.js";
import { BEIM_X6, STAMMGAESTE } from "./geschichte.js";
import { leinwand, stift } from "./pixel.js";

const BREITE = 1000, HOEHE = 240, GRUND = 184;
const TESLA_X = 40, X6_X = 256;
const MANN = { x: 526, y: 105 }, SPIESS = { x: 572 };
const GAESTE = { duenn: { x: 700, y: 196, schaut: 1 }, dick: { x: 742, y: 196, schaut: -1 } };
const SCHILD = { x: 486, y: 32, b: 238, h: 34 };

const DINGE = {
  tesla: { name: "Tesla", flaeche: [TESLA_X + 18, 130, 174, 58], ziel: [150, 202], blick: "hinten" },
  x6: { name: "BMW X6", flaeche: [X6_X + 2, 122, 196, 66], ziel: [300, 202], blick: "hinten" },
  parkschild: { name: "Parkplatzschild", flaeche: [238, 70, 24, 26], ziel: [250, 198], blick: "hinten" },
  behindertenschild: { name: "Behindertenparkplatz", flaeche: [428, 62, 26, 60], ziel: [440, 198], blick: "hinten" },
  duenn: { name: "Dünner Stammgast", flaeche: [686, 122, 27, 76], ziel: [660, 202], blick: "rechts" },
  dick: { name: "Dicker Stammgast", flaeche: [722, 122, 40, 76], ziel: [660, 202], blick: "rechts" },
  kebabmann: { name: "Kebabmann", flaeche: [508, 98, 38, 52], ziel: [486, 198], blick: "rechts" },
  spiess: { name: "Dönerspieß", flaeche: [554, 96, 38, 54], ziel: [604, 198], blick: "hinten" },
  kuehlschrank: { name: "Kühlschrank", flaeche: [612, 96, 112, 54], ziel: [604, 198], blick: "hinten" },
  schildBar: { name: "Schild", flaeche: [604, 160, 76, 18], ziel: [590, 198], blick: "rechts" },
  leuchtschild: { name: "Leuchtschild", flaeche: [SCHILD.x, SCHILD.y, SCHILD.b, SCHILD.h], ziel: [604, 200], blick: "hinten" },
  kebabstand: { name: "Kebabstand", flaeche: [466, 34, 278, 150], ziel: [604, 200], blick: "hinten" },
  seitengasse: { name: "Seitengasse", flaeche: [772, 90, 110, 94], ziel: [820, 198], blick: "hinten" },
  wohnhaeuser: { name: "Häuser", flaeche: [0, 20, 1000, 100], ziel: [450, 200], blick: "hinten" },
};

const zufall = (n) => Math.abs(Math.sin(n * 127.1) * 43758.5453) % 1;

function himmel(p) {
  ["#2c3a78", "#454f92", "#6f5f9e", "#a56f98", "#dc8a82", "#f5a86a"].forEach((f, i, alle) => {
    p.rect(f, 0, i * 22, BREITE, 22);
    if (i) p.raster(alle[i - 1], 0, i * 22, BREITE, 3);
  });
  for (const [x, y, b] of [[40, 16, 60], [210, 30, 80], [800, 26, 70], [850, 44, 40]]) p.rect("#e8a0a0", x, y, b, 2);
}

// Altbau mit Gesims und beleuchteten Fenstern
function wohnhaus(p, x, y, b, farbe, dunkel, start) {
  p.rect(farbe, x, y, b, GRUND - y);
  p.rect(dunkel, x, y, 3, GRUND - y);
  p.rect("#4a3440", x - 3, y - 6, b + 6, 7);
  p.rect("#f0dcc0", x - 2, y + 1, b + 4, 2);
  let n = start;
  for (let fy = y + 14; fy < GRUND - 30; fy += 36) {
    p.rect(dunkel, x, fy + 26, b, 2);
    for (let fx = x + 12; fx < x + b - 16; fx += 30, n++) {
      p.rect("#f0dcc0", fx - 2, fy - 3, 18, 2);
      p.rect("#f0dcc0", fx - 1, fy - 1, 16, 23);
      const hell = zufall(n) > 0.5;
      p.rect(hell ? "#ffd98a" : "#43456e", fx, fy, 14, 21);
      if (!hell) p.linie("#8a7aa4", fx + 2, fy + 14, fx + 9, fy + 2);
      p.rect("#f0dcc0", fx + 6, fy, 2, 21);
      p.rect("#f0dcc0", fx, fy + 7, 14, 1);
    }
  }
}

function strassenecke(p) {
  // Die Seitengasse läuft nach hinten, die Ecke gehört dem Kebabstand
  p.vieleck("#c48a72", [[760, 38], [800, 62], [800, 148], [760, GRUND]]);
  p.vieleck("#a06a5c", [[800, 62], [816, 76], [816, 140], [800, 148]]);
  for (const [x, y, h] of [[768, 62, 22], [782, 68, 20], [768, 104, 24], [782, 104, 20]]) p.rect("#ffd98a", x, y, 8, h);
  p.vieleck("#9a8a9c", [[900, 30], [850, 66], [850, 142], [900, GRUND]]);
  p.vieleck("#7c6e84", [[850, 66], [838, 78], [838, 138], [850, 142]]);
  for (const [x, y, h] of [[884, 58, 22], [868, 66, 20], [884, 104, 24], [868, 104, 20]]) p.rect(y < 62 ? "#43456e" : "#ffd98a", x, y, 8, h);
  p.vieleck("#5a5462", [[816, 136], [838, 136], [902, 192], [762, 192]]);
  for (const [y, b] of [[141, 1], [148, 2], [157, 2]]) p.rect("#d8d0c8", 828, y, b, 4);
  for (let i = 0; i < 6; i++) p.vieleck("#e2ddd2", [[776 + i * 21, 176], [786 + i * 21, 176], [787 + i * 23, 190], [775 + i * 23, 190]]); // Zebrastreifen
  // Laterne
  p.rect("#2b2e35", 756, 60, 3, 126);
  p.rect("#2b2e35", 748, 58, 18, 3);
  p.rect("#ffe9a0", 749, 61, 16, 3);
}

function boden(p) {
  p.rect("#5e5a68", 0, 176, 462, 16); // Parkplatz
  p.vieleck("#2f62b8", [[252, 176], [462, 176], [458, 191], [248, 191]]); // blau: Behindertenparkplatz
  for (const x of [28, 246, 458]) p.vieleck("#e2ddd2", [[x + 4, 176], [x + 7, 176], [x + 3, 191], [x, 191]]);
  p.rect("#8d6e5a", 0, 162, 462, 14); // Mauer dahinter
  p.rect("#b08c72", 0, 160, 462, 3);
  for (let y = 165; y < 176; y += 4) for (let x = (y % 8) * 2; x < 462; x += 14) p.rect("#75594a", x, y, 1, 4);
  p.rect("#bdb3ab", 0, 190, BREITE, 24);
  p.rect("#d2c9c0", 0, 190, BREITE, 1);
  for (let x = -20; x < BREITE; x += 26) p.linie("#a2978f", x + 8, 190, x, 213);
  p.rect("#a2978f", 0, 201, BREITE, 1);
  p.rect("#8f847e", 0, 213, BREITE, 3);
  p.rect("#4b4956", 0, 216, BREITE, 24);
  for (let i = 0; i < 400; i++) p.rect(i % 2 ? "#575564" : "#42404c", zufall(i) * BREITE, 217 + zufall(i + 7) * 23, 2, 1);
  for (let x = 10; x < BREITE; x += 60) p.rect("#e2ddd2", x, 235, 30, 2);
}

function parkschild(p) {
  p.rect("#5c606a", 249, 96, 3, 94);
  p.rect("#f4f4f8", 238, 70, 24, 26);
  p.rect("#1f4fa8", 239, 71, 22, 24);
  p.wort("P", "#ffffff", 245, 74, 3);
}

function behindertenschild(p) {
  p.rect("#5c606a", 440, 90, 3, 100);
  p.rect("#f4f4f8", 428, 62, 26, 28);
  p.rect("#1f4fa8", 429, 63, 24, 26);
  const rollstuhl = ["..xx.......", "..xx.......", "..x........", "..xxxx.....", "..x........", ".xxxxxx....", "x.....x....", "x.....xx...", "x....x.x...", ".x..x...xx.", "..xx......."];
  rollstuhl.forEach((zeile, j) => [...zeile].forEach((z, i) => {
    if (z === "x") p.rect("#ffffff", 431 + i * 2, 65 + j * 2, 2, 2);
  }));
}

function stand(p) {
  p.rect("rgba(20, 10, 24, 0.4)", 468, 184, 278, 4);
  p.rect("#2a2028", 466, 66, 278, 6); // Dachkante
  p.rect("#f2e4cc", 470, 72, 270, 112);
  p.rect("#d2bd9c", 470, 72, 4, 112);
  p.rect("#b3202c", 470, 156, 270, 28);
  p.rect("#d8414a", 470, 156, 270, 2);
  p.rect("#7d1620", 470, 181, 270, 3);
  // Zwei Fenster
  for (const x of [484, 612]) {
    p.rect("#8f949e", x - 3, 93, 118, 60);
    p.rect("#f6e2b0", x, 96, 112, 54);
  }
  // Fliesen hinter dem Kebabmann
  for (let x = 484; x < 596; x += 9) p.rect("#e2c88e", x, 96, 1, 54);
  for (let y = 96; y < 150; y += 9) p.rect("#e2c88e", 484, y, 112, 1);
  p.rect("#5c606a", 552, 98, 40, 52); // Grillgerät
  p.rect("#8f949e", 552, 98, 40, 2);
  p.rect("#3a2420", 555, 101, 34, 46);
  // Kühlschrank mit Getränken
  p.rect("#3a3f4c", 616, 98, 104, 52);
  p.rect("#c8e8f4", 619, 101, 98, 49);
  p.rect("#3a3f4c", 667, 98, 3, 52);
  p.rect("#d8dbe2", 663, 118, 2, 14);
  p.rect("#d8dbe2", 672, 118, 2, 14);
  const dosen = ["#c0392b", "#2f6fd6", "#f2b134", "#3a9a48", "#e67a2a", "#f4f4f8"];
  [116, 132, 148].forEach((y, r) => {
    p.rect("#7f98a8", 619, y, 98, 1);
    for (let i = 0; i < 12; i++) {
      const x = 622 + i * 8 + (i > 5 ? 2 : 0), f = dosen[(i + r * 2) % 6 | 0];
      if (r === 1) { // Flaschen
        p.rect(f, x, y - 9, 5, 9);
        p.rect(f, x + 1, y - 13, 3, 4);
        p.rect("#fffaf2", x, y - 6, 5, 2);
      } else {
        p.rect(f, x, y - 9, 5, 9);
        p.rect("#d8dbe2", x, y - 10, 5, 1);
        p.rect("#fffaf2", x + 1, y - 7, 1, 5);
      }
    }
  });
  for (const x of [636, 690]) p.linie("rgba(255, 255, 255, 0.5)", x, 146, x + 18, 104, 2);
  // Pult, Markise, Tafel
  p.rect("#c9ccd6", 478, 150, 254, 5);
  p.rect("#f4f4f8", 478, 150, 254, 1);
  p.rect("#c0392b", 580, 142, 4, 8); // Ketchup und Senf
  p.rect("#f2b134", 587, 142, 4, 8);
  for (let x = 466, i = 0; x < 744; x += 14, i++) {
    const f = i % 2 ? "#f8f4ea" : "#b3202c", b = Math.min(14, 744 - x);
    p.rect(f, x, 74, b, 15);
    p.rect(f, x + 2, 89, b - 4, 3);
  }
  p.rect("rgba(40, 10, 20, 0.35)", 474, 92, 262, 3);
  p.rect("#1f2a24", 604, 160, 76, 18);
  p.rect("#a06a3e", 604, 160, 76, 1);
  p.wort("NUR BAR", "#fff4d0", 615, 164, 2);
  p.wort("DURUM", "#ffd98a", 500, 163, 2);
  p.rect("#ffd98a", 556, 167, 18, 2);
  p.wort("5", "#ffd98a", 580, 163, 2);
}

function spiess(p, zeit) {
  const x = SPIESS.x;
  p.rect("#ff7a3a", 556, 104, 3, 40); // Heizstäbe
  p.rect("#ff7a3a", 585, 104, 3, 40);
  if (Math.floor(zeit / 240) % 2) p.rect("#ffc24a", 557, 106, 1, 36), p.rect("#ffc24a", 586, 106, 1, 36);
  p.rect("#c9ccd6", x, 99, 1, 49);
  for (let y = 0; y < 38; y++) { // Kegel aus Fleischlagen, das Muster wandert = er dreht sich
    const halb = Math.round(11 - y * 0.16);
    for (let i = -halb; i <= halb; i++) {
      const w = Math.asin(i / (halb + 0.5)) * 3 + zeit / 900;
      const korn = zufall(Math.floor(w * 2.2) * 7 + Math.floor(y / 3) * 31);
      p.rect(korn > 0.72 ? "#d8924e" : korn > 0.36 ? "#a85f32" : "#7a3f22", x + i, 103 + y);
    }
  }
  p.rect("#c9ccd6", x - 9, 142, 19, 2);
}

// Das Schild hat einen Wackelkontakt: alle paar Sekunden flackert es und fällt kurz ganz aus
const AUSFAELLE = [[7000, 7090], [7200, 7260], [7420, 8900], [9000, 9060], [9150, 9400], [15200, 15280], [15400, 15460]];
const schildAn = (zeit) => !AUSFAELLE.some(([von, bis]) => zeit % 17000 >= von && zeit % 17000 < bis);

function leuchtschild(p, zeit) {
  const { x, y, b, h } = SCHILD, an = schildAn(zeit);
  if (an) p.rect("rgba(255, 190, 110, 0.16)", x - 8, y - 7, b + 16, h + 12), p.rect("rgba(255, 190, 110, 0.2)", x - 4, y - 4, b + 8, h + 6);
  p.rect("#2a2028", x, y, b, h);
  p.rect(an ? "#b3202c" : "#3c1a22", x + 2, y + 2, b - 4, h - 4);
  if (an) p.wort("IN KEBAB WE TRUST", "#ff8a4a", x + 21, y + 11, 3);
  p.wort("IN KEBAB WE TRUST", an ? "#fff6d0" : "#6a4a4c", x + 20, y + 10, 3);
  for (let i = 0; i * 9 < b - 4; i++) { // Lämpchen am Rand
    const hell = an && (i + Math.floor(zeit / 400)) % 2;
    p.rect(hell ? "#fff4b0" : an ? "#8a5a2a" : "#4a3430", x + 3 + i * 9, y + 3, 2, 2);
    p.rect(hell ? "#8a5a2a" : an ? "#fff4b0" : "#4a3430", x + 3 + i * 9, y + h - 5, 2, 2);
  }
}

let fertig = null;
function standbild() {
  if (fertig) return fertig;
  fertig = leinwand(BREITE, HOEHE);
  const p = stift(fertig.getContext("2d"));
  himmel(p);
  wohnhaus(p, -20, 62, 130, "#c9a48a", "#a5806c", 1);
  wohnhaus(p, 112, 44, 160, "#b88f9a", "#946f7e", 20);
  wohnhaus(p, 276, 56, 150, "#d0b088", "#ab8a68", 40);
  wohnhaus(p, 430, 26, 330, "#c48a72", "#a06a5c", 62);
  wohnhaus(p, 900, 30, 120, "#a898ac", "#7c6e84", 90);
  boden(p);
  strassenecke(p);
  p.rect("#bdb3ab", 440, 186, 330, 5);
  stand(p);
  parkschild(p);
  behindertenschild(p);
  return fertig;
}

function zeichne(ctx, s, zeit) {
  const p = stift(ctx);
  ctx.drawImage(standbild(), 0, 0);
  spiess(p, zeit);
  zeichneMensch(ctx, p, "kebabmann", MANN.x, MANN.y, 150, { spricht: s.redet === "kebabmann" && Math.floor(zeit / 130) % 2 === 0, blinzelt: zeit % 4100 < 130 });
  leuchtschild(p, zeit);
  for (const [wer, { x, y, schaut }] of Object.entries(GAESTE)) {
    const redet = s.redet === wer || s.murmelt === wer;
    zeichneGast(ctx, wer, x, y, {
      schaut, spricht: redet && Math.floor(zeit / 130) % 2 === 0, geste: redet ? Math.floor(zeit / 420) % 2 : null, blinzelt: (zeit + x * 9) % 3900 < 130,
    });
  }
  ctx.drawImage(autoBild("x6"), X6_X, GRUND + 5 - AUTO.hoehe);
  zeichneTesla(ctx, s, zeit, TESLA_X, GRUND + 5 - AUTO.hoehe);
}

export const KEBAB = {
  breite: BREITE, hoehe: HOEHE,
  boden: { links: 18, rechts: 982, oben: 194, unten: 234 },
  tempo: 95,
  dinge: DINGE,
  zeichne,
  sprecher: {
    kebabmann: { x: MANN.x, y: MANN.y - 6 },
    duenn: { x: GAESTE.duenn.x, y: GAESTE.duenn.y - 80 }, dick: { x: GAESTE.dick.x, y: GAESTE.dick.y - 80 },
  },
  geplauder: STAMMGAESTE,
  vorbei: [{ x: X6_X + 98, tu: BEIM_X6 }],
  beschreibung: "Straßenecke am Abend: kleiner Kebabstand mit zwei Fenstern, Kebabmann, Dönerspieß und Getränkekühlschrank, daneben ein tiefergelegter schwarzer BMW X6 und der Tesla auf dem Parkplatz",
};
