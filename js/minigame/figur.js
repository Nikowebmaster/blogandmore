// Die Hauptfigur: Nikos Bruder als Pixel-Figur (selbst gezeichnet, kein Foto im Spiel).
import { leinwand, stift } from "./pixel.js";

export const FIGUR_BREITE = 64;
export const FIGUR_HOEHE = 80;
export const FUSS_X = 32; // Punkt zwischen den Füßen innerhalb des Figurenbilds
export const FUSS_Y = 77;
export const GEHBILDER = 8;

const RAND = "#1b1524";
const FARBEN = {
  h: "#7d5a35", H: "#bb925e", d: "#593f27", g: "#a89c8a",
  s: "#eba97b", S: "#c57f55", l: "#fbcb9f", r: "#cf9a72",
  k: "#94683f", e: "#fff6ea", b: "#5f8fae", n: "#dc966f",
  m: "#8a3432", w: "#fffaf2", L: "#b0644e",
  K: "#17171f", B: "#2f6fd6", C: "#7fd4f2",
};

const KOPF_SEITE = [
  "....H..H.HH..H....",
  "....HhHHhHHHHHH...",
  "...hhHhHHhHHHHHH..",
  "..hhhhHhhHhHHHHH..",
  "..dhhhhHhhhHhhKKK.",
  "..dhhKKKKKKKKKBCBK",
  "..dhhhhhhhhhhKBBBK",
  "..dhhhhhhhhhssKKK.",
  "..ddhhhhhhsssslss.",
  "..gdhhggssssslls..",
  "..gghggssssssssl..",
  "..gggssssssskkkk..",
  "..ggsSSsssssSSSs..",
  "..ggSnnSsssSebSs..",
  "...gSnSssssssssnl.",
  "...gsSSsssssssssnn",
  "....ssssssssSssSS.",
  "....srssssssSsss..",
  "....srrssssSssss..",
  "....srrrsssSLLLL..",
  "....SrrrrrsssSS...",
  "....SSrrrrrrrrrr..",
  ".....SSrrrrrrrr...",
  "......SSSrrrrr....",
];
const KOPF_VORNE = [
  "....H..H.HH..H....",
  "...HHhHHhHHhHHH...",
  "..hHHhHHhHHhHHHh..",
  "..hhHHhHHhHHhHhh..",
  "..dhHhhHhhHhhHhd..",
  "..KKKKKKhhKKKKKK..",
  "..KBCCBKKKKBCCBK..",
  "..KBCBBKhhKBCBBK..",
  "..gKKKKssssKKKKg..",
  "..gsssllllllsssg..",
  "..gssllllllllssg..",
  "..gkkkksssskkkkg..",
  ".SSssSSSssSSSssSS.",
  ".nSsebeSssSebesSn.",
  ".nSSsssSllSsssSSn.",
  ".SSrssssllssssrSS.",
  "..srsssSnnSsssrs..",
  "..srsSsSSSSsSsrs..",
  "..rrsSssssssSsrr..",
  "..rrssLLLLLLssrr..",
  "...rrssSSSSssrr...",
  "...rrrrrrrrrrrr...",
  "....rrrrrrrrrr....",
  ".....SrrrrrrS.....",
];
const KOPF_HINTEN = [
  "....H..H.HH..H....",
  "...HHhHHhHHhHHH...",
  "..hHHhHHhHHhHHHh..",
  "..hhHHhHHhHHhHhh..",
  "..dhHhhHhhHhhHhd..",
  "..KKhhhHhhhHhhKK..",
  "..dhhhhhhhhhhhhd..",
  "..dhhhhhHhhhhhhd..",
  "..dhhhhhhhhhhhhd..",
  "..ddhhhhhhhhhhdd..",
  "..ddhhhhhhhhhhdd..",
  "..gddhhhhhhhhddg..",
  ".SSgddhhhhhhddgSS.",
  ".nSggddddddddggSn.",
  ".nSgggddddddgggSn.",
  ".SSggggddddggggSS.",
  "..sggggggggggggs..",
  "..sssggggggggsss..",
  "..ssssssssssssss..",
  "..SssssssssssssS..",
  "...SssssssssssS...",
  "...SSssssssssSS...",
  "....SSSSSSSSSS....",
  ".....SSSSSSSS.....",
];

const WESTE = "#25252e", WESTE_HELL = "#454552", WESTE_NAHT = "#101017";
const HAUT = FARBEN.s, HAUT_DUNKEL = FARBEN.S;
const TASCHE = "#17171d", TASCHE_HELL = "#3b3b48";

