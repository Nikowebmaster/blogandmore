// S-Power: Tuning-Konfigurator (Fahrzeuge aus der BMW-Datenbank) + Termin-Kalender
import { getClient } from "./supabase.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const eur = (n) => n.toLocaleString("de-AT", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const collator = new Intl.Collator("de", { numeric: true });

// Kontakt (Beispieldaten)
const WHATSAPP = "43123456789";
const MAIL = "info@s-power-beispiel.at";

// ---------- Beispielwerte ----------
// Leistung je Motor (PS): Serie, Stage 1, Stage 2, Stage 3. Werden durch Werte aus der Datenbank ersetzt, falls dort eingetragen.
const EXAMPLE_POWER = {
  "M135i": [320, 380, 410, 450],
  "M140i": [340, 400, 430, 480],
  "M235i": [326, 385, 415, 455],
  "M240i": [340, 400, 430, 480],
  "335i": [306, 370, 400, 440],
  "340i": [326, 390, 420, 470],
  "435i": [306, 370, 400, 440],
  "440i": [326, 390, 420, 470],
  "650i": [367, 410, 440, 480],
};
const STAGES = [
  { name: "Serie", note: "original", price: 0 },
  { name: "Stage 1", note: "Software", price: 890 },
  { name: "Stage 2", note: "+ Hardware", price: 1890 },
  { name: "Stage 3", note: "Turbo-Upgrade", price: 4900 },
];
const EXTRAS = [
  { id: "downpipe", name: "Downpipe mit Kat", price: 690 },
  { id: "exhaust", name: "Sportauspuff (Klappe)", price: 1290 },
  { id: "intercooler", name: "Ladeluftkühler", price: 890 },
  { id: "coilover", name: "Gewindefahrwerk", price: 1490 },
  { id: "approval", name: "Prüfung & Eintragung", price: 390 },
];
// Falls die Datenbank nicht erreichbar ist: ein paar Beispiel-Einträge
const FALLBACK = [
  { model: "1er (F20/F21)", engine: "M135i", drivetrain: "Heckantrieb", weight: 1505, acc: "4,9" },
  { model: "1er (F20/F21)", engine: "M140i", drivetrain: "xDrive (Allrad)", weight: 1595, acc: "4,6" },
  { model: "2er (F22/F23)", engine: "M240i", drivetrain: "Heckantrieb", weight: 1535, acc: "4,6" },
  { model: "3er (F30)", engine: "340i", drivetrain: "Heckantrieb", weight: 1610, acc: "5,1" },
  { model: "4er (F32/F33/F36)", engine: "440i", drivetrain: "xDrive (Allrad)", weight: 1700, acc: "4,8" },
];

let cars = [];              // [{model, engine, drivetrain, weight, acc, power:[4]}]
const state = { model: "", engine: "", drive: "", stage: 1, extras: new Set() };

// ---------- Daten laden ----------
async function loadCars() {
  try {
    const sb = await getClient();
    if (!sb) throw new Error("nicht eingerichtet");
    const [v, a, val] = await Promise.all([
      sb.from("vehicles").select("*").eq("brand", "BMW"),
      sb.from("vehicle_attributes").select("*"),
      sb.from("vehicle_values").select("*"),
    ]);
    if (v.error || a.error || val.error || !v.data.length) throw new Error("keine Daten");
    const attrId = (name) => a.data.find((x) => x.name === name)?.id;
    const valuesOf = new Map();
    for (const r of val.data) {
      if (!valuesOf.has(r.vehicle_id)) valuesOf.set(r.vehicle_id, new Map());
      valuesOf.get(r.vehicle_id).set(r.attribute_id, r.value);
    }
    const num = (s) => (s ? Number(String(s).replace(",", ".").replace(/[^\d.]/g, "")) || null : null);
    const seen = new Set();
    for (const row of v.data) {
      // Karosserie spielt fürs Tuning keine Rolle → eine Zeile je Modell/Motor/Antrieb
      const key = `${row.model}|${row.engine}|${row.drivetrain}`;
      if (seen.has(key)) continue;
      seen.add(key);
      const m = valuesOf.get(row.id) ?? new Map();
      const get = (n) => m.get(attrId(n));
      const ex = EXAMPLE_POWER[row.engine] ?? [300, 350, 380, 420];
      const power = ["Serie", "Stage 1", "Stage 2", "Stage 3"].map((s, i) => num(get(`Leistung ${s}`)) ?? ex[i]);
      cars.push({
        model: row.model, engine: row.engine, drivetrain: row.drivetrain, power,
        weight: num(get("Leergewicht Automatik (real)") ?? get("Leergewicht Schaltgetriebe (real)") ?? get("Leergewicht Automatik (Hersteller)")),
        acc: get("0-100 km/h Automatik") ?? get("0-100 km/h Schaltgetriebe") ?? null,
      });
    }
  } catch {
    cars = FALLBACK.map((c) => ({ ...c, power: EXAMPLE_POWER[c.engine] }));
  }
}

