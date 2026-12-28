// Margits Wohnung: links das Wohnzimmer, rechts die Küche mit dem kaputten Mixer. Und Margit selbst.
import { FIGUR_BREITE, FIGUR_HOEHE, FUSS_X, FUSS_Y, umrande } from "./figur.js";
import { leinwand, stift } from "./pixel.js";

const BREITE = 960, HOEHE = 160;
const ECKE = 540; // hier trennt eine Wand mit Durchgang Wohnzimmer und Küche

/* ---------- Margit ---------- */

// Lange blonde Haare mit Stirnfransen, schwarzes Wickeloberteil, Paillettenrock, schwarze Strümpfe
const KOPF = [
  "......hhhhhhh.....",
  "....hhhllllhhhh...",
  "...hhlllhhhhllhh..",
  "..hhllhhhlhhhhlhh.",
  "..hllhhhlhhhlhhhh.",
  "..hlhhlhhhhlhhhhh.",
  "..hhhlhhlhhhhlhhh.",
  "..hhdhhlhhdhhhdhh.",
  "..hhshdhhdhsdhshh.",
  "..hhWWWdssWWWsshd.",
  "..hhebesssebeSshd.",
  "..hhebesssebeSshd.",
  "..hhssssssssssshd.",
  "..hhrsssnnsssrShd.",
  "..hhsSsssssssSShd.",
  "..hhssLwwwwLsSshd.",
  "..hhhssLLLLssShhd.",
  "..hhhSssssssSShd..",
  "..hhhhSssssSShhd..",
];
const FARBEN = {
  h: "#dda95c", l: "#f6d696", d: "#a87436", s: "#f3c4a2", S: "#d3967a", r: "#eda28c",
  W: "#6b4630", e: "#fff8f0", b: "#4f7394", n: "#dd9c80", L: "#c4565c", w: "#fffdf8",
};
const SCHWARZ = "#24232f", FALTE = "#3d3b4d", TIEF = "#15141d", HAUT = FARBEN.s, HAUT_DUNKEL = FARBEN.S;

function pailletten(p, x, y, b, h, glanz) {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < b; i++) {
      const z = Math.floor(Math.abs(Math.sin(i * 12.9898 + j * 78.233) * 43758.5453)) % 12;
      if (z === glanz * 3) p.rect("#e8e6f4", x + i, y + j);
      else if (z === 5 || z === 8) p.rect("#6e6c86", x + i, y + j);
    }
  }
}