// Kleidung: Farben für Arme, Beine und Schuhe plus eigener Oberkörper.
// "kurz" heißt: Hose endet über dem Knie. "aermel" ist ein kurzer Ärmel über nacktem Arm.
const KLEIDUNG = {
  alltag: {
    kurz: true, arm: HAUT, armDunkel: HAUT_DUNKEL, aermel: "#f6f7fa", aermelDunkel: "#c3c9d6",
    bein: "#d9c08e", beinDunkel: "#b0945f", beinHell: "#ecd9ae",
    schuh: "#22222a", sohle: "#d8d8e0",
  },
  hemd: {
    arm: "#f1f4fb", armDunkel: "#bcc8de",
    bein: "#3a3d4c", beinDunkel: "#272936", beinHell: "#565a6e",
    schuh: "#6a3f22", sohle: "#2c1a10",
  },
  bade: {
    kurz: true, schlapfen: true, muster: true, arm: HAUT, armDunkel: HAUT_DUNKEL,
    bein: "#e2553f", beinDunkel: "#a8362a", beinHell: "#ffd37a",
    schuh: "#2f6fd6", sohle: "#1d3f80",
  },
};
let kleid = KLEIDUNG.alltag; // wird vor jedem Zeichnen gesetzt

/** Grünes Quadrat mit weißem G, auch auf dem Rucksack im Zimmer */
export function logoG(p, x, y) {
  p.rect("#2f9a3c", x, y, 5, 7);
  p.wort("G", "#ffffff", x + 1, y + 1);
}

// Taucheruhr am linken Handgelenk: Stahlband, schwarze Lünette, schwarzes Blatt
function uhr(p, x, y, quer = true) {
  const [b, h] = quer ? [6, 4] : [4, 6];
  p.rect("#d3d8e2", x, y, b, h);
  p.rect("#0a0a10", x + (quer ? 1 : 0), y + (quer ? 0 : 1), 4, 4);
  p.rect("#2c3a34", x + (quer ? 2 : 1), y + (quer ? 1 : 2), 2, 2);
  p.rect("#f4fff4", x + (quer ? 2 : 1), y + (quer ? 1 : 2));
}

// Kebabsauce am Gewand, je Bissen kommen drei Kleckse dazu
const ROT = "#c8321e", SAUCE = "#f3dc9a";
const FLECKEN = [
  [ROT, -1, 7, 3, 3], [ROT, 0, 10, 1, 3], [SAUCE, -5, 9, 2, 2],
  [SAUCE, 1, 12, 3, 2], [ROT, 5, 13, 2, 2], [ROT, -4, 14, 2, 1],
  [ROT, -2, 16, 4, 3], [SAUCE, -6, 17, 3, 2], [SAUCE, 3, 18, 2, 3],
];

function kurzarm(p, sx, sy, ex, ey) { // Ärmel bis zur Mitte des Oberarms
  if (!kleid.aermel) return;
  const mx = sx + (ex - sx) * 0.6, my = sy + (ey - sy) * 0.6;
  p.linie(kleid.aermelDunkel, sx, sy + 1, mx, my + 1, 6);
  p.linie(kleid.aermel, sx, sy, mx, my, 6);
}

function rumpfVorne(p, x, y, hinten) {
  if (kleid === KLEIDUNG.alltag) {
    weste(p, x - 9, y, 18, 23);
    if (hinten) return;
    p.rect(kleid.aermel, x - 2, y - 1, 4, 23); // Weste offen, darunter das weiße T-Shirt
    p.rect(kleid.aermelDunkel, x - 2, y + 2, 1, 20);
    p.rect("#8c8c99", x - 3, y + 1, 1, 21); // Reißverschluss
    p.rect("#8c8c99", x + 2, y + 1, 1, 21);
    p.rect(HAUT, x - 2, y - 1, 4, 2);
    p.rect(HAUT, x - 1, y + 1, 2, 1);
    logoG(p, x + 3, y + 4);
  } else if (kleid === KLEIDUNG.hemd) {
    p.rect(kleid.arm, x - 9, y, 18, 23);
    p.rect(kleid.armDunkel, x - 9, y + 4, 1, 17);
    p.rect(kleid.armDunkel, x + 8, y + 4, 1, 17);
    p.rect("#5a3a20", x - 9, y + 21, 18, 2); // Gürtel
    if (hinten) {
      p.rect(kleid.armDunkel, x - 7, y + 4, 14, 1);
      p.rect(kleid.armDunkel, x, y + 5, 1, 16);
      return;
    }
    p.rect("#d8b04a", x - 1, y + 21, 3, 2);
    p.rect(HAUT, x - 2, y - 1, 4, 4); // oberster Knopf offen
    p.rect(HAUT, x - 1, y + 3, 2, 1);
    p.linie("#ffffff", x - 4, y - 1, x - 2, y + 3, 2);
    p.linie("#ffffff", x + 3, y - 1, x + 1, y + 3, 2);
    p.rect(kleid.armDunkel, x, y + 5, 1, 16);
    for (const k of [7, 11, 15, 19]) p.rect("#7f8dac", x, y + k);
    p.rect(kleid.armDunkel, x + 3, y + 7, 4, 1); // Brusttasche
  } else {
    // Breite Schultern, schmale Taille
    for (let j = 0; j < 23; j++) {
      const halb = j < 9 ? 10 : Math.max(7, 10 - Math.ceil((j - 8) / 3));
      p.rect(HAUT, x - halb, y + j, halb * 2, 1);
      p.rect(HAUT_DUNKEL, x - halb, y + j);
      p.rect(HAUT_DUNKEL, x + halb - 1, y + j);
    }
    if (hinten) {
      p.rect(HAUT_DUNKEL, x, y + 3, 1, 17);
      p.linie(HAUT_DUNKEL, x - 6, y + 4, x - 3, y + 9);
      p.linie(HAUT_DUNKEL, x + 6, y + 4, x + 3, y + 9);
    } else {
      p.rect(FARBEN.l, x - 7, y + 3, 5, 2); // Brust
      p.rect(FARBEN.l, x + 2, y + 3, 5, 2);
      p.rect(HAUT_DUNKEL, x - 8, y + 8, 7, 1);
      p.rect(HAUT_DUNKEL, x + 1, y + 8, 7, 1);
      p.rect(HAUT_DUNKEL, x, y + 2, 1, 18);
      for (const j of [12, 16]) p.rect(HAUT_DUNKEL, x - 4, y + j, 8, 1); // Bauchmuskeln
      for (const j of [10, 14, 18]) p.rect(FARBEN.l, x - 3, y + j, 2, 1), p.rect(FARBEN.l, x + 2, y + j, 2, 1);
      p.rect(HAUT_DUNKEL, x - 5, y + 10, 1, 9);
      p.rect(HAUT_DUNKEL, x + 5, y + 10, 1, 9);
    }
    p.rect(kleid.bein, x - 8, y + 20, 16, 4);
    p.rect(kleid.beinHell, x - 8, y + 20, 16, 1);
  }
}

