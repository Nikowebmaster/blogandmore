// Nebenfiguren: Marco und der Kebabmann (bis zur Hüfte), die zwei Stammgäste (ganze Figur).
import { FIGUR_BREITE, FIGUR_HOEHE, FUSS_X, FUSS_Y, umrande } from "./figur.js";
import { leinwand, stift } from "./pixel.js";

const KOPF = [
  "....hhhhhhhhhh....",
  "...hhhhhhhhhhhh...",
  "..hhhhhhhhhhhhhh..",
  "..hhhhhhhhhhhhhh..",
  "..hhsssssssssshh..",
  "..hsslllllllsssh..",
  "..hsssssssssssSh..",
  "..hsBBBssssBBBsh..",
  ".SssSSSssssSSSssS.",
  ".SssebessssebessS.",
  ".SsssssssSssssssS.",
  "..ssssssnnssssss..",
  "..sssssSnnSsssss..",
  "..ssssssssssssss..",
  "..ssssssssssssss..",
  "..ssssLLLLLLssss..",
  "..Ssssssssssssss..",
  "...Ssssssssssss...",
  "....SssssssssS....",
  ".....SSssssSS.....",
];

const LEUTE = {
  marco: {
    farben: { h: "#e3bd62", s: "#e8b08a", S: "#bd8060", l: "#f6c8a4", B: "#b08a3e", e: "#fff6ea", b: "#3f72b0", n: "#d99572", L: "#a85c4c" },
    hemd: "#1f3f8f", hemdDunkel: "#16306f", breit: 4, streifen: true,
    drueber(p, x, y) {
      // Kurze blonde Haare, oben leicht aufgestellt
      for (let i = -6; i < 7; i += 3) p.rect("#f3d88c", x + i, y - 1, 2, 3);
      p.rect("#c79c45", x - 7, y + 3, 14, 1);
      for (const dx of [-5, 2]) p.rect("#bd8060", x + dx, y + 9, 3, 1); // schwere Lider
      // Trainingsjacke: Stehkragen und Zipp
      p.rect("#16306f", x - 6, y + 19, 12, 4);
      p.rect("#e8b08a", x - 2, y + 19, 4, 3);
      p.rect("#f4f4f8", x, y + 22, 1, 30);
    },
  },
  kebabmann: {
    farben: { h: "#1c1618", s: "#dfa57c", S: "#b27653", l: "#f0bd96", B: "#1c1618", e: "#fff6ea", b: "#3a2618", n: "#cf8c66", L: "#a05546" },
    hemd: "#f4f4f8", hemdDunkel: "#c3c9d6",
    drueber(p, x, y) {
      p.rect("#f8f8fc", x - 7, y - 3, 14, 5); // Schiffchen
      p.rect("#c0392b", x - 7, y + 1, 14, 1);
      // Buschiger Schnurrbart, geformt wie ein verkehrtes Kipferl
      p.bild(["....xxxxxx....", "..xxxxxxxxxx..", ".xxxxxxxxxxxx.", "xxxx......xxxx", "xxx........xxx", ".x..........x."], { x: "#1c1618" }, x - 7, y + 12);
      p.rect("#4a3a38", x - 3, y + 13, 6, 1);
      p.rect("#c0392b", x - 7, y + 24, 14, 30); // Schürze
      p.rect("#c0392b", x - 7, y + 20, 2, 5);
      p.rect("#c0392b", x + 5, y + 20, 2, 5);
    },
  },
};

LEUTE.pommesfrau = {
  farben: { h: "#8a4a26", s: "#efbd98", S: "#c98a66", l: "#fad4b4", B: "#6b3a1e", e: "#fff6ea", b: "#3a7a4a", n: "#dc9c7c", L: "#c4505a" },
  hemd: "#2f7fb8", hemdDunkel: "#1f5f98",
  drueber(p, x, y) {
    p.rect("#8a4a26", x - 9, y + 5, 2, 12); // lange Haare
    p.rect("#8a4a26", x + 7, y + 5, 2, 12);
    p.rect("#fff8ea", x - 8, y - 3, 16, 5); // Haube
    p.rect("#f2b134", x - 8, y + 1, 16, 1);
    p.rect("#fff8ea", x - 7, y + 24, 14, 30); // Schürze
    p.rect("#fff8ea", x - 7, y + 20, 2, 5);
    p.rect("#fff8ea", x + 5, y + 20, 2, 5);
  },
};

LEUTE.kassafrau = {
  farben: { h: "#b0603a", s: "#efc09c", S: "#c98f6c", l: "#fbd8ba", B: "#7a4426", e: "#fff6ea", b: "#4a6a8a", n: "#dca080", L: "#c43a4a" },
  hemd: "#c0508a", hemdDunkel: "#94386a",
  drueber(p, x, y) {
    p.ellipse("#b0603a", x, y - 2, 7, 4); // hochgesteckte Haare
    p.rect("#cf7c50", x - 3, y - 5, 5, 1);
    for (const dx of [-6, 1]) { // Brille
      p.rect("#2a2028", x + dx, y + 8, 5, 1);
      p.rect("#2a2028", x + dx, y + 11, 5, 1);
      p.rect("#2a2028", x + dx, y + 8, 1, 4);
      p.rect("#2a2028", x + dx + 4, y + 8, 1, 4);
    }
    for (let i = -4; i < 5; i += 2) p.rect("#fff8ea", x + i, y + 21 + (Math.abs(i) < 3 ? 1 : 0)); // Perlenkette
  },
};

