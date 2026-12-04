/* Página de la carta: apartados que se pasan, filtros, búsqueda y versión imprimible. */
(function () {
  "use strict";
  var SB = window.SB, $ = SB.$, $$ = SB.$$, L = SB.L, esc = SB.esc, MENU = window.MENU, A = window.ALLERGENS;
  var tr = function (es, en) { return SB.lang === "en" ? en : es; };
  var DIET = { vg: ["Vegano", "Vegan"], v: ["Vegetariano", "Vegetarian"], sg: ["Sin gluten", "Gluten-free"] };
  var st = { i: 0, q: "", diets: [], excl: [] };

  var fromHash = MENU.findIndex(function (c) { return "#" + c.id === location.hash; });
  if (fromHash > -1) st.i = fromHash;

  /* ---------- Filtros ---------- */
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function passes(it) {
    if (!st.diets.every(function (d) { return it.diet.indexOf(d) > -1; })) return false;
    if (st.excl.some(function (a) { return it.a.indexOf(a) > -1; })) return false;
    if (st.q) { var q = norm(st.q), hay = norm(it.n.es + " " + it.n.en + " " + it.d.es + " " + it.d.en); if (q.split(/\s+/).some(function (w) { return hay.indexOf(w) < 0; })) return false; }
    return true;
  }
  var filtering = function () { return !!(st.q || st.diets.length || st.excl.length); };
  function toggle(arr, v) { var i = arr.indexOf(v); i > -1 ? arr.splice(i, 1) : arr.push(v); }

  function renderFilters() {
    $("#dietChips").innerHTML = Object.keys(DIET).map(function (k) {
      return '<button type="button" class="chip" data-diet="' + k + '" aria-pressed="' + (st.diets.indexOf(k) > -1) + '">' + tr(DIET[k][0], DIET[k][1]) + "</button>";
    }).join("");
    $("#allergenChips").innerHTML = Object.keys(A).map(function (k) {
      return '<button type="button" class="chip ex" data-al="' + k + '" aria-pressed="' + (st.excl.indexOf(k) > -1) + '">' + A[k].i + " " + esc(L(A[k])) + "</button>";
    }).join("");
    $("#exclCount").textContent = st.excl.length ? "(" + st.excl.length + ")" : "";
    $("#clearFilters").hidden = !filtering();
  }
  $("#dietChips").addEventListener("click", function (e) { var b = e.target.closest("[data-diet]"); if (b) { toggle(st.diets, b.dataset.diet); update(); } });
  $("#allergenChips").addEventListener("click", function (e) { var b = e.target.closest("[data-al]"); if (b) { toggle(st.excl, b.dataset.al); update(); } });
  $("#menuSearch").addEventListener("input", function (e) { st.q = e.target.value.trim(); update(); });
  $("#clearFilters").addEventListener("click", function () { st.q = ""; st.diets = []; st.excl = []; $("#menuSearch").value = ""; update(); });
  document.addEventListener("click", function (e) { var d = $("#allergenBox"); if (d.open && !d.contains(e.target)) d.open = false; });

  /* ---------- Pestañas de apartados ---------- */
  function renderTabs() {
    $("#secTabs").innerHTML = MENU.map(function (c, i) {
      var n = c.items.filter(passes).length;
      return '<button type="button" class="sec-tab" data-i="' + i + '" aria-current="' + (!st.q && i === st.i) + '"' + (filtering() && !n ? ' data-empty="1"' : "") + ">" +
        esc(L(c.title)) + (filtering() ? " <small>" + n + "</small>" : "") + "</button>";
    }).join("");
    var cur = $('#secTabs [aria-current="true"]');
    if (cur) { var bar = $("#secTabs"); bar.scrollTo({ left: cur.offsetLeft - bar.clientWidth / 2 + cur.clientWidth / 2, behavior: "smooth" }); }
  }
  $("#secTabs").addEventListener("click", function (e) {
    var b = e.target.closest(".sec-tab"); if (!b) return;
    if (st.q) { st.q = ""; $("#menuSearch").value = ""; }
    go(+b.dataset.i);
  });

  /* ---------- Platos ---------- */
  function badges(it) {
    var h = it.diet.map(function (d) { return '<span class="badge diet">' + tr(DIET[d][0], DIET[d][1]) + "</span>"; }).join("") +
      it.a.map(function (a) { return '<span class="badge" title="' + esc(L(A[a])) + '">' + A[a].i + " " + esc(L(A[a])) + "</span>"; }).join("");
    return h ? '<div class="badges">' + h + "</div>" : "";
  }
  var price = function (it) { return SB.money(it.p) + (it.per ? ' <small>' + esc(L(it.per)) + "</small>" : ""); };
  var star = function (it) { return it.star ? '<span class="star-tag">★ ' + tr("Recomendado", "House favourite") + "</span>" : ""; };
  function card(it) {
    return '<article class="dish-card"><div class="dish-img"><img loading="lazy" width="600" height="420" src="' + window.IMG(it.img, 700) + '" alt="' + esc(L(it.n)) + '">' + star(it) + "</div>" +
      '<div class="dish-body"><div class="dish-top"><h3>' + esc(L(it.n)) + '</h3><span class="price">' + price(it) + "</span></div><p>" + esc(L(it.d)) + "</p>" + badges(it) + "</div></article>";
  }
  function row(it, withThumb) {
    return '<article class="dish-row">' + (withThumb && it.img ? '<img class="thumb" loading="lazy" width="64" height="64" src="' + window.IMG(it.img, 160) + '" alt="">' : "") +
      '<div><div class="dish-top"><h3>' + esc(L(it.n)) + (it.star ? ' <span class="star-mini" title="' + tr("Recomendado", "House favourite") + '">★</span>' : "") + '</h3><span class="leader"></span><span class="price">' + price(it) + "</span></div><p>" + esc(L(it.d)) + "</p>" + badges(it) + "</div></article>";
  }
  var empty = function (msg) { return '<div class="sec-empty"><p>' + msg + '</p><button type="button" class="btn btn-ghost btn-sm" data-clear>' + tr("Quitar filtros", "Clear filters") + "</button></div>"; };

  function renderSection(dir) {
    var view = $("#secView"), html;
    if (st.q) {
      // Búsqueda: resultados de toda la carta
      var total = 0;
      html = '<div class="search-head"><h2>' + tr("Resultados para", "Results for") + " «" + esc(st.q) + "»</h2></div>" + MENU.map(function (c) {
        var l = c.items.filter(passes); total += l.length;
        return l.length ? '<section class="res-group"><h3 class="res-title">' + esc(L(c.title)) + '</h3><div class="dish-list">' + l.map(function (it) { return row(it, true); }).join("") + "</div></section>" : "";
      }).join("");
      if (!total) html += empty(tr("No hay platos que coincidan con tu búsqueda.", "No dishes match your search."));
    } else {
      var c = MENU[st.i], items = c.items.filter(passes), withImg = items.filter(function (it) { return it.img; }), rest = items.filter(function (it) { return !it.img; });
      html = '<header class="sec-banner"><img src="' + window.IMG(c.img, 1400) + '" alt=""><div class="sec-banner-in"><p class="eyebrow">' + (st.i + 1) + " / " + MENU.length + "</p><h2>" + esc(L(c.title)) + "</h2><p>" + esc(L(c.intro)) + "</p></div></header>";
      if (!items.length) html += empty(tr("Ningún plato de este apartado cumple los filtros.", "No dishes in this section match your filters."));
      if (withImg.length) html += '<div class="dish-cards">' + withImg.map(card).join("") + "</div>";
      if (rest.length) html += '<div class="dish-list cols">' + rest.map(function (it) { return row(it, false); }).join("") + "</div>";
    }
    view.classList.remove("anim-next", "anim-prev"); void view.offsetWidth;
    view.innerHTML = html;
    if (dir) view.classList.add(dir > 0 ? "anim-next" : "anim-prev");
    $$("[data-clear]", view).forEach(function (b) { b.onclick = function () { $("#clearFilters").click(); }; });
    renderPager();
  }

  function renderPager() {
    var p = $("#secPager");
    if (st.q) { p.innerHTML = ""; return; }
    var prev = MENU[st.i - 1], next = MENU[st.i + 1];
    p.innerHTML =
      (prev ? '<button type="button" class="pg prev" data-go="-1"><span>← ' + tr("Anterior", "Previous") + "</span><b>" + esc(L(prev.title)) + "</b></button>" : "<span></span>") +
      '<div class="dots">' + MENU.map(function (c, i) { return '<button type="button" data-i="' + i + '" aria-label="' + esc(L(c.title)) + '"' + (i === st.i ? ' aria-current="true"' : "") + "></button>"; }).join("") + "</div>" +
      (next ? '<button type="button" class="pg next" data-go="1"><span>' + tr("Siguiente", "Next") + " →</span><b>" + esc(L(next.title)) + "</b></button>" : "<span></span>");
  }
  $("#secPager").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go) go(st.i + +b.dataset.go, true); else go(+b.dataset.i, true);
  });

  function go(i, scroll) {
    if (i < 0 || i >= MENU.length) return;
    var dir = i === st.i ? 0 : i > st.i ? 1 : -1; st.i = i;
    history.replaceState(null, "", "#" + MENU[i].id);
    renderTabs(); renderSection(dir);
    if (scroll) { var top = $("#cartaBar").getBoundingClientRect().top + window.scrollY - 64; if (window.scrollY > top) window.scrollTo({ top: top, behavior: "smooth" }); }
  }
  function update() { renderFilters(); renderTabs(); renderSection(0); }

  // Pasar con el teclado y deslizando en el móvil
  document.addEventListener("keydown", function (e) {
    if (st.q || /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") go(st.i + 1, true); else if (e.key === "ArrowLeft") go(st.i - 1, true);
  });
  var tx = null, ty = null, view = $("#secView");
  view.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  view.addEventListener("touchend", function (e) {
    if (tx == null || st.q) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) go(st.i + (dx < 0 ? 1 : -1), true);
  }, { passive: true });

  /* ---------- Versión imprimible (toda la carta, sin filtros ni fotos) ---------- */
  function renderPrint() {
    var S = window.SITE;
    $("#printMenu").innerHTML = '<header class="pm-head"><div class="pm-brand">Sal y Brasa</div><div>' + esc(L(S.tagline)) + "</div><div class=\"pm-contact\">" +
      esc(S.address.street + " · " + S.address.postalCode + " " + S.address.city + " · " + S.phoneDisplay + " · " + S.url.replace(/^https?:\/\/(www\.)?/, "")) + "</div></header>" +
      '<div class="pm-body">' + MENU.map(function (c) {
        return '<section class="pm-sec"><h2>' + esc(L(c.title)) + "</h2>" + c.items.map(function (it) {
          var al = it.a.map(function (a) { return L(A[a]); }).join(", "), dt = it.diet.map(function (d) { return tr(DIET[d][0], DIET[d][1]); }).join(", ");
          return '<div class="pm-dish"><div class="pm-line"><b>' + esc(L(it.n)) + '</b><span class="pm-dots"></span><span>' + SB.money(it.p) + (it.per ? " " + esc(L(it.per)) : "") + "</span></div>" +
            "<p>" + esc(L(it.d)) + "</p>" + (al || dt ? '<p class="pm-al">' + (dt ? esc(dt) + (al ? " · " : "") : "") + (al ? tr("Alérgenos: ", "Allergens: ") + esc(al) : "") + "</p>" : "") + "</div>";
        }).join("") + "</section>";
      }).join("") + "</div>" +
      '<footer class="pm-foot">' + tr("Precios con IVA incluido. Consulta a nuestro equipo cualquier alergia o intolerancia.", "Prices include VAT. Please tell our staff about any allergy or intolerance.") + "</footer>";
  }
  $("#printBtn").addEventListener("click", function () { renderPrint(); window.print(); });
  window.addEventListener("beforeprint", renderPrint);

  /* ---------- Inicio ---------- */
  $("#cartaHeroImg").src = window.IMG("1515443961218-a51367888e4b", 1800);
  SB.onLang(function () { update(); renderPrint(); });
  if (/[?&]imprimir=1/.test(location.search)) window.addEventListener("load", function () { setTimeout(function () { renderPrint(); window.print(); }, 300); });
})();