function zeichneMargit(p, { gehbild, spricht, blinzelt, arm, glanz, schluck, schaut, kuesst }) {
  const takt = gehbild === null ? 0 : Math.sin((gehbild / 8) * Math.PI * 2);
  const x = FUSS_X, huefte = FUSS_Y - 29, oben = huefte - 18;
  for (const seite of [-1, 1]) { // schwarze Strümpfe
    const bx = seite < 0 ? x - 6 : x + 1, fuss = FUSS_Y - Math.round(Math.max(0, takt * seite) * 4);
    p.rect(SCHWARZ, bx, huefte + 10, 5, fuss - huefte - 11);
    p.rect(FALTE, bx + (seite < 0 ? 1 : 3), huefte + 13, 1, 9);
    p.rect(TIEF, seite < 0 ? bx - 2 : bx, fuss - 2, 7, 3);
  }
  for (let j = 0; j < 15; j++) { // Rock
    const halb = j < 3 ? 7 : j < 12 ? 8 : 7;
    p.rect(TIEF, x - halb, huefte - 1 + j, halb * 2, 1);
  }
  pailletten(p, x - 7, huefte + 1, 14, 12, glanz);

  const haengt = (seite) => {
    const ax = seite < 0 ? x - 11 : x + 7, kuerzer = Math.round(Math.max(0, -takt * seite) * 3);
    p.rect(HAUT, ax + (seite < 0 ? 0 : 1), oben + 11, 3, 13 - kuerzer);
    p.rect(HAUT_DUNKEL, ax + (seite < 0 ? 2 : 1), oben + 12, 1, 9 - kuerzer);
    p.rect(HAUT, ax, oben + 22 - kuerzer, 4, 4);
    p.rect(SCHWARZ, ax, oben + 2, 4, 10);
    p.rect(FALTE, ax + (seite < 0 ? 0 : 3), oben + 3, 1, 8);
  };
  haengt(-1);
  if (arm === "haengt") haengt(1);

  // Tailliertes Oberteil, übereinandergewickelt
  for (let j = 0; j < 18; j++) {
    const halb = j < 2 ? 8 : j < 8 ? 7 : j < 14 ? 6 : 7;
    p.rect(SCHWARZ, x - halb, oben + j, halb * 2, 1);
  }
  p.rect(HAUT_DUNKEL, x - 3, oben - 4, 6, 4);
  p.rect(HAUT, x - 3, oben - 3, 5, 4);
  p.rect(HAUT, x - 4, oben, 8, 2);
  p.vieleck(TIEF, [[x - 5, oben + 2], [x + 5, oben + 2], [x, oben + 9]]); // glitzernder Einsatz
  pailletten(p, x - 3, oben + 2, 6, 3, glanz);
  p.linie(FALTE, x + 5, oben + 2, x - 4, oben + 12);
  p.linie(FALTE, x - 5, oben + 2, x - 1, oben + 7);
  p.rect(FALTE, x - 6, oben + 15, 12, 1);

  // Haare fallen links über die Schulter, rechts nach hinten
  p.bild(["hlhh", "hlhh", "hlhh", "hhlh", "hhlh", "dhlh", "dhh.", ".dh.", ".d.."], FARBEN, x - 8, oben - 1);
  p.bild(["hd", "hd", "hd", "d."], FARBEN, x + 6, oben - 1);
  const kx = x - 9, ky = oben - 21;
  p.bild(KOPF, FARBEN, kx, ky);
  if (blinzelt) for (const dx of [4, 10]) p.rect(HAUT, kx + dx, ky + 9, 3, 3), p.rect(FARBEN.W, kx + dx, ky + 11, 3, 1);
  else if (schaut) for (const dx of [4, 10]) p.rect(FARBEN.e, kx + dx, ky + 10, 3, 2), p.rect(FARBEN.b, kx + dx + 1 + schaut, ky + 10, 1, 2);
  if (kuesst) { // Spitzmund
    p.rect(HAUT, kx + 5, ky + 15, 8, 2);
    p.rect(FARBEN.L, kx + 6, ky + 15, 3, 3);
  }
  if (spricht) p.rect("#8a2f38", kx + 7, ky + 15, 4, 3), p.rect(FARBEN.w, kx + 7, ky + 15, 4, 1);

  const aermel = (ax, ay) => { p.linie(SCHWARZ, x + 8, oben + 4, ax, ay, 4); };
  if (arm === "winkt0" || arm === "winkt1") {
    const d = arm === "winkt1" ? 2 : 0;
    p.linie(HAUT, x + 13, oben + 8, x + 14 + d, oben - 2, 3);
    p.rect(HAUT, x + 12 + d, oben - 8, 5, 6);
    aermel(x + 13, oben + 9);
  } else if (arm === "huefte") {
    p.linie(HAUT, x + 14, oben + 10, x + 7, oben + 17, 3);
    aermel(x + 14, oben + 9);
  } else if (arm === "trinkt" || arm === "glas") {
    const gy = arm === "trinkt" ? oben - 2 : oben + 5;
    p.linie(HAUT, x + 13, oben + 9, x + 5, gy + 5, 3);
    aermel(x + 13, oben + 9);
    glas(p, x - 1, gy - 3, 7 - schluck * 2);
    p.rect(HAUT, x + 3, gy + 2, 4, 4);
  }
}

// Hohes Glas mit rosa-gelbem Shake
export function glas(p, x, y, voll = 7) {
  p.rect("#1b1524", x - 1, y - 1, 7, 12);
  p.rect("#d8ecf4", x, y, 5, 10);
  if (voll > 0) p.rect("#f4d59a", x, y + 9 - voll, 5, voll), p.rect("#fff2d0", x, y + 9 - voll, 5, 1);
  p.rect("#ffffff", x, y, 1, 9);
}

const bilder = new Map();
export function margitBild(zustand) {
  const z = { gehbild: null, spricht: false, blinzelt: false, arm: "haengt", glanz: 0, schluck: 0, schaut: 0, kuesst: false, ...zustand };
  const schluessel = JSON.stringify(z);
  if (!bilder.has(schluessel)) {
    const bild = leinwand(FIGUR_BREITE, FIGUR_HOEHE), c = bild.getContext("2d");
    zeichneMargit(stift(c), z);
    umrande(c);
    bilder.set(schluessel, bild);
  }
  return bilder.get(schluessel);
}

/* ---------- Dinge ---------- */

const STAND = 134; // Bodenhöhe, auf der Margit steht
export const WOHNZIMMER_PLATZ = 178, KUECHEN_PLATZ = 742;
const GEHTEMPO = 74;

// Wo Margit gerade steht oder geht
function margitX(s, zeit) {
  if (!s.margitGang) return WOHNZIMMER_PLATZ;
  const { von, bis, seit } = s.margitGang, weg = Math.max(0, zeit - seit) / 1000 * GEHTEMPO;
  return Math.abs(bis - von) <= weg ? bis : von + Math.sign(bis - von) * weg;
}
export function schickeMargit(s, bis) {
  const jetzt = performance.now();
  const von = margitX(s, jetzt);
  s.margitGang = { von, bis, seit: jetzt };
  return (Math.abs(bis - von) / GEHTEMPO) * 1000; // so lange ist sie unterwegs
}
export const stelleMargit = (s, wo) => { s.margitGang = { von: wo, bis: wo, seit: 0 }; };
let steht = WOHNZIMMER_PLATZ; // fürs Antippen und für die Sprechblase, je Bild aktualisiert

const MIXER = { x: 690, y: 86 };
const hinten = (x, name, flaeche, mehr = {}) => ({ name, flaeche, ziel: [x, 132], blick: "hinten", ...mehr });

