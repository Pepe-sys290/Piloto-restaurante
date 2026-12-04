/* Chat con el agente de reservas (sección #reservas). Habla con /api/chat. */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var log = $("#chatLog"), form = $("#chatForm"), input = $("#chatInput"), quick = $("#chatQuick");
  if (!log) return;
  var KEY = "chatSB";
  var lang = function () { return document.documentElement.lang === "en" ? "en" : "es"; };
  var T = {
    es: { hi: "¡Hola! 👋 Soy el asistente de Sal y Brasa. Puedo reservarte mesa, cambiar o cancelar una reserva y resolver dudas sobre la carta y los alérgenos. ¿En qué te ayudo?",
      q: ["Quiero reservar mesa", "¿Qué horas tenéis libres este sábado?", "Cambiar o cancelar mi reserva", "¿Tenéis opciones sin gluten?"],
      ph: "Escribe un mensaje…", err: "No he podido conectar. Inténtalo de nuevo o llámanos.", ok: "Reserva confirmada", mod: "Reserva modificada", can: "Reserva cancelada", sol: "Solicitud enviada · pendiente de confirmar",
      pax: "personas", typing: "escribiendo…" },
    en: { hi: "Hi! 👋 I'm Sal y Brasa's assistant. I can book a table, change or cancel a booking and answer questions about the menu and allergens. How can I help?",
      q: ["I'd like to book a table", "What times are free this Saturday?", "Change or cancel my booking", "Do you have gluten-free options?"],
      ph: "Type a message…", err: "I couldn't connect. Please try again or give us a call.", ok: "Booking confirmed", mod: "Booking updated", can: "Booking cancelled", sol: "Request sent · pending confirmation",
      pax: "guests", typing: "typing…" }
  };
  var t = function (k) { return T[lang()][k]; };

  var state;
  try { state = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { state = null; }
  if (!state || !state.sid) state = { sid: newSid(), items: [] };
  function newSid() { return (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/-/g, ""); }
  function persist() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function fmt(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>"); }
  var hhmm = function () { return new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" }); };

  function card(ev) {
    var r = ev.reserva, title = { creada: t("ok"), modificada: t("mod"), cancelada: t("can"), solicitud: t("sol") }[ev.tipo];
    var d = new Date(r.fecha + "T12:00:00").toLocaleDateString(lang() === "en" ? "en-GB" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
    return '<div class="chat-card ' + ev.tipo + '"><b>' + (ev.tipo === "cancelada" ? "✕ " : ev.tipo === "solicitud" ? "⏳ " : "✓ ") + esc(title) + "</b>" +
      "<span>" + esc(d) + " · " + esc(r.hora) + " · " + r.comensales + " " + t("pax") + (r.zona ? " · " + esc(r.zona) : "") + "</span>" +
      "<span>" + esc(r.nombre) + "</span>" +
      (r.observaciones ? "<span>💬 " + esc(r.observaciones) + "</span>" : "") + "</div>";
  }
  function draw(it) {
    var el = document.createElement("div");
    if (it.card) { el.className = "msg bot"; el.innerHTML = card(it.card); }
    else { el.className = "msg " + it.who + (it.error ? " error" : ""); el.innerHTML = fmt(it.text) + '<time>' + it.time + "</time>"; }
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }
  function add(it) { state.items.push(it); persist(); draw(it); }
  function renderAll() {
    log.innerHTML = "";
    draw({ who: "bot", text: t("hi"), time: "" });
    state.items.forEach(draw);
    renderQuick();
    input.placeholder = t("ph");
  }
  function renderQuick() {
    quick.innerHTML = "";
    if (state.items.length) return;
    t("q").forEach(function (q) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = q;
      b.onclick = function () { send(q); }; quick.appendChild(b);
    });
  }

  var busy = false;
  function send(text) {
    text = text.trim(); if (!text || busy) return;
    busy = true; form.classList.add("busy");
    add({ who: "me", text: text, time: hhmm() }); quick.innerHTML = "";
    var typing = document.createElement("div"); typing.className = "msg bot typing"; typing.innerHTML = "<i></i><i></i><i></i><span class='sr'>" + t("typing") + "</span>";
    log.appendChild(typing); log.scrollTop = log.scrollHeight;
    fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sessionId: state.sid, mensaje: text }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw j; return j; }); })
      .then(function (j) {
        typing.remove();
        (j.eventos || []).forEach(function (ev) { add({ card: ev }); });
        add({ who: "bot", text: j.texto, time: hhmm() });
      })
      .catch(function (e) { typing.remove(); add({ who: "bot", text: (e && e.error) || t("err"), time: hhmm(), error: true }); })
      .then(function () { busy = false; form.classList.remove("busy"); input.focus({ preventScroll: true }); });
  }

  form.addEventListener("submit", function (e) { e.preventDefault(); var v = input.value; input.value = ""; autosize(); send(v); });
  input.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  function autosize() { input.style.height = "auto"; input.style.height = Math.min(input.scrollHeight, 120) + "px"; }
  input.addEventListener("input", autosize);
  $("#chatReset").onclick = function () { state = { sid: newSid(), items: [] }; persist(); renderAll(); input.focus(); };
  document.addEventListener("langchange", renderAll);
  renderAll();
})();