// ---------- Konfigurator ----------
const uniq = (list) => [...new Set(list)].sort(collator.compare);
const fill = (sel, opts, current) => {
  sel.innerHTML = opts.map((o) => `<option ${o === current ? "selected" : ""}>${esc(o)}</option>`).join("");
  return opts.includes(current) ? current : opts[0] ?? "";
};

function refreshSelects() {
  state.model = fill($("sp-model"), uniq(cars.map((c) => c.model)), state.model);
  state.engine = fill($("sp-engine"), uniq(cars.filter((c) => c.model === state.model).map((c) => c.engine)), state.engine);
  state.drive = fill($("sp-drive"), uniq(cars.filter((c) => c.model === state.model && c.engine === state.engine).map((c) => c.drivetrain)), state.drive);
  render();
}

const currentCar = () => cars.find((c) => c.model === state.model && c.engine === state.engine && c.drivetrain === state.drive);

function render() {
  const car = currentCar();
  if (!car) return;
  $("sp-stages").innerHTML = STAGES.map((s, i) => `
    <button type="button" class="sp-stage" role="radio" aria-checked="${i === state.stage}" data-stage="${i}">
      ${s.name}<small>${car.power[i]} PS</small></button>`).join("");
  $("sp-stages").querySelectorAll(".sp-stage").forEach((b) =>
    b.addEventListener("click", () => { state.stage = Number(b.dataset.stage); render(); }));

  const ps = car.power[state.stage];
  const gain = ps - car.power[0];
  const extrasSum = EXTRAS.filter((e) => state.extras.has(e.id)).reduce((s, e) => s + e.price, 0);
  const price = STAGES[state.stage].price + extrasSum;

  $("sp-car").textContent = `BMW ${car.model} · ${car.engine} · ${car.drivetrain}`;
  $("sp-ps").textContent = ps;
  $("sp-delta").textContent = gain ? `+${gain} PS (+${Math.round((gain / car.power[0]) * 100)} %)` : "Serienleistung";
  $("sp-bar").style.width = `${Math.min(100, (ps / 500) * 100)}%`;
  const kgPerPs = car.weight ? (car.weight / ps).toFixed(2).replace(".", ",") : null;
  $("sp-specs").innerHTML = [
    ["Leistung Serie", `${car.power[0]} PS`],
    ["Stufe", STAGES[state.stage].name],
    ["Leergewicht (real)", car.weight ? `${car.weight} kg` : "–"],
    ["Leistungsgewicht", kgPerPs ? `${kgPerPs} kg/PS` : "–"],
    ["0–100 km/h (Serie)", car.acc ? `${car.acc} s` : "–"],
  ].map(([k, v]) => `<tr><th scope="row">${k}</th><td>${esc(v)}</td></tr>`).join("");
  $("sp-price").textContent = price ? eur(price) : "–";
}

function initConfigurator() {
  $("sp-extras").innerHTML = EXTRAS.map((e) => `
    <label class="sp-extra"><input type="checkbox" value="${e.id}"> ${esc(e.name)} <span class="p">+ ${eur(e.price)}</span></label>`).join("");
  $("sp-extras").addEventListener("change", (ev) => {
    ev.target.checked ? state.extras.add(ev.target.value) : state.extras.delete(ev.target.value);
    render();
  });
  $("sp-model").addEventListener("change", (e) => { state.model = e.target.value; refreshSelects(); });
  $("sp-engine").addEventListener("change", (e) => { state.engine = e.target.value; refreshSelects(); });
  $("sp-drive").addEventListener("change", (e) => { state.drive = e.target.value; render(); });
  $("sp-request").addEventListener("click", () => {
    const car = currentCar();
    const extras = EXTRAS.filter((e) => state.extras.has(e.id)).map((e) => e.name);
    $("sp-topic").value = `BMW ${car.engine} – ${STAGES[state.stage].name}${extras.length ? " + " + extras.join(", ") : ""}`;
    showPanel("termin");
  });
  refreshSelects();
}

// ---------- Kalender ----------
const SLOTS = ["08:00", "09:30", "11:00", "13:00", "14:30", "16:00"];
const today = new Date(); today.setHours(0, 0, 0, 0);
let view = new Date(today.getFullYear(), today.getMonth(), 1);
let chosenDay = null, chosenSlot = null;

