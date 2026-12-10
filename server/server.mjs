// Servidor del piloto: sirve la web (carpeta web/), la API del chat y la API del panel.
// Uso: node server.mjs   (variables: PORT, ANTHROPIC_API_KEY, PANEL_PIN)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import * as S from "./store.mjs";
import { chat, PROVIDER, AGENT_LABEL } from "./agent.mjs";
import { whatsappRoute, whatsappEnabled } from "./whatsapp.mjs";
import { vozRoute, vozEnabled } from "./voz.mjs";

const PORT = +process.env.PORT || 5173;
const PIN = process.env.PANEL_PIN || "1234";
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "application/javascript; charset=utf-8", ".json": "application/json",
  ".xml": "application/xml", ".txt": "text/plain; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".ico": "image/x-icon" };

S.load();

const send = (res, code, obj) => { res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }); res.end(JSON.stringify(obj)); };
const body = (req) => new Promise((ok, ko) => {
  let b = ""; req.on("data", (c) => { b += c; if (b.length > 1e5) { ko(new Error("too big")); req.destroy(); } });
  req.on("end", () => { try { ok(b ? JSON.parse(b) : {}); } catch (e) { ko(e); } });
});

/* ---------- Validación de reservas manuales ---------- */
const ESTADOS = ["confirmada", "pendiente", "sentada", "completada", "cancelada", "no_presentado"];
function validateRes(b, partial) {
  const e = [];
  if ((!partial || b.fecha !== undefined) && !S.isDate(b.fecha)) e.push("fecha");
  if ((!partial || b.hora !== undefined) && !S.isTime(b.hora)) e.push("hora");
  if ((!partial || b.comensales !== undefined) && !(+b.comensales >= 1 && +b.comensales <= 200)) e.push("comensales");
  if ((!partial || b.nombre !== undefined) && !S.validName(b.nombre)) e.push("nombre y al menos un apellido");
  if ((!partial || b.telefono !== undefined) && !S.validPhone(b.telefono)) e.push("teléfono (9 dígitos o más)");
  if (b.estado !== undefined && !ESTADOS.includes(b.estado)) e.push("estado");
  if (b.mesas != null && (!Array.isArray(b.mesas) || b.mesas.some((id) => !S.load().mesas.some((m) => m.id === id)))) e.push("mesas");
  return e;
}

// Resuelve mesas para una reserva manual. Devuelve { mesas, zona } o { error, code } (409, se puede forzar)
function resolveTables(b, excludeId) {
  const d = S.load(), guests = +b.comensales;
  if (["cancelada", "no_presentado", "completada"].includes(b.estado)) return { mesas: b.mesas || [], zona: b.zona || null };
  if (Array.isArray(b.mesas) && b.mesas.length) {
    // mesas elegidas a mano: avisar si están ocupadas o no llegan
    const t = S.toMin(b.hora), clash = [];
    for (const r of d.reservas) {
      if (r.id === excludeId || r.fecha !== b.fecha || !S.ACTIVE.includes(r.estado)) continue;
      if (Math.abs(S.toMin(r.hora) - t) < d.ajustes.duracionMin && r.mesas.some((m) => b.mesas.includes(m))) clash.push(`${r.hora} ${r.nombre} (${S.tableNames(r.mesas).join("+")})`);
    }
    const cap = b.mesas.reduce((s, id) => s + (d.mesas.find((m) => m.id === id)?.capacidad || 0), 0);
    const warn = [];
    if (clash.length) warn.push("Esas mesas se solapan con: " + clash.join("; "));
    if (cap < guests) warn.push(`Capacidad de las mesas elegidas (${cap}) menor que los comensales (${guests}).`);
    if (warn.length && !b.forzar) return { error: warn.join(" "), code: "conflicto" };
    return { mesas: b.mesas, zona: d.mesas.find((m) => m.id === b.mesas[0])?.zona || null };
  }
  if (b.estado === "pendiente" && !b.autoMesa) return { mesas: [], zona: b.zona || null };
  const a = S.assignTables(d, b.fecha, b.hora, guests, b.zona || null, excludeId);
  if (a) return { mesas: a.mesas, zona: a.zona };
  if (!b.forzar) return { error: `No hay mesa libre${b.zona ? " en " + b.zona : ""} para ${guests} a las ${b.hora}. Puedes elegir mesas a mano o guardarla sin mesa asignada.`, code: "sin_mesa" };
  return { mesas: [], zona: b.zona || null };
}
function hoursWarning(b) {
  if (b.forzar) return null;
  if (!S.windowsFor(b.fecha).length) return "Ese día el restaurante está cerrado.";
  if (!S.seatingTimes(b.fecha).includes(b.hora)) return `Las ${b.hora} está fuera de las horas habituales de reserva (${S.seatingTimes(b.fecha).join(", ")}).`;
  return null;
}

