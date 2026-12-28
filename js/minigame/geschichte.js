// Texte und Rätsel des Startraums. Hier lassen sich Sprüche am einfachsten ändern.

export const VERBEN = [
  { id: "gehe", text: "Gehe zu" },
  { id: "schau", text: "Schau an" },
  { id: "nimm", text: "Nimm" },
  { id: "oeffne", text: "Öffne" },
  { id: "schliesse", text: "Schließe" },
  { id: "benutze", text: "Benutze" },
  { id: "druecke", text: "Drücke" },
  { id: "ziehe", text: "Ziehe" },
  { id: "rede", text: "Rede mit" },
];

export const GEGENSTAENDE = {
  zange: { name: "Grillzange", schau: "Eine Grillzange. Verlängert den Arm und das Leben." },
  schluessel: { name: "Schlüssel", schau: "Mein Wohnungsschlüssel. Riecht leicht nach Kaktus." },
  messer: { name: "Buttermesser", schau: "Ein Buttermesser. Stumpf, aber motiviert." },
  geld: { name: "Geld", schau: "Ein Bündel Fünfziger. Riecht nach altem Papier und guten Ideen." },
  handy: { name: "Handy", schau: "Mein Schlüssel zur Welt. Akku: ausreichend." },
  rucksack: { name: "Rucksack", schau: "Jause, Pflaster, Ladekabel. Ich bin bereit für alles." },
};

export const START = [
  "So ein schöner Abend. Ich muss dringend hier raus.",
  "Aber wo hab ich schon wieder den Schlüssel?",
];

// Wenn man ihn selbst antippt
export const POSE_SPRUECHE = ["Läuft bei mir.", "Na, wer ist der Beste?", "Peng, peng!", "Passt, wackelt und hat Luft."];
export const SELBST = "Das bin ich. Gut schau ich aus.";

const STANDARD = {
  schau: ["Nichts Besonderes.", "Schaut aus wie immer."],
  nimm: ["Das lass ich lieber da.", "Dafür ist mein Rucksack zu klein."],
  oeffne: ["Das geht nicht auf."],
  schliesse: ["Da gibt's nichts zu schließen."],
  benutze: ["Hmm. So wird das nichts."],
  druecke: ["Da rührt sich nichts."],
  ziehe: ["Da rührt sich nichts."],
  rede: ["Es antwortet nicht. Unhöflich."],
};

export function standardSpruch(verb) {
  const auswahl = STANDARD[verb] ?? STANDARD.benutze;
  return auswahl[Math.floor(Math.random() * auswahl.length)];
}

/*
 * Für jedes Ding: Verb → Text, Liste von Texten oder Funktion.
 * Funktionen bekommen das Spiel "g" mit: g.s (Zustand), g.sag(), g.greif(),
 * g.gib(), g.musik(), g.fernsehen(), g.tippen(), g.umziehen(), g.liegen(), g.pose() (Fingerpistolen mit Grinsen) und g.ende().
 */
const lade = async (g, auf) => {
  if (g.s.ladeOffen === auf) return g.sag(auf ? "Die ist schon offen." : "Die ist schon zu.");
  await g.greif();
  g.s.ladeOffen = auf;
  if (auf && !g.s.zangeGenommen) await g.sag("Schau an, eine Grillzange. Mitten im Winter.");
};

const kastenTuer = async (g, auf) => {
  if (g.s.kastenOffen === auf) return g.sag(auf ? "Der ist schon offen." : "Der ist schon zu.");
  await g.greif();
  g.s.kastenOffen = auf;
  if (auf) await g.sag("Kein Schlüssel. Aber genug zum Anziehen.");
};

const tuerAuf = async (g) => {
  if (g.s.tuerOffen) return g.sag("Die ist schon offen.");
  if (g.hat("schluessel")) return g.sag("Abgesperrt. Aber ich hab ja jetzt den Schlüssel.");
  await g.greif();
  return g.sag("Abgesperrt. Ohne Schlüssel komm ich da nicht raus.");
};

const musik = async (g) => {
  await g.greif();
  g.musik(!g.s.musikAn);
  if (g.s.musikAn) await g.pose("Das ist mein Lied!");
};

