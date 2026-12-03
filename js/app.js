(function () {
  "use strict";
  var S = window.SITE, $ = function (s, r) { return (r || document).querySelector(s); },
      $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var lang = "es";
  try { lang = localStorage.getItem("lang") || ((navigator.language || "es").slice(0, 2) === "en" ? "en" : "es"); } catch (e) {}
  var state = { cat: window.MENU[0].id, q: "", diets: [], excl: [] };

  var T = {
    es: { eyebrowOpen: "Abierto ahora", closedNow: "Cerrado ahora", waGreet: "Hola, me gustaría reservar mesa en Sal y Brasa", people: "personas", for_: "para", on: "el", at: "a las",
      name: "A nombre de", notes: "Comentarios/alergias", req: "Completa fecha, hora, comensales y nombre.", past: "Elige una fecha futura.", all: "Todo",
      vg: "Vegano", v: "Vegetariano", sg: "Sin gluten", none: "Ningún plato coincide con tu búsqueda.", allergens: "Alérgenos", ev: "Hola, quisiera información sobre eventos y grupos en Sal y Brasa.",
      general: "Hola, quisiera hacer una consulta sobre Sal y Brasa.", open: "Abierto hasta las ", opens: "Abre ", today: "hoy a las ", closedDay: "Hoy cerrado", search: "Buscar plato…", closeLb: "Cerrar", openMenu: "Abrir menú", closeMenu: "Cerrar menú" },
    en: { eyebrowOpen: "Open now", closedNow: "Closed now", waGreet: "Hi, I'd like to book a table at Sal y Brasa", people: "guests", for_: "for", on: "on", at: "at",
      name: "Under the name", notes: "Comments/allergies", req: "Please fill in date, time, guests and name.", past: "Please choose a future date.", all: "All",
      vg: "Vegan", v: "Vegetarian", sg: "Gluten-free", none: "No dishes match your search.", allergens: "Allergens", ev: "Hi, I'd like information about events and groups at Sal y Brasa.",
      general: "Hi, I have a question about Sal y Brasa.", open: "Open until ", opens: "Opens ", today: "today at ", closedDay: "Closed today", search: "Search dish…", closeLb: "Close", openMenu: "Open menu", closeMenu: "Close menu" }
  };
  var tr = function (k) { return T[lang][k]; };
  var L = function (o) { return o && typeof o === "object" ? (o[lang] || o.es) : o; };
  var money = function (n) { return n.toLocaleString(lang === "en" ? "en-GB" : "es-ES", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €"; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- WhatsApp ---------- */
  function waUrl(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); }
  function bindWa() {
    $$(".js-wa").forEach(function (a) {
      if (a.classList.contains("wa-float") || a.closest(".site-header") || a.closest(".hero") || a.closest(".facts")) {
        a.addEventListener("click", function (e) { if (!a.dataset.direct) { e.preventDefault(); var r = $("#reservas"); r.scrollIntoView({ behavior: "smooth" }); } });
      }
    });
    var d = $(".js-wa-direct"); d.href = waUrl(tr("waGreet") + "."); d.target = "_blank"; d.rel = "noopener";
    var ev = $(".js-wa-event"); ev.href = waUrl(tr("ev")); ev.target = "_blank"; ev.rel = "noopener";
    // enlaces de texto con el nº (facts) -> directo a WhatsApp
    var f = $(".facts .js-wa"); f.href = waUrl(tr("general")); f.target = "_blank"; f.rel = "noopener"; f.dataset.direct = 1;
    f.textContent = S.whatsappDisplay;
  }

  /* ---------- i18n ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-en]").forEach(function (el) {
      if (el.dataset.es === undefined) el.dataset.es = el.innerHTML;
      el.innerHTML = lang === "en" ? el.dataset.en : el.dataset.es;
    });
    $$("[data-en-ph]").forEach(function (el) { el.placeholder = lang === "en" ? el.dataset.enPh : tr("search"); });
    $$("[data-en-label]").forEach(function (el) { el.setAttribute("aria-label", lang === "en" ? el.dataset.enLabel : "Reservar por WhatsApp"); });
    $("#langBtn").textContent = lang === "en" ? "ES" : "EN";
    $("#burger").setAttribute("aria-label", tr("openMenu"));
    $("#lbClose").setAttribute("aria-label", tr("closeLb"));
    renderMenu(); renderTeam(); renderGallery(); renderReviews(); renderHours(); renderOpenNow(); bindWa();
    document.title = lang === "en" ? "Sal y Brasa · Contemporary Mediterranean restaurant in Valencia" : "Sal y Brasa · Restaurante mediterráneo de autor en Valencia";
  }

  /* ---------- Carta ---------- */
  function renderMenu() {
    var tabs = $("#menuTabs"); tabs.innerHTML = "";
    var all = [{ id: "all", title: { es: tr("all"), en: tr("all") } }].concat(window.MENU);
    all.forEach(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.className = "tab"; b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", state.cat === c.id); b.textContent = L(c.title);
      b.onclick = function () { state.cat = c.id; renderMenu(); };
      tabs.appendChild(b);
    });
    var dc = $("#dietChips"); dc.innerHTML = "";
    ["vg", "v", "sg"].forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.className = "chip"; b.textContent = tr(k);
      b.setAttribute("aria-pressed", state.diets.indexOf(k) > -1);
      b.onclick = function () { toggle(state.diets, k); renderMenu(); }; dc.appendChild(b);
    });
    var ac = $("#allergenChips"); ac.innerHTML = "";
    Object.keys(window.ALLERGENS).forEach(function (k) {
      var A = window.ALLERGENS[k], b = document.createElement("button"); b.type = "button"; b.className = "chip ex";
      b.textContent = A.i + " " + L(A); b.setAttribute("aria-pressed", state.excl.indexOf(k) > -1);
      b.onclick = function () { toggle(state.excl, k); renderMenu(); }; ac.appendChild(b);
    });
    var q = state.q.trim().toLowerCase(), html = "", count = 0;
    window.MENU.forEach(function (c) {
      if (state.cat !== "all" && state.cat !== c.id) return;
      var items = c.items.filter(function (it) {
        if (q && (L(it.n) + " " + L(it.d)).toLowerCase().indexOf(q) < 0) return false;
        if (!state.diets.every(function (d) { return it.diet.indexOf(d) > -1; })) return false;
        if (state.excl.some(function (a) { return it.a.indexOf(a) > -1; })) return false;
        return true;
      });
      if (!items.length) return;
      html += '<section class="menu-cat"><h3>' + esc(L(c.title)) + "</h3>";
      items.forEach(function (it) {
        count++;
        html += '<article class="dish"><h4>' + esc(L(it.n)) + '</h4><span class="price">' + money(it.p) + (it.per ? ' <small style="font:400 .7rem var(--sans)">' + esc(L(it.per)) + "</small>" : "") + "</span><p>" + esc(L(it.d)) + "</p>";
        var bd = it.diet.map(function (d) { return '<span class="badge diet">' + tr(d) + "</span>"; }).join("");
        var al = it.a.map(function (a) { return '<span class="badge" title="' + esc(L(window.ALLERGENS[a])) + '">' + window.ALLERGENS[a].i + " " + esc(L(window.ALLERGENS[a])) + "</span>"; }).join("");
        if (bd || al) html += '<div class="badges">' + bd + al + "</div>";
        html += "</article>";
      });
      html += "</section>";
    });
    $("#menuList").innerHTML = count ? html : '<p class="empty">' + tr("none") + "</p>";
  }
  function toggle(arr, v) { var i = arr.indexOf(v); i > -1 ? arr.splice(i, 1) : arr.push(v); }
  $("#menuSearch").addEventListener("input", function (e) { state.q = e.target.value; renderMenu(); });
  var prevCat;
  $("#printMenu").addEventListener("click", function () { window.print(); });
  window.addEventListener("beforeprint", function () { prevCat = state; state = { cat: "all", q: "", diets: [], excl: [] }; renderMenu(); });
  window.addEventListener("afterprint", function () { if (prevCat) { state = prevCat; prevCat = null; renderMenu(); } });

  /* ---------- Equipo, galería, reseñas, horarios ---------- */
  function renderTeam() {
    $("#teamGrid").innerHTML = window.TEAM.map(function (m) {
      var ini = m.name.split(" ").map(function (w) { return w[0]; }).join("").slice(0, 2);
      return '<article class="member reveal in"><div class="avatar" style="background:hsl(' + m.hue + ',45%,40%)" aria-hidden="true">' + esc(ini) + "</div><h3>" + esc(m.name) + '</h3><p class="role">' + esc(L(m.role)) + "</p><q>" + esc(L(m.quote)) + "</q></article>";
    }).join("");
  }
  function renderGallery() {
    $("#galleryGrid").innerHTML = window.GALLERY.map(function (g, i) {
      return '<button type="button" data-i="' + i + '"><img loading="lazy" width="600" height="' + (g.tall ? 800 : 450) + '" src="' + window.IMG(g.id, 700) + '" alt="' + esc(L(g.alt)) + '" onerror="this.parentNode.style.minHeight=\'180px\'"></button>';
    }).join("");
  }
  $("#galleryGrid").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var g = window.GALLERY[b.dataset.i], lb = $("#lightbox"); $("img", lb).src = window.IMG(g.id, 1800); $("img", lb).alt = L(g.alt); lb.hidden = false; $("#lbClose").focus();
  });
  function closeLb() { $("#lightbox").hidden = true; }
  $("#lbClose").onclick = closeLb; $("#lightbox").addEventListener("click", function (e) { if (e.target.tagName !== "IMG") closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeLb(); closeNav(); } });
  function renderReviews() {
    $("#reviews").innerHTML = window.REVIEWS.map(function (r) {
      return '<blockquote class="review reveal in" style="margin:0"><div class="stars" aria-label="' + r.stars + '/5">' + "★".repeat(r.stars) + "</div><p>" + esc(L(r.text)) + "</p><cite>— " + esc(r.who) + "</cite></blockquote>";
    }).join("");
  }
  function renderHours() {
    var d = new Date().getDay();
    $("#hoursTable").innerHTML = S.hours.map(function (h) {
      var days = h.d === 2 ? [2, 3, 4] : h.d === 5 ? [5, 6] : [h.d];
      return '<tr class="' + (days.indexOf(d) > -1 ? "today" : "") + '"><td>' + esc(L(h.days)) + "</td><td>" + (h.slots.length ? h.slots.join(" · ") : (lang === "en" ? "Closed" : "Cerrado")) + "</td></tr>";
    }).join("");
  }
  function slotsFor(d) { var r = []; S.hours.forEach(function (h) { var days = h.d === 2 ? [2, 3, 4] : h.d === 5 ? [5, 6] : [h.d]; if (days.indexOf(d) > -1) r = h.slots; }); return r; }
  function renderOpenNow() {
    var now = new Date(), m = now.getHours() * 60 + now.getMinutes(), slots = slotsFor(now.getDay()), open = null, next = null;
    slots.forEach(function (s) {
      var p = s.split("–"), a = toMin(p[0]), b = toMin(p[1]); if (b <= a) b += 1440;
      if (m >= a && m < b) open = p[1]; else if (m < a && !next) next = p[0];
    });
    var el = $("#openNow");
    el.innerHTML = open ? "<b>● " + tr("eyebrowOpen") + "</b> · " + tr("open") + open : slots.length ? '<b class="closed">● ' + tr("closedNow") + "</b> · " + (next ? tr("opens") + tr("today") + next : "") : '<b class="closed">● ' + tr("closedDay") + "</b>";
  }
  function toMin(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }

  /* ---------- Reserva ---------- */
  var form = $("#resForm"), dateIn = form.elements.date;
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); dateIn.min = today.toISOString().slice(0, 10);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = form.elements, err = $("#formErr");
    if (!f.date.value || !f.time.value || !f.guests.value || !f.name.value.trim()) { err.textContent = tr("req"); err.hidden = false; return; }
    if (f.date.value < dateIn.min) { err.textContent = tr("past"); err.hidden = false; return; }
    err.hidden = true;
    var dt = new Date(f.date.value + "T12:00:00").toLocaleDateString(lang === "en" ? "en-GB" : "es-ES", { weekday: "long", day: "numeric", month: "long" });
    var msg = tr("waGreet") + " " + tr("for_") + " " + f.guests.value + " " + tr("people") + " " + tr("on") + " " + dt + " " + tr("at") + " " + f.time.value + ". " + tr("name") + ": " + f.name.value.trim() + "." +
      (f.notes.value.trim() ? " " + tr("notes") + ": " + f.notes.value.trim() : "");
    window.open(waUrl(msg), "_blank", "noopener");
  });

  /* ---------- Mapa, cookies ---------- */
  var mapUrl = "https://www.google.com/maps?q=" + encodeURIComponent(S.mapQuery) + "&output=embed";
  function loadMap() { var b = $("#mapBox"); b.innerHTML = '<iframe title="Mapa / Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + mapUrl + '"></iframe>'; }
  $("#loadMap").onclick = loadMap;
  function cookieGet() { try { return localStorage.getItem("cookies"); } catch (e) { return null; } }
  function cookieSet(v) { try { localStorage.setItem("cookies", v); } catch (e) {} $("#cookieBar").hidden = true; if (v === "yes") loadMap(); }
  $$("[data-cookie]").forEach(function (b) { b.onclick = function () { cookieSet(b.dataset.cookie); }; });
  $("#cookieSettings").onclick = function (e) { e.preventDefault(); $("#cookieBar").hidden = false; };
  if (!cookieGet()) $("#cookieBar").hidden = false; else if (cookieGet() === "yes") loadMap();

  /* ---------- Nav, scroll, reveal ---------- */
  var nav = $("#menuNav"), burger = $("#burger");
  function closeNav() { nav.classList.remove("open"); burger.setAttribute("aria-expanded", "false"); }
  burger.onclick = function () { var o = nav.classList.toggle("open"); burger.setAttribute("aria-expanded", o); };
  $$("#menuNav a").forEach(function (a) { a.addEventListener("click", closeNav); });
  var hdr = $(".site-header"); function onScroll() { hdr.classList.toggle("solid", window.scrollY > 60); } onScroll(); window.addEventListener("scroll", onScroll, { passive: true });
  $("#langBtn").onclick = function () { lang = lang === "es" ? "en" : "es"; try { localStorage.setItem("lang", lang); } catch (e) {} applyLang(); };
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: .12 });
    $$(".section .wrap > *, .facts-grid").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Resto de datos estáticos ---------- */
  $("#heroImg").src = window.IMG(window.HERO_IMG, 1800);
  $("#storyImg").src = window.IMG("1559339352-11d035aa65de", 900);
  $$(".js-tel").forEach(function (a) { a.href = "tel:" + S.phone.replace(/\s/g, ""); });
  $$(".js-mail").forEach(function (a) { a.href = "mailto:" + S.email; a.textContent = S.email; });
  $("#dirBtn").href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(S.mapQuery);
  var soc = Object.keys(S.social).map(function (k) { return '<a target="_blank" rel="noopener" href="' + S.social[k] + '">' + k.charAt(0).toUpperCase() + k.slice(1) + "</a>"; }).join("");
  $("#socials").innerHTML = soc; $("#socialsFoot").innerHTML = soc; $("#year").textContent = new Date().getFullYear();

  // JSON-LD
  var menuSections = window.MENU.map(function (c) { return { "@type": "MenuSection", name: c.title.es, hasMenuItem: c.items.map(function (i) { return { "@type": "MenuItem", name: i.n.es, description: i.d.es, offers: { "@type": "Offer", price: i.p, priceCurrency: "EUR" } }; }) }; });
  var spec = []; S.hours.forEach(function (h) { var days = h.d === 2 ? ["Tuesday", "Wednesday", "Thursday"] : h.d === 5 ? ["Friday", "Saturday"] : [["Sunday", "Monday"][h.d === 0 ? 0 : 1]]; h.slots.forEach(function (s) { var p = s.split("–"); spec.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: p[0], closes: p[1] }); }); });
  $("#jsonld").textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Restaurant", name: S.name, servesCuisine: S.cuisine, priceRange: S.priceRange, telephone: S.phone, email: S.email, url: S.url,
    image: window.IMG(window.HERO_IMG, 1200), address: { "@type": "PostalAddress", streetAddress: S.address.street, postalCode: S.address.postalCode, addressLocality: S.address.city, addressRegion: S.address.region, addressCountry: S.address.country },
    geo: { "@type": "GeoCoordinates", latitude: S.geo.lat, longitude: S.geo.lng }, openingHoursSpecification: spec, sameAs: Object.keys(S.social).map(function (k) { return S.social[k]; }),
    hasMenu: { "@type": "Menu", name: "Carta", hasMenuSection: menuSections }, acceptsReservations: true });

  applyLang();
})();