const DINGE = {
  margit: { name: "Margit", flaeche: () => [steht - 12, STAND - 70, 25, 70], ziel: () => [steht - 34, 136], blick: "rechts" },
  milch: hinten(596, "Milch", [577, 58, 12, 20], { sichtbar: (s) => s.margitKuehlAuf && !s.milchGenommen }),
  margitKuehl: hinten(596, "Kühlschrank", [566, 34, 46, 90]),
  banane: hinten(642, "Banane", [634, 70, 18, 9], { sichtbar: (s) => !s.bananeGenommen }),
  obst: hinten(642, "Obstschüssel", [626, 72, 34, 15]),
  mixer: hinten(668, "Mixer", [680, 54, 21, 33]),
  pulver: hinten(872, "Eiweißpulver", [876, 64, 20, 23], { sichtbar: (s) => !s.pulverGenommen }),
  abwasch: hinten(770, "Abwasch", [738, 68, 52, 20]),
  herd: hinten(824, "Herd", [804, 80, 42, 44]),
  dunstabzug: hinten(824, "Dunstabzug", [804, 14, 42, 42]),
  kraeuter: hinten(770, "Kräuter", [738, 44, 52, 18]),
  kuechenfenster: hinten(770, "Küchenfenster", [728, 12, 70, 50]),
  oberkasten: hinten(662, "Küchenkasten", [620, 14, 92, 34]),
  kalender: hinten(890, "Trainingsplan", [874, 18, 36, 34]),
  kuechenzeile: hinten(712, "Küchenzeile", [616, 86, 304, 38]),
  wohnungstuer: hinten(40, "Wohnungstür", [16, 34, 46, 91]),
  garderobe: hinten(88, "Garderobe", [70, 36, 38, 88]),
  balkon: hinten(150, "Balkontür", [120, 16, 78, 108]),
  sofa: hinten(270, "Sofa", [214, 78, 120, 46]),
  panorama: hinten(270, "Bild", [236, 18, 74, 44]),
  stehlampe: hinten(352, "Stehlampe", [340, 36, 24, 88]),
  regal: hinten(404, "Bücherregal", [374, 30, 60, 94]),
  wanduhr: hinten(486, "Wanduhr", [472, 20, 28, 28]),
  hanteln: { name: "Hanteln", flaeche: [448, 106, 36, 18], ziel: [434, 134], blick: "rechts" },
  yogamatte: hinten(508, "Yogamatte", [494, 76, 18, 48]),
};

/* ---------- Bild ---------- */

const zufall = (i) => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

function waende(p) {
  p.rect("#ecd8b8", 0, 0, ECKE, 126);
  for (let x = 4; x < ECKE; x += 12) p.rect("#f2e2c8", x, 8, 1, 110);
  p.raster("#d8bf98", 0, 8, ECKE, 4);
  p.rect("#fbf3e2", 0, 0, ECKE, 6);
  p.rect("#cdb48e", 0, 6, ECKE, 2);
  p.rect("#fbf3e2", 0, 118, ECKE, 7);
  p.rect("#cdb48e", 0, 125, ECKE, 1);
  p.rect("#c89a62", 0, 126, ECKE + 20, 34); // Parkett
  for (const [i, y] of [126, 131, 138, 147].entries()) {
    p.rect("#a97c48", 0, y, ECKE + 20, 1);
    for (let x = i * 19; x < ECKE; x += 58) p.rect("#a97c48", x, y, 1, [5, 7, 9, 13][i]), p.rect("#d8ad76", x + 3, y + 2, 30, 1);
  }

  p.rect("#b8ccd0", ECKE, 0, BREITE - ECKE, 126); // Küche
  p.rect("#f4f6f4", ECKE, 0, BREITE - ECKE, 6);
  p.rect("#93a9ae", ECKE, 6, BREITE - ECKE, 2);
  p.rect("#f0f4f2", 612, 50, 310, 36); // Fliesenspiegel
  for (let y = 50; y < 86; y += 9) {
    p.rect("#c6d2d0", 612, y, 310, 1);
    for (let x = 612 + (y % 2) * 7; x < 922; x += 14) p.rect("#c6d2d0", x, y, 1, 9);
  }
  p.rect("#f4f6f4", ECKE, 118, BREITE - ECKE, 7);
  p.rect("#93a9ae", ECKE, 125, BREITE - ECKE, 1);
  // Helle Bodenfliesen mit grauen Fugen
  p.vieleck("#e8e0d0", [[ECKE + 8, 126], [BREITE, 126], [BREITE, 160], [ECKE - 10, 160]]);
  for (let x = ECKE + 28; x < BREITE; x += 20) p.linie("#b9ae9c", x, 126, x + (x - 640) * 0.2, 160);
  for (const y of [133, 144]) p.rect("#b9ae9c", ECKE + 5, y, BREITE, 1);
  p.linie("#8a6a42", ECKE + 8, 126, ECKE - 10, 160, 2);

  // Trennwand, von der Stirnseite gesehen
  p.rect("#fbf3e2", ECKE - 4, 0, 16, 128);
  p.rect("#cdb48e", ECKE - 4, 0, 1, 128);
  p.rect("#d9ccb4", ECKE + 7, 0, 5, 128);
  p.raster("rgba(70, 90, 96, 0.35)", ECKE + 12, 8, 6, 118);
}

