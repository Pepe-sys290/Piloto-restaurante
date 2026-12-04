// Almacén de datos del piloto: mesas, reservas y ajustes en un JSON local.
// Toda la lógica de horarios, disponibilidad y asignación de mesas vive aquí,
// y la usan tanto el agente como el panel.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const WEB_DIR = path.resolve(here, "../web");
const DATA_DIR = path.join(here, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
export const TZ = "Europe/Madrid";

/* ---------- Datos del restaurante (misma fuente que la web: web/js/data.js) ---------- */
export function loadSite() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(WEB_DIR, "js/data.js"), "utf8"), ctx);
  return ctx.window;
}
export const SITE_DATA = loadSite();

/* ---------- Utilidades de fecha/hora ---------- */
export const toMin = (t) => { const [h, m] = String(t).split(":").map(Number); return h * 60 + m; };
export const toHHMM = (m) => { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
export const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "") && !isNaN(new Date(s + "T12:00:00Z"));
export const isTime = (s) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s || "");
export function nowLocal() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, time: `${p.hour}:${p.minute}` };
}
export function addDays(date, n) { const d = new Date(date + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
export const weekday = (date) => new Date(date + "T12:00:00Z").getUTCDay();
export const fmtDate = (date) => new Date(date + "T12:00:00Z").toLocaleDateString("es-ES", { timeZone: "UTC", weekday: "long", day: "numeric", month: "long" });
export const normPhone = (s) => String(s || "").replace(/\D/g, "").slice(-9);

// Días de cada fila de horario (en data.js: d=2 → mar-jue, d=5 → vie-sáb)
const daysOf = (h) => (h.d === 2 ? [2, 3, 4] : h.d === 5 ? [5, 6] : [h.d]);
export function windowsFor(date) {
  const wd = weekday(date);
  const row = SITE_DATA.SITE.hours.find((h) => daysOf(h).includes(wd));
  return row ? row.slots : [];
}

/* ---------- Base de datos ---------- */
const DEFAULT_SETTINGS = {
  duracionMin: 120,          // cuánto ocupa una reserva la mesa
  intervaloMin: 30,          // cada cuánto se ofrecen horas
  ultimaEntradaMin: 90,      // última reserva X min antes del cierre
  maxComensalesAgente: 8,    // a partir de aquí, el agente crea una solicitud pendiente
  antelacionMinMin: 60       // no se reserva para dentro de menos de X min
};
const DEFAULT_TABLES = [
  ["Mesa 1", "Interior", 2, true], ["Mesa 2", "Interior", 2, true], ["Mesa 3", "Interior", 4, true], ["Mesa 4", "Interior", 4, true],
  ["Mesa 5", "Interior", 4, true], ["Mesa 6", "Interior", 6, false], ["Mesa 7", "Interior", 2, true], ["Mesa 8", "Interior", 4, true],
  ["T1", "Terraza", 2, true], ["T2", "Terraza", 2, true], ["T3", "Terraza", 4, true], ["T4", "Terraza", 4, true], ["T5", "Terraza", 6, false],
  ["Reservado", "Reservado", 12, false]
].map(([nombre, zona, capacidad, combinable], i) => ({ id: "m" + (i + 1), nombre, zona, capacidad, activa: true, combinable }));

let db = null;
export const newId = (p) => p + crypto.randomBytes(4).toString("hex");
function newCode() {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let c; do { c = "SB-" + Array.from(crypto.randomBytes(4), (b) => A[b % A.length]).join(""); } while (db && db.reservas.some((r) => r.codigo === c));
  return c;
}

function seedReservations(tables) {
  const today = nowLocal().date, list = [];
  const people = [
    ["Laura Martínez", "611223344", "Aniversario, si puede ser mesa tranquila."], ["Jordi Puig", "622334455", ""],
    ["Carmen Ruiz", "633445566", "Alergia a frutos secos."], ["Tom Becker", "644556677", "Vienen con un carrito de bebé."],
    ["Ana Soler", "655667788", ""], ["Miguel Ortega", "666778899", "Celíaco, menú sin gluten."],
    ["Sofía Navarro", "677889900", "Cumpleaños: traen tarta."], ["David Gil", "688990011", ""],
    ["Elena Vidal", "699001122", "Prefiere terraza."], ["Pau Ferrer", "600112233", "Silla para niño."]
  ];
  let k = 0;
  const add = (offset, hora, comensales, origen, estado = "confirmada") => {
    const date = addDays(today, offset);
    if (!windowsFor(date).length) return;
    const [nombre, telefono, observaciones] = people[k++ % people.length];
    const r = { id: newId("r"), codigo: newCode(), fecha: date, hora, comensales, nombre, telefono, zona: null, mesas: [], estado,
      observaciones, notasInternas: "", origen, creada: new Date().toISOString(), actualizada: new Date().toISOString() };
    const a = assignTables({ reservas: list, mesas: tables, ajustes: DEFAULT_SETTINGS }, date, hora, comensales, observaciones.includes("terraza") ? "Terraza" : null);
    if (a) { r.mesas = a.mesas; r.zona = a.zona; }
    list.push(r);
  };
  for (let o = 0; o < 7; o++) {
    add(o, "13:30", 2, "agente"); add(o, "14:00", 4, "manual"); add(o, "14:00", 2, "agente");
    add(o, "21:00", 2, "agente"); add(o, "21:00", 5, "agente"); add(o, "21:30", 4, "manual"); add(o, "20:30", 3, "agente");
  }
  return list;
}

export function load() {
  if (db) return db;
  try { db = JSON.parse(fs.readFileSync(DB_FILE, "utf8")); }
  catch { db = null; }
  if (!db) resetDemo();
  db.ajustes = { ...DEFAULT_SETTINGS, ...(db.ajustes || {}) };
  return db;
}
export function save() { fs.mkdirSync(DATA_DIR, { recursive: true }); fs.writeFileSync(DB_FILE + ".tmp", JSON.stringify(db, null, 2)); fs.renameSync(DB_FILE + ".tmp", DB_FILE); }
export function resetDemo() {
  const mesas = structuredClone(DEFAULT_TABLES);
  db = { mesas, ajustes: { ...DEFAULT_SETTINGS }, reservas: [] };
  db.reservas = seedReservations(mesas);
  save();
  return db;
}

/* ---------- Horarios y disponibilidad ---------- */
export const ACTIVE = ["confirmada", "sentada", "pendiente"]; // estados que ocupan mesa

// Horas en las que se puede empezar a comer ese día
export function seatingTimes(date, s = load().ajustes) {
  const out = [];
  for (const w of windowsFor(date)) {
    const [a0, b0] = w.split(/[–-]/).map((x) => x.trim());
    const a = toMin(a0); let b = toMin(b0); if (b <= a) b += 1440;
    for (let t = a; t <= b - s.ultimaEntradaMin && t < 1440; t += s.intervaloMin) out.push(toHHMM(t));
  }
  return out;
}

// Mesas ocupadas a esa hora (por reservas que se solapan)
function busyTables(d, date, time, excludeId) {
  const t = toMin(time), dur = d.ajustes.duracionMin, busy = new Set();
  for (const r of d.reservas) {
    if (r.id === excludeId || r.fecha !== date || !ACTIVE.includes(r.estado)) continue;
    if (Math.abs(toMin(r.hora) - t) < dur) r.mesas.forEach((m) => busy.add(m));
  }
  return busy;
}

// Busca la mejor mesa (la más pequeña que sirva) o, si no hay, dos mesas combinables de la misma zona.
export function assignTables(d, date, time, guests, zone, excludeId) {
  const busy = busyTables(d, date, time, excludeId);
  const z = zone ? String(zone).toLowerCase() : null;
  const free = d.mesas.filter((m) => m.activa && !busy.has(m.id) && (!z || m.zona.toLowerCase() === z));
  // Se elige la opción que menos plazas desperdicia; juntar dos mesas cuenta como 1 plaza extra de "coste".
  let best = null;
  const consider = (mesas, cap, zona, score) => { if (cap >= guests && (!best || score < best.score)) best = { mesas, zona, capacidad: cap, score }; };
  for (const m of free) consider([m.id], m.capacidad, m.zona, m.capacidad);
  const comb = free.filter((m) => m.combinable);
  for (let i = 0; i < comb.length; i++) for (let j = i + 1; j < comb.length; j++) {
    const a = comb[i], b = comb[j];
    if (a.zona === b.zona) consider([a.id, b.id], a.capacidad + b.capacidad, a.zona, a.capacidad + b.capacidad + 1);
  }
  if (best) delete best.score;
  return best;
}

export function zones(d = load()) { return [...new Set(d.mesas.filter((m) => m.activa).map((m) => m.zona))]; }

// Comprueba si se puede reservar. Devuelve { ok, motivo?, asignacion? }
export function checkSlot(date, time, guests, zone, { excludeId, ignoreRules } = {}) {
  const d = load(), s = d.ajustes, now = nowLocal();
  if (!isDate(date)) return { ok: false, motivo: "fecha_invalida" };
  if (!isTime(time)) return { ok: false, motivo: "hora_invalida" };
  if (!(guests >= 1)) return { ok: false, motivo: "comensales_invalidos" };
  if (!ignoreRules) {
    if (date < now.date || (date === now.date && toMin(time) < toMin(now.time) + s.antelacionMinMin)) return { ok: false, motivo: "fecha_pasada_o_muy_proxima" };
    if (!windowsFor(date).length) return { ok: false, motivo: "cerrado_ese_dia" };
    if (!seatingTimes(date).includes(time)) return { ok: false, motivo: "hora_fuera_de_horario", horasValidas: seatingTimes(date) };
  }
  if (zone && !zones(d).some((z) => z.toLowerCase() === String(zone).toLowerCase())) return { ok: false, motivo: "zona_inexistente", zonas: zones(d) };
  const a = assignTables(d, date, time, guests, zone, excludeId);
  return a ? { ok: true, asignacion: a } : { ok: false, motivo: "sin_mesa_libre" };
}

// Horas con hueco ese día (para ofrecer alternativas)
export function freeTimes(date, guests, zone, excludeId) {
  return seatingTimes(date).filter((t) => checkSlot(date, t, guests, zone, { excludeId }).ok);
}

/* ---------- Operaciones sobre reservas ---------- */
export const tableNames = (ids, d = load()) => ids.map((id) => d.mesas.find((m) => m.id === id)?.nombre || "?");

export function createReservation(data) {
  const d = load(), ts = new Date().toISOString();
  const r = { id: newId("r"), codigo: newCode(), fecha: data.fecha, hora: data.hora, comensales: +data.comensales, nombre: String(data.nombre || "").trim(),
    telefono: String(data.telefono || "").trim(), zona: data.zona || null, mesas: data.mesas || [], estado: data.estado || "confirmada",
    observaciones: String(data.observaciones || "").trim(), notasInternas: String(data.notasInternas || "").trim(), origen: data.origen || "manual", canal: data.canal || null, creada: ts, actualizada: ts };
  d.reservas.push(r); save();
  return r;
}
export function updateReservation(id, changes) {
  const d = load(), r = d.reservas.find((x) => x.id === id);
  if (!r) return null;
  for (const k of ["fecha", "hora", "comensales", "nombre", "telefono", "zona", "mesas", "estado", "observaciones", "notasInternas"]) if (changes[k] !== undefined) r[k] = changes[k];
  r.comensales = +r.comensales; r.actualizada = new Date().toISOString(); save();
  return r;
}
export function findByCode(code, phone) {
  const c = String(code || "").trim().toUpperCase().replace(/^SB-?/, "");
  return load().reservas.find((r) => r.codigo.replace("SB-", "") === c && (!phone || normPhone(r.telefono) === normPhone(phone)));
}
export function findByPhone(phone) {
  const p = normPhone(phone), today = nowLocal().date;
  return p.length < 6 ? [] : load().reservas.filter((r) => normPhone(r.telefono) === p && r.fecha >= today && ACTIVE.includes(r.estado));
}

// Busca reservas futuras activas por nombre (sin distinguir mayúsculas ni acentos).
// "Juan Pedro" encuentra "Juan Pedro García" y al revés. Opcionalmente filtra por fecha y hora.
const normName = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9ñ ]/g, " ").split(/\s+/).filter(Boolean);
export function findByName(nombre, fecha, hora) {
  const q = normName(nombre), today = nowLocal().date;
  if (!q.length) return [];
  return load().reservas.filter((r) => {
    if (r.fecha < today || !ACTIVE.includes(r.estado)) return false;
    if (fecha && r.fecha !== fecha) return false;
    if (hora && r.hora !== hora) return false;
    const n = normName(r.nombre);
    return q.every((w) => n.includes(w)) || n.every((w) => q.includes(w));
  }).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
}

// Reglas de identificación de una reserva: nombre + al menos un apellido, y teléfono de 9 dígitos o más
export function validName(n) { return String(n || "").trim().split(/\s+/).filter((w) => /\p{L}{2,}/u.test(w)).length >= 2; }
export function validPhone(t) { return String(t || "").replace(/\D/g, "").length >= 9; }
export const ID_ERROR = "Para reservar hacen falta nombre y al menos un apellido, y un teléfono de contacto (9 dígitos o más). Pídeselos al cliente.";
