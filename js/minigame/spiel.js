// Spielablauf: Klicks, Gehen, Sprechen, Inventar und Kamera.
import { figurBild, liegendBild, FUSS_X, FUSS_Y, GEHBILDER } from "./figur.js";
import { HUEGEL, ZIMMER } from "./raum.js";
import { STRASSE, WURF } from "./strasse.js";
import { KEBAB } from "./kebab.js";
import { FREIBAD } from "./freibad.js";
import { KUSSZEIT, WOHNUNG } from "./margit.js";
import { ANKUNFT } from "./autos.js";
import { SCANNER_DAUER, schalteMusik, spieleKlack, spieleKuss, spieleMixer, spielePlatsch, spieleScanner, wecke } from "./musik.js";
import { AUFGABEN, GEGENSTAENDE, KOMBINATIONEN, POSE_SPRUECHE, REAKTIONEN, SELBST, SELBST_FLECK, schnellreise, standardSpruch, START, STOLPERN, VERBEN, ZU_FINSTER } from "./geschichte.js";

const $ = (id) => document.getElementById(id);
const canvas = $("mg-bild"), buehne = $("mg-buehne"), sprache = $("mg-sprache");
const satz = $("mg-satz"), verbFeld = $("mg-verben"), inventarFeld = $("mg-inventar"), endeKarte = $("mg-ende"), fahrtKarte = $("mg-fahrt"), gemurmel = $("mg-gemurmel");

// PC-Passwort und Schnellreise liegen wie die Fahrtkarte über der Bühne
buehne.insertAdjacentHTML("beforeend", `
  <form class="mg-ende mg-pc" id="mg-pc" autocomplete="off" hidden>
    <p class="mg-ende-titel">PASSWORT?</p>
    <input id="mg-passwort" type="text" maxlength="20" aria-label="Passwort" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false">
    <button type="submit">Anmelden</button>
    <button type="button" class="mg-leise">Abbrechen</button>
  </form>
  <div class="mg-ende mg-fahrt" id="mg-reise" role="group" aria-label="Schnellreise" hidden>
    <p class="mg-ende-titel">Schnellreise</p>
    <div>
      <button type="button" data-ziel="zimmer">Mein Zimmer</button>
      <button type="button" data-ziel="strasse">Straße</button>
      <button type="button" data-ziel="margit">Margit</button>
      <button type="button" data-ziel="freibad">Freibad</button>
      <button type="button" data-ziel="kebab">Kebab</button>
      <button type="button" class="mg-leise">Dableiben</button>
    </div>
  </div>
  <button type="button" class="mg-reiseknopf" id="mg-reiseknopf" hidden>Schnellreise</button>`);
const pcKarte = $("mg-pc"), reiseKarte = $("mg-reise"), reiseKnopf = $("mg-reiseknopf");
const ctx = canvas.getContext("2d");

const RAEUME = { zimmer: ZIMMER, strasse: STRASSE, kebab: KEBAB, freibad: FREIBAD, margit: WOHNUNG };
const klemme = (wert, min, max) => Math.min(max, Math.max(min, wert));

const neuerZustand = () => ({
  ladeOffen: false, kastenOffen: false, zangeGenommen: false, schluesselGenommen: false,
  rucksack: false, tuerOffen: false, musikAn: false,
  kleidung: "alltag", handyGenommen: false, fernseherAn: false, broesel: false,
  teppichOffen: false, messerGenommen: false, gestolpert: false,
  lichtAus: false, pultladeOffen: false, buchAmTisch: false, buchOffen: false, geldGenommen: false,
  warDraussen: false, ventilOffen: false, teslaOffen: false, teslaBlinkt: false, teslaFaehrtSeit: null, teslaKommtSeit: null,
  ventilWarOffen: false, gelaeutet: false, steinchenGenommen: false, steinFliegtSeit: null,
  marcoDa: false, marcoWinkt: false, marcoGeweckt: false,
  bestellt: false, kebabGekauft: false, satt: false, fleckAuf: null,
  vorbeiGesagt: [], murmelt: null, // Stammgast, der gerade nebenbei redet
  platsch: null, arschbomben: 0, kassaAuf: false, kassaSeit: 0,
  beiMargit: false, margitGang: null, margitWinkt: false, margitTrinktSeit: null, margitErklaert: false, margitKuehlAuf: false,
  bananeGenommen: false, milchGenommen: false, pulverGenommen: false,
  hantelnInDerHand: false, entkommen: false, schnellreise: false, finale: false, kussSeit: null, kussmund: false, mixerGanz: false, imMixer: [], mixtSeit: null, shakeFertig: false, shakeGetrunken: false,
  redet: null, // Nebenfigur, die gerade spricht
});

