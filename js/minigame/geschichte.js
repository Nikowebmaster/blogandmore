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
  steinchen: { name: "Steinchen", schau: "Eine Handvoll Steinchen. Klein genug, dass nichts kaputtgeht." },
  kebab: {
    name: "Kebab", schau: "Mit allem und mit viel scharf. Es dampft noch.",
    benutze: async (g) => {
      await g.essen();
      g.verbrauche("kebab");
      g.s.satt = true;
      await g.sag(g.s.kleidung === "bade" ? "Na geh! Alles auf den Bauch getropft. Praktisch, das wasch ich im Freibad ab." : "Na geh! Jetzt hab ich mir das ganze Gewand angepatzt.");
      await g.pose("Mahlzeit! Das war der beste Kebab der Stadt.");
      await g.sag("So, satt bin ich. Jetzt kann ich zu Margit. Ihr Mixer ist kaputt.");
    },
  },
  pommes: {
    name: "Pommes", schau: "Goldgelb und viel zu heiß. Freibadpommes sind die besten Pommes.",
    benutze: async (g) => {
      await g.essen("pommes");
      g.verbrauche("pommes");
      await g.pose("Weg sind sie. Und kein einziger Fleck!");
    },
  },
  rucksack: { name: "Rucksack", schau: "Jause, Pflaster, Ladekabel. Ich bin bereit für alles." },
};

export const START = [
  "Der letzte Sonntag im August. Und ich, Chris MacKracken, häng hier drin fest.",
  "Hunger hab ich auch. Also: zuerst raus, dann essen.",
  "Aber wo hab ich schon wieder den Schlüssel?",
];

// Wenn man ihn selbst antippt
export const POSE_SPRUECHE = ["Läuft bei mir.", "Na, wer ist der Beste?", "Peng, peng!", "Passt, wackelt und hat Luft."];
// Einmal je Besuch, wenn er am X6 vorbeigeht
export const BEIM_X6 = (g) => g.sag("Eh kloar, ein typischer Typ!");

// Freibad: Die Kassafrau macht das Fenster auf, grüßt und macht es wieder zu
export const KASSAGRUSS = async (g) => {
  const schieb = async (auf) => {
    g.s.kassaAuf = auf;
    g.s.kassaSeit = performance.now();
    await g.warte(400);
  };
  await schieb(true);
  await g.sag("Hallo Chris!", "kassafrau");
  await schieb(false);
};

export const DAMENSPRUCH = (g) => g.sag(
  g.s.kleidung !== "bade" ? "So viel Gewand bei der Hitze, Chris? Das ist ein Freibad, nicht der Opernball!"
    : g.s.arschbomben ? "Achtung, da kommt er wieder! Handtücher in Sicherheit!"
      : "Na, Chris, trägst du die Badehose oder trägt sie dich?",
  "blonde",
);


// Das reden die zwei Stammgäste nebenbei, solange man in der Nähe ist
export const STAMMGAESTE = [
  ["duenn", "Ich sag dir, das hier ist der beste Kebab."],
  ["dick", "Der beste der Stadt? Der beste der Welt!"],
  ["duenn", "Und der X6 da drüben, das ist noch ein Auto."],
  ["dick", "Viel besser als der Tesla daneben."],
  ["duenn", "Und was braucht der X6 so?"],
  ["dick", "Acht Liter im Schnitt! Im Sommer, am Weg in die Türkei."],
  ["duenn", "Nur acht Liter? Mit den Felgen?"],
  ["dick", "Acht Liter. Und der Tesla hängt noch in Graz an der Steckdose."],
];
export const SELBST_FLECK = "Gut schau ich aus. Bis auf die Kebabflecken.";
export const SELBST = "Chris MacKracken, das bin ich. Gut schau ich aus, und die Uhr passt auch.";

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
 * g.gib(), g.musik(), g.fernsehen(), g.tippen(), g.umziehen(), g.liegen(), g.pose() (Fingerpistolen mit Grinsen) g.wechsle() (Raum),
 * g.blinken(), g.waehleFahrziel(), g.fahre(), g.losfahren() (Tesla), g.werfen(), g.essen(), g.bahn(), g.eintauchen(), g.geh(), g.warte(),
 * g.verbrauche() (Gegenstand weg), g.ort() und g.ende(). g.sag(text, "marco") lässt eine Nebenfigur reden.
 */
