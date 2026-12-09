/* Página de inicio. Idioma, cabecera y pie están en common.js. */
(function () {
  "use strict";
  var SB = window.SB, S = window.SITE, $ = SB.$, $$ = SB.$$, L = SB.L, esc = SB.esc;
  var tr = function (es, en) { return SB.lang === "en" ? en : es; };

  /* ---------- Reservar (scroll al chat) y enlaces de WhatsApp ---------- */
  $$(".js-book").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault(); $("#reservas").scrollIntoView({ behavior: "smooth" });
      setTimeout(function () { var i = $("#chatInput"); if (i) i.focus({ preventScroll: true }); }, 600);
    });
  });
  function waUrl(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); }
  function bindWa() {
    var set = function (el, text) { if (!el) return; el.href = waUrl(text); el.target = "_blank"; el.rel = "noopener"; };
    set($(".js-wa-direct"), tr("Hola, me gustaría reservar mesa en Sal y Brasa.", "Hi, I'd like to book a table at Sal y Brasa."));
    set($(".js-wa-event"), tr("Hola, quisiera información sobre eventos y grupos en Sal y Brasa.", "Hi, I'd like information about events and groups at Sal y Brasa."));
    var f = $(".facts .js-wa"); set(f, tr("Hola, quisiera hacer una consulta sobre Sal y Brasa.", "Hi, I have a question about Sal y Brasa.")); if (f) f.textContent = S.whatsappDisplay;
  }

  /* ---------- Avance de la carta ---------- */
  function renderTeaser() {
    var dishes = 0, stars = [];
    window.MENU.forEach(function (c) { dishes += c.items.length; c.items.forEach(function (it) { if (it.star && it.img) stars.push(it); }); });
    $("#teaserStats").innerHTML = [[window.MENU.length, tr("apartados", "sections")], [dishes, tr("platos y bebidas", "dishes & drinks")], [14, tr("alérgenos señalizados", "allergens marked")]]
      .map(function (x) { return "<li><b>" + x[0] + "</b><span>" + x[1] + "</span></li>"; }).join("");
    $("#teaserDishes").innerHTML = stars.slice(0, 4).map(function (it) {
      return '<a class="t-dish" href="carta.html"><img loading="lazy" width="72" height="72" src="' + window.IMG(it.img, 160) + '" alt=""><span><b>' + esc(L(it.n)) + "</b><small>" + esc(L(it.d)) + '</small></span><em>' + SB.money(it.p) + "</em></a>";
    }).join("");
    $("#teaserPhotos").innerHTML = ["1534080564583-6be75777b70a", "1533134242443-d4fd215305ad", "1592417817098-8fd3d9eb14a5"].map(function (id, i) {
      return '<img loading="lazy" src="' + window.IMG(id, i ? 500 : 900) + '" alt="" class="tp' + i + '">';
    }).join("");
  }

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
  $("#lbClose").onclick = closeLb;
  $("#lightbox").addEventListener("click", function (e) { if (e.target.tagName !== "IMG") closeLb(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeLb(); });
  function renderReviews() {
    $("#reviews").innerHTML = window.REVIEWS.map(function (r) {
      return '<blockquote class="review reveal in" style="margin:0"><div class="stars" aria-label="' + r.stars + '/5">' + "★".repeat(r.stars) + "</div><p>" + esc(L(r.text)) + "</p><cite>— " + esc(r.who) + "</cite></blockquote>";
    }).join("");
  }
  var daysOf = function (h) { return h.d === 2 ? [2, 3, 4] : h.d === 5 ? [5, 6] : [h.d]; };
  function renderHours() {
    var d = new Date().getDay();
    $("#hoursTable").innerHTML = S.hours.map(function (h) {
      return '<tr class="' + (daysOf(h).indexOf(d) > -1 ? "today" : "") + '"><td>' + esc(L(h.days)) + "</td><td>" + (h.slots.length ? h.slots.join(" · ") : tr("Cerrado", "Closed")) + "</td></tr>";
    }).join("");
  }
  function slotsFor(d) { var r = []; S.hours.forEach(function (h) { if (daysOf(h).indexOf(d) > -1) r = h.slots; }); return r; }
  var toMin = function (t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; };
  function renderOpenNow() {
    var now = new Date(), m = now.getHours() * 60 + now.getMinutes(), slots = slotsFor(now.getDay()), open = null, next = null;
    slots.forEach(function (s) {
      var p = s.split("–"), a = toMin(p[0]), b = toMin(p[1]); if (b <= a) b += 1440;
      if (m >= a && m < b) open = p[1]; else if (m < a && !next) next = p[0];
    });
    $("#openNow").innerHTML = open ? "<b>● " + tr("Abierto ahora", "Open now") + "</b> · " + tr("Abierto hasta las ", "Open until ") + open
      : slots.length ? '<b class="closed">● ' + tr("Cerrado ahora", "Closed now") + "</b>" + (next ? " · " + tr("Abre hoy a las ", "Opens today at ") + next : "")
      : '<b class="closed">● ' + tr("Hoy cerrado", "Closed today") + "</b>";
  }

  /* ---------- Mapa y cookies ---------- */
  var mapUrl = "https://www.google.com/maps?q=" + encodeURIComponent(S.mapQuery) + "&output=embed";
  function loadMap() { $("#mapBox").classList.add("loaded"); $("#mapBox").innerHTML = '<iframe title="Mapa / Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + mapUrl + '"></iframe>'; }
  $("#loadMap").onclick = loadMap;
  function cookieGet() { try { return localStorage.getItem("cookies"); } catch (e) { return null; } }
  function cookieSet(v) { try { localStorage.setItem("cookies", v); } catch (e) {} $("#cookieBar").hidden = true; if (v === "yes") loadMap(); }
  $$("[data-cookie]").forEach(function (b) { b.onclick = function () { cookieSet(b.dataset.cookie); }; });
  $("#cookieSettings").onclick = function (e) { e.preventDefault(); $("#cookieBar").hidden = false; };
  if (!cookieGet()) $("#cookieBar").hidden = false; else if (cookieGet() === "yes") loadMap();

  /* ---------- Animación al hacer scroll ---------- */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }); }, { threshold: .12 });
    $$(".section .wrap > *, .facts-grid").forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Datos estáticos y SEO ---------- */
  $("#heroImg").src = window.IMG(window.HERO_IMG, 1800);
  $("#storyImg").src = window.IMG("1559339352-11d035aa65de", 900);
  $("#dirBtn").href = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(S.mapQuery);
  var menuSections = window.MENU.map(function (c) { return { "@type": "MenuSection", name: c.title.es, hasMenuItem: c.items.map(function (i) { return { "@type": "MenuItem", name: i.n.es, description: i.d.es, offers: { "@type": "Offer", price: i.p, priceCurrency: "EUR" } }; }) }; });
  var spec = []; S.hours.forEach(function (h) { var days = h.d === 2 ? ["Tuesday", "Wednesday", "Thursday"] : h.d === 5 ? ["Friday", "Saturday"] : [["Sunday", "Monday"][h.d === 0 ? 0 : 1]]; h.slots.forEach(function (s) { var p = s.split("–"); spec.push({ "@type": "OpeningHoursSpecification", dayOfWeek: days, opens: p[0], closes: p[1] }); }); });
  $("#jsonld").textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "Restaurant", name: S.name, servesCuisine: S.cuisine, priceRange: S.priceRange, telephone: S.phone, email: S.email, url: S.url,
    image: window.IMG(window.HERO_IMG, 1200), address: { "@type": "PostalAddress", streetAddress: S.address.street, postalCode: S.address.postalCode, addressLocality: S.address.city, addressRegion: S.address.region, addressCountry: S.address.country },
    geo: { "@type": "GeoCoordinates", latitude: S.geo.lat, longitude: S.geo.lng }, openingHoursSpecification: spec, sameAs: Object.keys(S.social).map(function (k) { return S.social[k]; }),
    hasMenu: { "@type": "Menu", name: "Carta", url: S.url + "/carta.html", hasMenuSection: menuSections }, acceptsReservations: true });

  function renderAll() { renderTeaser(); renderTeam(); renderGallery(); renderReviews(); renderHours(); renderOpenNow(); bindWa(); }
  SB.onLang(renderAll);
})();