function wohnzimmer(p, s) {
  // Wohnungstür
  p.rect("#cdb48e", 14, 30, 50, 96);
  p.rect("#fffaf0", 16, 32, 46, 94);
  p.rect("#e2d6c0", 19, 35, 40, 91);
  p.rect("#f6eee0", 20, 36, 38, 90);
  for (const y of [42, 84]) p.rect("#d6c8ae", 25, y, 28, 34), p.rect("#fbf5ea", 26, y + 1, 27, 33);
  p.rect("#8a8f9c", 51, 78, 6, 2);
  p.rect("#5c606c", 55, 76, 2, 9);
  p.rect("#5c606c", 38, 54, 2, 2);
  // Garderobe
  p.rect("#8a5a34", 70, 38, 38, 4);
  p.rect("#a8723f", 70, 38, 38, 1);
  for (const x of [76, 88, 101]) p.rect("#4a4a55", x, 42, 2, 4);
  p.vieleck("#c0506a", [[72, 46], [82, 46], [86, 84], [69, 84]]); // Jacke
  p.rect("#96384f", 77, 48, 1, 36);
  p.vieleck("#3f6a8a", [[86, 46], [92, 46], [93, 62], [85, 62]]); // Tasche
  p.rect("#2c4e68", 85, 54, 9, 14);
  p.linie("#e8c25a", 102, 46, 100, 76, 3); // Schal
  p.rect("#a8723f", 70, 110, 38, 3);
  for (const [x, f] of [[72, "#e8e8f0"], [83, "#d0506a"], [94, "#2c2c36"]]) p.rect(f, x, 118, 9, 5), p.rect("#fffaf2", x, 123, 9, 1);
  // Balkontür mit Aussicht
  p.rect("#cdb48e", 116, 12, 86, 114);
  p.rect("#fffaf0", 118, 14, 82, 112);
  const himmel = ["#6db4e4", "#8cc6ec", "#aad8f2", "#cce8f6"];
  himmel.forEach((f, i) => { p.rect(f, 123, 19 + i * 13, 72, 13); if (i) p.raster(himmel[i - 1], 123, 19 + i * 13, 72, 2); });
  p.rect("#ffffff", 132, 28, 18, 3); p.rect("#ffffff", 136, 25, 9, 3); p.rect("#ffffff", 170, 40, 14, 2);
  for (let x = 123; x < 195; x++) {
    p.rect("#7fae8a", x, 66 - Math.round(Math.sin(x / 13) * 4), 1, 20);
    p.rect("#5c9a58", x, 74 - Math.round(Math.sin(x / 8 + 2) * 2), 1, 14);
  }
  for (const [x, b, h] of [[128, 9, 9], [142, 7, 7], [166, 11, 10], [182, 8, 7]]) {
    p.rect("#f4e8d0", x, 86 - h, b, h);
    p.vieleck("#b8523c", [[x - 1, 86 - h], [x + b / 2, 81 - h], [x + b + 1, 86 - h]]);
  }
  p.rect("#d8d2c4", 123, 86, 72, 36); // Balkon
  p.rect("#6a7280", 123, 84, 72, 2);
  for (let x = 125; x < 195; x += 6) p.rect("#6a7280", x, 86, 1, 30);
  for (const x of [130, 142, 176]) { p.rect("#b8623c", x, 106, 9, 9); p.ellipse("#4a9a4a", x + 4, 103, 5, 3); p.rect("#e84a6a", x + 1, 101, 2, 2); p.rect("#ffd84a", x + 6, 102, 2, 2); }
  p.rect("#fffaf0", 156, 14, 6, 112);
  p.rect("#cdb48e", 159, 14, 1, 112);
  p.rect("#8a8f9c", 153, 72, 3, 8);
  p.vieleck("#f6e6e0", [[118, 12], [130, 12], [122, 122], [114, 122]]); // Vorhänge
  p.vieleck("#f6e6e0", [[188, 12], [202, 12], [206, 122], [196, 122]]);
  p.linie("#dcc0b6", 124, 14, 118, 120); p.linie("#dcc0b6", 195, 14, 201, 120);
  p.rect("#8a5a34", 110, 10, 100, 2);
  // Bergbild über dem Sofa
  p.rect("#4a3426", 236, 18, 74, 44);
  p.rect("#f8f2e6", 238, 20, 70, 40);
  p.rect("#f2b48c", 242, 24, 62, 32);
  p.rect("#f8d0a0", 242, 36, 62, 20);
  p.ellipse("#fff2c8", 290, 32, 4, 4);
  p.vieleck("#7a86b0", [[242, 56], [256, 34], [268, 50], [280, 30], [304, 56]]);
  p.vieleck("#ffffff", [[252, 40], [256, 34], [260, 40]]);
  p.vieleck("#ffffff", [[275, 38], [280, 30], [286, 38]]);
  p.vieleck("#3f5a4c", [[242, 56], [250, 50], [276, 54], [304, 47], [304, 57], [242, 57]]);
  // Sofa
  p.rect("rgba(60, 36, 20, 0.35)", 212, 124, 124, 4);
  p.rect("#4a3426", 220, 120, 4, 6); p.rect("#4a3426", 324, 120, 4, 6);
  p.rect("#7d9a92", 220, 78, 108, 30);
  p.rect("#94b0a8", 220, 78, 108, 3);
  p.rect("#668078", 273, 80, 1, 26);
  p.rect("#8aa79f", 222, 102, 104, 12);
  p.rect("#a4beb6", 222, 102, 104, 2);
  p.rect("#668078", 273, 102, 1, 12);
  p.rect("#6f8c84", 222, 114, 104, 7);
  for (const x of [213, 325]) p.rect("#86a29a", x, 92, 11, 30), p.rect("#a4beb6", x, 92, 11, 3), p.rect("#668078", x, 119, 11, 3);
  p.vieleck("#e2a04a", [[228, 86], [244, 84], [247, 102], [230, 103]]); // Polster
  p.vieleck("#c0506a", [[302, 85], [319, 87], [317, 103], [300, 102]]);
  p.linie("#f2c47a", 230, 88, 243, 86); p.linie("#dc7a90", 304, 87, 317, 89);
  // Stehlampe
  p.rect("#4a4a55", 351, 54, 2, 68);
  p.rect("#4a4a55", 344, 121, 16, 3);
  p.vieleck("#ffe2a0", [[345, 36], [359, 36], [365, 56], [339, 56]]);
  p.rect("#fff4d0", 348, 40, 5, 14);
  p.rect("#d8a850", 339, 55, 26, 1);
  // Bücherregal
  p.rect("#5f3a22", 374, 30, 60, 95);
  p.rect("#a8723f", 374, 30, 60, 2);
  for (const [n, y] of [34, 57, 80, 103].entries()) {
    p.rect("#3e2517", 377, y, 54, 19);
    p.rect("#8d5a34", 377, y + 19, 54, 3);
    for (let x = 379, i = n * 20; x < (n % 2 ? 412 : 428); i++) {
      const b = 3 + Math.floor(zufall(i) * 3), h = 12 + Math.floor(zufall(i + 90) * 6);
      p.rect(["#c0392b", "#2f6fa8", "#e8c25a", "#4a9a6a", "#e8e0d0", "#8a5aa0"][Math.floor(zufall(i + 40) * 6)], x, y + 19 - h, b, h);
      p.rect("rgba(255, 255, 255, 0.45)", x + 1, y + 21 - h, 1, 2);
      x += b;
    }
  }
  p.rect("#ffd84a", 417, 63, 9, 6); p.rect("#ffd84a", 420, 69, 3, 4); p.rect("#ffd84a", 418, 73, 7, 3); // Pokal
  p.rect("#fff2b0", 418, 64, 2, 4);
  p.rect("#d8d2c4", 416, 114, 11, 8); // Pflanze im Fach
  for (const [dx, dy] of [[-4, -8], [0, -10], [4, -8], [6, -3], [-6, -3]]) p.linie("#5faa58", 421, 114, 421 + dx, 114 + dy, 2);
  // Hanteln und Yogamatte
  if (!s.hantelnInDerHand) for (const [x, y] of [[450, 118], [462, 111]]) {
    p.rect("#9aa0ae", x + 4, y + 1, 12, 2);
    for (const dx of [0, 15]) p.rect("#d0506a", x + dx, y - 2, 5, 8), p.rect("#f08aa0", x + dx, y - 2, 5, 1);
  }
  p.rect("#7a5ab0", 496, 78, 14, 46);
  p.rect("#a48ad8", 498, 78, 3, 46);
  p.ellipse("#5a3f8a", 503, 78, 6, 2);
  p.rect("#fffaf2", 496, 90, 14, 2); p.rect("#fffaf2", 496, 110, 14, 2);
  // Runder Teppich
  p.ellipse("#8a4a5a", 276, 145, 66, 10);
  p.ellipse("#d88a78", 276, 145, 62, 8);
  p.ellipse("#f2d8b8", 276, 145, 46, 6);
  p.ellipse("#d88a78", 276, 145, 40, 4);
}