function rumpfSeite(p, x, y) {
  if (kleid === KLEIDUNG.alltag) {
    weste(p, x - 6, y, 13, 23);
    p.rect(WESTE, x - 5, y - 1, 10, 2);
    p.rect(kleid.aermel, x + 5, y, 2, 21);
    p.rect(kleid.aermelDunkel, x + 4, y + 1, 1, 20);
  } else if (kleid === KLEIDUNG.hemd) {
    p.rect(kleid.arm, x - 5, y - 1, 11, 23);
    p.rect(kleid.armDunkel, x - 5, y + 3, 1, 18);
    p.rect("#ffffff", x - 2, y - 2, 7, 2);
    p.rect("#5a3a20", x - 5, y + 21, 11, 2);
  } else {
    p.rect(HAUT, x - 5, y - 1, 11, 10);
    p.rect(HAUT, x - 4, y + 9, 9, 12);
    p.rect(HAUT, x + 6, y + 2, 1, 6);
    p.rect(HAUT_DUNKEL, x + 2, y + 8, 5, 1);
    p.rect(HAUT_DUNKEL, x - 5, y, 1, 9);
    p.rect(HAUT_DUNKEL, x - 4, y + 9, 1, 11);
    for (const j of [12, 16]) p.rect(HAUT_DUNKEL, x + 2, y + j, 3, 1);
    p.rect(kleid.bein, x - 5, y + 20, 11, 4);
    p.rect(kleid.beinHell, x - 5, y + 20, 11, 1);
  }
}

function weste(p, x, y, b, h) {
  p.rect(WESTE, x, y, b, h);
  for (let j = 0; j < h; j += 4) {
    p.rect(WESTE_HELL, x + 1, y + j, b - 2, 1);
    p.rect(WESTE_NAHT, x, y + j + 3, b, 1);
  }
}

function beinSeite(p, hx, hy, winkel, knie, vorne) {
  const kx = hx + Math.sin(winkel) * 12, ky = hy + Math.cos(winkel) * 12;
  const fx = kx + Math.sin(winkel - knie) * 12, fy = ky + Math.cos(winkel - knie) * 12;
  const farbe = vorne ? kleid.bein : kleid.beinDunkel;
  if (kleid.kurz) {
    const haut = vorne ? HAUT : HAUT_DUNKEL;
    p.linie(haut, hx, hy, kx, ky, 6);
    p.linie(haut, kx, ky, fx, fy, 5);
    p.linie(farbe, hx, hy, hx + (kx - hx) * 0.7, hy + (ky - hy) * 0.7, 8);
    if (kleid.schlapfen) {
      p.rect(haut, fx - 2, fy, 9, 3);
      p.rect(kleid.schuh, fx + 1, fy, 4, 2);
      p.rect(kleid.sohle, fx - 3, fy + 3, 11, 2);
    } else schuhSeite(p, fx, fy);
    return;
  }
  p.linie(farbe, hx, hy, kx, ky, 7);
  p.linie(farbe, kx, ky, fx, fy, 5);
  if (vorne) p.linie(kleid.beinHell, hx + 1, hy + 3, kx + 1, ky, 1);
  schuhSeite(p, fx, fy);
}

function schuhSeite(p, fx, fy) {
  p.rect(kleid.schuh, fx - 3, fy, 10, 4);
  p.rect(kleid.schuh, fx - 3, fy - 1, 6, 2);
  p.rect(kleid.sohle, fx - 3, fy + 4, 10, 1);
}

function beinWinkel(phase) {
  return { winkel: Math.sin(phase) * 0.48, knie: Math.max(0, Math.cos(phase)) * 0.85 };
}