// Beispielhaft "ausgebuchte" Termine, damit der Kalender echt wirkt (immer gleich je Tag)
const isTaken = (d, i) => ((d.getDate() * 7 + d.getMonth() * 3 + i * 5) % 9) < 3;
const closed = (d) => d.getDay() === 0 || d < today;
const slotsFor = (d) => (d.getDay() === 6 ? SLOTS.slice(0, 3) : SLOTS);
const dayLabel = (d) => d.toLocaleDateString("de-AT", { weekday: "long", day: "numeric", month: "long" });

function renderCalendar() {
  $("sp-month").textContent = view.toLocaleDateString("de-AT", { month: "long", year: "numeric" });
  $("sp-prev").disabled = view <= new Date(today.getFullYear(), today.getMonth(), 1);
  const offset = (view.getDay() + 6) % 7;
  const days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  let html = "<span></span>".repeat(offset);
  for (let n = 1; n <= days; n++) {
    const d = new Date(view.getFullYear(), view.getMonth(), n);
    const sel = chosenDay && d.getTime() === chosenDay.getTime();
    html += `<button type="button" class="sp-day${d.getTime() === today.getTime() ? " today" : ""}" data-day="${n}"
      ${closed(d) ? "disabled" : ""} aria-pressed="${!!sel}" aria-label="${dayLabel(d)}">${n}</button>`;
  }
  $("sp-cal").innerHTML = html;
  $("sp-cal").querySelectorAll(".sp-day:not(:disabled)").forEach((b) => b.addEventListener("click", () => {
    chosenDay = new Date(view.getFullYear(), view.getMonth(), Number(b.dataset.day));
    chosenSlot = null;
    renderCalendar(); renderSlots(); updateBooking();
  }));
}

function renderSlots() {
  if (!chosenDay) return;
  $("sp-day-title").textContent = dayLabel(chosenDay);
  $("sp-slots").innerHTML = slotsFor(chosenDay).map((t, i) =>
    `<button type="button" class="sp-slot" data-slot="${t}" ${isTaken(chosenDay, i) ? "disabled" : ""} aria-pressed="${t === chosenSlot}">${t}</button>`).join("");
  $("sp-slots").querySelectorAll(".sp-slot:not(:disabled)").forEach((b) => b.addEventListener("click", () => {
    chosenSlot = b.dataset.slot; renderSlots(); updateBooking();
  }));
}

function updateBooking() {
  const ok = chosenDay && chosenSlot;
  const topic = $("sp-topic").value.trim() || "Werkstatttermin";
  const shuttle = $("sp-shuttle").checked ? " Ersatzwagen bzw. Hol- und Bringservice gewünscht." : "";
  const text = ok ? `Hallo S-Power, ich hätte gerne einen Termin am ${dayLabel(chosenDay)} um ${chosenSlot} Uhr. Anliegen: ${topic}.${shuttle}` : "";
  $("sp-summary").textContent = ok ? `${dayLabel(chosenDay)}, ${chosenSlot} Uhr · ${topic}` : "Noch kein Termin gewählt.";
  for (const [id, href] of [["sp-book-wa", `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`],
    ["sp-book-mail", `mailto:${MAIL}?subject=${encodeURIComponent("Terminanfrage")}&body=${encodeURIComponent(text)}`]]) {
    $(id).href = ok ? href : "#termin";
    $(id).setAttribute("aria-disabled", String(!ok));
  }
}

function initCalendar() {
  $("sp-prev").addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCalendar(); });
  $("sp-next").addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCalendar(); });
  $("sp-topic").addEventListener("input", updateBooking);
  $("sp-shuttle").addEventListener("change", updateBooking);
  renderCalendar();
  updateBooking();
}