function kueche(p, s) {
  // Kühlschrank
  p.rect("rgba(40, 50, 56, 0.3)", 564, 123, 50, 3);
  p.rect("#8a98a4", 566, 32, 46, 92);
  if (s.margitKuehlAuf) {
    p.rect("#f8fcff", 569, 35, 40, 86);
    p.rect("#dce8f0", 569, 35, 3, 86);
    for (const y of [56, 78, 100]) p.rect("#a8bccc", 569, y, 40, 2);
    p.rect("#5faa48", 576, 48, 10, 8); p.rect("#e8402c", 590, 50, 6, 6); p.rect("#f2a92e", 598, 50, 6, 6);
    p.rect("#f2d84a", 594, 70, 12, 8); p.rect("#c89a2a", 596, 72, 2, 2);
    p.rect("#7a4a9a", 576, 90, 7, 10); p.rect("#e8e0d0", 588, 92, 14, 8);
    p.rect("#5faa48", 574, 108, 30, 12); p.raster("#3f8a38", 574, 108, 30, 12);
    if (!s.milchGenommen) milch(p, 578, 59);
    p.vieleck("#c2ccd6", [[612, 32], [622, 28], [622, 126], [612, 124]]);
  } else {
    p.rect("#e4eaf0", 567, 33, 44, 26); p.rect("#e4eaf0", 567, 61, 44, 62);
    p.rect("#ffffff", 568, 34, 2, 24); p.rect("#ffffff", 568, 62, 2, 60);
    p.rect("#6a7684", 605, 44, 2, 12); p.rect("#6a7684", 605, 64, 2, 20);
    p.rect("#ffe08a", 576, 66, 12, 12); p.rect("#c0506a", 581, 65, 2, 2); // Zettel und Magnete
    for (const y of [69, 72, 75]) p.rect("#a88a3a", 578, y, 8, 1);
    p.rect("#5faa48", 592, 74, 4, 4); p.rect("#2f6fd6", 575, 42, 4, 4);
  }
  // Kästen oben und Fenster
  for (const x of [620, 651, 682]) {
    p.rect("#7a9aa0", x, 14, 30, 34);
    p.rect("#fbfcfa", x + 1, 15, 28, 32);
    p.rect("#d8e0de", x + 4, 18, 22, 26); p.rect("#f4f7f5", x + 5, 19, 21, 25);
    p.rect("#8a8f9c", x + 23, 36, 2, 8);
  }
  p.rect("#fffaf0", 728, 12, 70, 50);
  ["#6db4e4", "#8cc6ec", "#aad8f2"].forEach((f, i) => p.rect(f, 732, 16 + i * 14, 62, 14));
  for (let x = 732; x < 794; x++) p.rect("#5c9a58", x, 50 - Math.round(Math.sin(x / 9) * 3), 1, 10);
  p.rect("#ffffff", 742, 24, 15, 3); p.rect("#ffffff", 746, 21, 7, 3);
  p.rect("#fffaf0", 761, 12, 4, 48);
  p.rect("#e2d6c0", 726, 60, 74, 4);
  for (const [x, f] of [[740, "#4a9a4a"], [758, "#7aba4a"], [776, "#3f8a5a"]]) {
    p.rect("#c8683c", x, 53, 10, 7); p.rect("#e08a58", x, 53, 10, 1);
    for (let i = 0; i < 7; i++) p.rect(f, x - 1 + zufall(i + x) * 11, 46 + zufall(i + x + 9) * 6, 3, 3);
  }
  // Dunstabzug
  p.rect("#aab6c0", 818, 8, 14, 30);
  p.rect("#c8d2da", 818, 8, 4, 30);
  p.vieleck("#9aa6b2", [[816, 38], [834, 38], [846, 52], [804, 52]]);
  p.rect("#d8e0e8", 804, 52, 42, 4);
  // Trainingsplan
  p.rect("#4a5a62", 874, 18, 36, 34); p.rect("#fffef8", 875, 19, 34, 32);
  p.rect("#c0506a", 875, 19, 34, 6);
  for (let i = 0; i < 12; i++) p.rect(i < 8 ? "#5faa48" : "#d8d2c4", 878 + (i % 4) * 8, 29 + Math.floor(i / 4) * 7, 5, 4);
  // Küchenzeile
  p.rect("#5c4434", 616, 122, 304, 4);
  p.rect("#fbfcfa", 616, 90, 304, 32);
  for (let x = 616; x < 920; x += 38) {
    p.rect("#a8b8b8", x, 90, 1, 32); p.rect("#e2e9e6", x + 4, 94, 31, 25); p.rect("#f6f9f7", x + 5, 95, 30, 24);
    p.rect("#8a8f9c", x + 14, 97, 11, 2);
  }
  p.rect("#a8723f", 614, 86, 308, 5); p.rect("#c89458", 614, 86, 308, 1); p.rect("#7a4e28", 614, 90, 308, 1);
  // Herd
  p.rect("#2c3038", 805, 85, 40, 3);
  p.rect("#c8d2da", 805, 91, 40, 31); p.rect("#2c3038", 809, 100, 32, 18); p.rect("#4a5260", 811, 102, 10, 2);
  for (const x of [810, 818, 828, 836]) p.rect("#4a4a55", x, 94, 3, 3);
  p.rect("#c0392b", 812, 73, 22, 12); p.rect("#e2604a", 812, 73, 22, 2); p.rect("#8a2418", 808, 76, 4, 2); p.rect("#8a2418", 834, 76, 4, 2); // Topf
  p.rect("#8a2418", 811, 71, 24, 2); p.rect("#2c2c36", 821, 69, 4, 2);
  // Abwasch
  p.rect("#8a98a4", 742, 85, 46, 3); p.rect("#c8d2da", 744, 86, 42, 1);
  p.linie("#aab6c0", 764, 85, 764, 72, 2); p.linie("#aab6c0", 764, 72, 772, 72, 2); p.rect("#aab6c0", 772, 72, 2, 4);
  p.rect("#4ab86a", 780, 78, 4, 7); p.rect("#fffaf2", 781, 76, 2, 2);
  // Obstschüssel
  p.ellipse("#d8402c", 638, 78, 4, 4); p.ellipse("#7aba3a", 650, 78, 4, 4); p.ellipse("#f2922e", 645, 76, 3, 3);
  if (!s.bananeGenommen) banane(p, 635, 71);
  p.vieleck("#3f7fa8", [[626, 78], [660, 78], [653, 87], [633, 87]]); p.rect("#7fb8d8", 626, 78, 34, 1);
  if (!s.pulverGenommen) pulver(p, 878, 66);
}

