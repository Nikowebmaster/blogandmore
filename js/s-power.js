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
    updateBooking();
    $("termin").scrollIntoView({ behavior: "smooth" });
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
  const text = ok ? `Hallo S-Power, ich hätte gerne einen Termin am ${dayLabel(chosenDay)} um ${chosenSlot} Uhr. Anliegen: ${topic}` : "";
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
  renderCalendar();
  updateBooking();
}

// ---------- Start ----------
initCalendar();
loadCars().then(initConfigurator);