/** x = Mitte, y = Oberkante des Kopfes, bis = untere Kante (dahinter verschwindet die Figur). */
export function zeichneMensch(ctx, p, wer, x, y, bis, { spricht = false, blinzelt = false, winkt = null } = {}) {
  const { farben, hemd, hemdDunkel, drueber, breit = 0, streifen = false } = LEUTE[wer];
  const halb = 13 + breit; // halbe Schulterbreite
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 40, y - 12, 80, bis - y + 12);
  ctx.clip();
  p.rect("#1b1524", x - halb - 1, y + 20, halb * 2 + 2, 40);
  p.rect(hemd, x - halb, y + 21, halb * 2, 40);
  p.rect(hemdDunkel, x - halb + 5, y + 25, 1, 30);
  p.rect(hemdDunkel, x + halb - 6, y + 25, 1, 30);
  // Drei weiße Streifen am Ärmel
  if (streifen) for (const i of [0, 2, 4]) p.rect("#f4f4f8", x - halb + i, y + 21, 1, 40), p.rect("#f4f4f8", x + halb - 1 - i, y + 21, 1, 40);
  p.rect(farben.S, x - 4, y + 17, 8, 6);
  if (winkt !== null) { // Arm zum Gruß
    const d = Math.round(Math.sin(winkt / 110) * 2);
    const sx = x + halb - 2;
    p.linie("#1b1524", sx, y + 26, sx + 8 + d, y + 11, 8);
    p.linie(hemd, sx, y + 26, sx + 8 + d, y + 12, 6);
    if (streifen) for (const i of [-2, 0, 2]) p.linie("#f4f4f8", sx + i, y + 25, sx + 8 + d + i, y + 11);
    p.rect(farben.s, sx + 6 + d, y + 3, 5, 6);
  }
  p.rect("#1b1524", x - 8, y + 3, 16, 15);
  p.bild(KOPF, farben, x - 9, y);
  if (spricht) p.rect("#6a2a2a", x - 2, y + 15, 5, 3), p.rect("#fffaf2", x - 2, y + 15, 5, 1);
  drueber(p, x, y);
  if (blinzelt) for (const dx of [-5, 2]) p.rect(farben.S, x + dx, y + 9, 3, 1);
  ctx.restore();
}

/* ---------- Stammgäste vor dem Kebabstand ---------- */

const HAAR = "#17131a", HAUT = "#d99f76", HAUT_DUNKEL = "#ad724f";

function gastKopf(p, x, y, schaut, spricht, blinzelt, haare) {
  p.bild(KOPF, { h: haare, s: HAUT, S: HAUT_DUNKEL, l: "#ecba92", B: HAAR, e: "#fff6ea", b: "#fff6ea", n: "#c4855e", L: "#a05546" }, x - 9, y);
  // Die Pupillen schauen zum Gesprächspartner
  for (const dx of [-5, 2]) {
    if (blinzelt) p.rect(HAUT_DUNKEL, x + dx, y + 9, 3, 1);
    else p.rect("#2a1a14", x + dx + 1 + schaut, y + 9);
  }
  if (spricht) p.rect("#6a2a2a", x - 2, y + 14, 5, 3), p.rect("#fffaf2", x - 2, y + 14, 5, 1);
}

