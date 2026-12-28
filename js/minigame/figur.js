// Die Hauptfigur: Nikos Bruder als Pixel-Figur (selbst gezeichnet, kein Foto im Spiel).
import { leinwand, stift } from "./pixel.js";

export const FIGUR_BREITE = 64;
export const FIGUR_HOEHE = 76;
export const FUSS_X = 32; // Punkt zwischen den Füßen innerhalb des Figurenbilds
export const FUSS_Y = 73;
export const GEHBILDER = 8;

const RAND = "#1b1524";
const FARBEN = {
  h: "#85602f", H: "#c0935a", d: "#5e4124", g: "#a3947f",
  s: "#eba97b", S: "#c57f55", l: "#fbcb9f", r: "#cf9a72",
  k: "#6b4826", e: "#fff6ea", b: "#3f7fb5",
  m: "#8a3432", w: "#ffffff",
  K: "#17171f", B: "#2f6fd6", C: "#7fd4f2",
};

const KOPF_SEITE = [
  "....H.H..H.HH..H..",
  "....HhHHhHHHHHHH..",
  "...hhHhhHHhHHHHH..",
  "..dhhhhHhhHhHKKKK.",
  "..dhhKKKKKKKKBCBBK",
  "..dhhhhhhhhhhKBBBK",
  "..dhhhhhhhhsssKKK.",
  "..ddhhhhhsssssss..",
  "..gdhhggssskkkkk..",
  "..ggggssssssssss..",
  "..ggsSSssssssebs..",
  "...gSrSssssssebss.",
  "...gsSSsssssssslss",
  "....sssssssssssllS",
  "....srrssssssssSS.",
  "....srrrssssmwwwm.",
  "....Srrrrsssswwm..",
  "....SSrrrrrsssss..",
  ".....SSrrrrrrrr...",
  "......SSSrrrrr....",
];
const KOPF_VORNE = [
  "...H.H..HH.H..H...",
  "...HHhHHhHHHHHH...",
  "..hHhHHhHHhHHHHh..",
  "..hKKKKKhhKKKKKh..",
  ".dKBCCBBKKBCCBBKd.",
  ".dKBCBBBKKBCBBBKd.",
  ".ddKKKKKssKKKKKdd.",
  ".gdssssllllssssdg.",
  ".gsskkkksskkkkssg.",
  ".gssssssssssssssg.",
  "SSssebbssssbbessSS",
  "SrssebbssssbbessrS",
  "SSssssssllssssssSS",
  ".ssssssSllSssssss.",
  ".srsssssSSsssssrs.",
  ".srrsmwwwwwwmsrrs.",
  "..rrssmwwwwmssrr..",
  "..SrrrssssssrrrS..",
  "...SrrrrrrrrrrS...",
  ".....SrrrrrrS.....",
];
const KOPF_HINTEN = [
  "...H.H..HH.H..H...",
  "...HHhHHhHHHHHH...",
  "..hHhHHhHHhHHHHh..",
  "..hhhHhhHhhHhhHh..",
  ".dKKKhhHhhhhhKKKd.",
  ".dhhhhhhhhHhhhhhd.",
  ".dhhhhhhhhhhhhhhd.",
  ".ddhhhhhhhhhhhhdd.",
  ".ddhhhhhhhhhhhhdd.",
  ".gddhhhhhhhhhhddg.",
  "SSgddhhhhhhhhddgSS",
  "SrggdddhhhhdddggrS",
  "SSgggddddddddgggSS",
  ".sgggggddddgggggs.",
  "..ssggggggggggss..",
  "..sssssggggsssss..",
  "..Sssssssssssss...",
  "...Sssssssssss....",
  "....SssssssssS....",
  ".....SSSSSSSS.....",
];

const WESTE = "#25252e", WESTE_HELL = "#454552", WESTE_NAHT = "#101017";
const PULLI = "#7a7d86", PULLI_DUNKEL = "#5b5e68";
const JEANS = "#3a6ea8", JEANS_DUNKEL = "#28507f", JEANS_HELL = "#5a90c8";
const SCHUH = "#22222a", SOHLE = "#6d6d78";
const HAUT = FARBEN.s, HAUT_DUNKEL = FARBEN.S;
const TASCHE = "#17171d", TASCHE_HELL = "#3b3b48";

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
  const farbe = vorne ? JEANS : JEANS_DUNKEL;
  p.linie(farbe, hx, hy, kx, ky, 7);
  p.linie(farbe, kx, ky, fx, fy, 5);
  if (vorne) p.linie(JEANS_HELL, hx + 1, hy + 3, kx + 1, ky, 1);
  p.rect(SCHUH, fx - 3, fy, 10, 4);
  p.rect(SCHUH, fx - 3, fy - 1, 6, 2);
  p.rect(SOHLE, fx - 3, fy + 4, 10, 1);
}

