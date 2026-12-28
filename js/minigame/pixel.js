// Kleine Zeichenhelfer: alles wird aus ganzen Pixeln aufgebaut, ohne Bilddateien.

export function leinwand(breite, hoehe) {
  const canvas = document.createElement("canvas");
  canvas.width = breite;
  canvas.height = hoehe;
  return canvas;
}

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

  return { rect, linie, ellipse, raster, bild };
}