function armSeite(p, sx, sy, winkel, beuge, vorne, mitUhr) {
  const ex = sx + Math.sin(winkel) * 9, ey = sy + Math.cos(winkel) * 9;
  const hx = ex + Math.sin(winkel + beuge) * 9, hy = ey + Math.cos(winkel + beuge) * 9;
  const farbe = vorne ? kleid.arm : kleid.armDunkel;
  if (vorne && kleid !== KLEIDUNG.alltag) { // Schatten, sonst verschwimmen Arm und Körper
    p.linie(kleid.armDunkel, sx, sy, ex, ey, 7);
    p.linie(kleid.armDunkel, ex, ey, hx, hy, 6);
  }
  p.linie(farbe, sx, sy, ex, ey, 5);
  p.linie(farbe, ex, ey, hx, hy, 4);
  kurzarm(p, sx, sy, ex, ey);
  p.rect(vorne ? HAUT : HAUT_DUNKEL, hx - 1, hy, 4, 4);
  if (mitUhr) {
    const steil = Math.abs(Math.cos(winkel + beuge)) > 0.6;
    uhr(p, Math.round(hx - (steil ? 2 : 4)), Math.round(hy - (steil ? 3 : 2)), steil);
  }
}

// Arschbombe: Knie an die Brust, Arme fest um die Schienbeine
function zeichneHocke(p, { uhrNah }) {
  const x = FUSS_X - 5, hy = FUSS_Y - 28, oben = hy - 21;
  p.rect(HAUT_DUNKEL, x - 3, oben - 2, 7, 4);
  beinSeite(p, x + 1, hy, 2.15, 2.0, false);
  rumpfSeite(p, x, oben + 1);
  beinSeite(p, x, hy + 1, 2.05, 2.05, true);
  armSeite(p, x, oben + 5, 0.75, 0.75, true, uhrNah);
  kopf(p, KOPF_SEITE, x - 7, oben - 23, true, true, "seite");
}

function zeichneSeite(p, { gehbild, spricht, blinzelt, greift, rucksack, uhrNah, fleck }) {
  const geht = gehbild !== null;
  const phase = geht ? (gehbild / GEHBILDER) * Math.PI * 2 : 0;
  const a = geht ? beinWinkel(phase) : { winkel: 0.1, knie: 0.05 };
  const b = geht ? beinWinkel(phase + Math.PI) : { winkel: -0.1, knie: 0.05 };
  // Hüfte so hoch setzen, dass der tiefere Fuß genau am Boden steht
  const tiefe = (w) => Math.cos(w.winkel) * 12 + Math.cos(w.winkel - w.knie) * 12;
  const hy = Math.round(FUSS_Y - 4 - Math.max(tiefe(a), tiefe(b)));
  const x = FUSS_X, oben = hy - 22;
  const schwung = geht ? Math.sin(phase) * 0.55 : 0.08;

  armSeite(p, x + 1, oben + 5, greift ? 1.45 : schwung, 0.3, false, !uhrNah);
  beinSeite(p, x, hy, b.winkel, b.knie, false);
  beinSeite(p, x, hy, a.winkel, a.knie, true);
  p.rect(HAUT_DUNKEL, x - 3, oben - 2, 7, 4);
  rumpfSeite(p, x, oben + 1);
  if (rucksack) {
    p.rect(TASCHE, x - 14, oben + 2, 8, 19);
    p.rect(TASCHE, x - 15, oben + 5, 2, 14);
    p.rect(TASCHE_HELL, x - 13, oben + 4, 5, 1);
    p.rect(TASCHE_HELL, x - 14, oben + 12, 6, 1);
    p.linie(TASCHE, x - 4, oben + 1, x + 4, oben + 7, 2);
  }
  if (fleck) FLECKEN.slice(0, fleck * 3).forEach(([farbe, , dy]) => p.rect(farbe, x + 5, oben + 1 + dy, 2, 2));
  armSeite(p, x, oben + 5, greift ? 1.3 : -schwung, 0.3, true, uhrNah);
  kopf(p, KOPF_SEITE, x - 8, oben - 24, spricht, blinzelt, "seite");
}

function kopf(p, bild, x, y, spricht, blinzelt, ansicht, grinst = false) {
  p.bild(bild, FARBEN, x, y);
  if (grinst) { // nur in der Pose: breites Grinsen mit Lachfalten und leicht zugekniffenen Augen
    p.rect(FARBEN.S, x + 5, y + 17, 8, 1);
    p.rect(FARBEN.S, x + 4, y + 18, 10, 1);
    p.rect(FARBEN.L, x + 5, y + 18, 8, 2);
    p.rect(FARBEN.w, x + 5, y + 18, 8, 1);
    p.rect(FARBEN.w, x + 6, y + 19, 6, 1);
    p.rect(FARBEN.L, x + 6, y + 20, 6, 1);
    p.rect(FARBEN.s, x + 5, y + 21, 8, 1);
    for (const ax of [4, 11]) p.rect(FARBEN.S, x + ax, y + 14, 3, 1);
    p.rect(FARBEN.S, x + 2, y + 13, 1, 2);
    p.rect(FARBEN.S, x + 15, y + 13, 1, 2);
    return;
  }
  if (ansicht === "seite") {
    if (blinzelt) p.rect(FARBEN.S, x + 11, y + 13, 3, 1);
    if (spricht) p.rect(FARBEN.m, x + 12, y + 19, 4, 2), p.rect(FARBEN.w, x + 13, y + 19, 3, 1);
  } else if (ansicht === "vorne") {
    if (blinzelt) for (const ax of [4, 11]) p.rect(FARBEN.S, x + ax, y + 13, 3, 1);
    if (spricht) p.rect(FARBEN.m, x + 7, y + 19, 4, 3), p.rect(FARBEN.w, x + 7, y + 19, 4, 1);
  }
}