function banane(p, x, y) {
  p.linie("#f8d83a", x, y + 1, x + 6, y + 4, 3); p.linie("#f8d83a", x + 6, y + 4, x + 14, y + 1, 3);
  p.linie("#c89a1a", x + 1, y + 4, x + 7, y + 6); p.rect("#5c4418", x + 15, y - 1, 2, 2);
}
function milch(p, x, y) {
  p.rect("#5a6a88", x - 1, y + 4, 11, 15); p.rect("#5a6a88", x + 2, y - 1, 5, 6);
  p.rect("#fbfdff", x, y + 5, 9, 13); p.vieleck("#dce8f4", [[x, y + 5], [x + 4.5, y], [x + 9, y + 5]]);
  p.rect("#2f6fd6", x, y + 9, 9, 5); p.rect("#ffffff", x + 2, y + 11, 5, 1);
}
function pulver(p, x, y) {
  p.rect("#1c1a28", x, y + 3, 16, 17); p.rect("#e8402c", x - 1, y, 18, 4); p.rect("#ff8a70", x - 1, y, 18, 1);
  p.rect("#f2c43a", x, y + 7, 16, 9); p.rect("#4a4a5c", x + 1, y + 4, 1, 15);
  p.wort("PRO", "#1c1a28", x + 2, y + 9);
}