let s, held, inventar, verb, erstes, unterMaus, kameraX, sichtBreite = 320;
let ziel = null;        // { x, y, fertig } solange die Figur geht
let gespraech = null;   // laufende Sprechzeile, per Klick überspringbar
let beschaeftigt = false;
let letzteAktion = 0;
let raum = ZIMMER;
let blende = 0;         // 0 = Bild normal, 1 = schwarz (beim Raumwechsel)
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

// Mehr als drei Reihen: Pfeile zum Blättern, damit das Pult nicht wächst
const pfeile = document.createElement("div");
pfeile.className = "mg-pfeile";
for (const [text, name, richtung] of [["▲", "Inventar zurückblättern", -1], ["▼", "Inventar weiterblättern", 1]]) {
  const knopf = document.createElement("button");
  knopf.type = "button";
  knopf.textContent = text;
  knopf.setAttribute("aria-label", name);
  knopf.addEventListener("click", () => {
    letzteAktion = performance.now();
    inventarFeld.scrollTop += richtung * 88;
  });
  pfeile.append(knopf);
}
inventarFeld.after(pfeile);
inventarFeld.addEventListener("scroll", zeigePfeile);

function zeigePfeile() {
  const rest = inventarFeld.scrollHeight - inventarFeld.clientHeight;
  pfeile.hidden = rest < 8;
  inventarFeld.classList.toggle("mg-voll", rest >= 8);
  pfeile.firstChild.disabled = inventarFeld.scrollTop < 8;
  pfeile.lastChild.disabled = inventarFeld.scrollTop > rest - 8;
}

function zeigeInventar() {
  const stelle = inventarFeld.scrollTop;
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
  inventarFeld.scrollTop = stelle;
  zeigePfeile();
}