// Pose: beide Zeigefinger ausgestreckt, Daumen hoch. bild 1 = Hände "zurückgeschnalzt"
function poseArm(p, x, oben, seite, bild) {
  const heben = bild ? 3 : 0;
  const sx = x + seite * 10, ex = x + seite * 14, hx = x + seite * 19, hy = oben + 13 - heben;
  p.linie(kleid.arm, sx, oben + 5, ex, oben + 15, 5);
  p.linie(kleid.armDunkel, ex, oben + 15, hx - seite * 2, hy + 1, 4);
  kurzarm(p, sx, oben + 5, ex, oben + 15);
  const links = (b) => (seite < 0 ? hx - b + 1 : hx); // spiegelt die Hand für die andere Seite
  p.rect(HAUT, links(5), hy - 1, 5, 5);
  p.rect(HAUT_DUNKEL, links(5), hy + 3, 5, 1);
  p.rect(HAUT_DUNKEL, links(4), hy + 1, 4, 1);
  p.rect(HAUT, seite < 0 ? hx - 9 : hx + 4, hy - 1 - (bild ? 1 : 0), 6, 2); // Zeigefinger
  p.rect(HAUT, seite < 0 ? hx - 1 : hx, hy - 6, 2, 5); // Daumen
  p.rect(FARBEN.l, seite < 0 ? hx - 1 : hx, hy - 6, 1, 2);
  if (seite > 0) uhr(p, hx - 4, hy - 1, false);
}