function beinWinkel(phase) {
  return { winkel: Math.sin(phase) * 0.48, knie: Math.max(0, Math.cos(phase)) * 0.85 };
}

function armSeite(p, sx, sy, winkel, beuge, vorne) {
  const ex = sx + Math.sin(winkel) * 9, ey = sy + Math.cos(winkel) * 9;
  const hx = ex + Math.sin(winkel + beuge) * 9, hy = ey + Math.cos(winkel + beuge) * 9;
  const farbe = vorne ? PULLI : PULLI_DUNKEL;
  p.linie(farbe, sx, sy, ex, ey, 5);
  p.linie(farbe, ex, ey, hx, hy, 4);
  p.rect(vorne ? HAUT : HAUT_DUNKEL, hx - 1, hy, 4, 4);
}

function zeichneSeite(p, { gehbild, spricht, blinzelt, greift, rucksack }) {
  const geht = gehbild !== null;
  const phase = geht ? (gehbild / GEHBILDER) * Math.PI * 2 : 0;
  const a = geht ? beinWinkel(phase) : { winkel: 0.1, knie: 0.05 };
  const b = geht ? beinWinkel(phase + Math.PI) : { winkel: -0.1, knie: 0.05 };
  // Hüfte so hoch setzen, dass der tiefere Fuß genau am Boden steht
  const tiefe = (w) => Math.cos(w.winkel) * 12 + Math.cos(w.winkel - w.knie) * 12;
  const hy = Math.round(FUSS_Y - 4 - Math.max(tiefe(a), tiefe(b)));
  const x = FUSS_X, oben = hy - 22;
  const schwung = geht ? Math.sin(phase) * 0.55 : 0.08;

  armSeite(p, x + 1, oben + 5, greift ? 1.45 : schwung, 0.3, false);
  beinSeite(p, x, hy, b.winkel, b.knie, false);
  beinSeite(p, x, hy, a.winkel, a.knie, true);
  p.rect(HAUT_DUNKEL, x - 3, oben - 2, 7, 4);
  weste(p, x - 6, oben + 1, 13, 23);
  p.rect(WESTE, x - 5, oben, 10, 2);
  if (rucksack) {
    p.rect(TASCHE, x - 14, oben + 2, 8, 19);
    p.rect(TASCHE, x - 15, oben + 5, 2, 14);
    p.rect(TASCHE_HELL, x - 13, oben + 4, 5, 1);
    p.rect(TASCHE_HELL, x - 14, oben + 12, 6, 1);
    p.linie(TASCHE, x - 4, oben + 1, x + 4, oben + 7, 2);
  }
  armSeite(p, x, oben + 5, greift ? 1.3 : -schwung, 0.3, true);
  kopf(p, KOPF_SEITE, x - 8, oben - 20, spricht, blinzelt, "seite");
}

function kopf(p, bild, x, y, spricht, blinzelt, ansicht, grinst = false) {
  p.bild(bild, FARBEN, x, y);
  if (grinst) { // breites Grinsen mit Lachfalten und leicht zugekniffenen Augen
    p.rect(FARBEN.s, x + 4, y + 14, 10, 4);
    p.rect(FARBEN.m, x + 3, y + 13, 12, 1);
    p.rect(FARBEN.w, x + 4, y + 13, 10, 3);
    p.rect(FARBEN.m, x + 4, y + 16, 10, 1);
    p.rect(FARBEN.m, x + 3, y + 14, 1, 2);
    p.rect(FARBEN.m, x + 14, y + 14, 1, 2);
    p.rect(FARBEN.w, x + 5, y + 16, 8, 1);
    p.rect(FARBEN.r, x + 5, y + 17, 8, 1);
    for (const ax of [4, 11]) p.rect(FARBEN.S, x + ax, y + 12, 3, 1);
    return;
  }
  if (ansicht === "seite") {
    if (blinzelt) p.rect(FARBEN.S, x + 13, y + 10, 2, 1), p.rect(FARBEN.s, x + 13, y + 11, 2, 1);
    if (spricht) p.rect(FARBEN.m, x + 13, y + 15, 4, 3), p.rect(FARBEN.w, x + 13, y + 15, 4, 1);
  } else if (ansicht === "vorne") {
    if (blinzelt) {
      for (const ax of [4, 11]) p.rect(FARBEN.s, x + ax, y + 10, 3, 2), p.rect(FARBEN.S, x + ax, y + 11, 3, 1);
    }
    if (spricht) p.rect(FARBEN.m, x + 6, y + 15, 6, 3), p.rect(FARBEN.w, x + 6, y + 15, 6, 1);
  }
}

