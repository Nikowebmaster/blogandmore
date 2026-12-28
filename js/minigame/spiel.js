// Spielablauf: Klicks, Gehen, Sprechen, Inventar und Kamera.
import { figurBild, liegendBild, FUSS_X, FUSS_Y, GEHBILDER } from "./figur.js";
import { BODEN, DINGE, dingBei, HUEGEL, RAUM_BREITE, RAUM_HOEHE, zeichneRaum } from "./raum.js";
import { schalteMusik, wecke } from "./musik.js";
import { GEGENSTAENDE, KOMBINATIONEN, POSE_SPRUECHE, REAKTIONEN, SELBST, standardSpruch, START, STOLPERN, VERBEN, ZU_FINSTER } from "./geschichte.js";

const $ = (id) => document.getElementById(id);
const canvas = $("mg-bild"), buehne = $("mg-buehne"), sprache = $("mg-sprache");
const satz = $("mg-satz"), verbFeld = $("mg-verben"), inventarFeld = $("mg-inventar"), endeKarte = $("mg-ende");
const ctx = canvas.getContext("2d");

const TEMPO = 62; // Raum-Pixel pro Sekunde
const klemme = (wert, min, max) => Math.min(max, Math.max(min, wert));

const neuerZustand = () => ({
  ladeOffen: false, kastenOffen: false, zangeGenommen: false, schluesselGenommen: false,
  rucksack: false, tuerOffen: false, musikAn: false,
  kleidung: "alltag", handyGenommen: false, fernseherAn: false, broesel: false,
  teppichOffen: false, messerGenommen: false, gestolpert: false,
  lichtAus: false, pultladeOffen: false, buchAmTisch: false, buchOffen: false, geldGenommen: false,
});

let s, held, inventar, verb, erstes, unterMaus, kameraX, sichtBreite = 320;
let ziel = null;        // { x, y, fertig } solange die Figur geht
let gespraech = null;   // laufende Sprechzeile, per Klick überspringbar
let beschaeftigt = false;
let letzteAktion = 0;
let runde = 0;          // zählt Neustarts, damit alte Abläufe nicht weiterlaufen

/* ---------- Anzeige ---------- */

function zeigeSatz() {
  const v = VERBEN.find((e) => e.id === verb).text;
  const worte = [v];
  if (erstes) worte.push(GEGENSTAENDE[erstes].name, "mit");
  if (unterMaus) worte.push(unterMaus);
  satz.textContent = worte.join(" ");
}

function zeigeVerben() {
  for (const knopf of verbFeld.children) knopf.setAttribute("aria-pressed", String(knopf.dataset.verb === verb));
}

function zeigeInventar() {
  inventarFeld.replaceChildren();
  if (!inventar.length) {
    const leer = document.createElement("p");
    leer.textContent = "Taschen leer";
    inventarFeld.append(leer);
  }
  for (const id of inventar) {
    const knopf = document.createElement("button");
    knopf.type = "button";
    knopf.textContent = GEGENSTAENDE[id].name;
    knopf.setAttribute("aria-pressed", String(erstes === id));
    knopf.addEventListener("click", () => inventarKlick(id));
    inventarFeld.append(knopf);
  }
}

function waehleVerb(id) {
  verb = id;
  erstes = null;
  unterMaus = "";
  zeigeVerben();
  zeigeInventar();
  zeigeSatz();
}

/* ---------- Bausteine für die Geschichte ---------- */

const warte = (ms) => new Promise((weiter) => setTimeout(weiter, ms));

function sag(text) {
  return new Promise((weiter) => {
    const ende = () => {
      clearTimeout(uhr);
      gespraech = null;
      sprache.hidden = true;
      held.spricht = false;
      weiter();
    };
    const uhr = setTimeout(ende, 1300 + text.length * 60);
    gespraech = { ende };
    sprache.textContent = text;
    sprache.hidden = false;
    held.spricht = true;
  });
}

async function greif() {
  held.greift = true;
  await warte(450);
  held.greift = false;
}