// Rechter Arm beim Zeitvertreib. kratzen0/1: Hand am Kopf, tasche: Griff in die
// Hosentasche, handy0/1: Handy vor der Brust, der Daumen tippt
function zeitvertreibArm(p, x, oben, was) {
  const sx = x + 10, sy = oben + 5;
  if (was.startsWith("pommes")) { // eine Hand hält die Tasse, die andere holt Pommes heraus
    const mund = was[6] === "0", voll = 5 - Number(was[7]);
    p.linie(kleid.arm, x - 10, sy, x - 13, oben + 14, 5);
    p.linie(kleid.armDunkel, x - 13, oben + 14, x - 6, oben + 16, 4);
    kurzarm(p, x - 10, sy, x - 13, oben + 14);
    p.rect("#2a1610", x - 6, oben + 7, 13, 10);
    for (let i = 0; i < voll; i++) p.rect(i % 2 ? "#ffd84a" : "#f2a92e", x - 4 + i * 2, oben + 5 + (i % 2) * 2, 2, 6);
    p.rect("#e8402c", x - 5, oben + 9, 11, 7);
    p.rect("#fff8ea", x - 5, oben + 12, 11, 2);
    p.rect(HAUT, x - 8, oben + 14, 5, 4);
    const hx = mund ? x + 3 : x + 5, hy = mund ? oben - 4 : oben + 5;
    p.linie(kleid.arm, sx, sy, x + 15, oben + 10, 5);
    p.linie(kleid.armDunkel, x + 15, oben + 10, hx + 4, hy + 1, 4);
    kurzarm(p, sx, sy, x + 15, oben + 10);
    uhr(p, hx + 5, hy + 1);
    p.rect("#ffd84a", hx - 3, hy - 1, 5, 2);
    p.rect(HAUT, hx + 1, hy - 1, 5, 4);
  } else if (was.startsWith("curl")) { // beide Unterarme schwenken mit den Hanteln nach oben
    const [dx, dy] = [[1, 9], [5, 5], [5, -2], [1, -7]][Number(was[4])];
    for (const seite of [-1, 1]) {
      const ex = x + seite * 12, ey = oben + 13, hx = ex + seite * dx, hy = ey + dy;
      p.linie(kleid.armDunkel, ex, ey, hx, hy, 4);
      p.linie(kleid.arm, x + seite * 10, sy, ex, ey, 5);
      kurzarm(p, x + seite * 10, sy, ex, ey);
      if (seite > 0) uhr(p, (ex + hx) / 2 - 1, (ey + hy) / 2 - 1);
      p.rect("#9aa0ae", hx - 5, hy, 11, 2); // Hantel
      for (const gx of [-7, 4]) p.rect("#d0506a", hx + gx, hy - 3, 4, 8), p.rect("#f08aa0", hx + gx, hy - 3, 4, 1);
      p.rect(HAUT, hx - 2, hy - 1, 5, 4);
    }
  } else if (was === "muskel") { // angewinkelter Arm, die Venen treten hervor
    const ex = x + 18, ey = oben + 6;
    p.linie(kleid.arm, sx, sy, ex, ey, 6);
    p.rect(kleid.arm, x + 12, oben + 1, 5, 3); // Bizeps
    p.linie(kleid.arm, ex, ey, x + 17, oben - 6, 5);
    kurzarm(p, sx, sy, ex, ey);
    uhr(p, x + 15, oben - 6);
    p.rect(HAUT, x + 14, oben - 12, 6, 6);
    p.rect(HAUT_DUNKEL, x + 14, oben - 9, 3, 1);
    if (kleid.arm === HAUT) {
      const vene = "#7d84b4";
      p.linie(vene, x + 19, oben + 6, x + 18, oben - 1);
      p.rect(vene, x + 17, oben + 1, 1, 2);
      p.linie(vene, x + 14, oben + 3, x + 17, oben + 5);
    }
  } else if (was.startsWith("shake")) { // Glas an den Mund, der Shake wird weniger
    const gy = was[5] === "1" ? oben + 6 : oben - 6, voll = 9 - Number(was[6]) * 3;
    p.linie(kleid.arm, sx, sy, x + 15, oben + 9, 5);
    p.linie(kleid.armDunkel, x + 15, oben + 9, x + 7, gy + 5, 4);
    kurzarm(p, sx, sy, x + 15, oben + 9);
    uhr(p, x + 9, gy + 3);
    p.rect("#1b1524", x - 3, gy - 2, 9, 14);
    p.rect("#d8ecf4", x - 2, gy - 1, 7, 12);
    if (voll > 0) p.rect("#f4d59a", x - 2, gy + 11 - voll, 7, voll), p.rect("#fff2d0", x - 2, gy + 11 - voll, 7, 1);
    p.rect("#ffffff", x - 2, gy - 1, 1, 11);
    p.rect(HAUT, x + 3, gy + 3, 5, 5);
  } else if (was.startsWith("essen")) { // Kebab zum Mund führen und abbeißen
    const d = was[5] === "1" ? 8 : 0, bissen = Number(was[6]); // d: abgesetzt zum Kauen
    const b = 13 - bissen * 2, links = x - 6 + bissen, h = 6 - bissen; // wird mit jedem Bissen kleiner
    p.linie(kleid.arm, sx, sy, x + 15, oben + 9, 5);
    p.linie(kleid.armDunkel, x + 15, oben + 9, x + 8, oben + d, 4);
    kurzarm(p, sx, sy, x + 15, oben + 9);
    uhr(p, x + 9, oben + 2 + d);
    p.rect("#2a1610", links - 1, oben - 6 + d - h, b + 2, h + 12);
    p.rect("#d9983f", links, oben - 5 + d - h, b, h + 2); // Fladenbrot mit Füllung
    p.rect("#f2c878", links, oben - 5 + d - h, 2, h + 2);
    p.rect("#7a3f22", links + 2, oben - 6 + d - h, b - 3, 3);
    p.rect("#5faa48", links + 2, oben - 6 + d - h, 2, 2);
    p.rect("#e8402c", links + b - 3, oben - 6 + d - h, 2, 2);
    p.rect("#9fb0c8", links, oben - 2 + d, b, 7); // Alufolie
    p.rect("#dfe8f4", links + 1, oben - 1 + d, 2, 5);
    p.linie("#6f7f98", links + 4, oben + 4 + d, links + b - 2, oben - 1 + d);
    p.rect(HAUT, links + b - 2, oben - 1 + d, 5, 5);
    p.rect(ROT, x - 2, oben + (d ? 16 : 9), 2, 3); // Sauce tropft
    p.rect(SAUCE, x + 1, oben + (d ? 18 : 12), 2, 2);
  } else if (was.startsWith("kratzen")) {
    const d = was === "kratzen1" ? 2 : 0;
    p.linie(kleid.arm, sx, sy, x + 17, oben - 2, 5);
    p.linie(kleid.armDunkel, x + 17, oben - 2, x + 13, oben - 16, 4);
    kurzarm(p, sx, sy, x + 17, oben - 2);
    uhr(p, x + 11, oben - 17);
    p.rect(HAUT, x + 7 + d, oben - 22, 6, 5);
    p.rect(HAUT_DUNKEL, x + 7 + d, oben - 19, 2, 1);
    p.rect(HAUT_DUNKEL, x + 7 + d, oben - 21, 2, 1);
  } else if (was === "tasche") {
    p.linie(kleid.arm, sx, sy, x + 14, oben + 14, 5);
    p.linie(kleid.armDunkel, x + 14, oben + 14, x + 9, oben + 22, 4);
    kurzarm(p, sx, sy, x + 14, oben + 14);
    uhr(p, x + 8, oben + 18);
    p.rect(HAUT, x + 6, oben + 22, 4, 4);
  } else {
    p.linie(kleid.arm, sx, sy, x + 13, oben + 14, 5);
    p.linie(kleid.armDunkel, x + 13, oben + 14, x + 6, oben + 13, 4);
    kurzarm(p, sx, sy, x + 13, oben + 14);
    uhr(p, x + 9, oben + 10, false);
    p.rect("#0c0c12", x - 1, oben + 4, 7, 11);
    p.rect("#7fd4f2", x, oben + 5, 5, 8);
    p.rect("#ffffff", x + 1, oben + (was === "handy1" ? 9 : 6), 3, 1);
    p.rect(HAUT, x + 4, oben + 11, 5, 5);
    p.rect(HAUT, was === "handy1" ? x + 2 : x + 4, oben + (was === "handy1" ? 9 : 8), 2, 4);
  }
}