const aufgabenFeld = document.createElement("div");
aufgabenFeld.className = "mg-aufgaben";
aufgabenFeld.innerHTML = '<p>Aufgaben</p><ul></ul>';
satz.after(aufgabenFeld);
let aufgabenStand = "";
function zeigeAufgaben() {
  const liste = AUFGABEN.filter((a) => !a.wenn || a.wenn(s)).map((a) => [a.text, Boolean(a.fertig(s))]);
  const stand = JSON.stringify(liste);
  if (stand === aufgabenStand) return;
  aufgabenStand = stand;
  aufgabenFeld.lastChild.replaceChildren(...liste.map(([text, fertig]) => {
    const zeile = document.createElement("li");
    zeile.textContent = text;
    zeile.classList.toggle("mg-fertig", fertig);
    if (fertig) zeile.setAttribute("aria-label", `${text}, erledigt`);
    return zeile;
  }));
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

// wer: Nebenfigur aus raum.sprecher; ohne Angabe redet er selbst
function sag(text, wer = null) {
  return new Promise((weiter) => {
    const ende = () => {
      clearTimeout(uhr);
      gespraech = null;
      sprache.hidden = true;
      held.spricht = false;
      s.redet = null;
      weiter();
    };
    const uhr = setTimeout(ende, 1300 + text.length * 60);
    gespraech = { ende };
    sprache.textContent = text;
    sprache.hidden = false;
    sprache.classList.toggle("mg-andere", wer !== null);
    s.redet = wer;
    held.spricht = wer === null;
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

async function blendeZu(wert) {
  const start = blende, seit = performance.now();
  while (blende !== wert) {
    await new Promise(requestAnimationFrame);
    blende = start + (wert - start) * Math.min(1, (performance.now() - seit) / 350);
  }
}

let nebenbei = null; // Spruch im Vorbeigehen, während er weitergeht
let murmelStart = null, murmelZeile = 0;

function betritt(name) {
  raum = RAEUME[name];
  if (raum !== ZIMMER) s.entkommen = true;
  s.vorbeiGesagt = [];
  murmelStart = null;
  canvas.setAttribute("aria-label", raum.beschreibung);
  schalteMusik(s.musikAn && raum === ZIMMER); // draußen hört man die Anlage nicht
  passeGroesseAn();
}

async function wechsle(name, x, y, blick) {
  await blendeZu(1);
  Object.assign(held, { x, y, blick, strecke: 0 });
  betritt(name);
  await blendeZu(0);
}

async function blinken() {
  s.teslaBlinkt = true;
  spieleScanner();
  await warte(SCANNER_DAUER * 1000 + 100);
  s.teslaBlinkt = false;
}

// Fragt im Tesla nach dem Ziel; null = doch nicht wegfahren
function waehleFahrziel() {
  fahrtKarte.querySelector(".mg-leise").textContent = raum.ohneAuto ? "Noch dableiben" : "Aussteigen";
  return waehleAuf(fahrtKarte);
}
const waehleReiseziel = () => waehleAuf(reiseKarte);

function waehleAuf(karte) {
  karte.hidden = false;
  karte.querySelector("button").focus({ preventScroll: true });
  return new Promise((weiter) => {
    karte.onclick = (e) => {
      const knopf = e.target.closest("button");
      if (!knopf) return;
      karte.hidden = true;
      weiter(knopf.dataset.ziel || null);
    };
  });
}

// Passworteingabe am PC; null = abgebrochen
function passwort() {
  const feld = $("mg-passwort");
  feld.value = "";
  pcKarte.hidden = false;
  feld.focus({ preventScroll: true });
  return new Promise((weiter) => {
    const fertig = (wert) => { pcKarte.hidden = true; feld.blur(); weiter(wert); };
    pcKarte.onsubmit = (e) => { e.preventDefault(); fertig(feld.value); };
    pcKarte.querySelector(".mg-leise").onclick = () => fertig(null);
  });
}

async function losfahren() {
  held.versteckt = true;
  await warte(500);
  s.teslaFaehrtSeit = performance.now();
  await warte(2100);
}

async function fahre(name, x, y) {
  const mitAuto = !RAEUME[name].ohneAuto; // sonst parkt er draußen und steht gleich in der Wohnung
  if (!raum.ohneAuto) await losfahren();
  await blendeZu(1);
  Object.assign(held, { x, y, blick: "vorne", strecke: 0 });
  s.teslaFaehrtSeit = null;
  s.teslaKommtSeit = mitAuto ? performance.now() : null;
  held.versteckt = mitAuto;
  betritt(name);
  await blendeZu(0);
  if (mitAuto) await warte(ANKUNFT);
  s.teslaKommtSeit = null;
  held.versteckt = false;
}

async function werfen() {
  await greif();
  s.steinFliegtSeit = performance.now();
  await warte(WURF);
  s.steinFliegtSeit = null;
  spieleKlack();
}

// Vier Bissen, der Kebab wird kleiner und die Sauce tropft aufs Gewand
const ESSZEIT = 5600;
const bissen = (zeit) => Math.min(3, Math.floor(((zeit - held.isstSeit) / ESSZEIT) * 4));
async function essen(was = "essen") {
  held.isst = was;
  held.isstSeit = performance.now();
  await kurzePause(ESSZEIT);
  held.isstSeit = null;
  if (was === "essen") s.fleckAuf = s.kleidung; // der Fleck bleibt auf diesem Gewand
}

// Hanteln heben: je Curl hinauf, halten, hinunter
const CURLZEIT = 1100, CURLBILDER = [0, 1, 2, 3, 3, 3, 2, 1, 0, 0];
async function curls(anzahl) {
  held.blick = "vorne";
  held.curlSeit = performance.now();
  await warte(CURLZEIT * anzahl);
  held.curlSeit = null;
  held.blick = "rechts"; // zurück zum Ablageplatz
}
const curlBild = (t) => `curl${CURLBILDER[Math.floor(((t % CURLZEIT) / CURLZEIT) * CURLBILDER.length)]}`;

async function muskel(text) {
  held.blick = "vorne";
  held.muskel = true;
  await sag(text);
  held.muskel = false;
}

async function kuss() {
  held.blick = "vorne";
  s.kussSeit = performance.now();
  await warte(700);
  spieleKuss();
  s.kussmund = true; // der Lippenstift bleibt auf der Wange
  await warte(KUSSZEIT - 700);
  s.kussSeit = null;
}

const MIXZEIT = 2800;
async function mixen() {
  s.mixtSeit = performance.now();
  spieleMixer(MIXZEIT / 1000);
  await warte(MIXZEIT);
  s.mixtSeit = null;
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
  inventarFeld.scrollTop = inventarFeld.scrollHeight; // das Neue ist gleich zu sehen
}

// Führt ihn abseits des Bodens einen Weg entlang (Leiter, Brett, Rutsche, Sprung)
async function bahn(name) {
  const meineRunde = runde;
  held.luft = true;
  for (const punkt of raum.wege[name]) {
    const { x, y, ms, blick, drehung = 0, bogen = 0, hocke = false } = punkt;
    const von = { x: held.x, y: held.y, drehung: held.drehung }, seit = performance.now();
    held.blick = blick;
    held.hocke = hocke;
    for (let t = 0; t < 1;) {
      await new Promise(requestAnimationFrame);
      if (meineRunde !== runde) return;
      t = Math.min(1, (performance.now() - seit) / ms);
      const vorherX = held.x, vorherY = held.y;
      held.x = von.x + (x - von.x) * t;
      held.y = von.y + (y - von.y) * t - bogen * 4 * t * (1 - t);
      held.drehung = von.drehung + (drehung - von.drehung) * t;
      held.strecke += Math.hypot(held.x - vorherX, held.y - vorherY);
    }
  }
}

// Eintauchen, kurz weg sein und am Beckenrand wieder herauskommen
async function eintauchen(gross, x, y) {
  s.platsch = { seit: performance.now(), x: held.x, y: held.y - 22, gross };
  spielePlatsch(gross);
  held.versteckt = true;
  await warte(1500);
  s.platsch = null;
  if (s.fleckAuf === "bade") s.fleckAuf = null; // die Sauce ist abgewaschen
  Object.assign(held, { x, y, blick: "vorne", drehung: 0, hocke: false, strecke: 0, luft: false, versteckt: false });
}

function verbrauche(id) {
  inventar = inventar.filter((i) => i !== id);
  zeigeInventar();
}

async function ende() {
  endeKarte.hidden = false;
  $("mg-weiter").focus({ preventScroll: true });
}

// Nach der Schlusskarte weiter umschauen: das Auto steht wieder da
function weiterspielen() {
  endeKarte.hidden = true;
  s.teslaFaehrtSeit = null;
  held.versteckt = false;
  held.blick = "vorne";
}

const spiel = { get s() { return s; }, sag, greif, gib, ende, pose, musik, fernsehen, tippen, umziehen, liegen, zappeln, wechsle, blinken, waehleFahrziel, waehleReiseziel, passwort, losfahren, fahre, werfen, essen, mixen, kuss, get x() { return held.x; }, curls, muskel, klack: spieleKlack, bahn, eintauchen, geh: geheZu, warte, verbrauche, ort: () => Object.keys(RAEUME).find((n) => RAEUME[n] === raum), hat: (id) => inventar.includes(id) };

/* ---------- Handlungen ---------- */

function geheZu(x, y) {
  ziel?.fertig(false);
  return new Promise((fertig) => {
    ziel = {
      x: klemme(x, raum.boden.links, raum.boden.rechts),
      y: klemme(y, raum.boden.oben, raum.boden.unten),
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
  const ding = raum.dinge[dingId];
  if (!(await geheZu(...(typeof ding.ziel === "function" ? ding.ziel() : ding.ziel))) || meineRunde !== runde) return;
  await nebenbei;
  if (meineRunde !== runde) return;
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
  if (GEGENSTAENDE[id].benutze) { // wirkt sofort, ohne Ziel
    waehleVerb("gehe");
    return erlebe(GEGENSTAENDE[id].benutze);
  }
  if (id === "rucksack") return eigenerSpruch("Den hab ich schon auf dem Rücken.");
  // Jedes andere Verb: Gegenstand in die Hand nehmen, danach das Ziel antippen
  const abwaehlen = erstes === id;
  waehleVerb(abwaehlen ? "gehe" : "benutze");
  erstes = abwaehlen ? null : id;
  zeigeInventar();
  zeigeSatz();
}

const eigenerSpruch = (text, mitPose = false) => erlebe(() => (mitPose ? pose(text) : sag(text)));

async function erlebe(was) {
  const meineRunde = runde;
  ziel?.fertig(false);
  beschaeftigt = true;
  await nebenbei;
  held.blick = "vorne";
  await was(spiel);
  if (meineRunde === runde) beschaeftigt = false;
}

function raumPunkt(ereignis) {
  const r = canvas.getBoundingClientRect();
  return {
    x: Math.round(kameraX) + ((ereignis.clientX - r.left) / r.width) * sichtBreite,
    y: ((ereignis.clientY - r.top) / r.height) * raum.hoehe,
  };
}

// Nur Kopf und Oberkörper: der Boden hinter seinen Beinen bleibt begehbar
const trifftHeld = (x, y) => Math.abs(x - held.x) < 12 && y > held.y - 76 && y < held.y - 26;

let naechsterSpruch = 0;
function dingBei(x, y, toleranz = 0) {
  const sichtbar = Object.entries(raum.dinge).filter(([, d]) => !d.sichtbar || d.sichtbar(s));
  for (let t = 0; t <= toleranz; t += 3) {
    for (const [id, { flaeche }] of sichtbar) {
      const [fx, fy, b, h] = typeof flaeche === "function" ? flaeche(s) : flaeche;
      if (x >= fx - t && x < fx + b + t && y >= fy - t && y < fy + h + t) return id;
    }
  }
  return null;
}

const istFinster = () => s.lichtAus && raum === ZIMMER;
const zuFinster = (id) => istFinster() && !raum.dinge[id].leuchtet;
const nameVon = (id) => (zuFinster(id) ? "etwas im Finstern" : raum.dinge[id].name);

function buehnenKlick(ereignis, erzwungenesVerb) {
  wecke(); // Ton darf der Browser erst nach einem Klick abspielen
  letzteAktion = performance.now();
  if (gespraech) return gespraech.ende();
  if (beschaeftigt || !endeKarte.hidden) return;
  const { x, y } = raumPunkt(ereignis);
  const finger = ereignis.pointerType === "touch";
  const id = dingBei(x, y, finger && y < raum.boden.oben - 5 ? 9 : 0);
  const v = erzwungenesVerb ?? verb;
  // Er selbst zählt nur, wenn man nicht gerade etwas hinter ihm benutzen will
  if (trifftHeld(x, y) && !(id === "tuer" && s.tuerOffen) && id !== "wohnungstuer") {
    if (v === "gehe") return eigenerSpruch(POSE_SPRUECHE[naechsterSpruch++ % POSE_SPRUECHE.length], true);
    if (!id) {
      waehleVerb("gehe");
      return eigenerSpruch(s.fleckAuf === s.kleidung ? SELBST_FLECK : SELBST);
    }
  }
  if (!id || (raum.dinge[id].amBoden && v === "gehe")) {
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
  if (raum !== ZIMMER || s.teppichOffen || s.messerGenommen) return;
  const drueber = (vorherX - HUEGEL.x) * (held.x - HUEGEL.x) <= 0 && vorherX !== held.x;
  if (drueber && Math.abs(held.y - HUEGEL.y) < 17) stolpere();
}

async function pruefeVorbei(vorherX) {
  const stelle = !beschaeftigt && raum.vorbei?.find((v) => !s.vorbeiGesagt.includes(v) && (vorherX - v.x) * (held.x - v.x) <= 0);
  if (!stelle) return;
  s.vorbeiGesagt.push(stelle); // einmal je Besuch
  nebenbei = stelle.tu(spiel);
  await nebenbei;
  nebenbei = null;
}

// Hintergrundgespräch: läuft nur, solange sonst niemand redet und die zwei im Bild sind
function murmle(zeit) {
  const zeilen = raum.geplauder;
  const sichtbar = zeilen && Object.entries(raum.sprecher).some(([wer, { x }]) => wer === zeilen[murmelZeile % zeilen.length][0] && x > kameraX && x < kameraX + sichtBreite);
  if (!sichtbar || gespraech || beschaeftigt || blende || !endeKarte.hidden) {
    murmelStart = null; // die Zeile beginnt danach von vorne
  } else {
    murmelStart ??= zeit + 900;
    const [wer, text] = zeilen[murmelZeile % zeilen.length];
    if (zeit > murmelStart + 1500 + text.length * 60) {
      murmelZeile++;
      murmelStart = zeit + (murmelZeile % zeilen.length ? 350 : 5000);
    } else if (zeit >= murmelStart) {
      s.murmelt = wer;
      gemurmel.textContent = text;
      gemurmel.hidden = false;
      return stelleAuf(gemurmel, raum.sprecher[wer].x, raum.sprecher[wer].y);
    }
  }
  s.murmelt = null;
  gemurmel.hidden = true;
}

function bewege(dt) {
  if (!ziel || held.haelt) return;
  const dx = ziel.x - held.x, dy = ziel.y - held.y;
  const weg = Math.hypot(dx, dy), schritt = raum.tempo * dt;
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
  pruefeVorbei(vorherX);
}

function kameraZiel() {
  return klemme(held.x - sichtBreite / 2, 0, raum.breite - sichtBreite);
}

function stelleAuf(zeile, kopfX, kopfY) {
  const breite = buehne.clientWidth, faktor = breite / sichtBreite, halb = zeile.offsetWidth / 2;
  const x = klemme((kopfX - kameraX) * faktor, halb + 6, breite - halb - 6);
  const y = Math.max(4, kopfY * faktor - zeile.offsetHeight);
  zeile.style.transform = `translate(${Math.round(x - halb)}px, ${Math.round(y)}px)`;
}

function stelleSpracheAuf() {
  if (sprache.hidden) return;
  const anderer = raum.sprecher?.[s.redet];
  const kopfX = anderer ? anderer.x : held.liegt ? LIEGT.x + 66 : held.x;
  const kopfY = anderer ? anderer.y : held.liegt ? LIEGT.y + 14 : held.y - 80;
  stelleAuf(sprache, kopfX, kopfY);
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
  if (!istFinster()) return bild;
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
  zeichneBild(zeit);
  if (blende > 0) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgba(14, 10, 28, ${blende})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  reiseKnopf.hidden = !s.schnellreise || beschaeftigt || !endeKarte.hidden;
  zeigeAufgaben();
  stelleSpracheAuf();
  murmle(zeit);
  requestAnimationFrame(bildSchritt);
}

function zeichneBild(zeit) {
  const dt = Math.min(0.05, (zeit - vorher) / 1000);
  vorher = zeit;
  // Solange etwas passiert, beginnt die Wartezeit immer wieder von vorne
  if (beschaeftigt || ziel || gespraech) letzteAktion = zeit;
  const vertreib = held.curlSeit !== null ? curlBild(zeit - held.curlSeit) : held.muskel ? "muskel" : held.isstSeit !== null ? `${held.isst}${Math.floor((zeit - held.isstSeit) / 350) % 2}${bissen(zeit)}` : held.tippt !== null ? handyBild(zeit - held.tippt, 3500) : zeitvertreib(zeit - letzteAktion);
  if (vertreib) held.blick = "vorne";
  bewege(dt);
  kameraX += (kameraZiel() - kameraX) * Math.min(1, dt * 5);

  ctx.setTransform(1, 0, 0, 1, -Math.round(kameraX), 0);
  raum.zeichne(ctx, s, zeit);
  const fx = Math.round(held.x), fy = Math.round(held.y);
  if (held.liegt) {
    const wackeln = held.zappelt ? Math.round(Math.sin(zeit / 45)) : 0;
    ctx.drawImage(beleuchtet(liegendBild({
      kleidung: s.kleidung,
      blinzelt: !held.zappelt,
      spricht: held.spricht && Math.floor(zeit / 130) % 2 === 0,
    })), LIEGT.x + wackeln, LIEGT.y + (held.zappelt ? Math.floor(zeit / 110) % 2 : 0));
    return;
  }
  if (held.versteckt) return;
  if (!held.luft) {
    ctx.fillStyle = "rgba(30, 16, 24, 0.35)";
    ctx.fillRect(fx - 13, fy, 27, 2);
    ctx.fillRect(fx - 9, fy + 2, 19, 1);
  }
  const stolpert = held.stolpertSeit !== null;
  const figur = beleuchtet(figurBild({
    // Mit dem Rücken zu uns sieht man keinen Mund: beim Reden umdrehen
    blick: held.spricht && held.blick === "hinten" ? "vorne" : held.blick,
    gehbild: (ziel && !held.haelt) || (held.luft && !held.drehung) ? Math.floor(held.strecke / 5) % GEHBILDER : null,
    spricht: held.spricht && Math.floor(zeit / 130) % 2 === 0,
    blinzelt: zeit % 3700 < 130 || (s.kussSeit !== null && s.kussmund),
    greift: held.greift || stolpert,
    rucksack: s.rucksack && !held.luft, // der bleibt am Beckenrand
    pose: held.pose && !ziel ? Math.floor(zeit / 220) % 2 : null,
    zeitvertreib: vertreib,
    fleck: held.isstSeit !== null && held.isst === "essen" ? bissen(zeit) : s.fleckAuf === s.kleidung ? 3 : 0,
    kleidung: s.kleidung,
    hocke: held.hocke,
    kussmund: s.kussmund,
  }));
  if (held.drehung || held.hocke) { // im Sprung oder auf der Rutsche, gedreht um die Körpermitte
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(fx, fy - 38);
    ctx.rotate(held.drehung);
    ctx.drawImage(figur, -FUSS_X, 38 - FUSS_Y);
    ctx.restore();
  } else if (stolpert) { // kurz nach vorne kippen und wieder fangen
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
  raum.davor?.(ctx, s, zeit, held);
}

function passeGroesseAn() {
  // Die Bühne ist am Handy hochkant schmaler (siehe minigame.css): dann zeigen wir
  // einen kleineren Ausschnitt, dafür größer, und die Kamera läuft mit
  sichtBreite = Math.min(raum.breite, Math.round((raum.hoehe * buehne.clientWidth) / buehne.clientHeight));
  canvas.width = sichtBreite;
  canvas.height = raum.hoehe;
  kameraX = kameraZiel();
  zeigePfeile();
}

/* ---------- Start ---------- */

async function neustart() {
  const meineRunde = ++runde;
  s = neuerZustand();
  held = { x: 262, y: 142, blick: "vorne", strecke: 0, spricht: false, greift: false, pose: false, liegt: false, zappelt: false, haelt: false, stolpertSeit: null, tippt: null, isstSeit: null, versteckt: false, luft: false, drehung: 0, hocke: false, isst: "essen", curlSeit: null, muskel: false };
  blende = 0;
  betritt("zimmer");
  musik(false);
  letzteAktion = performance.now();
  inventar = [];
  endeKarte.hidden = true;
  fahrtKarte.hidden = pcKarte.hidden = reiseKarte.hidden = true;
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
  const id = dingBei(x, y);
  unterMaus = id && !(raum.dinge[id].amBoden && verb === "gehe") ? nameVon(id) : "";
  zeigeSatz();
});
sprache.addEventListener("click", () => gespraech?.ende());
reiseKnopf.addEventListener("click", () => {
  letzteAktion = performance.now();
  if (beschaeftigt || gespraech) return;
  waehleVerb("gehe");
  erlebe(schnellreise);
});
$("mg-neustart").addEventListener("click", neustart);
$("mg-weiter").addEventListener("click", weiterspielen);
new ResizeObserver(passeGroesseAn).observe(buehne);

neustart();
requestAnimationFrame(bildSchritt);