const kurzePause = (ms) => new Promise((weiter) => { // per Klick überspringbar
  const ende = () => { clearTimeout(uhr); gespraech = null; weiter(); };
  const uhr = setTimeout(ende, ms);
  gespraech = { ende };
});

// Die Pose: doppelte Fingerpistolen, Daumen hoch, Grinsen
async function pose(text) {
  held.blick = "vorne";
  held.pose = true;
  if (text) await sag(text);
  else await kurzePause(1700);
  held.pose = false;
}

function musik(an) {
  s.musikAn = an;
  schalteMusik(an);
}

// Ein paar Sekunden aufs Handy schauen, per Klick überspringbar
async function tippen() {
  held.tippt = performance.now();
  await kurzePause(3500);
  held.tippt = null;
}

function fernsehen(an) {
  s.fernseherAn = an;
}

// Einmal schnell im Kreis drehen, dabei wechselt die Kleidung
async function umziehen(was) {
  await greif();
  for (const [i, blick] of ["links", "vorne", "rechts", "hinten", "links", "vorne", "rechts", "hinten"].entries()) {
    if (i === 4) s.kleidung = was;
    held.blick = blick;
    await warte(90);
  }
}

// Hinlegen, etwas erleben, wieder aufstehen
async function liegen(erlebnis) {
  held.liegt = true;
  await warte(500);
  await erlebnis();
  held.liegt = false;
  held.blick = "vorne";
}

async function zappeln(text) {
  held.zappelt = true;
  await sag(text);
  held.zappelt = false;
}

function gib(id) {
  if (!inventar.includes(id)) inventar.push(id);
  zeigeInventar();
}

async function ende() {
  await pose("Auf ins Abenteuer!");
  musik(false);
  endeKarte.hidden = false;
  $("mg-neustart").focus({ preventScroll: true });
}

const spiel = { get s() { return s; }, sag, greif, gib, ende, pose, musik, fernsehen, tippen, umziehen, liegen, zappeln, hat: (id) => inventar.includes(id) };

/* ---------- Handlungen ---------- */

function geheZu(x, y) {
  ziel?.fertig(false);
  return new Promise((fertig) => {
    ziel = {
      x: klemme(x, BODEN.links, BODEN.rechts),
      y: klemme(y, BODEN.oben, BODEN.unten),
      fertig: (angekommen) => { ziel = null; fertig(angekommen); },
    };
  });
}

async function spieleAb(reaktion, ersatzVerb) {
  if (!reaktion) return sag(standardSpruch(ersatzVerb));
  if (typeof reaktion === "function") return reaktion(spiel);
  for (const zeile of [].concat(reaktion)) await sag(zeile);
}

async function handle(dingId, verbId, mitDing) {
  const meineRunde = runde;
  const ding = DINGE[dingId];
  if (!(await geheZu(...ding.ziel)) || meineRunde !== runde) return;
  held.blick = ding.blick;
  const reaktion = mitDing ? KOMBINATIONEN[mitDing]?.[dingId] : REAKTIONEN[dingId]?.[verbId];
  if (verbId === "gehe" && !reaktion) return;
  beschaeftigt = true;
  if (["schau", "rede"].includes(verbId)) await warte(250);
  await spieleAb(reaktion, verbId);
  if (meineRunde !== runde) return;
  beschaeftigt = false;
  waehleVerb("gehe");
}

async function inventarKlick(id) {
  letzteAktion = performance.now();
  if (gespraech) return gespraech.ende();
  if (beschaeftigt) return;
  if (verb === "benutze" && erstes && erstes !== id) {
    waehleVerb("gehe");
    return eigenerSpruch("Die zwei passen nicht zusammen.");
  }
  if (verb === "schau") {
    waehleVerb("gehe");
    return eigenerSpruch(GEGENSTAENDE[id].schau);
  }
  if (id === "rucksack") return eigenerSpruch("Den hab ich schon auf dem Rücken.");
  // Jedes andere Verb: Gegenstand in die Hand nehmen, danach das Ziel antippen
  const abwaehlen = erstes === id;
  waehleVerb(abwaehlen ? "gehe" : "benutze");
  erstes = abwaehlen ? null : id;
  zeigeInventar();
  zeigeSatz();
}