export const STOLPERN = ["Hoppla!", "Da ist doch was unter dem Teppich!"];

const teppichEcke = (auf) => async (g) => {
  if (g.s.teppichOffen === auf) return g.sag(auf ? "Die Ecke ist schon umgeklappt." : "Der liegt doch ganz brav da.");
  await g.greif();
  g.s.teppichOffen = auf;
  if (auf && !g.s.messerGenommen) await g.sag("Ein Buttermesser! Wer legt denn so was unter den Teppich?");
};

export const ZU_FINSTER = "Ich seh ja die Hand vor Augen nicht. Zuerst brauch ich Licht.";

const lichtUmschalten = async (g) => {
  await g.greif();
  g.s.lichtAus = !g.s.lichtAus;
  await g.sag(g.s.lichtAus ? "Hier ist es ja finster wie in einem Kuhoasch" : "Schon besser.");
};

const pultlade = (auf) => async (g) => {
  if (g.s.pultladeOffen === auf) return g.sag(auf ? "Die Lade ist schon offen." : "Die Lade ist schon zu.");
  await g.greif();
  g.s.pultladeOffen = auf;
  if (auf) await g.sag(g.s.buchAmTisch ? "Jetzt ist sie leer." : "Da liegt ein Buch drin.");
};

const buchAufschlagen = async (g) => {
  if (!g.s.buchAmTisch) return g.sag("Zuerst nehm ich es einmal aus der Lade.");
  if (g.s.buchOffen) return g.sag(g.s.geldGenommen ? "Das Geheimfach ist leer." : "Es ist schon offen. Und im Geheimfach liegt Geld!");
  await g.greif();
  g.s.buchOffen = true;
  if (g.s.geldGenommen) return;
  await g.sag("Moment. Da sind ja Seiten ausgeschnitten!");
  await g.pose("Ein Geheimfach! Und es ist Geld drin!");
};

const fernsehen = async (g) => {
  await g.greif();
  g.fernsehen(!g.s.fernseherAn);
  await g.sag(g.s.fernseherAn ? "James Bond! Den kann ich schon auswendig." : "Der gewinnt am Ende sowieso.");
};

const handyNehmen = async (g) => {
  await g.greif();
  g.s.handyGenommen = true;
  g.gib("handy");
  await g.sag("Ah mein Schlüssel zur Welt, gleich mal schauen was es Neues gibt");
  await g.tippen();
};

const anziehen = (was, spruch) => async (g) => {
  await g.umziehen(was);
  await g.pose(spruch);
};
const outfit = (was, schau, spruch) => {
  const an = anziehen(was, spruch);
  return { schau, nimm: an, benutze: an, ziehe: an };
};

const hinlegen = async (g) => {
  await g.liegen(async () => {
    await g.sag("Aaah. Nur fünf Minuten.");
    await g.zappeln("Hm? Da knirscht was.");
    g.s.broesel = true;
    await g.zappeln("Au! Das sticht ja überall!");
  });
  await g.sag("Chipsbrösel! Das ganze Bett ist voller Chipsbrösel!");
  await g.sag("Da kann ja kein Mensch schlafen.");
};

const autsch = async (g) => {
  await g.greif();
  await g.sag("AU!");
  await g.sag("Mit bloßen Fingern greif ich da nicht mehr hinein.");
};

const rucksackNehmen = async (g) => {
  await g.greif();
  g.s.rucksack = true;
  g.gib("rucksack");
  await g.sag("Ohne Rucksack geh ich nirgends hin.");
};

const hinaus = async (g) => {
  if (!g.s.tuerOffen) return;
  if (!g.s.rucksack) return g.sag("Halt, mein Rucksack! Ohne den geh ich nirgends hin.");
  if (!g.hat("handy")) return g.sag("Halt, mein Handy! Ohne das geh ich nirgends hin.");
  return g.ende();
};