/* ---------- Límite de envíos del formulario público (por IP) ---------- */
const hits = new Map();
function rateOk(req) {
  const ip = String(req.headers["cf-connecting-ip"] || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  const now = Date.now(), l = (hits.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  l.push(now); hits.set(ip, l);
  return l.length <= 8;
}

/* ---------- API ---------- */
async function api(req, res, url) {
  const p = url.pathname, m = req.method;

  if (p === "/api/chat" && m === "POST") {
    const b = await body(req);
    if (!b.sessionId || !String(b.mensaje || "").trim()) return send(res, 400, { error: "Falta el mensaje" });
    try { return send(res, 200, await chat("web:" + String(b.sessionId).slice(0, 64), b.mensaje, { canal: "web" })); }
    catch (e) {
      console.error("chat:", e?.status || "", e?.message);
      if (e instanceof Anthropic.AuthenticationError || e?.status === 401 || e?.status === 403 || /api.?key|credential|auth/i.test(e?.message || ""))
        return send(res, 503, { error: "El agente no está configurado: falta o no es válida la clave de la IA (" + (PROVIDER === "gemini" ? "GEMINI_API_KEY" : "ANTHROPIC_API_KEY") + ") en server/.env." });
      if (e instanceof Anthropic.RateLimitError || e?.status === 429) return send(res, 503, { error: "Hay mucha demanda ahora mismo. Prueba en unos segundos." });
      return send(res, 502, { error: "El asistente no está disponible ahora mismo. Inténtalo de nuevo o llámanos." });
    }
  }

  /* ---------- Formulario de reserva de la web (público) ---------- */
  if (p === "/api/disponibilidad" && m === "GET") {
    const q = url.searchParams, fecha = q.get("fecha"), n = parseInt(q.get("comensales"), 10) || 2, zona = q.get("zona") || null;
    if (!S.isDate(fecha)) return send(res, 400, { error: "Fecha no válida" });
    const max = S.load().ajustes.maxComensalesAgente, grupo = n > max;
    const horas = S.seatingTimes(fecha).map((h) => {
      // en grupos grandes no se asigna mesa: solo se comprueba que la hora sea válida y futura
      const c = grupo ? S.checkSlot(fecha, h, 1, null) : S.checkSlot(fecha, h, n, zona);
      return { hora: h, libre: c.ok };
    });
    return send(res, 200, { fecha, dia: S.fmtDate(fecha), cerrado: !S.windowsFor(fecha).length, horas, zonas: S.zones(), grupo, maxComensales: max });
  }

  if (p === "/api/reservar" && m === "POST") {
    if (!rateOk(req)) return send(res, 429, { error: "Demasiados intentos. Prueba en unos minutos o llámanos." });
    const b = await body(req);
    if (b.web) return send(res, 200, { ok: true }); // campo trampa para bots: se ignora en silencio
    const fecha = String(b.fecha || ""), hora = String(b.hora || ""), n = parseInt(b.comensales, 10), zona = b.zona || null;
    const nombre = String(b.nombre || "").trim().slice(0, 80), telefono = String(b.telefono || "").trim().slice(0, 20), observaciones = String(b.observaciones || "").trim().slice(0, 500);
    if (!S.isDate(fecha) || !S.isTime(hora) || !(n >= 1 && n <= 200)) return send(res, 400, { error: "Elige fecha, hora y número de personas." });
    if (!S.validName(nombre)) return send(res, 400, { error: "Escribe tu nombre y al menos un apellido." });
    if (!S.validPhone(telefono)) return send(res, 400, { error: "Escribe un teléfono de contacto válido (9 dígitos o más)." });
    if (!b.privacidad) return send(res, 400, { error: "Tienes que aceptar la política de privacidad." });
    const max = S.load().ajustes.maxComensalesAgente;
    if (n > max) {
      const v = S.checkSlot(fecha, hora, 1, null);
      if (!v.ok && v.motivo !== "sin_mesa_libre") return send(res, 409, { error: "Esa fecha u hora no está disponible para reservar. Elige otra." });
      const r = S.createReservation({ fecha, hora, comensales: n, nombre, telefono, observaciones, zona, estado: "pendiente", origen: "formulario", canal: "web", mesas: [] });
      return send(res, 201, { ok: true, pendiente: true, reserva: { fecha: r.fecha, dia: S.fmtDate(r.fecha), hora: r.hora, comensales: r.comensales, nombre: r.nombre } });
    }
    const c = S.checkSlot(fecha, hora, n, zona);
    if (!c.ok) return send(res, 409, { error: c.motivo === "sin_mesa_libre" ? "Vaya, esa hora se acaba de ocupar. Elige otra, por favor." : "Esa fecha u hora no está disponible. Elige otra.", motivo: c.motivo });
    const r = S.createReservation({ fecha, hora, comensales: n, nombre, telefono, observaciones, zona: c.asignacion.zona, mesas: c.asignacion.mesas, origen: "formulario", canal: "web" });
    return send(res, 201, { ok: true, reserva: { fecha: r.fecha, dia: S.fmtDate(r.fecha), hora: r.hora, comensales: r.comensales, nombre: r.nombre, zona: r.zona, observaciones: r.observaciones } });
  }

  if (!p.startsWith("/api/panel/")) return send(res, 404, { error: "No existe" });
  if (req.headers["x-panel-pin"] !== PIN) return send(res, 401, { error: "PIN incorrecto" });
  const d = S.load(), r = p.slice("/api/panel/".length).split("/");

  if (r[0] === "login") return send(res, 200, { ok: true });

  if (r[0] === "estado" && m === "GET") {
    const fecha = S.isDate(url.searchParams.get("fecha")) ? url.searchParams.get("fecha") : S.nowLocal().date;
    const today = S.nowLocal().date;
    return send(res, 200, {
      hoy: today, ahora: S.nowLocal().time, fecha, dia: S.fmtDate(fecha), franjas: S.windowsFor(fecha), horas: S.seatingTimes(fecha),
      mesas: d.mesas, ajustes: d.ajustes, zonas: S.zones(d),
      reservas: d.reservas.filter((x) => x.fecha === fecha).sort((a, b) => a.hora.localeCompare(b.hora)),
      recientes: d.reservas.filter((x) => Date.now() - Date.parse(x.actualizada) < 15 * 60e3).map((x) => ({ id: x.id, actualizada: x.actualizada, creada: x.creada, origen: x.origen, nombre: x.nombre, fecha: x.fecha, hora: x.hora, comensales: x.comensales, estado: x.estado })),
      pendientes: d.reservas.filter((x) => x.estado === "pendiente" && x.fecha >= today).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)),
      // semana (lunes a domingo) del día que se está viendo
      proximos: Array.from({ length: 7 }, (_, i) => { const f = S.addDays(S.addDays(fecha, -((S.weekday(fecha) + 6) % 7)), i); const l = d.reservas.filter((x) => x.fecha === f && S.ACTIVE.includes(x.estado));
        return { fecha: f, reservas: l.length, comensales: l.reduce((s, x) => s + x.comensales, 0), cerrado: !S.windowsFor(f).length }; })
    });
  }

  if (r[0] === "sugerir" && m === "POST") {
    const b = await body(req);
    if (!S.isDate(b.fecha) || !S.isTime(b.hora) || !(+b.comensales >= 1)) return send(res, 400, { error: "Datos incompletos" });
    const a = S.assignTables(d, b.fecha, b.hora, +b.comensales, b.zona || null, b.excluir);
    return send(res, 200, { asignacion: a ? { ...a, nombres: S.tableNames(a.mesas) } : null });
  }

  if (r[0] === "reservas") {
    if (m === "POST" && !r[1]) {
      const b = await body(req), errs = validateRes(b);
      if (errs.length) return send(res, 400, { error: "Revisa: " + errs.join(", ") });
      const hw = hoursWarning(b); if (hw) return send(res, 409, { error: hw, code: "fuera_horario" });
      const t = resolveTables(b); if (t.error) return send(res, 409, t);
      return send(res, 201, S.createReservation({ ...b, ...t, origen: "manual" }));
    }
    const cur = d.reservas.find((x) => x.id === r[1]);
    if (!cur) return send(res, 404, { error: "Reserva no encontrada" });
    if (m === "PUT") {
      const b = await body(req), errs = validateRes(b, true);
      if (errs.length) return send(res, 400, { error: "Revisa: " + errs.join(", ") });
      const merged = { ...cur, ...b };
      const moved = ["fecha", "hora", "comensales", "zona", "mesas", "estado"].some((k) => b[k] !== undefined && JSON.stringify(b[k]) !== JSON.stringify(cur[k]));
      const ch = { ...b }; delete ch.forzar; delete ch.autoMesa;
      if (moved) {
        if (merged.fecha !== cur.fecha || merged.hora !== cur.hora) { const hw = hoursWarning(merged); if (hw) return send(res, 409, { error: hw, code: "fuera_horario" }); }
        const reassign = b.mesas === null || (b.mesas === undefined && ["fecha", "hora", "comensales", "zona"].some((k) => merged[k] !== cur[k]));
        // si solo cambia el estado o se mantienen las mesas, comprobamos esas mesas; si cambió el hueco y no se eligieron, reasignamos
        const t = resolveTables({ ...merged, mesas: reassign ? null : merged.mesas }, cur.id);
        if (t.error) return send(res, 409, t);
        Object.assign(ch, t);
      }
      return send(res, 200, S.updateReservation(cur.id, ch));
    }
    if (m === "DELETE") { d.reservas = d.reservas.filter((x) => x.id !== cur.id); S.save(); return send(res, 200, { ok: true }); }
  }

  if (r[0] === "mesas") {
    const clean = (b, base = {}) => ({ ...base, nombre: String(b.nombre ?? base.nombre ?? "").trim(), zona: String(b.zona ?? base.zona ?? "").trim(),
      capacidad: Math.max(1, Math.min(50, parseInt(b.capacidad ?? base.capacidad, 10) || 0)), activa: b.activa ?? base.activa ?? true, combinable: b.combinable ?? base.combinable ?? false });
    if (m === "POST" && !r[1]) {
      const b = await body(req), t = clean(b);
      if (!t.nombre || !t.zona || !(+b.capacidad >= 1)) return send(res, 400, { error: "Nombre, zona y capacidad son obligatorios" });
      if (d.mesas.some((x) => x.nombre.toLowerCase() === t.nombre.toLowerCase())) return send(res, 409, { error: "Ya existe una mesa con ese nombre" });
      const nt = { id: S.newId("m"), ...t }; d.mesas.push(nt); S.save(); return send(res, 201, nt);
    }
    const t = d.mesas.find((x) => x.id === r[1]);
    if (!t) return send(res, 404, { error: "Mesa no encontrada" });
    if (m === "PUT") {
      const b = await body(req), n = clean(b, t);
      if (!n.nombre || !n.zona) return send(res, 400, { error: "Nombre y zona son obligatorios" });
      if (d.mesas.some((x) => x.id !== t.id && x.nombre.toLowerCase() === n.nombre.toLowerCase())) return send(res, 409, { error: "Ya existe una mesa con ese nombre" });
      Object.assign(t, n); S.save(); return send(res, 200, t);
    }
    if (m === "DELETE") {
      const today = S.nowLocal().date;
      const fut = d.reservas.filter((x) => x.fecha >= today && S.ACTIVE.includes(x.estado) && x.mesas.includes(t.id));
      if (fut.length) return send(res, 409, { error: `La mesa tiene ${fut.length} reserva(s) futuras. Reasígnalas o desactiva la mesa en vez de borrarla.` });
      d.mesas = d.mesas.filter((x) => x.id !== t.id); S.save(); return send(res, 200, { ok: true });
    }
  }

  if (r[0] === "ajustes" && m === "PUT") {
    const b = await body(req), a = d.ajustes;
    for (const [k, lo, hi] of [["duracionMin", 30, 360], ["intervaloMin", 5, 120], ["ultimaEntradaMin", 0, 240], ["maxComensalesAgente", 1, 50], ["antelacionMinMin", 0, 1440]])
      if (b[k] !== undefined) { const v = parseInt(b[k], 10); if (isNaN(v) || v < lo || v > hi) return send(res, 400, { error: `${k} debe estar entre ${lo} y ${hi}` }); a[k] = v; }
    S.save(); return send(res, 200, a);
  }

  if (r[0] === "reset-demo" && m === "POST") { S.resetDemo(); return send(res, 200, { ok: true }); }

  return send(res, 404, { error: "No existe" });
}