async function eigenerSpruch(text, mitPose = false) {
  const meineRunde = runde;
  ziel?.fertig(false);
  beschaeftigt = true;
  held.blick = "vorne";
  await (mitPose ? pose(text) : sag(text));
  if (meineRunde === runde) beschaeftigt = false;
}

function raumPunkt(ereignis) {
  const r = canvas.getBoundingClientRect();
  return {
    x: Math.round(kameraX) + ((ereignis.clientX - r.left) / r.width) * sichtBreite,
    y: ((ereignis.clientY - r.top) / r.height) * RAUM_HOEHE,
  };
}

// Nur Kopf und Oberkörper: der Boden hinter seinen Beinen bleibt begehbar
const trifftHeld = (x, y) => Math.abs(x - held.x) < 12 && y > held.y - 76 && y < held.y - 26;

let naechsterSpruch = 0;
const zuFinster = (id) => s.lichtAus && !DINGE[id].leuchtet;
const nameVon = (id) => (zuFinster(id) ? "etwas im Finstern" : DINGE[id].name);

function buehnenKlick(ereignis, erzwungenesVerb) {
  wecke(); // Ton darf der Browser erst nach einem Klick abspielen
  letzteAktion = performance.now();
  if (gespraech) return gespraech.ende();
  if (beschaeftigt || !endeKarte.hidden) return;
  const { x, y } = raumPunkt(ereignis);
  const finger = ereignis.pointerType === "touch";
  const id = dingBei(x, y, s, finger && y < 124 ? 9 : 0);
  const v = erzwungenesVerb ?? verb;
  // Er selbst zählt nur, wenn man nicht gerade etwas hinter ihm benutzen will
  if (trifftHeld(x, y) && !(id === "tuer" && s.tuerOffen)) {
    if (v === "gehe") return eigenerSpruch(POSE_SPRUECHE[naechsterSpruch++ % POSE_SPRUECHE.length], true);
    if (!id) {
      waehleVerb("gehe");
      return eigenerSpruch(SELBST);
    }
  }
  if (!id || (DINGE[id].amBoden && v === "gehe")) {
    unterMaus = "";
    zeigeSatz();
    geheZu(x, y);
    return;
  }
  unterMaus = nameVon(id);
  if (erzwungenesVerb) { verb = v; erstes = null; zeigeVerben(); zeigeInventar(); }
  zeigeSatz();
  if (zuFinster(id) && v !== "gehe") {
    waehleVerb("gehe");
    eigenerSpruch(ZU_FINSTER);
    return;
  }
  handle(id, v, v === "benutze" ? erstes : null);
}

/* ---------- Bild für Bild ---------- */

// Beim Vorbeigehen am Hügel im Teppich stolpert er; beim ersten Mal sagt er, was los ist
const STOLPERZEIT = 600;
async function stolpere() {
  const h = held;
  h.stolpertSeit = performance.now();
  h.haelt = true;
  await warte(STOLPERZEIT);
  h.stolpertSeit = null;
  if (!s.gestolpert) {
    s.gestolpert = true;
    for (const zeile of STOLPERN) await sag(zeile);
  }
  h.haelt = false;
}

function pruefeHuegel(vorherX) {
  if (s.teppichOffen || s.messerGenommen) return;
  const drueber = (vorherX - HUEGEL.x) * (held.x - HUEGEL.x) <= 0 && vorherX !== held.x;
  if (drueber && Math.abs(held.y - HUEGEL.y) < 17) stolpere();
}

function bewege(dt) {
  if (!ziel || held.haelt) return;
  const dx = ziel.x - held.x, dy = ziel.y - held.y;
  const weg = Math.hypot(dx, dy), schritt = TEMPO * dt;
  if (weg <= schritt) {
    held.x = ziel.x;
    held.y = ziel.y;
    held.strecke = 0;
    ziel.fertig(true);
    return;
  }
  const vorherX = held.x;
  held.x += (dx / weg) * schritt;
  held.y += (dy / weg) * schritt;
  held.strecke += schritt;
  // Steile Wege zeigen ihn von vorne oder hinten, sonst von der Seite
  if (Math.abs(dy) > Math.abs(dx)) held.blick = dy > 0 ? "vorne" : "hinten";
  else held.blick = dx > 0 ? "rechts" : "links";
  pruefeHuegel(vorherX);
}