const INHALT = { banane: "#f8e070", milch: "#f8fbff", pulver: "#d8b080" };
function mixer(p, s, zeit) {
  const laeuft = s.mixtSeit !== null, { x, y } = MIXER;
  const w = laeuft ? Math.round(Math.sin(zeit / 22)) : 0, schief = s.mixerGanz ? 0 : 2;
  p.rect("#1b1524", x - 9 + w, y - 10, 18, 10); // Sockel
  p.rect("#d8402c", x - 8 + w, y - 9, 16, 8); p.rect("#f07a60", x - 8 + w, y - 9, 16, 1);
  p.rect("#fffaf2", x - 2 + w, y - 6, 4, 4); p.rect(laeuft ? "#59e08a" : "#4a4a55", x - 1 + w, y - 5, 2, 2);
  const gx = x - 7 + w + schief, gy = y - 31 + (schief ? 1 : 0);
  p.rect("#1b1524", gx - 1, gy, 16, 21);
  p.rect("#cfe6ee", gx, gy + 1, 14, 19);
  const drin = s.shakeFertig || laeuft ? ["#f4d59a", "#f4d59a", "#f4d59a"] : s.imMixer.map((id) => INHALT[id]);
  drin.forEach((f, i) => p.rect(f, gx, gy + 15 - i * 5, 14, 5));
  if (laeuft) for (let i = 0; i < 9; i++) p.rect(i % 2 ? "#fff2d0" : "#d8a860", gx + ((i * 5 + Math.floor(zeit / 30)) % 13), gy + 5 + ((i * 7 + Math.floor(zeit / 45)) % 14), 2, 1);
  p.rect("#ffffff", gx + 2, gy + 2, 1, 15);
  p.rect("#5c6a74", gx + 5, gy + 17, 4, 2); // Messer
  p.rect("#1b1524", gx + 15, gy + 4, 3, 1); p.rect("#1b1524", gx + 17, gy + 4, 1, 10); p.rect("#1b1524", gx + 15, gy + 13, 3, 1);
  p.rect("#2c2c36", gx - 1, gy - 2, 16, 3); p.rect("#2c2c36", gx + 5, gy - 4, 4, 2);
  if (!s.mixerGanz) { // lose Schraube, ab und zu ein Funken
    p.rect("#8a8f9c", x - 14, y - 2, 3, 2); p.rect("#e4e8f0", x - 15, y - 3, 2, 4);
    if (zeit % 2400 < 260) for (const [dx, dy] of [[-10, -12], [-12, -15], [-8, -15], [-13, -11]]) p.rect(dx % 3 ? "#ffe08a" : "#ffffff", x + dx, y + dy, 2, 2);
  }
}