export const REAKTIONEN = {
  tuer: {
    gehe: hinaus,
    schau: (g) => g.sag(g.s.tuerOffen ? "Dahinter wartet das Abenteuer. Und das Stiegenhaus." : "Die Wohnungstür. Dahinter wartet das Abenteuer."),
    oeffne: tuerAuf, druecke: tuerAuf, ziehe: tuerAuf, benutze: tuerAuf,
    schliesse: (g) => g.sag(g.s.tuerOffen ? "Jetzt, wo sie endlich offen ist? Sicher nicht." : "Zu ist sie schon. Das ist ja das Problem."),
    rede: "Sesam, öffne dich! ... War einen Versuch wert.",
  },
  poster: {
    schau: ["Knight Rider! Der Held meiner Kindheit.", "Und das Auto war immer gescheiter als alle anderen."],
    nimm: "Finger weg! Das hängt da seit den Achtzigern.",
    rede: ["Kumpel, hol mich bitte ab!", "... Er steckt wohl im Stau."],
    druecke: "Kein Turbo Boost. Schade.",
    ziehe: "Dahinter ist nur Wand. In einer besseren Farbe.",
  },
  kasten: {
    schau: (g) => g.sag(g.s.kastenOffen ? "Drei Outfits, mehr braucht kein Mensch." : "Mein Kasten. Da drin herrscht Ordnung. Glaub ich."),
    oeffne: (g) => kastenTuer(g, true), ziehe: (g) => kastenTuer(g, true), benutze: (g) => kastenTuer(g, !g.s.kastenOffen),
    schliesse: (g) => kastenTuer(g, false), druecke: (g) => kastenTuer(g, false),
    nimm: "Den hab ich zu viert heraufgetragen. Der bleibt.",
  },
  kommode: { schau: "Omas alte Kommode. Die Schublade klemmt nur an Wochentagen.", oeffne: (g) => lade(g, true), schliesse: (g) => lade(g, false) },
  schublade: {
    schau: (g) => g.sag(!g.s.ladeOffen ? "Eine Schublade. Drinnen klappert etwas." : g.s.zangeGenommen ? "Jetzt ist sie leer." : "Da liegt eine Grillzange drin."),
    oeffne: (g) => lade(g, true), ziehe: (g) => lade(g, true), benutze: (g) => lade(g, !g.s.ladeOffen),
    schliesse: (g) => lade(g, false), druecke: (g) => lade(g, false),
  },
  zange: {
    schau: "Eine Grillzange. Lang, stabil, vielseitig.",
    nimm: async (g) => {
      await g.greif();
      g.s.zangeGenommen = true;
      g.gib("zange");
      await g.sag("Klick, klack. Man muss sie zweimal zuschnappen lassen, das ist Vorschrift.");
    },
  },
  anlage: {
    schau: ["Meine Technics-Anlage. Die Nachbarn kennen sie auch.", "Klingt besser als alles, was nachher gekommen ist."],
    benutze: musik, druecke: musik, oeffne: musik, schliesse: musik,
    nimm: "Unter dreißig Kilo geht da gar nichts.",
    ziehe: "Vorsicht, die Kabel! Das hat Stunden gedauert.",
    rede: "Eins, zwei. Test, Test.",
  },
  kaktus: {
    schau: (g) => g.sag(g.s.schluesselGenommen ? "Er wirkt erleichtert." : "Mein Kaktus. Und mittendrin ... steckt mein Schlüssel!"),
    nimm: autsch, benutze: autsch, druecke: autsch, ziehe: autsch,
    rede: ["Na, du alter Stachel?", "Er gibt sich zugeknöpft."],
  },
  schluessel: { schau: "Mein Schlüssel! Wie kommt der in den Kaktus?", nimm: autsch, ziehe: autsch, benutze: autsch, druecke: autsch },
  fenster: {
    schau: ["Der Steffl, das Riesenrad und ein Himmel wie Marillenmarmelade.", "Und unten vor der Tür steht der schwarze Tesla."],
    oeffne: "Dann ist die ganze Wärme draußen.",
    benutze: "Dritter Stock. Ich nehm lieber die Tür.",
  },
  heizung: { schau: "Heizt. Meistens dann, wenn man sie nicht braucht.", druecke: "Warm. Sehr warm.", nimm: "Die ist angeschraubt. Und heiß." },
  rucksack: { schau: "Mein treuer Rucksack. War schon überall dabei.", nimm: rucksackNehmen, benutze: rucksackNehmen, ziehe: rucksackNehmen, oeffne: "Alles drin. Ich muss ihn nur noch mitnehmen." },
  bett: {
    schau: (g) => g.sag(g.s.broesel ? "Paprikachips, eindeutig. Und ich war es nicht." : "Mein Bett. Fast ordentlich gemacht."),
    benutze: hinlegen, nimm: "Das Bett bleibt da. Leider.", druecke: "Knirsch. Komisch, das Bett knirscht.",
    ziehe: "Darunter: Staub, ein Socken und zwei Euro von 2009.",
    rede: "Bis später, du Schönes.",
  },
  outfitAlltag: outfit("alltag", "Weste und Jeans. Damit kann man nichts falsch machen.", "Wieder ganz der Alte."),
  outfitHemd: outfit("hemd", "Hemd und Sakkohose. Für die feinen Anlässe.", "Schick. Fast wie der im Fernsehen."),
  outfitBade: outfit("bade", "Badehose und Schlapfen. Im Dezember. Warum nicht?", "Das Training hat sich ausgezahlt!"),
  handy: {
    schau: "Mein Handy. Schon wieder eine Nachricht.",
    nimm: handyNehmen, benutze: handyNehmen, ziehe: handyNehmen,
    druecke: "Zuerst nehm ich es einmal in die Hand.",
    rede: "Hallo? ... Niemand dran.",
  },
  lichtschalter: {
    schau: (g) => g.sag(g.s.lichtAus ? "Zum Glück leuchtet der im Finstern." : "Der Lichtschalter. Ein, aus. Mehr kann er nicht."),
    benutze: lichtUmschalten, druecke: lichtUmschalten, oeffne: lichtUmschalten, schliesse: lichtUmschalten,
    ziehe: "Den muss man drücken, nicht ziehen.",
  },
  pultlade: {
    schau: (g) => g.sag(!g.s.pultladeOffen ? "Die Lade vom Computertisch. Was war da noch einmal drin?" : g.s.buchAmTisch ? "Leer." : "Da liegt ein dickes Buch drin."),
    oeffne: pultlade(true), ziehe: pultlade(true), benutze: (g) => pultlade(!g.s.pultladeOffen)(g),
    schliesse: pultlade(false), druecke: pultlade(false),
  },
  buch: {
    schau: (g) => g.sag(g.s.buchOffen ? "Innen ausgeschnitten. Ein perfektes Versteck." : "„Steuerrecht leicht gemacht“. Das schlägt garantiert niemand freiwillig auf."),
    nimm: async (g) => {
      if (g.s.buchAmTisch) return g.sag("Das lass ich am Tisch liegen.");
      await g.greif();
      g.s.buchAmTisch = true;
      await g.sag("Ganz schön leicht für so ein dickes Buch. Ich leg es einmal auf den Tisch.");
    },
    benutze: buchAufschlagen, oeffne: buchAufschlagen,
    schliesse: async (g) => {
      if (!g.s.buchOffen) return g.sag("Es ist eh zu.");
      await g.greif();
      g.s.buchOffen = false;
    },
    rede: "Bücher reden nur, wenn man sie aufschlägt.",
  },
  geld: {
    schau: "Lauter Fünfziger! Wer versteckt denn da sein Geld? ... Hoffentlich ich.",
    nimm: async (g) => {
      await g.greif();
      g.s.geldGenommen = true;
      g.gib("geld");
      await g.sag("Das kann ich sicher noch brauchen.");
    },
  },
  fernseher: {
    schau: (g) => g.sag(g.s.fernseherAn ? "James Bond. Geschüttelt, nicht gerührt." : "Ein echter Röhrenfernseher. Schwerer als ich."),
    benutze: fernsehen, druecke: fernsehen, oeffne: fernsehen, schliesse: fernsehen,
    nimm: "Den heb ich nicht. Mein Kreuz ist mir heilig.",
    rede: (g) => g.sag(g.s.fernseherAn ? "Hinter dir! ... Er hört nie auf mich." : "Er schweigt. Er ist ja auch aus."),
  },
  tvkasten: { schau: "Videorekorder und Kassetten. Alle brav zurückgespult.", oeffne: "Lauter Agentenfilme. Und ein Hochzeitsvideo.", nimm: "Die Kassetten bleiben da." },
  flughafen: {
    schau: ["Der Flughafen. Einer startet, einer landet.", "Irgendwann sitz ich da auch wieder drin."],
    oeffne: "Bei dem Lärm? Sicher nicht.",
    benutze: "Ich nehm die Tür. Und dann vielleicht den Flieger.",
    rede: "Guten Flug!",
  },
  teppich: {
    schau: (g) => g.sag(g.s.messerGenommen ? "Jetzt ist er wieder schön flach." : g.s.teppichOffen ? "Unter der Ecke liegt ein Buttermesser." : "Der Teppich hat da einen kleinen Hügel. Das gehört nicht so."),
    ziehe: teppichEcke(true), oeffne: teppichEcke(true), nimm: teppichEcke(true), benutze: teppichEcke(true),
    schliesse: teppichEcke(false),
    druecke: (g) => (g.s.teppichOffen ? teppichEcke(false)(g) : g.sag(g.s.messerGenommen ? "Schön weich." : "Da drunter ist etwas Hartes.")),
  },
  messer: {
    schau: "Ein Buttermesser. Keine Butter weit und breit.",
    nimm: async (g) => {
      await g.greif();
      g.s.messerGenommen = true;
      g.gib("messer");
      await g.sag("Ein Buttermesser kann man immer brauchen.");
    },
  },
  computer: {
    schau: "Mein PC. Er macht gerade ein Update. Seit gestern.",
    benutze: ["Bitte schalten Sie den Computer nicht aus.", "Das kann jetzt ein bisserl dauern."],
    druecke: "Ich drück da jetzt lieber nichts, sonst fängt er von vorne an.",
    schliesse: "Nicht ausschalten! Er ist gleich fertig.",
    rede: "Komm schon, nur noch drei Prozent.",
  },
  schreibtisch: { schau: "Mein Schreibtisch. So aufgeräumt war er noch nie.", oeffne: pultlade(true), schliesse: pultlade(false) },
};

