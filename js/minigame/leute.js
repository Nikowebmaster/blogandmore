// Nebenfiguren von vorne, sichtbar bis zur Hüfte: Marco und der Kebabmann.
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