const GAESTE = {
  // Dünn, Boxerschnitt, grünes T-Shirt und Jeans
  duenn(p, x, y, { schaut, spricht, geste, blinzelt }) {
    for (const bx of [x - 6, x + 1]) {
      p.rect("#3d5f96", bx, y + 43, 5, 27);
      p.rect("#2b4672", bx + (bx < x ? 4 : 0), y + 45, 1, 25);
      p.rect("#6d8fc2", bx + 2, y + 47, 1, 10);
      p.rect("#f0f0f4", bx - (bx < x ? 2 : 0), y + 70, 7, 4);
      p.rect("#9a9aa6", bx - (bx < x ? 2 : 0), y + 73, 7, 1);
    }
    p.rect("#3d5f96", x - 6, y + 41, 12, 5);
    p.rect("#3a2a20", x - 6, y + 41, 12, 1);
    p.rect(HAUT_DUNKEL, x - 3, y + 18, 6, 5);
    p.rect("#2f9a4a", x - 7, y + 21, 14, 20);
    p.rect("#22733a", x - 7, y + 24, 1, 17);
    p.rect("#22733a", x + 2, y + 34, 5, 1);
    p.rect(HAUT, x - 2, y + 20, 4, 2);
    arme(p, x, y, 7, 3, schaut, geste, (ax, ay) => p.rect("#2f9a4a", ax, ay, 5, 8));
    gastKopf(p, x, y, schaut, spricht, blinzelt, HAUT);
    p.rect(HAAR, x - 7, y - 1, 14, 5); // oben kurz und flach, die Seiten ausrasiert
    p.rect("#322a36", x - 6, y, 12, 1);
    p.raster(HAAR, x - 7, y + 4, 2, 5);
    p.raster(HAAR, x + 5, y + 4, 2, 5);
  },
  // Dick, Glatze, Vollbart, weißer Trainingsanzug
  dick(p, x, y, { schaut, spricht, geste, blinzelt }) {
    const weiss = "#f2f3f8", grau = "#c2c7d4", streif = "#23232c";
    for (const bx of [x - 12, x + 2]) {
      p.rect(weiss, bx, y + 46, 10, 24);
      p.rect(grau, bx + (bx < x ? 8 : 0), y + 48, 2, 22);
      p.rect(streif, bx + (bx < x ? 1 : 8), y + 48, 1, 22);
      p.rect("#c0392b", bx - (bx < x ? 1 : 0), y + 70, 11, 4);
      p.rect("#fffaf2", bx - (bx < x ? 1 : 0), y + 73, 11, 1);
    }
    p.rect(HAUT_DUNKEL, x - 5, y + 18, 10, 5);
    for (let j = 0; j < 29; j++) { // Schultern, dann der Bauch
      const halb = Math.round(12 + 7 * Math.sin((Math.min(j, 27) / 27) * Math.PI * 0.72));
      p.rect(weiss, x - halb, y + 21 + j, halb * 2, 1);
      p.rect(grau, x - halb, y + 21 + j, 2, 1);
      p.rect(grau, x + halb - 2, y + 21 + j, 2, 1);
    }
    p.rect(grau, x - 12, y + 48, 24, 2);
    p.rect(streif, x, y + 23, 1, 26);
    p.bild(["x.......x", ".xx...xx.", "...xxx..."], { x: "#d8b04a" }, x - 4, y + 22); // Goldkette
    arme(p, x, y, 14, 5, schaut, geste, (ax, ay, gebeugt) => {
      const h = gebeugt ? 11 : 17;
      p.rect(weiss, ax, ay, 6, h);
      p.rect(streif, ax + 2, ay, 1, h);
      p.rect(streif, ax + 4, ay, 1, h);
    });
    gastKopf(p, x, y, schaut, spricht, blinzelt, HAUT);
    p.rect("#f6d0ac", x - 4, y + 1, 5, 2); // die Glatze glänzt
    // Vollbart
    p.rect(HAAR, x - 8, y + 10, 2, 5);
    p.rect(HAAR, x + 6, y + 10, 2, 5);
    p.rect(HAAR, x - 7, y + 13, 14, 6);
    p.rect(HAAR, x - 5, y + 19, 10, 3);
    p.rect("#322a36", x - 4, y + 18, 8, 1);
    if (spricht) p.rect("#6a2a2a", x - 2, y + 15, 5, 3), p.rect("#fffaf2", x - 2, y + 15, 5, 1);
    else p.rect("#a05546", x - 2, y + 15, 5, 1);
  },
};

// Der Arm auf der Seite des Gesprächspartners redet mit, der andere hängt
function arme(p, x, y, halb, dicke, schaut, geste, aermel) {
  for (const seite of [-1, 1]) {
    const ax = seite < 0 ? x - halb - dicke : x + halb;
    const gebeugt = geste !== null && seite === schaut;
    if (gebeugt) {
      const hx = x + seite * (halb + 9), hy = y + (geste ? 25 : 30);
      p.linie(HAUT, ax + dicke / 2, y + 33, hx, hy, 4);
      p.rect(HAUT, hx - 2, hy - 4, 5, 5);
    } else p.rect(HAUT, ax, y + 24, dicke, 22);
    aermel(seite < 0 ? ax - (dicke > 3 ? 1 : 2) : ax, y + 22, gebeugt);
  }
}

const gastBilder = new Map();

/** Stammgast mit den Füßen bei x, y; schaut = 1 nach rechts, -1 nach links; geste 0/1 = Handbewegung. */
export function zeichneGast(ctx, wer, x, y, zustand) {
  const schluessel = wer + JSON.stringify(zustand);
  if (!gastBilder.has(schluessel)) {
    const bild = leinwand(FIGUR_BREITE, FIGUR_HOEHE), c = bild.getContext("2d");
    GAESTE[wer](stift(c), FUSS_X, FUSS_Y - 74, zustand);
    umrande(c);
    gastBilder.set(schluessel, bild);
  }
  ctx.fillStyle = "rgba(30, 16, 24, 0.35)";
  ctx.fillRect(x - 15, y, 31, 2);
  ctx.drawImage(gastBilder.get(schluessel), x - FUSS_X, y - FUSS_Y);
}