function kameraZiel() {
  return klemme(held.x - sichtBreite / 2, 0, RAUM_BREITE - sichtBreite);
}

function stelleSpracheAuf() {
  if (sprache.hidden) return;
  const breite = buehne.clientWidth, faktor = breite / sichtBreite, halb = sprache.offsetWidth / 2;
  const kopfX = held.liegt ? LIEGT.x + 66 : held.x, kopfY = held.liegt ? LIEGT.y + 14 : held.y - 80;
  const x = klemme((kopfX - kameraX) * faktor, halb + 6, breite - halb - 6);
  const y = Math.max(4, kopfY * faktor - sprache.offsetHeight);
  sprache.style.transform = `translate(${Math.round(x - halb)}px, ${Math.round(y)}px)`;
}

// Nach 10 Sekunden ohne Klick wird ihm fad: Kopf kratzen, und sobald er sein Handy
// hat, abwechselnd damit herumtippen. Jeder Klick bricht das sofort ab, weil dann
// die Wartezeit neu beginnt.
const PAUSE = 10000, KRATZEN = 2600, HANDY = 6000, HANDGRIFF = 450;
function zeitvertreib(wartezeit) {
  const hatHandy = inventar.includes("handy");
  let t = wartezeit % (PAUSE + KRATZEN + (hatHandy ? PAUSE + HANDY : 0));
  if (t < PAUSE) return null;
  t -= PAUSE;
  if (t < KRATZEN) return Math.floor(t / 160) % 2 ? "kratzen1" : "kratzen0";
  t -= KRATZEN + PAUSE;
  if (t < 0) return null;
  return handyBild(t, HANDY);
}

function handyBild(t, dauer) {
  if (t < HANDGRIFF || t > dauer - HANDGRIFF) return "tasche";
  return Math.floor(t / 230) % 3 === 1 ? "handy1" : "handy0";
}

// Ohne Licht ist auch die Figur nur ein Schatten
const dunkleBilder = new WeakMap();
function beleuchtet(bild) {
  if (!s.lichtAus) return bild;
  if (!dunkleBilder.has(bild)) {
    const dunkel = document.createElement("canvas");
    dunkel.width = bild.width;
    dunkel.height = bild.height;
    const c = dunkel.getContext("2d");
    c.drawImage(bild, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = "rgba(5, 5, 18, 0.8)";
    c.fillRect(0, 0, dunkel.width, dunkel.height);
    dunkleBilder.set(bild, dunkel);
  }
  return dunkleBilder.get(bild);
}

// Linke obere Ecke des gedrehten Figurenbilds im Bett
const LIEGT = { x: 302, y: 67 };

let vorher = 0;
function bildSchritt(zeit) {
  const dt = Math.min(0.05, (zeit - vorher) / 1000);
  vorher = zeit;
  // Solange etwas passiert, beginnt die Wartezeit immer wieder von vorne
  if (beschaeftigt || ziel || gespraech) letzteAktion = zeit;
  const vertreib = held.tippt !== null ? handyBild(zeit - held.tippt, 3500) : zeitvertreib(zeit - letzteAktion);
  if (vertreib) held.blick = "vorne";
  bewege(dt);
  kameraX += (kameraZiel() - kameraX) * Math.min(1, dt * 5);

  ctx.setTransform(1, 0, 0, 1, -Math.round(kameraX), 0);
  zeichneRaum(ctx, s, zeit);
  const fx = Math.round(held.x), fy = Math.round(held.y);
  if (held.liegt) {
    const wackeln = held.zappelt ? Math.round(Math.sin(zeit / 45)) : 0;
    ctx.drawImage(beleuchtet(liegendBild({
      kleidung: s.kleidung,
      blinzelt: !held.zappelt,
      spricht: held.spricht && Math.floor(zeit / 130) % 2 === 0,
    })), LIEGT.x + wackeln, LIEGT.y + (held.zappelt ? Math.floor(zeit / 110) % 2 : 0));
    stelleSpracheAuf();
    requestAnimationFrame(bildSchritt);
    return;
  }
  ctx.fillStyle = "rgba(30, 16, 24, 0.35)";
  ctx.fillRect(fx - 13, fy, 27, 2);
  ctx.fillRect(fx - 9, fy + 2, 19, 1);
  const stolpert = held.stolpertSeit !== null;
  const figur = beleuchtet(figurBild({
    // Mit dem Rücken zu uns sieht man keinen Mund: beim Reden umdrehen
    blick: held.spricht && held.blick === "hinten" ? "vorne" : held.blick,
    gehbild: ziel && !held.haelt ? Math.floor(held.strecke / 5) % GEHBILDER : null,
    spricht: held.spricht && Math.floor(zeit / 130) % 2 === 0,
    blinzelt: zeit % 3700 < 130,
    greift: held.greift || stolpert,
    rucksack: s.rucksack,
    pose: held.pose && !ziel ? Math.floor(zeit / 220) % 2 : null,
    zeitvertreib: vertreib,
    kleidung: s.kleidung,
  }));
  if (stolpert) { // kurz nach vorne kippen und wieder fangen
    const t = klemme((zeit - held.stolpertSeit) / STOLPERZEIT, 0, 1);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(t * Math.PI) * 0.4 * (held.blick === "links" ? -1 : 1));
    ctx.drawImage(figur, -FUSS_X, -FUSS_Y);
    ctx.restore();
  } else {
    ctx.drawImage(figur, fx - FUSS_X, fy - FUSS_Y);
  }
  stelleSpracheAuf();
  requestAnimationFrame(bildSchritt);
}

