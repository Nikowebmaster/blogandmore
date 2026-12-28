// Kleine Zeichenhelfer: alles wird aus ganzen Pixeln aufgebaut, ohne Bilddateien.

export function leinwand(breite, hoehe) {
  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  return canvas;
}

// 3x5-Pixel-Buchstaben für Schilder, Poster und Geräte
export const BUCHSTABEN = {
  K: ["x.x", "xx.", "x..", "xx.", "x.x"], N: ["xx.", "x.x", "x.x", "x.x", "x.x"],
  I: ["xxx", ".x.", ".x.", ".x.", "xxx"], G: ["xxx", "x..", "x.x", "x.x", "xxx"],
  H: ["x.x", "x.x", "xxx", "x.x", "x.x"], T: ["xxx", ".x.", ".x.", ".x.", ".x."],
  R: ["xx.", "x.x", "xx.", "x.x", "x.x"], D: ["xx.", "x.x", "x.x", "x.x", "xx."],
  E: ["xxx", "x..", "xx.", "x..", "xxx"], C: ["xxx", "x..", "x..", "x..", "xxx"],
  S: ["xxx", "x..", "xxx", "..x", "xxx"],
  A: ["xxx", "x.x", "xxx", "x.x", "x.x"], B: ["xx.", "x.x", "xx.", "x.x", "xx."],
  3: ["xxx", "..x", ".xx", "..x", "xxx"],
  W: ["x...x", "x...x", "x.x.x", "xx.xx", "x...x"],
  L: ["x..", "x..", "x..", "x..", "xxx"], P: ["xx.", "x.x", "xx.", "x..", "x.."], " ": ["..", "..", "..", "..", ".."],
  F: ["xxx", "x..", "xx.", "x..", "x.."],
  M: ["x...x", "xx.xx", "x.x.x", "x...x", "x...x"], O: ["xxx", "x.x", "x.x", "x.x", "xxx"],
  U: ["x.x", "x.x", "x.x", "x.x", "xxx"], 5: ["xxx", "x..", "xxx", "..x", "xxx"],
};

export function stift(ctx) {
  const rect = (farbe, x, y, b = 1, h = 1) => {
    ctx.fillStyle = farbe;
    ctx.fillRect(Math.round(x), Math.round(y), b, h);
  };

  const linie = (farbe, x0, y0, x1, y1, dicke = 1) => {
    const schritte = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    const halb = (dicke - 1) / 2;
    for (let i = 0; i <= schritte; i++) {
      const t = i / schritte;
      rect(farbe, x0 + (x1 - x0) * t - halb, y0 + (y1 - y0) * t - halb, dicke, dicke);
    }
  };

  const ellipse = (farbe, mx, my, rx, ry) => {
    for (let y = -ry; y <= ry; y++) {
      const halb = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.5))));
      rect(farbe, mx - halb, my + y, halb * 2 + 1, 1);
    }
  };

  // Schachbrett-Raster, wie es alte Spiele für Farbübergänge und Schatten nutzten
  const raster = (farbe, x, y, b, h) => {
    for (let j = 0; j < h; j++) {
      for (let i = (x + y + j) % 2; i < b; i += 2) rect(farbe, x + i, y + j);
    }
  };

  // Pixelbild aus Textzeilen: jedes Zeichen steht für eine Farbe, "." ist durchsichtig
  const bild = (zeilen, farben, x, y) => {
    zeilen.forEach((zeile, j) => {
      [...zeile].forEach((zeichen, i) => {
        if (zeichen !== ".") rect(farben[zeichen], x + i, y + j);
      });
    });
  };

  // Schrift aus BUCHSTABEN, gross = Pixel pro Bildpunkt
  const wort = (text, farbe, x, y, gross = 1) => {
    let links = x;
    for (const b of text) {
      BUCHSTABEN[b].forEach((zeile, j) => {
        [...zeile].forEach((z, i) => {
          if (z === "x") rect(farbe, links + i * gross, y + j * gross, gross, gross);
        });
      });
      links += (BUCHSTABEN[b][0].length + 1) * gross;
    }
  };

  // Gefülltes Vieleck; farbe darf eine Funktion der Zeile y sein (für Verläufe)
  const vieleck = (farbe, punkte) => {
    const ys = punkte.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const mitte = y + 0.5, schnitte = [];
      punkte.forEach(([x1, y1], i) => {
        const [x2, y2] = punkte[(i + 1) % punkte.length];
        if ((y1 <= mitte) !== (y2 <= mitte)) schnitte.push(x1 + ((mitte - y1) / (y2 - y1)) * (x2 - x1));
      });
      schnitte.sort((a, b) => a - b);
      for (let i = 0; i + 1 < schnitte.length; i += 2) {
        const von = Math.round(schnitte[i]), bis = Math.round(schnitte[i + 1]);
        if (bis > von) rect(typeof farbe === "function" ? farbe(y) : farbe, von, y, bis - von, 1);
      }
    }
  };

  return { wort, vieleck, rect, linie, ellipse, raster, bild };
}
