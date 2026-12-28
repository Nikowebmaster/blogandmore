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
    farben: { h: "#3a2a22", s: "#e8b08a", S: "#bd8060", l: "#f6c8a4", B: "#3a2a22", e: "#fff6ea", b: "#5a3d28", n: "#d99572", L: "#a85c4c" },
    hemd: "#8fb4d8", hemdDunkel: "#5f86ac",
    drueber(p, x, y) {
      // Verlegene Haare vom Schlafen, dazu ein gestreifter Pyjama
      for (const [dx, dy, h] of [[-6, -2, 3], [-3, -3, 4], [1, -2, 3], [4, -4, 5], [7, -1, 3]]) p.rect("#3a2a22", x + dx, y + dy, 2, h);
      for (let i = -12; i < 13; i += 4) p.rect("#e8f0f8", x + i, y + 21, 1, 30);
      for (const dx of [-5, 2]) p.rect("#bd8060", x + dx, y + 9, 3, 1); // schwere Lider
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
  const { farben, hemd, hemdDunkel, drueber } = LEUTE[wer];
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 40, y - 12, 80, bis - y + 12);
  ctx.clip();
  p.rect("#1b1524", x - 14, y + 20, 28, 40);
  p.rect(hemd, x - 13, y + 21, 26, 40);
  p.rect(hemdDunkel, x - 9, y + 25, 1, 30);
  p.rect(hemdDunkel, x + 8, y + 25, 1, 30);
  p.rect(farben.S, x - 4, y + 17, 8, 6);
  if (winkt !== null) { // Arm zum Gruß
    const d = Math.round(Math.sin(winkt / 110) * 2);
    p.linie("#1b1524", x + 11, y + 26, x + 19 + d, y + 11, 7);
    p.linie(hemd, x + 11, y + 26, x + 19 + d, y + 12, 5);
    p.rect(farben.s, x + 17 + d, y + 4, 5, 6);
  }
  p.rect("#1b1524", x - 8, y + 3, 16, 15);
  p.bild(KOPF, farben, x - 9, y);
  if (spricht) p.rect("#6a2a2a", x - 2, y + 15, 5, 3), p.rect("#fffaf2", x - 2, y + 15, 5, 1);
  drueber(p, x, y);
  if (blinzelt) for (const dx of [-5, 2]) p.rect(farben.S, x + dx, y + 9, 3, 1);
  ctx.restore();
}