// Gegenstand aus dem Inventar mit etwas im Raum benutzen
export const KOMBINATIONEN = {
  zange: {
    kaktus: async (g) => {
      if (g.s.schluesselGenommen) return g.sag("Der hat für heute genug mitgemacht.");
      await g.greif();
      g.s.schluesselGenommen = true;
      g.gib("schluessel");
      await g.sag("Gaaanz vorsichtig ...");
      await g.pose("Ha! Ich hab den Schlüssel!");
    },
    computer: "Mit der Zange an den PC? Verlockend. Aber nein.",
    poster: "Da kommen höchstens Handschuhe ran, keine Zange.",
    tuer: "Das ist eine Grillzange, kein Dietrich.",
  },
  schluessel: {
    tuer: async (g) => {
      if (g.s.tuerOffen) return g.sag("Die ist schon offen.");
      await g.greif();
      g.s.tuerOffen = true;
      await g.sag("Offen! Nichts wie raus hier.");
    },
    schublade: "Die Schublade hat gar kein Schloss.",
  },
};
KOMBINATIONEN.geld = {
  tuer: "Bestechen lässt sie sich nicht.",
  buch: "Da war es lang genug drin.",
  computer: "Online-Banking hab ich mir anders vorgestellt.",
};
KOMBINATIONEN.messer = {
  tuer: "Mit dem Buttermesser? Das klappt nur im Film.",
  kaktus: "Zu kurz. Da hab ich sofort wieder Stacheln im Finger.",
  schluessel: "Zu kurz. Da hab ich sofort wieder Stacheln im Finger.",
  fernseher: "Mit Metall in den Fernseher? Ich bin ja nicht lebensmüde.",
  computer: "Schmiert der PC, liegt's nicht an der Butter.",
  bett: "Brösel hätten wir ja. Fehlt nur noch die Butter.",
};
KOMBINATIONEN.handy = {
  tuer: "Das Handy kann viel. Diese Tür aufsperren kann es nicht.",
  computer: "Die zwei reden schon lange nicht mehr miteinander.",
};
KOMBINATIONEN.zange.schluessel = KOMBINATIONEN.zange.kaktus;