let fertig = null, fertigFuer = "";
function standbild(s) {
  const schluessel = [s.margitKuehlAuf, s.milchGenommen, s.bananeGenommen, s.pulverGenommen, s.hantelnInDerHand].join();
  if (schluessel === fertigFuer) return fertig;
  fertig = leinwand(BREITE, HOEHE);
  const p = stift(fertig.getContext("2d"));
  waende(p);
  wohnzimmer(p, s);
  kueche(p, s);
  fertigFuer = schluessel;
  return fertig;
}

function wanduhr(p) { // zeigt die echte Uhrzeit
  const jetzt = new Date(), m = jetzt.getMinutes() / 60, h = (jetzt.getHours() % 12 + m) / 12;
  p.ellipse("#4a3426", 486, 34, 13, 13);
  p.ellipse("#fffdf6", 486, 34, 11, 11);
  for (let i = 0; i < 12; i++) p.rect("#8a7a68", 486 + Math.sin((i * Math.PI) / 6) * 10, 34 - Math.cos((i * Math.PI) / 6) * 10);
  for (const [t, l, d] of [[h, 5, 2], [m, 8, 1]]) p.linie("#1c1a28", 486, 34, 486 + Math.sin(t * Math.PI * 2) * l, 34 - Math.cos(t * Math.PI * 2) * l, d);
  p.linie("#c0392b", 486, 34, 486 + Math.sin((jetzt.getSeconds() * Math.PI) / 30) * 8, 34 - Math.cos((jetzt.getSeconds() * Math.PI) / 30) * 8);
}

const TRINKZEIT = 5600;
function zeichne(ctx, s, zeit) {
  const p = stift(ctx);
  ctx.drawImage(standbild(s), 0, 0);
  wanduhr(p);
  mixer(p, s, zeit);
  const vorher = steht;
  steht = Math.round(margitX(s, zeit));
  const geht = s.margitGang && steht !== s.margitGang.bis;
  const spricht = s.redet === "margit";
  if (s.kussSeit !== null) return; // dann steht sie vor ihm, siehe davor()
  let arm = "haengt", schluck = 0;
  if (s.margitTrinktSeit !== null) {
    const t = zeit - s.margitTrinktSeit;
    arm = Math.floor(t / 600) % 2 ? "trinkt" : "glas";
    schluck = Math.min(3, Math.floor((t / TRINKZEIT) * 4));
  } else if (s.margitWinkt) arm = `winkt${Math.floor(zeit / 200) % 2}`;
  else if (!geht && zeit % 9000 < 4200) arm = "huefte";
  ctx.fillStyle = "rgba(30, 16, 24, 0.35)";
  ctx.fillRect(steht - 11, STAND, 23, 2);
  ctx.drawImage(margitBild({
    gehbild: geht ? Math.floor(zeit / 85) % 8 : null,
    spricht: spricht && Math.floor(zeit / 130) % 2 === 0,
    blinzelt: zeit % 3900 < 130,
    schaut: geht ? Math.sign(s.margitGang.bis - vorher) : 0,
    glanz: Math.floor(zeit / 700) % 3,
    arm, schluck,
  }), steht - FUSS_X, STAND - FUSS_Y);
}

const HERZ = [".x.x.", "xxxxx", "xxxxx", ".xxx.", "..x.."];

/** Der Kuss auf die Wange: sie beugt sich zu ihm, Herzen steigen auf. Liegt vor der Hauptfigur. */
function davor(ctx, s, zeit, held) {
  if (s.kussSeit === null) return;
  const t = (zeit - s.kussSeit) / 1000, p = stift(ctx);
  const nah = Math.max(0, Math.min(1, t / 0.5, (KUSSZEIT / 1000 - t) / 0.4)); // hin und wieder zurück
  const x = Math.round(held.x + 34 - nah * 13), y = held.y;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(x, y - Math.round(nah * 3)); // auf Zehenspitzen
  ctx.rotate(-0.1 * nah);
  ctx.drawImage(margitBild({ kuesst: nah > 0.6, blinzelt: nah > 0.6, glanz: Math.floor(zeit / 700) % 3 }), -FUSS_X, -FUSS_Y);
  ctx.restore();
  if (t > 0.5) for (let i = 0; i < 6; i++) {
    const u = t - 0.5 - i * 0.22;
    if (u < 0 || u > 1.5) continue;
    p.bild(HERZ, { x: i % 2 ? "#ff7a94" : "#e8304a" }, Math.round(held.x + 6 + (i % 3) * 9 - 9 + Math.sin(u * 6 + i) * 3), Math.round(held.y - 76 - u * 34));
  }
}
export const KUSSZEIT = 2600;

export const WOHNUNG = {
  breite: BREITE, hoehe: HOEHE,
  boden: { links: 18, rechts: 930, oben: 132, unten: 155 },
  tempo: 74,
  ohneAuto: true, // der Tesla parkt unten vor dem Haus
  dinge: DINGE,
  zeichne,
  davor,
  sprecher: { margit: { get x() { return steht; }, y: STAND - 74 } },
  beschreibung: "Margits Wohnung: links das Wohnzimmer mit Balkontür, Sofa und Bücherregal, rechts die Küche mit Kühlschrank, Obstschüssel, Mixer und Herd",
};