// ---------- Menü: Bereiche einblenden ----------
const PANELS = ["leistungen", "konfigurator", "termin", "ueber", "status"];
function showPanel(id, scroll = true) {
  if (!PANELS.includes(id)) return;
  document.querySelectorAll(".sp-tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.panel === id)));
  document.querySelectorAll(".sp-panel").forEach((p) => (p.hidden = p.id !== id));
  $("sp-intro").hidden = true;
  if (scroll) history.replaceState(null, "", "#" + id);
  if (scroll) document.querySelector(".sp-menu").scrollIntoView({ behavior: "smooth" });
}
function initMenu() {
  document.querySelectorAll(".sp-tab").forEach((t) => t.addEventListener("click", () => showPanel(t.dataset.panel)));
  showPanel(PANELS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "leistungen", false);
}
function bookFor(topic) {
  $("sp-topic").value = topic;
  updateBooking();
  showPanel("termin");
}

// ---------- Werkstatt-Leistungen (Beispielpreise) ----------
const SERVICES = [
  { ico: "🛢️", name: "Jahresservice & Ölwechsel", text: "Service nach Herstellervorgabe inkl. Öl, Filter und Serviceheft-Eintrag – Ihre Garantie bleibt erhalten.", from: 149 },
  { ico: "✅", name: "§57a Pickerl-Überprüfung", text: "Wiederkehrende Begutachtung direkt bei uns, Mängel beheben wir gleich mit.", from: 69 },
  { ico: "🛑", name: "Bremsen", text: "Bremsbeläge, Scheiben und Bremsflüssigkeit – inklusive Prüfstand-Test.", from: 189 },
  { ico: "🛞", name: "Reifen & Einlagerung", text: "Reifenwechsel, Wuchten, Einlagerung und Achsvermessung.", from: 39 },
  { ico: "💻", name: "Fehlerdiagnose", text: "Motorkontrollleuchte an? Auslesen und Analyse mit Herstellertester.", from: 59 },
  { ico: "❄️", name: "Klimaservice", text: "Kältemittel absaugen, prüfen, neu befüllen und Desinfektion.", from: 99 },
  { ico: "⚙️", name: "Zahnriemen & Steuerkette", text: "Wechsel inkl. Wasserpumpe und Spanner – mit Fixpreis vorab.", from: 490 },
  { ico: "🔋", name: "Batterie & Elektrik", text: "Batterietest, Tausch und Anlernen ans Fahrzeug, Lichtcheck.", from: 49 },
  { ico: "🌫️", name: "Auspuff & Kupplung", text: "Reparatur und Tausch von Auspuffanlage, Kupplung und Zweimassenschwungrad.", from: 129 },
];
function initServices() {
  $("sp-services").innerHTML = SERVICES.map((sv, i) => `
    <article class="sp-service">
      <span class="ico" aria-hidden="true">${sv.ico}</span>
      <h3>${esc(sv.name)}</h3>
      <p>${esc(sv.text)}</p>
      <span class="from">ab ${eur(sv.from)}</span>
      <button class="sp-btn sp-outline sp-mini" data-book="${i}">Termin buchen</button>
    </article>`).join("");
  $("sp-services").querySelectorAll("[data-book]").forEach((b) =>
    b.addEventListener("click", () => bookFor(SERVICES[Number(b.dataset.book)].name)));
}

// ---------- Über uns: Bewertungen & FAQ (Beispieldaten) ----------
const REVIEWS = [
  { name: "Markus T.", car: "BMW 340i", text: "Stage 1 und Service an einem Tag erledigt, Preis wie vereinbart. Top Beratung!" },
  { name: "Sandra K.", car: "VW Golf", text: "Pickerl und Bremsen gemacht – über den Live-Status wusste ich immer, wann ich mein Auto holen kann." },
  { name: "Emre Y.", car: "BMW M240i", text: "Endlich eine Werkstatt, die erklärt, was sie macht. Den Fahrzeug-Check gleich aufs Handy bekommen." },
];
const FAQ = [
  ["Verliere ich die Herstellergarantie, wenn ich nicht zur Markenwerkstatt gehe?", "Nein. Wir arbeiten nach Herstellervorgabe mit Originalteilen oder gleichwertigen Teilen und tragen das Service ins (digitale) Serviceheft ein."],
  ["Bekomme ich einen Ersatzwagen?", "Ja, auf Anfrage stellen wir einen Ersatzwagen bereit oder holen Ihr Auto im 23. Bezirk ab und bringen es zurück."],
  ["Wie lange dauert ein Pickerl?", "Meist rund eine Stunde. Sie können bei uns warten – Kaffee und WLAN inklusive."],
  ["Ist Chiptuning legal?", "Ja, wenn die Änderung geprüft und eingetragen wird. Das übernehmen wir für Sie inklusive Gutachten."],
  ["Wie kann ich bezahlen?", "Bar, mit Bankomat- oder Kreditkarte und per Überweisung."],
];
function initAbout() {
  $("sp-reviews").innerHTML = REVIEWS.map((r) => `
    <blockquote class="sp-review"><span class="stars" aria-label="5 von 5 Sternen">★★★★★</span>
      <p>„${esc(r.text)}“</p><cite>${esc(r.name)} · ${esc(r.car)}</cite></blockquote>`).join("");
  $("sp-faq").innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
}

// ---------- Innovation: Auftrag live verfolgen + digitaler Fahrzeug-Check (Demo) ----------
const DEMO_ORDER = {
  no: "SP-24117", car: "BMW 340i (F30) · W-12345X", eta: "heute ca. 16:30",
  steps: [
    ["Fahrzeug angenommen", "08:05 · Schlüssel übergeben"],
    ["Diagnose & Fahrzeug-Check", "09:10 · Ergebnis siehe Fahrzeug-Check"],
    ["Ihre Freigabe", "Bitte Zusatzarbeiten unten freigeben"],
    ["Reparatur läuft", ""],
    ["Qualitätskontrolle & Probefahrt", ""],
    ["Abholbereit", ""],
  ],
  now: 2,
  checks: [
    { l: "g", name: "Motoröl & Filter", note: "Service laut Auftrag", price: 0 },
    { l: "g", name: "Beleuchtung", note: "Alles in Ordnung", price: 0 },
    { l: "y", name: "Bremsbeläge vorne", note: "Noch ca. 3 mm – Tausch in den nächsten 3.000 km empfohlen", price: 189, id: "brakes" },
    { l: "r", name: "Wischerblätter", note: "Gerissen – Sicht bei Regen eingeschränkt", price: 39, id: "wipers" },
    { l: "y", name: "Klimaanlage", note: "Kühlleistung schwach – Klimaservice empfohlen", price: 99, id: "ac" },
  ],
  base: 249,
};
const approvals = new Map();
function renderTrack() {
  const o = DEMO_ORDER;
  const extra = o.checks.filter((c) => approvals.get(c.id) === true).reduce((s, c) => s + c.price, 0);
  const open = o.checks.filter((c) => c.id && !approvals.has(c.id)).length;
  const now = open ? o.now : o.now + 1;
  $("sp-track").innerHTML = `
    <div class="sp-track-grid">
      <div class="sp-card">
        <div class="sp-track-head"><strong>${esc(o.car)}</strong><span class="sp-eta">Fertig: ${esc(o.eta)}</span></div>
        <ol class="sp-steps">${o.steps.map(([t, sub], i) => `
          <li class="${i < now ? "done" : i === now ? "now" : ""}"><span class="dot"></span>${esc(t)}
            ${i === now && !open && i === o.now + 1 ? "<small>Gerade gestartet – danke für Ihre Freigabe</small>" : sub ? `<small>${esc(sub)}</small>` : ""}</li>`).join("")}
        </ol>
      </div>
      <div class="sp-card">
        <h3>Digitaler Fahrzeug-Check</h3>
        ${o.checks.map((c) => `
          <div class="sp-check-item">
            <span class="sp-light ${c.l}" aria-label="${{ g: "in Ordnung", y: "bald nötig", r: "dringend" }[c.l]}"></span>
            <div><strong>${esc(c.name)}</strong><p>${esc(c.note)}${c.price ? ` · ${eur(c.price)}` : ""}</p></div>
            <div class="act">${!c.id ? "" : approvals.get(c.id) === true ? '<span class="sp-approved">✓ Freigegeben</span>'
              : approvals.get(c.id) === false ? '<span class="sp-declined">Später</span>'
              : `<button class="sp-btn sp-mini" data-ok="${c.id}">Freigeben</button><button class="sp-btn sp-outline sp-mini" data-no="${c.id}">Später</button>`}</div>
          </div>`).join("")}
        <div class="sp-total"><span>Voraussichtlich gesamt</span><strong>${eur(o.base + extra)}</strong></div>
      </div>
    </div>`;
  $("sp-track").querySelectorAll("[data-ok]").forEach((b) => b.addEventListener("click", () => { approvals.set(b.dataset.ok, true); renderTrack(); }));
  $("sp-track").querySelectorAll("[data-no]").forEach((b) => b.addEventListener("click", () => { approvals.set(b.dataset.no, false); renderTrack(); }));
}
function initTracker() {
  const show = () => {
    const v = $("sp-order").value.trim().toUpperCase();
    const box = $("sp-track");
    box.classList.remove("hidden");
    if (v === DEMO_ORDER.no) renderTrack();
    else box.innerHTML = '<p class="sp-card sp-muted">Diese Auftragsnummer kennen wir nicht. In der Demo funktioniert nur SP-24117.</p>';
  };
  $("sp-track-form").addEventListener("submit", (e) => { e.preventDefault(); show(); });
  $("sp-demo").addEventListener("click", () => { $("sp-order").value = DEMO_ORDER.no; show(); });
}

// ---------- Start ----------
initMenu();
initServices();
initAbout();
initTracker();
initCalendar();
loadCars().then(initConfigurator);