function passeGroesseAn() {
  // Die Bühne ist am Handy hochkant schmaler (siehe minigame.css): dann zeigen wir
  // einen kleineren Ausschnitt, dafür größer, und die Kamera läuft mit
  sichtBreite = Math.min(RAUM_BREITE, Math.round((RAUM_HOEHE * buehne.clientWidth) / buehne.clientHeight));
  canvas.width = sichtBreite;
  canvas.height = RAUM_HOEHE;
  kameraX = kameraZiel();
}

/* ---------- Start ---------- */

async function neustart() {
  const meineRunde = ++runde;
  s = neuerZustand();
  held = { x: 262, y: 142, blick: "vorne", strecke: 0, spricht: false, greift: false, pose: false, liegt: false, zappelt: false, haelt: false, stolpertSeit: null, tippt: null };
  musik(false);
  letzteAktion = performance.now();
  inventar = [];
  endeKarte.hidden = true;
  waehleVerb("gehe");
  passeGroesseAn();
  beschaeftigt = true;
  await warte(700);
  for (const zeile of START) await sag(zeile);
  if (meineRunde !== runde) return;
  await pose();
  beschaeftigt = false;
}

for (const { id, text } of VERBEN) {
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.dataset.verb = id;
  knopf.textContent = text;
  knopf.addEventListener("click", () => {
    letzteAktion = performance.now();
    if (gespraech) gespraech.ende();
    if (!beschaeftigt) waehleVerb(id);
  });
  verbFeld.append(knopf);
}

canvas.addEventListener("click", (e) => buehnenKlick(e));
canvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  buehnenKlick(e, "schau");
});
canvas.addEventListener("pointermove", (e) => {
  if (e.pointerType === "touch" || beschaeftigt || ziel) return;
  const { x, y } = raumPunkt(e);
  const id = dingBei(x, y, s);
  unterMaus = id && !(DINGE[id].amBoden && verb === "gehe") ? nameVon(id) : "";
  zeigeSatz();
});
sprache.addEventListener("click", () => gespraech?.ende());
$("mg-neustart").addEventListener("click", neustart);
new ResizeObserver(passeGroesseAn).observe(buehne);

neustart();
requestAnimationFrame(bildSchritt);