const lade = async (g, auf) => {
  if (g.s.ladeOffen === auf) return g.sag(auf ? "Die ist schon offen." : "Die ist schon zu.");
  await g.greif();
  g.s.ladeOffen = auf;
  if (auf && !g.s.zangeGenommen) await g.sag("Schau an, eine Grillzange. Zwischen den Socken.");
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

/* ---------- Straße ---------- */

const heim = async (g) => {
  await g.wechsle("zimmer", 40, 131, "vorne");
};

const teslaAuf = async (g) => {
  if (g.s.teslaOffen) return g.sag("Er ist schon offen. Einsteigen, bitte!");
  await g.greif();
  g.s.teslaOffen = true;
  await g.blinken();
  await g.pose("Klick, offen. Kein Schlüssel, nur ein Handy. Zukunft!");
};

const einsteigen = async (g) => {
  if (!g.s.teslaOffen) return g.sag("Zugesperrt. Der Schlüssel dafür ist mein Handy.");
  const ziel = await g.waehleFahrziel();
  const hier = g.ort();
  if (ziel === "heim") return hier === "strasse" ? g.sag("Da bin ich schon. Die kürzeste Fahrt aller Zeiten.") : g.fahre("strasse", 276, 202);
  if (ziel === "kebab") {
    if (hier === "kebab") return g.sag("Da steh ich schon. Man riecht es.");
    await g.fahre("kebab", 150, 202);
    return g.sag(g.s.satt ? "Schon wieder da. Der Magen denkt mit." : "Mmmh, wie das duftet. Mein Magen knurrt schon im Takt.");
  }
  if (ziel === "freibad") {
    if (hier === "freibad") return g.sag("Da bin ich schon. Man riecht das Chlor.");
    await g.fahre("freibad", 120, 262);
    return g.sag(g.s.kleidung === "bade" ? "Sommer, Sonne, Chlorgeruch. Herrlich!" : "Herrlich! Nur die Badehose hängt noch daheim im Kasten.");
  }
  if (ziel === "margit") {
    if (!g.s.satt) return g.sag("Zu Margit? Mit leerem Magen repariere ich keinen Mixer. Zuerst essen.");
    await g.losfahren();
    return g.ende();
  }
};

/* ---------- Kebabstand ---------- */

const bargeldSuchen = (g) => g.sag(g.hat("geld")
  ? "Zum Glück hab ich Bares eingesteckt."
  : "Bargeld ... Moment. Daheim hab ich doch was versteckt! Irgendwo beim Computer.");

const bestellen = async (g) => {
  const er = (text) => g.sag(text, "kebabmann");
  if (g.s.kebabGekauft) {
    await er(g.s.satt ? "Na, hat's geschmeckt?" : "Iss, solange es warm ist!");
    return g.sag(g.s.satt ? "Hervorragend. Ich komm wieder." : "Hast recht.");
  }
  if (g.s.bestellt) {
    await er("Dein Kebab ist fertig. Fehlt nur noch das Geld.");
    return bargeldSuchen(g);
  }
  await er("Servus! Was darf's sein?");
  await g.sag("Ein Kebab mit allem, bitte.");
  await er("Mit scharf?");
  await g.sag("Mit viel scharf.");
  await er("Macht sechs fünfzig.");
  g.s.bestellt = true;
  await g.sag("Geht das mit Karte? Oder mit dem Handy?");
  await er("Karte? Handy? Nein, nein. Nur bar. Wegen der Steuern, du verstehst.");
  return bargeldSuchen(g);
};

const zahlen = async (g) => {
  if (g.s.kebabGekauft) return g.sag("Bezahlt ist schon. Zweimal zahl ich nicht.");
  if (!g.s.bestellt) await bestellen(g);
  await g.greif();
  await g.sag("Bitte sehr, ein Fünfziger. In bar.");
  await g.sag("So ist's brav. Hier dein Restgeld und dein Kebab. Mahlzeit!", "kebabmann");
  g.s.kebabGekauft = true;
  g.gib("kebab");
  await g.pose("Endlich! Gleich hineinbeißen!");
};

const stammgaeste = async (g) => {
  await g.sag("Servus, die Herren! Ist der Kebab hier gut?");
  await g.sag("Gut? Das ist der beste!", "duenn");
  await g.sag("Bist du der mit dem Tesla? Der X6 ist besser. Viel besser.", "dick");
  await g.sag("Der braucht nur acht Liter im Schnitt. Im Sommer, bis in die Türkei!", "dick");
  await g.sag("Meiner braucht gar keinen Liter.");
  await g.sag("... Aber der X6 ist schöner.", "duenn");
  await g.sag(g.s.satt ? "Beim Kebab habt ihr jedenfalls recht." : "Beim Kebab glaub ich euch das sofort.");
};

/* ---------- Freibad ---------- */

const ohneBadehose = (g) => g.s.kleidung !== "bade" && g.sag("In dem Gewand geh ich nicht ins Wasser. Die Badehose hängt daheim im Kasten.");

const rutschen = async (g) => {
  if (g.s.kleidung !== "bade") return ohneBadehose(g);
  await g.bahn("rutscheHinauf");
  await g.sag("Bahn frei!");
  await g.bahn("rutscheHinunter");
  await g.eintauchen(0.9, 1096, 258);
  await g.pose("Noch einmal! Noch einmal!");
};

// Nach jeder Arschbombe geht er zu den Damen hinüber und holt sich das Lob ab
const arschbombe = async (g, sprung, gross, spruch) => {
  await g.bahn(sprung);
  await g.eintauchen(gross, 1240, 258);
  await g.pose(spruch);
  await g.geh(1352, 266);
  const erste = !g.s.arschbomben++;
  if (erste) {
    await g.sag("Chris! Das war die beste Arschbombe, die wir jemals gesehen haben!", "blonde");
    await g.sag("Die allerbeste! Ich bin bis zum Hut nass.", "bruenette");
    return g.pose("Man tut, was man kann.");
  }
  await g.sag("Schon wieder! Das ist jetzt die beste Arschbombe aller Zeiten!", g.s.arschbomben % 2 ? "blonde" : "bruenette");
};

const vomDreier = async (g) => {
  if (g.s.kleidung !== "bade") return ohneBadehose(g);
  await g.bahn("dreierHinauf");
  await g.sag("Drei Meter. Jetzt zeig ich euch eine Arschbombe!");
  await arschbombe(g, "dreierSprung", 1.6, "ARSCHBOMBE! Das halbe Becken ist leer.");
};

const vomFuenfer = async (g) => {
  if (g.s.kleidung !== "bade") return ohneBadehose(g);
  await g.bahn("fuenferHinauf");
  await g.sag("Uiuiui. Von unten hat das viel niedriger ausgeschaut.");
  await g.sag("Turbo Boost! ARSCHBOMBE!");
  await arschbombe(g, "fuenferSprung", 2.3, "Vom Fünfer! Das hat man bis zur Brauerei gehört.");
};

const damenReden = async (g) => {
  if (g.s.arschbomben) {
    await g.sag("Na, wie war ich?");
    await g.sag("Das war die beste Arschbombe, die wir jemals gesehen haben!", "bruenette");
    return g.sag("Und wir liegen jeden Sommer neben dem Sprungturm. Wir kennen uns aus.", "blonde");
  }
  await g.sag("Servus, die Damen! Ist die Sonne stark genug?");
  await g.sag("Stark genug. Du stehst nur gerade davor.", "blonde");
  await g.sag("Zeig uns lieber eine ordentliche Arschbombe!", "bruenette");
  await g.sag("Eine Arschbombe? Da seid ihr beim Richtigen.");
};

const kassaReden = (g) => KASSAGRUSS(g).then(() => g.sag("Servus! Und schon ist wieder zu."));

const pommesBestellen = async (g) => {
  if (g.hat("pommes")) return g.sag("Zuerst ess ich die eine Portion auf.");
  await g.sag("Eine Portion Pommes, bitte. Nehmen Sie auch nur Bargeld?");
  await g.sag("Aber geh! Handy hinhalten, piep, fertig.", "pommesfrau");
  await g.greif();
  g.gib("pommes");
  await g.sag("Na also, es geht ja. Das erzähl ich dem Kebabmann.");
  await g.sag("Und jetzt gleich essen, solange sie heiß sind.");
};

/* ---------- Marco ---------- */

const steineNehmen = async (g) => {
  if (!g.s.gelaeutet) return g.sag("Steinchen. Was soll ich damit? Noch hab ich keine Idee.");
  await g.greif();
  g.s.steinchenGenommen = true;
  g.gib("steinchen");
  await g.sag("Eine Handvoll reicht. Jetzt brauch ich nur noch ein Fenster.");
};

const marcoWecken = async (g) => {
  const er = (text) => g.sag(text, "marco");
  await g.werfen();
  g.verbrauche("steinchen");
  await g.sag("Klack, klack! Marco! Aufwachen!");
  g.s.marcoDa = true;
  await er("Wer schmeißt da mit Steinen? ... Ah, du bist es!");
  g.s.marcoWinkt = true;
  await er("Servus, Chris!");
  g.s.marcoWinkt = false;
  await g.sag("Servus, Marco! Hast du jetzt noch geschlafen?");
  await er("In der Arbeit hab ich so viele Ventile drehen müssen. Da hab ich heute länger geschlafen.");
  if (g.s.ventilWarOffen) {
    await er("Sag einmal, warum ist denn mein Garten so nass?");
    await g.sag("Äh ... Tau. Ganz viel Tau.");
  }
  await er("Bald fahr ich mit dem RS4 zur Tankstelle.");
  await g.sag("Schon wieder? Der trinkt ja mehr als wir zwei zusammen.");
  g.s.marcoWinkt = true;
  await er("Baba, bis später!");
  g.s.marcoWinkt = false;
  g.s.marcoDa = false;
  g.s.marcoGeweckt = true;
};

const ventilDrehen = async (g) => {
  await g.greif();
  g.s.ventilOffen = !g.s.ventilOffen;
  if (g.s.ventilOffen) {
    g.s.ventilWarOffen = true;
    await g.sag("Links herum, rechts herum ...");
    await g.sag("Ups. Marco, dein Rasen ist jetzt gegossen!");
  } else await g.sag("Zu. Ich war gar nicht da.");
};

const laeuten = async (g) => {
  if (g.s.marcoGeweckt) return g.sag("Den lass ich jetzt in Ruhe. Er muss ja noch tanken fahren.");
  await g.greif();
  await g.sag("Ding dong!");
  await g.sag("Marco? ... Keiner macht auf. Aber oben brennt Licht.");
  g.s.gelaeutet = true;
  if (!g.s.steinchenGenommen) await g.sag("Hm, da liegen Steinchen am Boden. Ob die helfen könnten?");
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
  const erstesMal = !g.s.warDraussen;
  await g.wechsle("strasse", 105, 200, "vorne");
  g.s.warDraussen = true;
  if (g.s.kleidung === "bade") return g.sag("In Schlapfen auf die Straße. Passt, das Freibad ist gleich da vorne.");
  if (erstesMal) await g.sag("Frische Luft! Und da steht er ja, mein Tesla.");
};

export const REAKTIONEN = {
  tuer: {
    gehe: hinaus,
    schau: (g) => g.sag(g.s.tuerOffen ? "Dahinter wartet das Abenteuer. Und das Stiegenhaus." : "Die Wohnungstür. Dahinter wartet das Abenteuer."),
    oeffne: tuerAuf, druecke: tuerAuf, ziehe: tuerAuf, benutze: tuerAuf,
    schliesse: (g) => g.sag(g.s.tuerOffen ? "Jetzt, wo sie endlich offen ist? Sicher nicht." : "Zu ist sie schon. Das ist ja das Problem."),
    rede: "Sesam, öffne dich! ... War einen Versuch wert.",
  },
  haustuer: {
    gehe: heim, oeffne: heim, benutze: heim, druecke: heim, ziehe: heim,
    schau: "Meine Haustür. Oben brennt noch Licht, typisch.",
  },
  hausnummer: { schau: "Nummer 5. Da wohn ich. Leicht zu merken.", nimm: "Dann findet mich ja keiner mehr." },
  zimmerfenster: { schau: (g) => g.sag(g.s.musikAn ? "Mein Zimmer. Die Technics hört man bis auf die Straße." : g.s.lichtAus ? "Mein Zimmer. Finster, aber der Kaktus hält die Stellung." : "Mein Zimmer. Der Kaktus hält die Stellung.") },
  haus: { schau: "Mein Haus. Ziegeldach, dicke Mauern, dünne Nachbarwände." },
  tesla: {
    schau: ["Mein Model 3. Schwarz, mit Felgen in Anthrazit.", "Das goldene Pferd am Kotflügel hat sonst keiner.", "Leise wie eine Katze. Nur schneller."],
    oeffne: einsteigen, benutze: einsteigen, ziehe: einsteigen,
    druecke: "Nicht auf den Lack greifen! Das gibt Fingerabdrücke.",
    rede: "Na, voll geladen?",
    nimm: "Einstecken geht nur beim Laden.",
  },
  wegweiser: {
    schau: "Da geht's zu Marco. Er hat ein eigenes Schild. Ich nicht.",
    gehe: "Dem Pfeil nach, dann kann nichts schiefgehen.",
    nimm: "Dann findet ihn ja keiner mehr. Verlockend.",
  },
  freibad: {
    schau: ["Im Freibad ist was los! Auf der Rutsche stehen sie Schlange.", "Und die Wiese ist voll. Kein Platz mehr für mein Handtuch."],
    gehe: (g) => g.sag(g.s.kleidung === "bade" ? "Angezogen wär ich ja richtig. Aber da fahr ich mit dem Tesla vor." : "In dem Gewand? Die Badehose hängt oben im Kasten."),
    rede: "Heee, ist das Wasser warm? ... Zu laut dort, die hören mich nicht.",
  },
  brauerei: { schau: ["Die Brauerei. Wenn der Wind passt, riecht man das Malz bis ins Schlafzimmer.", "Der Wind passt oft."], gehe: "Zu Fuß übers Feld? Ich hab einen Tesla." },
  flughafenFern: { schau: "Ganz hinten, der Flughafen. Von oben im Zimmer sieht man ihn besser." },
  felder: { schau: "Felder, so weit das Auge reicht. Also bis zur Brauerei.", nimm: "Ein Feld passt in keinen Rucksack." },
  ventile: {
    schau: ["Ventile, Drehräder, Rohre. Andere haben Gartenzwerge.", "Marco sagt, das kann man alles noch brauchen."],
    nimm: "Viel zu schwer. Und Marco hat sie sicher gezählt.",
    benutze: "Die hängen nirgends dran. Das große da hinten schon eher.",
    ziehe: "Rührt sich keinen Millimeter.", druecke: "Rührt sich keinen Millimeter.",
  },
  grossesVentil: {
    schau: (g) => g.sag(g.s.ventilOffen ? "Da kommt ordentlich Druck heraus." : "Das größte Drehrad von allen. Es schreit förmlich danach."),
    benutze: ventilDrehen, druecke: ventilDrehen, ziehe: ventilDrehen, oeffne: ventilDrehen, schliesse: ventilDrehen,
    nimm: "Das ist einbetoniert.",
  },
  klingel: { schau: "MARCO steht drauf. In Messing, wie es sich gehört.", benutze: laeuten, druecke: laeuten, nimm: "Das Schild bleibt bei Marco." },
  steinchen: { schau: (g) => g.sag(g.s.gelaeutet ? "Steinchen. Genau die richtige Größe für eine Fensterscheibe." : "Lauter kleine Steinchen. Marco sollte einmal kehren."), nimm: steineNehmen, benutze: steineNehmen, ziehe: steineNehmen },
  marcoFenster: {
    schau: (g) => g.sag(g.s.marcoGeweckt ? "Marco macht sich fertig. Der RS4 hat Durst." : "Marcos Fenster, mit Balkon. Es brennt Licht. Er muss daheim sein."),
    benutze: "Zu hoch. Da komm ich so nicht hin.", oeffne: "Zu hoch. Da komm ich so nicht hin.", druecke: "Zu hoch. Da komm ich so nicht hin.",
    rede: "MARCO! ... Der schläft wie ein Stein.",
  },
  marcoTuer: {
    schau: "Marcos Haustür. Daneben ist die Klingel.",
    oeffne: "Zugesperrt. Ich könnte läuten.", benutze: "Zugesperrt. Ich könnte läuten.", druecke: "Zugesperrt. Ich könnte läuten.",
    rede: "Marco? Bist du da?",
  },
  marcoHaus: { schau: "Hier wohnt Marco. Man erkennt es am Garten." },
  audi: {
    schau: ["Marcos Audi RS4 Avant, Baujahr 2015. In Grau.", "Ein Kombi, der klingt wie ein Gewitter."],
    oeffne: "Abgesperrt. Marco kennt mich zu gut.", benutze: "Abgesperrt. Marco kennt mich zu gut.",
    nimm: "Schön wär's.", druecke: "Wenn da die Alarmanlage losgeht, hört man das bis zur Brauerei.",
    rede: "Brumm? ... Er schläft.",
  },
  kebabmann: { rede: bestellen, benutze: bestellen, schau: "Der Meister persönlich. Das Messer sitzt, der Schmäh auch.", nimm: "Der bleibt, wo er ist. Sonst gibt's kein Kebab." },
  duenn: { schau: "Schlank, Boxerschnitt, grünes T-Shirt. Der kennt sicher jeden Kebabstand der Stadt.", rede: stammgaeste, benutze: stammgaeste, nimm: "Der steht hier gut." },
  dick: { schau: "Glatze, Vollbart, weißer Trainingsanzug. Und kein einziger Saucenfleck. Respekt!", rede: stammgaeste, benutze: stammgaeste, nimm: "Den? Mit meinem Kreuz?" },
  spiess: { schau: "Er dreht sich, und ich schau zu. Besser als Fernsehen.", nimm: "Den ganzen? Führ mich nicht in Versuchung.", benutze: "Das überlass ich dem Profi." },
  kuehlschrank: { schau: "Kalte Getränke in allen Farben. Die gelben sind am schnellsten weg.", nimm: "Zuerst der Kebab, dann das Getränk.", oeffne: "Der geht nur von innen auf." },
  schildBar: { schau: "NUR BAR steht da. Deutlicher geht's nicht." },
  leuchtschild: { schau: ["IN KEBAB WE TRUST. Dem ist nichts hinzuzufügen.", "Nur der Wackelkontakt gehört einmal repariert."], druecke: "Einmal draufhauen? Hilft beim Fernseher auch." },
  kebabstand: { schau: "Klein, aber oho. Die besten Stände sind immer an einer Ecke.", rede: "Hallo? Ah, der Meister steht im linken Fenster." },
  x6: {
    schau: ["Ein BMW X6, erste Generation. Schwarz, versteht sich.", "So tief, dass kein Bierdeckel mehr drunterpasst. Und Felgen wie vom Traktor.", "In den hinteren Fenstern kleben Turkish-Airlines-Sticker. Der fliegt wohl gern.", "Und er steht am Behindertenparkplatz. Ausweis seh ich keinen. Na servas."],
    oeffne: "Nicht mein Auto. Und nicht mein Stil.", benutze: "Nicht mein Auto. Und nicht mein Stil.",
    druecke: "Noch tiefer geht der nicht.", rede: "Na, wie ist die Luft da unten?",
  },
  dreier: { schau: "Das Dreimeterbrett. Zum Aufwärmen.", benutze: vomDreier, gehe: vomDreier, druecke: "Es wippt. Gutes Zeichen. Oder schlechtes." },
  fuenfer: { schau: (g) => g.sag(g.s.arschbomben ? "Der Fünfer. Für die ganz großen Arschbomben." : "Der Fünfer. Da oben ist die Luft schon dünner."), benutze: vomFuenfer, gehe: vomFuenfer, rede: "Du machst mir keine Angst. Ein bisserl vielleicht." },
  sprungturm: { schau: "Der Sprungturm. Unten drei Meter, oben fünf.", benutze: vomDreier },
  rutsche: { schau: "Die Rutsche! Offiziell für Kinder. Aber wer kontrolliert das schon?", benutze: rutschen, gehe: rutschen },
  schwimmer: {
    schau: "Das Becken. Angenehme 24 Grad, sagen die, die schon drin sind.", rede: "Ist es kalt? ... Alle sagen Nein und zittern.",
    gehe: "Über die Leiter? Ich geh doch nicht wie ein Pensionist hinein. Ich spring!", benutze: "Ich spring lieber vom Turm. Oder ich rutsche.",
  },
  liegewiese: { schau: "Die Liegewiese. Um zehn in der Früh liegt da schon auf jedem Fleck ein Handtuch.", nimm: "Die Wiese gehört allen. Und den Ameisen.", benutze: "Kein Platz mehr frei. Ich hätt mein Handtuch gestern hinlegen sollen." },
  damen: { schau: "Zwei Damen in der Sonne. Sehr entspannt, sehr elegant. Ich zieh einmal den Bauch ein.", rede: damenReden, benutze: "Frag ich lieber höflich.", nimm: "Also bitte! Man redet miteinander." },
  pommesfrau: { schau: "Sie hat die Fritteuse im Griff. Und die Warteschlange auch.", rede: pommesBestellen, benutze: pommesBestellen },
  pommestheke: { schau: "Die Pommestheke. Das Herz von jedem Freibad.", rede: pommesBestellen, benutze: pommesBestellen, nimm: "Eine Portion reicht mir." },
  kassafrau: { schau: "Die gute Seele vom Freibad. Sie kennt mich, seit ich Schwimmflügel getragen hab.", rede: kassaReden, benutze: kassaReden, oeffne: kassaReden, druecke: kassaReden },
  kassa: { schau: "Eintritt fünf Euro. Stammgäste winkt sie durch.", rede: kassaReden, benutze: kassaReden },
  behindertenschild: { schau: ["Ein Behindertenparkplatz. Und wer steht drauf? Der X6.", "Tief ist er ja, aber das zählt nicht als Ausweis."], nimm: "Das Schild bleibt. Der X6 sollte weg." },
  parkschild: { schau: "Parkplatz. Um die Zeit sogar gratis." },
  seitengasse: { schau: "Eine Seitengasse. Führt zu anderen Kebabständen, aber wozu?", gehe: "Da war ich schon. Da gibt's kein Kebab." },
  wohnhaeuser: { schau: "Altbau. Hohe Räume, und immer riecht es nach Kebab. Beneidenswert." },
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
    benutze: "Erster Stock. Ich nehm lieber die Tür.",
  },
  heizung: { schau: "Heizt. Meistens dann, wenn man sie nicht braucht.", druecke: "Warm. Sehr warm.", nimm: "Die ist angeschraubt. Und heiß." },
  rucksack: { schau: "Mein treuer Rucksack. War schon überall dabei.", nimm: rucksackNehmen, benutze: rucksackNehmen, ziehe: rucksackNehmen, oeffne: "Alles drin. Ich muss ihn nur noch mitnehmen." },
  bett: {
    schau: (g) => g.sag(g.s.broesel ? "Paprikachips, eindeutig. Und ich war es nicht." : "Mein Bett. Fast ordentlich gemacht."),
    benutze: hinlegen, nimm: "Das Bett bleibt da. Leider.", druecke: "Knirsch. Komisch, das Bett knirscht.",
    ziehe: "Darunter: Staub, ein Socken und zwei Euro von 2009.",
    rede: "Bis später, du Schönes.",
  },
  outfitAlltag: outfit("alltag", "Weste und kurze Hose. Damit kann man nichts falsch machen.", "Wieder ganz der Alte."),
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
KOMBINATIONEN.steinchen = {
  marcoFenster: marcoWecken,
  marcoHaus: "Nicht an die Wand. Aufs Fenster muss ich zielen.",
  marcoTuer: "An die Tür klopfen kann ich auch ohne Steine.",
  audi: "Auf den RS4? Dann ist es aus mit der Freundschaft.",
  tesla: "Sicher nicht auf meinen Lack!",
  x6: "Lieber nicht. Den Besitzer will ich nicht kennenlernen.",
  zimmerfenster: "Da ist ja keiner daheim. Ich steh ja hier.",
};
KOMBINATIONEN.geld = {
  pommesfrau: async (g) => {
    await g.sag("Einen Fünfziger kann ich nicht wechseln. Nimm das Handy!", "pommesfrau");
    await g.sag("Verkehrte Welt.");
  },
  damen: "Geld herzeigen macht keinen guten Eindruck.",
  kebabmann: zahlen,
  tesla: "Der ist schon bezahlt.",
  audi: "Der kostet ein bisserl mehr.",
  tuer: "Bestechen lässt sie sich nicht.",
  buch: "Da war es lang genug drin.",
  computer: "Online-Banking hab ich mir anders vorgestellt.",
};
KOMBINATIONEN.messer = {
  tesla: "Sicher nicht. Der Lack!",
  audi: "Lieber nicht. Marco versteht viel Spaß, aber den nicht.",
  grossesVentil: "Da braucht man kein Messer, da braucht man Oberarme.",
  tuer: "Mit dem Buttermesser? Das klappt nur im Film.",
  kaktus: "Zu kurz. Da hab ich sofort wieder Stacheln im Finger.",
  schluessel: "Zu kurz. Da hab ich sofort wieder Stacheln im Finger.",
  fernseher: "Mit Metall in den Fernseher? Ich bin ja nicht lebensmüde.",
  computer: "Schmiert der PC, liegt's nicht an der Butter.",
  bett: "Brösel hätten wir ja. Fehlt nur noch die Butter.",
};
KOMBINATIONEN.handy = {
  pommesfrau: pommesBestellen,
  pommestheke: pommesBestellen,
  schwimmer: "Das Handy ins Wasser? Dann steht der Tesla für immer da.",
  damen: "Nach der Nummer fragen? Zuerst eine Arschbombe, dann schauen wir weiter.",
  kebabmann: async (g) => {
    await g.sag("Mit dem Handy zahlen geht nicht. Nur bar. Wegen der Steuern.", "kebabmann");
    await bargeldSuchen(g);
  },
  x6: "Falsches Auto. Meins ist das ohne Flugzeug-Sticker.",
  tesla: teslaAuf,
  audi: "Falsches Auto. Der will noch einen echten Schlüssel.",
  haustuer: "Die geht ganz altmodisch mit der Klinke auf.",
  tuer: "Das Handy kann viel. Diese Tür aufsperren kann es nicht.",
  computer: "Die zwei reden schon lange nicht mehr miteinander.",
};
KOMBINATIONEN.zange.grossesVentil = "Grillzange gegen Ventil. Eins zu null fürs Ventil.";
KOMBINATIONEN.schluessel.marcoTuer = "Mein Schlüssel passt nur bei Nummer 5.";
KOMBINATIONEN.zange.schluessel = KOMBINATIONEN.zange.kaktus;