function zeichneStehend(p, { gehbild, spricht, blinzelt, greift, rucksack, pose, zeitvertreib, fleck, kussmund }, hinten) {
  // Beim Gehen nach vorne/hinten hebt sich abwechselnd ein Bein, die Arme schwingen gegengleich
  const takt = gehbild === null ? 0 : Math.sin((gehbild / GEHBILDER) * Math.PI * 2);
  const x = FUSS_X, hy = FUSS_Y - 28 + (Math.abs(takt) > 0.9 ? 1 : 0), oben = hy - 22;
  for (const seite of [-1, 1]) {
    const bx = seite < 0 ? x - 8 : x + 1;
    const hub = Math.round(Math.max(0, takt * seite) * 5);
    const fuss = FUSS_Y - 4 - hub;
    const innen = seite < 0 ? bx + 5 : bx, aussen = seite < 0 ? bx - 2 : bx;
    if (kleid.kurz) {
      p.rect(HAUT, bx + 1, hy, 5, fuss - hy + 3);
      p.rect(HAUT_DUNKEL, seite < 0 ? bx + 5 : bx + 1, hy + 12, 1, fuss - hy - 12);
      p.rect(HAUT_DUNKEL, bx + 2, hy + 15, 3, 1); // Knie
      p.rect(kleid.bein, bx - (seite < 0 ? 0 : 1), hy, 8, 11);
      p.rect(kleid.beinDunkel, innen, hy + 3, 2, 8);
      if (kleid.muster) for (const [dx, dy] of [[2, 3], [3, 8]]) p.rect(kleid.beinHell, bx + dx, hy + dy, 2, 1);
      if (kleid.schlapfen) {
        p.rect(HAUT, aussen, fuss + 1, 9, 2);
        p.rect(kleid.schuh, aussen + 1, fuss + 1, 7, 1);
        p.rect(kleid.sohle, aussen, fuss + 3, 9, 2);
      } else {
        p.rect(kleid.schuh, aussen, fuss, 9, 4);
        p.rect(kleid.sohle, aussen, fuss + 4, 9, 1);
      }
      continue;
    }
    p.rect(kleid.bein, bx, hy, 7, fuss - hy + 1);
    p.rect(kleid.beinDunkel, innen, hy + 3, 2, fuss - hy - 3);
    p.rect(kleid.beinHell, seite < 0 ? bx + 2 : bx + 4, hy + 5, 1, 13);
    if (hub > 2) p.rect(kleid.beinDunkel, bx, hy + 14, 7, 1);
    p.rect(kleid.schuh, aussen, fuss, 9, 4);
    p.rect(kleid.sohle, aussen, fuss + 4, 9, 1);
  }
  p.rect(kleid.beinDunkel, x - 1, hy, 2, 4);
  let uhrHoehe = null; // Uhr erst nach dem Oberkörper zeichnen, sonst verdeckt er sie
  if (pose === null) {
    for (const seite of [-1, 1]) {
      const ax = seite < 0 ? x - 13 : x + 8;
      if (zeitvertreib && (seite > 0 || /^(pommes|curl)/.test(zeitvertreib))) continue;
      if (greift && seite > 0) {
        p.linie(kleid.arm, x + 10, oben + 5, x + 14, oben - 3, 5);
        kurzarm(p, x + 10, oben + 5, x + 14, oben - 3);
        p.rect(HAUT, x + 13, oben - 9, 4, 5);
        if (!hinten) uhr(p, x + 12, oben - 4);
        continue;
      }
      const laenge = 18 - Math.round(Math.max(0, -takt * seite) * 4);
      p.rect(kleid.arm, ax, oben + 3, 5, laenge);
      p.rect(kleid.armDunkel, seite < 0 ? ax : ax + 4, oben + 5, 1, laenge - 2);
      p.rect(HAUT, ax, oben + 3 + laenge, 5, 5);
      p.rect(HAUT_DUNKEL, ax + 1, oben + 7 + laenge, 3, 1);
      if (kleid.aermel) {
        p.rect(kleid.aermel, ax - (seite < 0 ? 1 : 0), oben + 2, 6, 8);
        p.rect(kleid.aermelDunkel, ax - (seite < 0 ? 1 : 0), oben + 9, 6, 1);
      }
      if (seite === (hinten ? -1 : 1)) uhrHoehe = oben + laenge;
    }
  }
  p.rect(HAUT_DUNKEL, x - 4, oben - 2, 8, 5);
  rumpfVorne(p, x, oben + 1, hinten);
  if (uhrHoehe !== null) uhr(p, hinten ? x - 14 : x + 8, uhrHoehe);
  if (hinten) {
    if (rucksack) {
      p.rect(TASCHE, x - 7, oben + 2, 14, 20);
      p.rect(TASCHE_HELL, x - 6, oben + 3, 12, 1);
      logoG(p, x - 2, oben + 4);
      p.rect(TASCHE_HELL, x - 5, oben + 12, 10, 1);
      p.rect(TASCHE_HELL, x - 5, oben + 12, 1, 8);
      p.rect(TASCHE_HELL, x + 4, oben + 12, 1, 8);
    }
  } else {
    if (rucksack) {
      p.rect(TASCHE_HELL, x - 7, oben + 1, 2, 15);
      p.rect(TASCHE_HELL, x + 5, oben + 1, 2, 5);
      p.rect(TASCHE_HELL, x + 6, oben + 8, 2, 8);
    }
  }
  if (!hinten) for (const [farbe, dx, dy, b, h] of FLECKEN.slice(0, fleck * 3)) p.rect(farbe, x + dx, oben + 1 + dy, b, h);
  if (pose !== null) for (const seite of [-1, 1]) poseArm(p, x, oben, seite, pose);
  kopf(p, hinten ? KOPF_HINTEN : KOPF_VORNE, x - 9, oben - 24, spricht, blinzelt, hinten ? "hinten" : "vorne", pose !== null);
  if (kussmund && !hinten) p.bild(["x.x", "xxx", ".x."], { x: "#e0485c" }, x + 4, oben - 9); // Lippenstift
  if (zeitvertreib) {
    if (zeitvertreib.startsWith("handy")) { // Blick nach unten aufs Handy
      for (const ax of [x - 5, x + 2]) p.rect(FARBEN.S, ax, oben - 11, 3, 1), p.rect(FARBEN.b, ax, oben - 10, 3, 1);
    }
    zeitvertreibArm(p, x, oben, zeitvertreib);
  }
}

