/* Panel de reservas del restaurante: agenda del día, reservas manuales, mesas y ajustes. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var toMin = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  var toHHMM = function (m) { m = ((m % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
  var addDays = function (f, n) { var d = new Date(f + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  var dayName = function (f, opt) { return new Date(f + "T12:00:00Z").toLocaleDateString("es-ES", Object.assign({ timeZone: "UTC" }, opt)); };

  var ACTIVE = ["confirmada", "sentada", "pendiente"];
  var ESTADO = { confirmada: "Confirmada", pendiente: "Pendiente", sentada: "Sentada", completada: "Completada", cancelada: "Cancelada", no_presentado: "No presentado" };
  var ALG = /alerg|al[eè]rg|allerg|cel[ií]ac|gluten|intoleran|lactosa|frutos secos|marisco|vegan/i;

  var pin = sessionStorage.getItem("panelPin") || "";
  var st = { tab: "agenda", fecha: null, data: null, seen: null, dayCache: {} };

  /* ---------- API ---------- */
  function api(method, url, body) {
    return fetch(url, { method: method, headers: { "Content-Type": "application/json", "X-Panel-Pin": pin }, body: body ? JSON.stringify(body) : undefined })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 401) { logout(); throw j; }
          if (!r.ok) { j.status = r.status; throw j; }
          return j;
        });
      });
  }
  function toast(msg, cls) {
    var t = document.createElement("div"); t.className = "toast " + (cls || ""); t.textContent = msg;
    $("#toasts").appendChild(t); setTimeout(function () { t.remove(); }, 5000);
  }

  /* ---------- Acceso ---------- */
  function logout() { pin = ""; sessionStorage.removeItem("panelPin"); $("#app").hidden = true; $("#login").hidden = false; }
  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault(); pin = e.target.pin.value.trim();
    api("POST", "/api/panel/login").then(function () { sessionStorage.setItem("panelPin", pin); start(); })
      .catch(function () { var x = $("#loginErr"); x.textContent = "PIN incorrecto."; x.hidden = false; });
  });
  function start() { $("#login").hidden = true; $("#app").hidden = false; load(); }

  /* ---------- Carga y refresco ---------- */
  function load(silent) {
    return api("GET", "/api/panel/estado" + (st.fecha ? "?fecha=" + st.fecha : "")).then(function (d) {
      notifyChanges(d, silent);
      st.data = d; st.fecha = d.fecha; st.dayCache[d.fecha] = d.reservas;
      $("#live").classList.remove("off");
      render();
    }).catch(function (e) { if (e && e.status !== 401) $("#live").classList.add("off"); });
  }
  // Avisos de reservas nuevas o cambiadas por el agente desde el último refresco
  function notifyChanges(d, silent) {
    var prev = st.seen; st.seen = {}; st.fresh = {};
    d.recientes.forEach(function (r) { st.seen[r.id] = r.actualizada; });
    if (!prev || silent) return;
    d.recientes.forEach(function (r) {
      if (prev[r.id] === r.actualizada || (r.origen !== "agente" && r.origen !== "formulario")) return;
      st.fresh[r.id] = 1;
      var cuando = dayName(r.fecha, { weekday: "short", day: "numeric", month: "short" }) + " " + r.hora;
      var form = r.origen === "formulario", quien = form ? " desde el formulario web" : " del agente";
      var txt = !(r.id in prev) && r.creada === r.actualizada
        ? (r.estado === "pendiente" ? "Solicitud de grupo" : "Nueva reserva") + quien + ": " + r.nombre + ", " + r.comensales + " pers. · " + cuando
        : (r.estado === "cancelada" ? "El agente ha cancelado: " : "El agente ha modificado: ") + r.nombre + " · " + cuando;
      toast((form ? "📝 " : "🤖 ") + txt, "agent");
    });
  }
  setInterval(function () { if (pin && !$("#app").hidden && !$("#resDlg").open && !document.hidden) load(); }, 8000);

  /* ---------- Pestañas ---------- */
  $$(".tabs button").forEach(function (b) {
    b.onclick = function () {
      st.tab = b.dataset.tab;
      $$(".tabs button").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$(".tab-panel").forEach(function (p) { p.hidden = p.id !== "tab-" + st.tab; });
      render();
    };
  });
  function render() { if (!st.data) return; renderAgenda(); renderTables(); renderSettings(); }

  /* ---------- Agenda ---------- */
  $("#dayPick").onchange = function (e) { if (e.target.value) { st.fecha = e.target.value; load(true); } };
  $("#prevDay").onclick = function () { st.fecha = addDays(st.fecha, -1); load(true); };
  $("#nextDay").onclick = function () { st.fecha = addDays(st.fecha, 1); load(true); };
  $("#todayBtn").onclick = function () { st.fecha = st.data.hoy; load(true); };
  $("#q").oninput = renderList; $("#showCancelled").onchange = renderList;

  function tName(id) { var m = st.data.mesas.find(function (x) { return x.id === id; }); return m ? m.nombre : "?"; }
  function seatsActive() { return st.data.mesas.filter(function (m) { return m.activa; }).reduce(function (s, m) { return s + m.capacidad; }, 0); }

  function renderAgenda() {
    var d = st.data;
    $("#dayPick").value = d.fecha;
    $("#dayTitle").textContent = dayName(d.fecha, { weekday: "long", day: "numeric", month: "long" }) + (d.fecha === d.hoy ? " · hoy" : "") + (d.franjas.length ? "" : " · cerrado");
    $("#week").innerHTML = d.proximos.map(function (p) {
      return '<button type="button" data-f="' + p.fecha + '"' + (p.fecha === d.fecha ? ' aria-current="true"' : "") + ' class="' + (p.cerrado ? "closed" : "") + (p.fecha < d.hoy ? " past" : "") + (p.fecha === d.hoy ? " today" : "") + '"><b>' +
        esc(dayName(p.fecha, { weekday: "short", day: "numeric" }) + (p.fecha === d.hoy ? " · hoy" : "")) + "</b><span>" + (p.cerrado ? "Cerrado" : p.reservas + " reservas · " + p.comensales + " pers.") + "</span></button>";
    }).join("");
    $$("#week button").forEach(function (b) { b.onclick = function () { st.fecha = b.dataset.f; load(true); }; });

    var act = d.reservas.filter(function (r) { return ACTIVE.indexOf(r.estado) > -1; });
    var pax = act.reduce(function (s, r) { return s + r.comensales; }, 0);
    var peak = 0;
    d.horas.forEach(function (h) {
      var t = toMin(h), used = act.filter(function (r) { return Math.abs(toMin(r.hora) - t) < d.ajustes.duracionMin; }).reduce(function (s, r) {
        return s + r.mesas.reduce(function (a, id) { var m = d.mesas.find(function (x) { return x.id === id; }); return a + (m ? m.capacidad : 0); }, 0);
      }, 0);
      peak = Math.max(peak, used);
    });
    var seats = seatsActive(), occ = seats ? Math.round(peak / seats * 100) : 0;
    var byAgent = act.filter(function (r) { return r.origen === "agente"; }).length;
    var alg = act.filter(function (r) { return ALG.test(r.observaciones); }).length;
    $("#kpis").innerHTML =
      kpi("Reservas", act.length, d.reservas.length - act.length ? (d.reservas.length - act.length) + " canceladas / no vinieron" : "activas") +
      kpi("Comensales", pax, "previstos") +
      kpi("Ocupación máxima", occ + "%", peak + " de " + seats + " plazas en la hora punta", occ) +
      kpi("Gestionadas por el agente", act.length ? Math.round(byAgent / act.length * 100) + "%" : "—", byAgent + " de " + act.length + " reservas") +
      kpi("Alergias / avisos", alg, alg ? "revisa las observaciones" : "sin avisos");

    var pb = $("#pendingBox");
    if (d.pendientes.length) {
      pb.hidden = false;
      pb.innerHTML = "<h4>⏳ " + d.pendientes.length + " solicitud(es) pendiente(s) de confirmar</h4><ul>" + d.pendientes.slice(0, 6).map(function (r) {
        return '<li><button type="button" data-id="' + r.id + '"><b>' + esc(dayName(r.fecha, { weekday: "short", day: "numeric", month: "short" })) + " " + r.hora + "</b> · " + esc(r.nombre) + " · " + r.comensales + " pers." + (r.observaciones ? " — " + esc(r.observaciones) : "") + "</button></li>";
      }).join("") + "</ul>";
      $$("button", pb).forEach(function (b) { b.onclick = function () { openRes(d.pendientes.find(function (x) { return x.id === b.dataset.id; })); }; });
    } else pb.hidden = true;

    renderList(); renderOcc();
  }
  function kpi(label, val, sub, pct) {
    return '<div class="kpi"><span>' + label + "</span><b>" + val + "</b><small>" + esc(sub) + "</small>" + (pct != null ? '<div class="bar"><i style="width:' + Math.min(100, pct) + '%"></i></div>' : "") + "</div>";
  }

  function renderList() {
    var d = st.data; if (!d) return;
    var q = $("#q").value.trim().toLowerCase(), showC = $("#showCancelled").checked;
    var list = d.reservas.filter(function (r) {
      if (!showC && (r.estado === "cancelada" || r.estado === "no_presentado")) return false;
      return !q || (r.nombre + " " + r.telefono + " " + r.codigo + " " + r.observaciones).toLowerCase().indexOf(q) > -1;
    });
    if (!list.length) { $("#resList").innerHTML = '<p class="empty">' + (d.franjas.length ? "No hay reservas" + (q ? " que coincidan" : " este día") + "." : "El restaurante cierra este día.") + "</p>"; return; }
    var groups = [["Comida", function (r) { return toMin(r.hora) < 18 * 60; }], ["Cena", function (r) { return toMin(r.hora) >= 18 * 60; }]];
    $("#resList").innerHTML = groups.map(function (g) {
      var l = list.filter(g[1]); if (!l.length) return "";
      var pax = l.filter(function (r) { return ACTIVE.indexOf(r.estado) > -1; }).reduce(function (s, r) { return s + r.comensales; }, 0);
      return '<div class="service"><span>' + g[0] + "</span><span>" + pax + " comensales</span></div>" + l.map(resRow).join("");
    }).join("");
    $$("#resList .res").forEach(function (el) {
      el.onclick = function (e) {
        var r = d.reservas.find(function (x) { return x.id === el.dataset.id; });
        if (e.target.dataset.quick) { e.stopPropagation(); quickStatus(r, e.target.dataset.quick); } else openRes(r);
      };
    });
  }
  function resRow(r) {
    var mesas = r.mesas.length ? r.mesas.map(tName).join(" + ") : "Sin mesa";
    var quick = r.estado === "confirmada" ? '<button type="button" class="quick" data-quick="sentada">Sentar</button>'
      : r.estado === "sentada" ? '<button type="button" class="quick" data-quick="completada">Terminar</button>' : "";
    return '<div class="res st-' + r.estado + (st.fresh && st.fresh[r.id] ? " fresh" : "") + '" data-id="' + r.id + '" tabindex="0">' +
      '<div class="time">' + r.hora + "</div>" +
      '<div><div class="who">' + esc(r.nombre) + "<small>" + r.comensales + " pers.</small></div>" +
      '<div class="line"><span>🪑 ' + esc(mesas) + (r.zona ? " · " + esc(r.zona) : "") + "</span>" + (r.telefono ? "<span>📞 " + esc(r.telefono) + "</span>" : "") + "<span>" + esc(r.codigo) + "</span></div></div>" +
      '<div class="tags"><span class="tag ' + r.estado + '">' + ESTADO[r.estado] + "</span>" + (r.origen === "agente" ? '<span class="tag agente">' + (r.canal === "whatsapp" ? "💬 WhatsApp" : r.canal === "telefono" ? "📞 Teléfono" : "🤖 Agente web") + "</span>" : r.origen === "formulario" ? '<span class="tag agente">📝 Formulario web</span>' : '<span class="tag">✍️ Manual</span>') + quick + "</div>" +
      (r.observaciones ? '<div class="obs' + (ALG.test(r.observaciones) ? " alg" : "") + '">💬 ' + esc(r.observaciones) + "</div>" : "") +
      (r.notasInternas ? '<div class="obs">📝 ' + esc(r.notasInternas) + "</div>" : "") + "</div>";
  }
  function quickStatus(r, estado) {
    api("PUT", "/api/panel/reservas/" + r.id, { estado: estado, forzar: true }).then(function () { toast(r.nombre + ": " + ESTADO[estado].toLowerCase()); load(true); })
      .catch(function (e) { toast(e.error || "No se pudo cambiar"); });
  }
  $("#resList").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList.contains("res")) e.target.click(); });

  /* Mapa de ocupación: filas = mesas, columnas = franjas de 30 min */
  function renderOcc() {
    var d = st.data, box = $("#occ");
    if (!d.franjas.length) { box.innerHTML = '<p class="empty">Cerrado.</p>'; $("#occLegend").innerHTML = ""; return; }
    var cols = [];
    d.franjas.forEach(function (w, i) {
      var p = w.split(/[–-]/), a = toMin(p[0].trim()), b = toMin(p[1].trim()); if (b <= a) b += 1440;
      if (i) cols.push({ gap: true });
      for (var t = a; t < b; t += 30) cols.push({ t: t });
    });
    var zones = [], byZone = {};
    d.mesas.forEach(function (m) { if (!byZone[m.zona]) { byZone[m.zona] = []; zones.push(m.zona); } byZone[m.zona].push(m); });
    var act = d.reservas.filter(function (r) { return ACTIVE.indexOf(r.estado) > -1; });
    var now = d.fecha === d.hoy ? toMin(d.ahora) : null;
    var html = '<table class="occ" style="table-layout:fixed"><colgroup><col style="width:104px">' + cols.map(function (c) { return '<col style="width:' + (c.gap ? 14 : 46) + 'px">'; }).join("") + "</colgroup><thead><tr><th></th>" +
      cols.map(function (c) { return c.gap ? "<th></th>" : "<th>" + (c.t % 60 === 0 ? toHHMM(c.t) : "") + "</th>"; }).join("") + "</tr></thead><tbody>";
    zones.forEach(function (z) {
      html += '<tr class="zone"><th colspan="' + (cols.length + 1) + '">' + esc(z) + "</th></tr>";
      byZone[z].forEach(function (m) {
        html += '<tr class="' + (m.activa ? "" : "off") + '"><th class="tname">' + esc(m.nombre) + "<small>" + m.capacidad + "p</small></th>";
        cols.forEach(function (c) {
          if (c.gap) { html += '<td class="gap"></td>'; return; }
          var inner = "";
          act.forEach(function (r) {
            var t = toMin(r.hora); if (t < 6 * 60) t += 1440;
            if (r.mesas.indexOf(m.id) < 0 || t < c.t || t >= c.t + 30) return;
            var span = d.ajustes.duracionMin / 30, off = (t - c.t) / 30;
            inner += '<div class="blk ' + (r.estado === "confirmada" && r.origen === "agente" ? "agente" : r.estado) + '" data-id="' + r.id + '" style="left:calc(' + off * 100 + '% + 1px);width:calc(' + span * 100 + '% - 3px)" title="' +
              esc(r.hora + " · " + r.nombre + " · " + r.comensales + " pers." + (r.observaciones ? " · " + r.observaciones : "")) + '">' + esc(r.nombre.split(" ")[0]) + " · " + r.comensales + "</div>";
          });
          if (now != null && now >= c.t && now < c.t + 30) inner += '<div class="now" style="left:' + ((now - c.t) / 30 * 100) + '%"></div>';
          html += '<td class="' + (c.t % 60 === 0 ? "hour" : "") + '">' + inner + "</td>";
        });
        html += "</tr>";
      });
    });
    box.innerHTML = html + "</tbody></table>";
    $$(".blk", box).forEach(function (b) { b.onclick = function () { openRes(d.reservas.find(function (x) { return x.id === b.dataset.id; })); }; });
    $("#occLegend").innerHTML = '<span class="legend"><span><i style="background:#efeafb"></i>Agente</span><span><i style="background:#e6eef7"></i>Manual</span><span><i style="background:#e5f3ea"></i>Sentada</span><span><i style="background:#fdf1d8"></i>Pendiente</span></span>';
  }

  /* ---------- Modal de reserva ---------- */
  var dlg = $("#resDlg"), F = $("#resForm"), editing = null, sugTimer = null;
  $$("[data-close]", dlg).forEach(function (b) { b.onclick = function () { dlg.close(); }; });
  dlg.addEventListener("close", function () { load(true); });
  $("#newRes").onclick = function () { openRes(null); };

  function openRes(r) {
    editing = r || null;
    var d = st.data;
    F.reset(); $("#resWarn").hidden = true; $("#resErr").hidden = true;
    $("#resTitle").textContent = r ? "Reserva " + r.codigo : "Nueva reserva";
    $("#resMeta").textContent = r ? (r.origen === "agente" ? (r.canal === "whatsapp" ? "💬 Creada por el agente en WhatsApp" : r.canal === "telefono" ? "📞 Creada por el agente telefónico" : "🤖 Creada por el agente en la web") : r.origen === "formulario" ? "📝 Creada desde el formulario de la web" : "✍️ Creada a mano") + " el " + new Date(r.creada).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) +
      (r.actualizada !== r.creada ? " · última modificación " + new Date(r.actualizada).toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }) : "") : "Reserva tomada por teléfono, en persona o por otro canal.";
    $("select[name=zona]", F).innerHTML = '<option value="">Cualquiera</option>' + d.zonas.map(function (z) { return '<option value="' + esc(z) + '">' + esc(z) + "</option>"; }).join("");
    var v = r || { fecha: d.fecha < d.hoy ? d.hoy : d.fecha, hora: "", comensales: 2, nombre: "", telefono: "", estado: "confirmada", zona: "", observaciones: "", notasInternas: "", mesas: [] };
    ["fecha", "hora", "comensales", "nombre", "telefono", "estado", "observaciones", "notasInternas"].forEach(function (k) { F.elements[k].value = v[k] == null ? "" : v[k]; });
    F.elements.zona.value = v.zona && d.zonas.indexOf(v.zona) > -1 ? v.zona : "";
    F.elements.modoMesa.value = r && r.mesas.length ? "manual" : "auto";
    $("#resDelete").hidden = !r;
    dlg.showModal(); $("#timeList").dataset.f = ""; fillTimes();
    refreshPick(v.mesas);
  }
  function selectedTables() { return $$("#tablePick input:checked").map(function (i) { return i.value; }); }
  function dayReservations(f) {
    if (st.dayCache[f]) return Promise.resolve(st.dayCache[f]);
    return api("GET", "/api/panel/estado?fecha=" + f).then(function (x) { st.dayCache[f] = x.reservas; return x.reservas; });
  }
  // Pinta las mesas marcando las ocupadas a esa hora y, en modo automático, la que se asignaría
  function refreshPick(checked) {
    var d = st.data, f = F.elements.fecha.value, h = F.elements.hora.value, n = +F.elements.comensales.value, manual = F.elements.modoMesa.value === "manual";
    checked = checked || selectedTables();
    $("#tablePick").hidden = !manual;
    if (!f) return;
    dayReservations(f).then(function (list) {
      var busy = {};
      if (h) list.forEach(function (r) {
        if (editing && r.id === editing.id) return;
        if (ACTIVE.indexOf(r.estado) > -1 && Math.abs(toMin(r.hora) - toMin(h)) < d.ajustes.duracionMin) r.mesas.forEach(function (id) { busy[id] = r.hora + " " + r.nombre; });
      });
      var zones = [];
      d.mesas.forEach(function (m) { if (zones.indexOf(m.zona) < 0) zones.push(m.zona); });
      $("#tablePick").innerHTML = zones.map(function (z) {
        return '<span class="zl">' + esc(z) + "</span>" + d.mesas.filter(function (m) { return m.zona === z && (m.activa || checked.indexOf(m.id) > -1); }).map(function (m) {
          return '<label class="' + (busy[m.id] ? "busy" : "") + '" title="' + esc(busy[m.id] ? "Ocupada: " + busy[m.id] : "Libre") + '"><input type="checkbox" value="' + m.id + '"' + (checked.indexOf(m.id) > -1 ? " checked" : "") + "> " + esc(m.nombre) + " · " + m.capacidad + "p</label>";
        }).join("");
      }).join("");
    });
    var sug = $("#suggest");
    if (manual) { sug.textContent = "En rojo, las mesas ocupadas a esa hora."; return; }
    if (!h || !(n >= 1)) { sug.textContent = "Indica fecha, hora y comensales para ver qué mesa se asignará."; return; }
    if (F.elements.estado.value === "pendiente") { sug.textContent = "Las reservas pendientes se guardan sin mesa hasta confirmarlas."; return; }
    clearTimeout(sugTimer);
    sugTimer = setTimeout(function () {
      api("POST", "/api/panel/sugerir", { fecha: f, hora: h, comensales: n, zona: F.elements.zona.value || null, excluir: editing && editing.id }).then(function (x) {
        sug.textContent = x.asignacion ? "Se asignará: " + x.asignacion.nombres.join(" + ") + " (" + x.asignacion.zona + ", " + x.asignacion.capacidad + " plazas)." : "⚠️ No hay mesa libre para esa hora: podrás elegirla a mano o guardarla sin mesa.";
      }).catch(function () {});
    }, 250);
  }
  ["fecha", "hora", "comensales", "zona", "estado"].forEach(function (k) { F.elements[k].addEventListener("change", function () { refreshPick(); fillTimes(); }); });
  F.elements.comensales.addEventListener("input", function () { refreshPick(); });
  $$("input[name=modoMesa]", F).forEach(function (i) { i.onchange = function () { refreshPick(); }; });
  function fillTimes() {
    var f = F.elements.fecha.value, tl = $("#timeList"); if (!f || tl.dataset.f === f) return; tl.dataset.f = f;
    api("GET", "/api/panel/estado?fecha=" + f).then(function (x) { st.dayCache[f] = x.reservas; tl.innerHTML = x.horas.map(function (h) { return "<option>" + h + "</option>"; }).join(""); });
  }

  F.addEventListener("submit", function (e) { e.preventDefault(); saveRes(false); });
  function saveRes(forzar) {
    var el = F.elements, err = $("#resErr");
    if (!el.fecha.value || !el.hora.value || !(+el.comensales.value >= 1)) { err.textContent = "Completa fecha, hora y comensales."; err.hidden = false; return; }
    if (el.nombre.value.trim().split(/\s+/).length < 2) { err.textContent = "Pon el nombre y al menos un apellido."; err.hidden = false; return; }
    if (el.telefono.value.replace(/\D/g, "").length < 9) { err.textContent = "El teléfono es obligatorio (9 dígitos o más)."; err.hidden = false; return; }
    var manual = F.elements.modoMesa.value === "manual";
    if (manual && !selectedTables().length) { err.textContent = "Elige al menos una mesa o cambia a asignación automática."; err.hidden = false; return; }
    err.hidden = true;
    var body = { fecha: el.fecha.value, hora: el.hora.value, comensales: +el.comensales.value, nombre: el.nombre.value.trim(), telefono: el.telefono.value.trim(),
      estado: el.estado.value, zona: el.zona.value || null, observaciones: el.observaciones.value.trim(), notasInternas: el.notasInternas.value.trim(),
      mesas: manual ? selectedTables() : null, forzar: forzar };
    if (!manual && editing && editing.mesas.length && ["fecha", "hora", "comensales", "zona"].every(function (k) { return String(body[k] || "") === String(editing[k] || ""); }) && body.estado === editing.estado) body.mesas = editing.mesas;
    var req = editing ? api("PUT", "/api/panel/reservas/" + editing.id, body) : api("POST", "/api/panel/reservas", body);
    $("#resSave").disabled = true;
    req.then(function (r) {
      toast((editing ? "Reserva actualizada: " : "Reserva creada: ") + r.nombre + " · " + r.hora + (r.mesas.length ? " · " + r.mesas.map(tName).join(" + ") : " · sin mesa"));
      st.dayCache = {}; st.fecha = r.fecha; dlg.close();
    }).catch(function (x) {
      if (x.status === 409 && x.code) {
        var w = $("#resWarn"); w.hidden = false;
        w.innerHTML = "⚠️ " + esc(x.error) + '<br><button type="button" class="btn sm" id="forceSave">' + (x.code === "sin_mesa" ? "Guardar sin mesa asignada" : "Guardar igualmente") + "</button>";
        $("#forceSave").onclick = function () { w.hidden = true; saveRes(true); };
      } else { err.textContent = x.error || "No se pudo guardar."; err.hidden = false; }
    }).then(function () { $("#resSave").disabled = false; });
  }
  $("#resDelete").onclick = function () {
    if (!editing || !confirm("¿Eliminar definitivamente la reserva de " + editing.nombre + "? Si solo quieres anularla, cambia el estado a Cancelada.")) return;
    api("DELETE", "/api/panel/reservas/" + editing.id).then(function () { toast("Reserva eliminada"); st.dayCache = {}; dlg.close(); }).catch(function (x) { toast(x.error || "No se pudo eliminar"); });
  };

  /* ---------- Mesas ---------- */
  var TF = $("#tableForm");
  function renderTables() {
    var d = st.data, zones = [], by = {};
    d.mesas.forEach(function (m) { if (!by[m.zona]) { by[m.zona] = []; zones.push(m.zona); } by[m.zona].push(m); });
    $("#zoneList").innerHTML = ["Interior", "Terraza", "Reservado", "Barra"].concat(zones).filter(function (z, i, a) { return a.indexOf(z) === i; }).map(function (z) { return '<option value="' + esc(z) + '">'; }).join("");
    var act = d.mesas.filter(function (m) { return m.activa; });
    $("#zoneSum").innerHTML = kpi("Total", act.length + (act.length === 1 ? " mesa" : " mesas"), seatsActive() + " plazas activas") + zones.map(function (z) {
      var a = by[z].filter(function (m) { return m.activa; });
      return kpi(z, a.length + (a.length === 1 ? " mesa" : " mesas"), a.reduce(function (s, m) { return s + m.capacidad; }, 0) + " plazas" + (by[z].length - a.length ? " · " + (by[z].length - a.length) + " inactivas" : ""));
    }).join("");
    $("#tablesList").innerHTML = zones.length ? zones.map(function (z) {
      return '<div class="zone-block"><h4>' + esc(z) + '</h4><div class="tgrid">' + by[z].map(function (m) {
        return '<div class="tcard' + (m.activa ? "" : " off") + '"><div class="tn">' + esc(m.nombre) + (m.combinable ? ' <span class="tag" title="Se puede juntar">⇄</span>' : "") + '</div><div class="seats">' + m.capacidad + " plazas" + (m.activa ? "" : " · inactiva") + "</div>" +
          '<div class="acts"><button type="button" data-a="edit" data-id="' + m.id + '">Editar</button><button type="button" data-a="toggle" data-id="' + m.id + '">' + (m.activa ? "Desactivar" : "Activar") + '</button><button type="button" class="del" data-a="del" data-id="' + m.id + '">Borrar</button></div></div>';
      }).join("") + "</div></div>";
    }).join("") : '<p class="empty">Aún no hay mesas. Añade la primera.</p>';
    $$("#tablesList button").forEach(function (b) {
      b.onclick = function () {
        var m = d.mesas.find(function (x) { return x.id === b.dataset.id; });
        if (b.dataset.a === "edit") editTable(m);
        else if (b.dataset.a === "toggle") api("PUT", "/api/panel/mesas/" + m.id, { activa: !m.activa }).then(function () { load(true); });
        else if (confirm("¿Borrar " + m.nombre + "?")) api("DELETE", "/api/panel/mesas/" + m.id).then(function () { toast(m.nombre + " borrada"); load(true); }).catch(function (x) { toast(x.error || "No se pudo borrar"); });
      };
    });
  }
  function editTable(m) {
    TF.reset(); $("#tableErr").hidden = true;
    $("#tableFormTitle").textContent = m ? "Editar " + m.nombre : "Añadir mesa";
    $("#tableCancel").hidden = !m;
    if (m) { TF.elements.id.value = m.id; TF.elements.nombre.value = m.nombre; TF.elements.zona.value = m.zona; TF.elements.capacidad.value = m.capacidad; TF.elements.combinable.checked = m.combinable; TF.elements.activa.checked = m.activa; TF.elements.nombre.focus(); }
    else TF.elements.id.value = "";
  }
  $("#tableCancel").onclick = function () { editTable(null); };
  TF.addEventListener("submit", function (e) {
    e.preventDefault();
    var body = { nombre: TF.elements.nombre.value, zona: TF.elements.zona.value, capacidad: +TF.elements.capacidad.value, combinable: TF.elements.combinable.checked, activa: TF.elements.activa.checked }, id = TF.elements.id.value;
    (id ? api("PUT", "/api/panel/mesas/" + id, body) : api("POST", "/api/panel/mesas", body)).then(function (m) { toast((id ? "Mesa actualizada: " : "Mesa añadida: ") + m.nombre); editTable(null); load(true); })
      .catch(function (x) { var er = $("#tableErr"); er.textContent = x.error || "No se pudo guardar"; er.hidden = false; });
  });

  /* ---------- Ajustes ---------- */
  var SF = $("#settingsForm"), settingsDirty = false;
  SF.addEventListener("input", function () { settingsDirty = true; });
  function renderSettings() { if (settingsDirty) return; Object.keys(st.data.ajustes).forEach(function (k) { if (SF.elements[k]) SF.elements[k].value = st.data.ajustes[k]; }); }
  SF.addEventListener("submit", function (e) {
    e.preventDefault(); var b = {};
    Object.keys(st.data.ajustes).forEach(function (k) { if (SF.elements[k]) b[k] = +SF.elements[k].value; });
    api("PUT", "/api/panel/ajustes", b).then(function () { settingsDirty = false; $("#settingsErr").hidden = true; toast("Ajustes guardados"); load(true); })
      .catch(function (x) { var er = $("#settingsErr"); er.textContent = x.error || "No se pudo guardar"; er.hidden = false; });
  });
  $("#resetDemo").onclick = function () {
    if (!confirm("Se borrarán todas las reservas y mesas actuales y se cargarán los datos de ejemplo. ¿Continuar?")) return;
    api("POST", "/api/panel/reset-demo").then(function () { toast("Datos de demo restablecidos"); st.dayCache = {}; settingsDirty = false; st.fecha = null; load(true); });
  };

  /* ---------- Inicio ---------- */
  if (pin) api("POST", "/api/panel/login").then(start).catch(logout); else logout();
})();