/* ---------- Estáticos ---------- */
function serveStatic(req, res, url) {
  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  if (rel === "/panel" || rel === "/panel/") rel = "/panel.html";
  const file = path.resolve(S.WEB_DIR, "." + rel);
  if (!file.startsWith(S.WEB_DIR + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("No encontrado"); }
    res.writeHead(200, { "Content-Type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-cache" });
    res.end(data);
  });
}

http.createServer(async (req, res) => {
  // rutas raras ("//", "//x") no deben tumbar el servidor: se tratan como relativas y, si aun así fallan, 400
  let url;
  try { url = new URL(String(req.url || "/").replace(/^\/{2,}/, "/"), "http://localhost"); }
  catch { res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" }); return res.end("Petición no válida"); }
  try {
    if (await whatsappRoute(req, res, url)) return;
    if (await vozRoute(req, res, url)) return;
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    serveStatic(req, res, url);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) send(res, e instanceof SyntaxError ? 400 : 500, { error: e instanceof SyntaxError ? "JSON no válido" : "Error interno" });
  }
}).listen(PORT, () => {
  console.log(`Sal y Brasa · piloto en http://localhost:${PORT}  (panel: http://localhost:${PORT}/panel, PIN ${PIN === "1234" ? "1234 (cámbialo con PANEL_PIN)" : "configurado"})`);
  console.log("Agente: " + AGENT_LABEL);
  console.log("Teléfono (ElevenLabs): " + (vozEnabled() ? "herramientas activas en /api/voz/*" : "desactivado (falta VOICE_TOOLS_KEY en .env)"));
  console.log("WhatsApp: " + (whatsappEnabled() ? "activo (webhook en /webhook/whatsapp)" : "desactivado (faltan WHATSAPP_* en .env)"));
  const hasKey = PROVIDER === "gemini" ? process.env.GEMINI_API_KEY : process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN;
  if (!hasKey) console.log("Aviso: sin clave de IA en server/.env el chat no responderá (el panel sí funciona). Mira server/.env.example.");
});