// Pose: beide Zeigefinger ausgestreckt, Daumen hoch. bild 1 = Hände "zurückgeschnalzt"
function poseArm(p, x, oben, seite, bild) {
  const heben = bild ? 3 : 0;
  const sx = x + seite * 10, ex = x + seite * 14, hx = x + seite * 19, hy = oben + 13 - heben;
  p.linie(PULLI, sx, oben + 5, ex, oben + 15, 5);
  p.linie(PULLI_DUNKEL, ex, oben + 15, hx - seite * 2, hy + 1, 4);
  const links = (b) => (seite < 0 ? hx - b + 1 : hx); // spiegelt die Hand für die andere Seite
  p.rect(HAUT, links(5), hy - 1, 5, 5);
  p.rect(HAUT_DUNKEL, links(5), hy + 3, 5, 1);
  p.rect(HAUT_DUNKEL, links(4), hy + 1, 4, 1);
  p.rect(HAUT, seite < 0 ? hx - 9 : hx + 4, hy - 1 - (bild ? 1 : 0), 6, 2); // Zeigefinger
  p.rect(HAUT, seite < 0 ? hx - 1 : hx, hy - 6, 2, 5); // Daumen
  p.rect(FARBEN.l, seite < 0 ? hx - 1 : hx, hy - 6, 1, 2);
}

// Rechter Arm beim Zeitvertreib. kratzen0/1: Hand am Kopf, tasche: Griff in die
// Hosentasche, handy0/1: Handy vor der Brust, der Daumen tippt
function zeitvertreibArm(p, x, oben, was) {
  const sx = x + 10, sy = oben + 5;
  if (was.startsWith("kratzen")) {
    const d = was === "kratzen1" ? 2 : 0;
    p.linie(PULLI, sx, sy, x + 17, oben - 2, 5);
    p.linie(PULLI_DUNKEL, x + 17, oben - 2, x + 13, oben - 13, 4);
    p.rect(HAUT, x + 7 + d, oben - 19, 6, 5);
    p.rect(HAUT_DUNKEL, x + 7 + d, oben - 16, 2, 1);
    p.rect(HAUT_DUNKEL, x + 7 + d, oben - 18, 2, 1);
  } else if (was === "tasche") {
    p.linie(PULLI, sx, sy, x + 14, oben + 14, 5);
    p.linie(PULLI_DUNKEL, x + 14, oben + 14, x + 9, oben + 22, 4);
    p.rect(HAUT, x + 6, oben + 22, 4, 4);
  } else {
    p.linie(PULLI, sx, sy, x + 13, oben + 14, 5);
    p.linie(PULLI_DUNKEL, x + 13, oben + 14, x + 6, oben + 13, 4);
    p.rect("#0c0c12", x - 1, oben + 4, 7, 11);
    p.rect("#7fd4f2", x, oben + 5, 5, 8);
    p.rect("#ffffff", x + 1, oben + (was === "handy1" ? 9 : 6), 3, 1);
    p.rect(HAUT, x + 4, oben + 11, 5, 5);
    p.rect(HAUT, was === "handy1" ? x + 2 : x + 4, oben + (was === "handy1" ? 9 : 8), 2, 4);
  }
}

