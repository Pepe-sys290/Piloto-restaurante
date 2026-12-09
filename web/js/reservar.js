/* Reservar: cambio entre el asistente (chat) y el formulario, y lógica del formulario de reserva. */
(function () {
  "use strict";
  var SB = window.SB, $ = SB.$, $$ = SB.$$, esc = SB.esc;
  var form = $("#resForm"); if (!form) return;
  var F = form.elements, chat = $("#chat");
  var tr = function (es, en) { return SB.lang === "en" ? en : es; };
  var state = { hora: null, data: null, req: 0 };

  /* ---------- Asistente | Formulario ---------- */
  function setMode(mode) {
    $$(".res-switch button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.mode === mode); });
    chat.hidden = mode !== "chat"; form.hidden = mode !== "form";
    try { sessionStorage.setItem("resMode", mode); } catch (e) {}
    if (mode === "form" && !state.data) loadSlots();
  }
  $$(".res-switch button").forEach(function (b) { b.addEventListener("click", function () { setMode(b.dataset.mode); }); });

  /* ---------- Fecha por defecto: hoy (hora de Valencia) ---------- */
  function today() { return new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Madrid" }); }
  F.fecha.min = today(); F.fecha.value = today();

  function guests() { return F.comensales.value === "mas" ? Math.max(9, parseInt(F.grupo.value, 10) || 9) : +F.comensales.value; }
  function isGroup() { return F.comensales.value === "mas"; }

  /* ---------- Horas disponibles ---------- */
  function loadSlots() {
    var box = $("#rfSlots"), id = ++state.req;
    if (!F.fecha.value) { box.innerHTML = '<p class="rf-note">' + tr("Elige una fecha.", "Choose a date.") + "</p>"; return; }
    box.innerHTML = '<p class="rf-note">' + tr("Buscando horas libres…", "Checking availability…") + "</p>";
    fetch("/api/disponibilidad?fecha=" + F.fecha.value + "&comensales=" + guests() + "&zona=" + encodeURIComponent(F.zona.value))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (id === state.req) { state.data = d; renderSlots(); } })
      .catch(function () { if (id === state.req) box.innerHTML = '<p class="rf-note err">' + tr("No se han podido cargar las horas. Inténtalo de nuevo.", "Couldn't load times. Please try again.") + "</p>"; });
  }
  function renderSlots() {
    var d = state.data, box = $("#rfSlots");
    if (d.cerrado) { state.hora = null; box.innerHTML = '<p class="rf-note">' + tr("Ese día estamos cerrados. Elige otro día.", "We're closed that day. Please choose another.") + "</p>"; return; }
    var libres = d.horas.filter(function (h) { return h.libre; }).map(function (h) { return h.hora; });
    if (libres.indexOf(state.hora) < 0) state.hora = null;
    if (!libres.length) {
      box.innerHTML = '<p class="rf-note">' + (d.horas.length ? tr("No quedan mesas libres ese día" + (F.zona.value ? " en esa zona" : "") + ". Prueba otro día" + (F.zona.value ? " o cualquier zona" : "") + ".", "No tables left that day" + (F.zona.value ? " in that area" : "") + ". Try another day" + (F.zona.value ? " or any area" : "") + ".") : tr("Ya no se puede reservar online para hoy. Llámanos.", "Online booking for today is closed. Please call us.")) + "</p>";
      return;
    }
    var groups = [[tr("Comida", "Lunch"), function (h) { return h < "18:00"; }], [tr("Cena", "Dinner"), function (h) { return h >= "18:00"; }]];
    box.innerHTML = groups.map(function (g) {
      var hs = d.horas.filter(function (h) { return g[1](h.hora); }); if (!hs.length) return "";
      return '<div class="rf-service"><span>' + g[0] + '</span><div class="rf-chips">' + hs.map(function (h) {
        return '<button type="button" class="rf-slot" data-h="' + h.hora + '"' + (h.libre ? "" : " disabled") + ' aria-pressed="' + (h.hora === state.hora) + '">' + h.hora + "</button>";
      }).join("") + "</div></div>";
    }).join("");
  }
  $("#rfSlots").addEventListener("click", function (e) {
    var b = e.target.closest(".rf-slot"); if (!b || b.disabled) return;
    state.hora = b.dataset.h; renderSlots(); hideErr();
  });

  function onGroupChange() {
    var g = isGroup();
    $(".rf-group", form).hidden = !g; $(".rf-group-note", form).hidden = !g;
    F.zona.disabled = g;
    $("#rfSubmit").textContent = g ? tr("Enviar solicitud", "Send request") : tr("Confirmar reserva", "Confirm booking");
  }
  F.fecha.addEventListener("change", loadSlots);
  F.zona.addEventListener("change", loadSlots);
  F.comensales.addEventListener("change", function () { onGroupChange(); loadSlots(); });
  F.grupo.addEventListener("change", loadSlots);

  /* ---------- Envío ---------- */
  function showErr(m) { var e = $("#rfErr"); e.textContent = m; e.hidden = false; }
  function hideErr() { $("#rfErr").hidden = true; }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); hideErr();
    if (!F.fecha.value) return showErr(tr("Elige una fecha.", "Choose a date."));
    if (!state.hora) return showErr(tr("Elige una hora.", "Choose a time."));
    if (F.nombre.value.trim().split(/\s+/).length < 2) { F.nombre.focus(); return showErr(tr("Escribe tu nombre y al menos un apellido.", "Please enter your name and surname.")); }
    if (F.telefono.value.replace(/\D/g, "").length < 9) { F.telefono.focus(); return showErr(tr("Escribe un teléfono de contacto válido.", "Please enter a valid phone number.")); }
    if (!F.privacidad.checked) return showErr(tr("Tienes que aceptar la política de privacidad.", "Please accept the privacy policy."));
    var btn = $("#rfSubmit"); btn.disabled = true;
    fetch("/api/reservar", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fecha: F.fecha.value, hora: state.hora, comensales: guests(), zona: isGroup() ? "" : F.zona.value, nombre: F.nombre.value.trim(),
        telefono: F.telefono.value.trim(), observaciones: F.observaciones.value.trim(), privacidad: F.privacidad.checked, web: F.web.value })
    }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) { done(j); })
      .catch(function (err) { showErr((err && err.error) || tr("No se ha podido enviar. Inténtalo de nuevo o llámanos.", "Couldn't send it. Please try again or call us.")); loadSlots(); })
      .then(function () { btn.disabled = false; });
  });

  function done(j) {
    var r = j.reserva, d = new Date(r.fecha + "T12:00:00").toLocaleDateString(SB.lang === "en" ? "en-GB" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
    $("#resFields").hidden = true;
    var box = $("#rfDone"); box.hidden = false;
    box.innerHTML = '<div class="rf-done-icon' + (j.pendiente ? " pend" : "") + '">' + (j.pendiente ? "⏳" : "✓") + "</div>" +
      "<h3>" + (j.pendiente ? tr("Solicitud enviada", "Request sent") : tr("¡Reserva confirmada!", "Booking confirmed!")) + "</h3>" +
      '<p class="rf-sum"><b>' + esc(d) + " · " + esc(r.hora) + "</b><br>" + r.comensales + " " + tr("personas", "guests") + (r.zona ? " · " + esc(r.zona) : "") + "<br>" + esc(r.nombre) + "</p>" +
      (r.observaciones ? '<p class="rf-note">💬 ' + esc(r.observaciones) + "</p>" : "") +
      '<p class="rf-note">' + (j.pendiente
        ? tr("Para grupos grandes te llamaremos en breve para confirmar la reserva.", "For large groups we'll call you shortly to confirm.")
        : tr("Si necesitas cambiarla o cancelarla, díselo al asistente con tu nombre o llámanos.", "To change or cancel it, tell the assistant your name or give us a call.")) + "</p>" +
      '<button type="button" class="btn btn-ghost" id="rfAgain">' + tr("Hacer otra reserva", "Make another booking") + "</button>";
    $("#rfAgain").onclick = function () { form.reset(); F.fecha.value = today(); state.hora = null; state.data = null; box.hidden = true; $("#resFields").hidden = false; onGroupChange(); loadSlots(); };
  }

  SB.onLang(function () { onGroupChange(); if (state.data) renderSlots(); });
  var saved = null; try { saved = sessionStorage.getItem("resMode"); } catch (e) {}
  setMode(saved === "form" ? "form" : "chat");
})();