// Dunkler Umriss, damit sich die Figur von jedem Hintergrund abhebt
export function umrande(ctx) {
  const { width: b, height: h } = ctx.canvas;
  const alt = ctx.getImageData(0, 0, b, h).data;
  const voll = (x, y) => x >= 0 && y >= 0 && x < b && y < h && alt[(y * b + x) * 4 + 3] > 0;
  ctx.fillStyle = RAND;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < b; x++) {
      if (!voll(x, y) && (voll(x - 1, y) || voll(x + 1, y) || voll(x, y - 1) || voll(x, y + 1))) {
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

const fertig = new Map();

/** Er liegt auf dem Rücken, Kopf rechts: das Seitenbild um 90 Grad gedreht. */
export function liegendBild(zustand) {
  const schluessel = "liegt" + JSON.stringify(zustand);
  if (!fertig.has(schluessel)) {
    const canvas = leinwand(FIGUR_HOEHE, FIGUR_BREITE);
    const ctx = canvas.getContext("2d");
    ctx.translate(FIGUR_HOEHE, 0);
    ctx.rotate(Math.PI / 2);
    ctx.drawImage(figurBild({ ...zustand, blick: "links", rucksack: false }), 0, 0);
    fertig.set(schluessel, canvas);
  }
  return fertig.get(schluessel);
}

/** Liefert das Figurenbild. blick: "links" | "rechts" | "vorne" | "hinten", gehbild: 0–7 oder null, pose: 0/1 oder null */
export function figurBild(zustand) {
  const z = { blick: "vorne", gehbild: null, spricht: false, blinzelt: false, greift: false, rucksack: false, pose: null, zeitvertreib: null, kleidung: "alltag", uhrNah: false, fleck: 0, hocke: false, kussmund: false, ...zustand };
  const schluessel = JSON.stringify([z.blick, z.gehbild, z.spricht, z.blinzelt, z.greift, z.rucksack, z.pose, z.zeitvertreib, z.kleidung, z.uhrNah, z.fleck, z.hocke, z.kussmund]);
  if (fertig.has(schluessel)) return fertig.get(schluessel);

  const canvas = leinwand(FIGUR_BREITE, FIGUR_HOEHE);
  const ctx = canvas.getContext("2d");
  if (z.blick === "links") {
    ctx.drawImage(figurBild({ ...z, blick: "rechts", uhrNah: true }), 0, 0);
    const gespiegelt = leinwand(FIGUR_BREITE, FIGUR_HOEHE);
    const g = gespiegelt.getContext("2d");
    g.translate(FIGUR_BREITE, 0);
    g.scale(-1, 1);
    g.drawImage(canvas, 0, 0);
    fertig.set(schluessel, gespiegelt);
    return gespiegelt;
  }
  const p = stift(ctx);
  kleid = KLEIDUNG[z.kleidung];
  if (z.hocke) zeichneHocke(p, z);
  else if (z.blick === "rechts") zeichneSeite(p, z);
  else zeichneStehend(p, z, z.blick === "hinten");
  umrande(ctx);
  fertig.set(schluessel, canvas);
  return canvas;
}