function zeichneStehend(p, { gehbild, spricht, blinzelt, greift, rucksack, pose, zeitvertreib }, hinten) {
  // Beim Gehen nach vorne/hinten hebt sich abwechselnd ein Bein, die Arme schwingen gegengleich
  const takt = gehbild === null ? 0 : Math.sin((gehbild / GEHBILDER) * Math.PI * 2);
  const x = FUSS_X, hy = FUSS_Y - 28 + (Math.abs(takt) > 0.9 ? 1 : 0), oben = hy - 22;
  for (const seite of [-1, 1]) {
    const bx = seite < 0 ? x - 8 : x + 1;
    const hub = Math.round(Math.max(0, takt * seite) * 5);
    const fuss = FUSS_Y - 4 - hub;
    p.rect(JEANS, bx, hy, 7, fuss - hy + 1);
    p.rect(JEANS_DUNKEL, seite < 0 ? bx + 5 : bx, hy + 3, 2, fuss - hy - 3);
    p.rect(JEANS_HELL, seite < 0 ? bx + 2 : bx + 4, hy + 5, 1, 13);
    if (hub > 2) p.rect(JEANS_DUNKEL, bx, hy + 14, 7, 1);
    p.rect(SCHUH, seite < 0 ? bx - 2 : bx, fuss, 9, 4);
    p.rect(SOHLE, seite < 0 ? bx - 2 : bx, fuss + 4, 9, 1);
  }
  p.rect(JEANS_DUNKEL, x - 1, hy, 2, 4);
  if (pose === null) {
    for (const seite of [-1, 1]) {
      const ax = seite < 0 ? x - 13 : x + 8;
      if (zeitvertreib && seite > 0) continue;
      if (greift && seite > 0) {
        p.linie(PULLI, x + 10, oben + 5, x + 14, oben - 3, 5);
        p.rect(HAUT, x + 13, oben - 9, 4, 5);
        continue;
      }
      const laenge = 18 - Math.round(Math.max(0, -takt * seite) * 4);
      p.rect(PULLI, ax, oben + 3, 5, laenge);
      p.rect(PULLI_DUNKEL, seite < 0 ? ax : ax + 4, oben + 5, 1, laenge - 2);
      p.rect(HAUT, ax, oben + 3 + laenge, 5, 5);
      p.rect(HAUT_DUNKEL, ax + 1, oben + 7 + laenge, 3, 1);
    }
  }
  p.rect(HAUT_DUNKEL, x - 4, oben - 2, 8, 5);
  weste(p, x - 9, oben + 1, 18, 23);
  if (hinten) {
    if (rucksack) {
      p.rect(TASCHE, x - 7, oben + 2, 14, 20);
      p.rect(TASCHE_HELL, x - 6, oben + 4, 12, 1);
      p.rect(TASCHE_HELL, x - 5, oben + 12, 10, 1);
      p.rect(TASCHE_HELL, x - 5, oben + 12, 1, 8);
      p.rect(TASCHE_HELL, x + 4, oben + 12, 1, 8);
    }
  } else {
    p.rect("#6f9bd1", x - 3, oben, 6, 3); // blauer Hemdkragen
    p.rect(HAUT, x - 2, oben, 4, 2);
    p.rect("#8c8c99", x, oben + 4, 1, 20); // Reißverschluss
    p.rect("#59c24a", x + 4, oben + 6, 2, 2); // kleines grünes Logo
    if (rucksack) {
      p.rect(TASCHE_HELL, x - 7, oben + 1, 2, 15);
      p.rect(TASCHE_HELL, x + 5, oben + 1, 2, 5);
      p.rect(TASCHE_HELL, x + 6, oben + 8, 2, 8);
    }
  }
  if (pose !== null) for (const seite of [-1, 1]) poseArm(p, x, oben, seite, pose);
  kopf(p, hinten ? KOPF_HINTEN : KOPF_VORNE, x - 9, oben - 20, spricht, blinzelt, hinten ? "hinten" : "vorne", pose !== null);
  if (zeitvertreib) {
    if (zeitvertreib.startsWith("handy")) { // Blick nach unten aufs Handy
      for (const ax of [x - 5, x + 2]) p.rect(FARBEN.s, ax, oben - 10, 3, 1), p.rect(FARBEN.b, ax, oben - 9, 3, 1);
    }
    zeitvertreibArm(p, x, oben, zeitvertreib);
  }
}

// Dunkler Umriss, damit sich die Figur von jedem Hintergrund abhebt
function umrande(ctx) {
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

/** Liefert das Figurenbild. blick: "links" | "rechts" | "vorne" | "hinten", gehbild: 0–7 oder null, pose: 0/1 oder null */
export function figurBild(zustand) {
  const z = { blick: "vorne", gehbild: null, spricht: false, blinzelt: false, greift: false, rucksack: false, pose: null, zeitvertreib: null, ...zustand };
  const schluessel = JSON.stringify([z.blick, z.gehbild, z.spricht, z.blinzelt, z.greift, z.rucksack, z.pose, z.zeitvertreib]);
  if (fertig.has(schluessel)) return fertig.get(schluessel);

  const canvas = leinwand(FIGUR_BREITE, FIGUR_HOEHE);
  const ctx = canvas.getContext("2d");
  if (z.blick === "links") {
    ctx.drawImage(figurBild({ ...z, blick: "rechts" }), 0, 0);
    const gespiegelt = leinwand(FIGUR_BREITE, FIGUR_HOEHE);
    const g = gespiegelt.getContext("2d");
    g.translate(FIGUR_BREITE, 0);
    g.scale(-1, 1);
    g.drawImage(canvas, 0, 0);
    fertig.set(schluessel, gespiegelt);
    return gespiegelt;
  }
  const p = stift(ctx);
  if (z.blick === "rechts") zeichneSeite(p, z);
  else zeichneStehend(p, z, z.blick === "hinten");
  umrande(ctx);
  fertig.set(schluessel, canvas);
  return canvas;
}
