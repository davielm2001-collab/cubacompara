/* CubaCompara · Sistema visual (ene 2027).
   Ordena lo que la web ya pinta: no crea precios ni datos. Cada bloque va aparte y,
   si uno falla, esa parte se queda como siempre. */
(function () {
  "use strict";
  var D = document, R = D.documentElement, KEY = "cubacompara:anim";
  function $(q, c) { return (c || D).querySelector(q); }
  function $$(q, c) { return Array.prototype.slice.call((c || D).querySelectorAll(q)); }
  function prueba(f) { try { f(); } catch (e) { } }
  var T = {
    info: ["Más información", "More information"], anim: ["Animaciones y efectos", "Animations and effects"],
    animS: ["Si tu móvil va lento, apágalas", "Turn them off if your phone is slow"],
    cuanto: ["¿Cuánto quieres recargar?", "How much do you want to top up?"], mejor: ["Mejor precio", "Best price"], ir: ["Recargar", "Top up"],
    porEuro: ["CUP por €", "CUP per €"], ahorra: ["Ahorras hasta", "Save up to"], frente: ["frente al más caro", "versus the most expensive"],
    app: ["Solo en su app", "Only in their app"],
    sin: ["Sin precio publicado para este importe", "No published price for this amount"], visto: ["Precio visto el", "Price seen on"], conf: ["Confírmalo antes de pagar.", "Confirm it before paying."],
    tabla: ["Tabla completa, promos anteriores y condiciones", "Full table, past promos and conditions"],
    dinero: ["¿Quieres enviar dinero?", "Want to send money?"], afi: ["Afiliado", "Affiliate"], promo: ["Promo ETECSA vigente", "Current ETECSA promo"],
    enero: ["Enero: internet ilimitado 10 días", "January: 10 days of unlimited internet"],
    eneroT: ["Anunciada para recargas de 500 a 1.250 CUP, del 1 al 31 de enero.", "Announced for top-ups of 500 to 1,250 CUP, January 1 to 31."],
    porConf: ["Por confirmar en ETECSA", "To be confirmed with ETECSA"], verE: ["Ver en etecsa.cu", "See etecsa.cu"],
    cond: ["Condiciones", "Conditions"], det: ["Detalles", "Details"], precios: ["Cómo se calculan los precios", "How prices are calculated"],
    pVer: ["Ver foto", "See photo"], pVerC: ["Ver foto y qué trae", "See photo and contents"], pTrae: ["Qué trae", "What's in it"], pTraeS: ["Lista publicada por la tienda. La foto puede ser orientativa.", "List published by the store. The photo may be for reference only."],
    pSin: ["No tenemos la lista de lo que trae. Compruébala en la tienda antes de pagar.", "We don't have the list of contents. Check it at the store before paying."],
    pTienda: ["Ver en la tienda", "See at the store"], pAdd: ["Añadir a la lista", "Add to the list"], pAdded: ["Ya está en tu lista", "Already in your list"], pOut: ["Agotado", "Out of stock"], pEn: ["en la tienda", "at the store"], pAntes: ["Antes:", "Before:"],
    insT: ["Pon CubaCompara en tu pantalla", "Add CubaCompara to your screen"], insS: ["Se abre como una app. Es gratis y no ocupa casi nada.", "It opens like an app. It is free and takes almost no space."],
    insOk: ["Entendido", "Got it"], insX: ["Cerrar", "Close"], insCop: ["Copiar enlace", "Copy link"], insCopiado: ["Enlace copiado", "Link copied"],
    i1: ["Toca los tres puntos «···» junto a la dirección y luego «Compartir». Si ya ves el cuadrado con la flecha, toca ese.", "Tap the three dots “···” next to the address, then “Share”. If you already see the square with the arrow, tap that."],
    i1n: ["Toca el botón de compartir de tu navegador: el cuadrado con la flecha.", "Tap your browser's share button: the square with the arrow."],
    i2: ["Baja por la lista y toca «Añadir a pantalla de inicio».", "Scroll down the list and tap “Add to Home Screen”."],
    i3: ["Deja activada la opción de abrirla como app y toca «Añadir».", "Leave the option to open it as an app on, and tap “Add”."],
    a1: ["Toca el menú del navegador: los tres puntos «⋮» de arriba.", "Tap the browser menu: the three dots “⋮” at the top."], a2: ["Toca «Instalar app» o «Añadir a pantalla de inicio».", "Tap “Install app” or “Add to Home screen”."], a3: ["Confirma y tendrás el icono en tu pantalla.", "Confirm and the icon will be on your screen."],
    f1: ["Estás dentro de otra app, y desde aquí no se puede instalar.", "You are inside another app, and it can't be installed from here."], f2: ["Copia el enlace y ábrelo en Safari o Chrome.", "Copy the link and open it in Safari or Chrome."], f3: ["Allí vuelve a tocar «Más» y «Instalar app».", "There, tap “More” and “Install app” again."],
    clave: ["Cambiar contraseña", "Change password"], claveS: ["La de tu cuenta", "For your account"], salir: ["Cerrar sesión", "Sign out"],
    privS: ["Tu cuenta solo guarda tus favoritos, tu lista, tus avisos y tus ajustes. Cada persona solo ve sus propios datos.", "Your account only stores your favorites, list, alerts and settings. Each person only sees their own data."],
    recoS: ["Favoritos, lista y avisos se quedan", "Favorites, list and alerts stay"],
    orden: ["Cómo se ordenan", "How they are sorted"], catS: ["Moneda y orden de los precios", "Currency and order of prices"],
    sinCob: ["Ver también los que no publican cobertura", "Also show those without published coverage"], presu: ["Arma tu envío por presupuesto", "Build a shipment by budget"]
  };
  function en() { return R.lang === "en" ? 1 : 0; }
  function t(k) { return T[k][en()]; }
  function el(tag, cls, key) { var e = D.createElement(tag); if (cls) e.className = cls; if (key) { e.setAttribute("data-s2", key); e.textContent = t(key); } return e; }
  function txt(tag, cls, s) { var e = el(tag, cls); e.textContent = s; return e; }
  new MutationObserver(function () {
    $$("[data-s2]").forEach(function (x) { x.textContent = t(x.getAttribute("data-s2")); });
    $$("[data-s2a]").forEach(function (x) { x.setAttribute("aria-label", t(x.getAttribute("data-s2a")) + (x.getAttribute("data-s2n") ? ": " + x.getAttribute("data-s2n") : "")); });
  }).observe(R, { attributes: true, attributeFilter: ["lang"] });

  /* ---------- animaciones: encendidas de fábrica ---------- */
  var menos = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function guardada() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function activas() { var g = guardada(); return g === "1" || (g !== "0" && !(menos && menos.matches)); }
  function pon() { R.setAttribute("data-anim", activas() ? "1" : "0"); }
  pon();
  var MUELLE = "cubic-bezier(.2,1.25,.35,1)", SUAVE = "cubic-bezier(.2,.8,.2,1)";
  function mueve(e, k, o) { if (e && e.animate && activas()) return e.animate(k, o); }

  /* ---------- abrir y cerrar ---------- */
  var nid = 0;
  function pliega(boton, panel, abierto) {
    panel.id = panel.id || "s2p" + (++nid);
    boton.setAttribute("aria-controls", panel.id);
    function ver(a) { panel.hidden = !a; boton.setAttribute("aria-expanded", a ? "true" : "false"); }
    ver(!!abierto);
    boton.addEventListener("click", function () {
      var a = panel.hidden; ver(a);
      if (a) mueve(panel, [{ opacity: 0, transform: "translateY(-8px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: SUAVE });
    });
  }
  function chev(nombre, key) { var b = el("button", "t2-det"); b.type = "button"; b.setAttribute("data-s2a", key || "det"); if (nombre) b.setAttribute("data-s2n", nombre); b.setAttribute("aria-label", t(key || "det") + (nombre ? ": " + nombre : "")); return b; }

  // Las explicaciones de cada sección se guardan detrás de un botón «i» junto al título.
  function info(h, nodos) {
    nodos = nodos.filter(Boolean);
    if (!h || !nodos.length || h.querySelector(".s2-i")) return;
    var b = el("button", "s2-i"), p = el("div", "s2-info");
    b.type = "button"; b.textContent = "i"; b.setAttribute("data-s2a", "info"); b.setAttribute("data-s2n", h.textContent.trim()); b.setAttribute("aria-label", t("info") + ": " + h.textContent.trim());
    nodos.forEach(function (n) { p.appendChild(n); });
    h.appendChild(b); h.insertAdjacentElement("afterend", p); pliega(b, p);
  }
  function saca(d) { var ps = $$(":scope > p", d); if (d.parentNode) d.parentNode.removeChild(d); return ps; }
  function cabeceras() {
    $$(".tabpanel .sec-head").forEach(function (sh) {
      var h = $("h2", sh); if (!h) return;
      var n = $$(":scope > p", sh).filter(function (p) { return !p.id || p.id === "storesIntro"; }).filter(function (p) { return !p.classList.contains("ship-entry-row"); });
      $$(":scope > details.t2-sobre", sh).forEach(function (d) { n = n.concat(saca(d)); });
      var sig = sh.nextElementSibling;
      if (sig && sig.matches("details.more-info")) n = n.concat(saca(sig));
      var caja = sh.parentNode;
      if (caja.classList.contains("sec-block")) n = n.concat($$(":scope > #suggNote, :scope > #dropsNote, :scope > .reco-foot .reco-privacy", caja));
      info(h, n);
    });
  }

  /* ---------- Inicio ---------- */
  function inicio() {
    var ped = $(".ped-card"), ah = $(".ah-card");
    if (ped && ah) { var duo = el("div", "s2-duo"); ped.parentNode.insertBefore(duo, ped); duo.appendChild(ped); duo.appendChild(ah); }
    var dn = $("#destNote"), pn = $("#payNote");
    if (dn && pn) {
      var d = el("details", "s2-nota"); d.appendChild(el("summary", "", "precios"));
      dn.parentNode.insertBefore(d, dn); d.appendChild(dn); d.appendChild(pn);
    }
  }

  // Inicio: la explicación de «Compara y ahorra» y el borrado de recomendaciones (también en el perfil) van tras la «i».
  function inicio2() {
    var cb = $(".compare-box"); if (cb) info($("h3", cb), [$(".cb-sub", cb)]);
    var rf = $(".reco-foot"), i = rf && $(".s2-info", rf.closest(".sec-block")); if (i) i.appendChild(rf);
    var sn = $("#sortNote"), rl = $("#panel-catalogo .results-line");
    if (sn && rl) { var d = el("details", "s2-nota"); d.appendChild(el("summary", "", "catS")); sn.parentNode.insertBefore(d, sn); $$("p,div", rl).forEach(function (x) { if (/^(Precios en|Prices in)/.test(x.textContent.trim()) && !x.children.length) d.appendChild(x); }); d.appendChild(sn); }
  }

  /* ---------- Guías y Ofertas ---------- */
  function guias() {
    $$("#panel-guia .guide-art").forEach(function (a) {
      var h = $("h3", a); if (!h) return;
      var caja = el("div", "s2-cuerpo"), b = chev(h.textContent.trim()), cab = el("div", "s2-cab");
      $$(":scope > *", a).forEach(function (x) { if (x !== h) caja.appendChild(x); });
      cab.appendChild(h); cab.appendChild(b); a.appendChild(cab); a.appendChild(caja); pliega(b, caja);
      cab.addEventListener("click", function (e) { if (!e.target.closest("button")) b.click(); }); a.classList.add("s2-art");
    });
    var m = $("#panel-guia .maint");
    if (m) { var h3 = $("h3", m); info(h3, $$("p", m).concat($$(":scope > ul", m))); }
  }
  function ofertas() {
    $$(".coupon-card").forEach(function (c) {
      var n = $$(".coupon-cond,.coupon-exp", c), go = $(".coupon-go", c); if (!n.length || !go) return;
      var b = el("button", "s2-mini", "cond"), p = el("div", "s2-cuerpo"); b.type = "button";
      n.forEach(function (x) { p.appendChild(x); }); go.insertAdjacentElement("afterend", b); b.insertAdjacentElement("afterend", p); pliega(b, p);
    });
  }

  /* ---------- Envíos ---------- */
  function envios() {
    var root = $("#shipRoot"); if (!root) return;
    function arregla() {
      $$(".ship-card:not(.s2)", root).forEach(function (c) {
        c.classList.add("s2");
        var h = $("h3", c), f = $$(":scope > .ship-row", c); if (!h || f.length < 5) return;
        var b = chev(h.textContent.trim()), cab = el("div", "s2-cab"), p = el("div", "s2-cuerpo");
        [f[0], f[3], f[4]].forEach(function (x) { p.appendChild(x); });
        c.insertBefore(cab, h); cab.appendChild(h); cab.appendChild(b); c.appendChild(p); pliega(b, p);
      });
      var nl = $$(".ship-note-line", root).filter(function (p) { return !p.closest("details"); }).filter(function (p) { return /^(Orden dentro|Order within)/.test(p.textContent.trim()); })[0];
      if (nl) { var dt = el("details", "s2-nota"); dt.appendChild(el("summary", "", "orden")); nl.parentNode.insertBefore(dt, nl); dt.appendChild(nl); }
      var g = $$(".dir-group-title", root).pop(), l = g && g.nextElementSibling;
      if (g && l && !g._s2 && $$(".ship-card", l).length > 4 && $$(".ship-card", root).length > $$(".ship-card", l).length) {
        g._s2 = 1; var b2 = el("button", "s2-mini", "sinCob"), w = el("div"); b2.type = "button";
        g.parentNode.insertBefore(b2, g); b2.insertAdjacentElement("afterend", w); w.appendChild(g); w.appendChild(l); pliega(b2, w);
      }
    }
    new MutationObserver(function () { prueba(arregla); }).observe(root, { childList: true }); arregla();
  }

  /* ---------- Recargas ---------- */
  function num(s) { return parseFloat(s.replace(/\./g, "").replace(",", ".")); }
  function eur(v) { return v.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function recargas() {
    var P = $("#panel-recargas"), tab = $(".rcmp-table", P), ver = $(".rcmp-verdict", P); if (!tab || !ver) return;
    var ti = $$(".sec-head p, .more-info p, .s2-info p", P).map(function (p) { return p.textContent; }).join(" ");
    var cambio = (/1\s*€\s*=\s*([\d,]+)\s*\$/.exec(ti) || [])[1]; cambio = cambio ? num(cambio) : 0;
    var F = "(\\d{1,2} de [a-z]+ de \\d{4})", base = (new RegExp("Datos verificados el " + F).exec(ti) || [])[1], re = new RegExp("; ([^;.]+?) fueron reverificados el " + F).exec(ti);
    var S = [], montos = {};
    $$("tbody tr", tab).forEach(function (tr) {
      var td = tr.cells, n = $(".svc", tr), a = $("a.rcmp-go", tr); if (!n || !a) return;
      var s = { n: n.textContent.trim(), a: a, p: {}, notas: [], dinero: td[3] ? td[3].textContent.trim() : "", afi: /afiliad/i.test(td[4] ? td[4].textContent : "") || /sponsored/.test(a.rel) };
      Array.prototype.forEach.call(td[1].childNodes, function (x) {
        if (x.nodeType !== 3) return; var m = /([\d.]+)\s*CUP:\s*([\d.,]+)\s*([€$])/.exec(x.nodeValue.replace(/\u00a0/g, " "));
        if (m) { s.p[num(m[1])] = { v: num(m[2]), c: m[3] }; montos[num(m[1])] = 1; }
      });
      $$(".nc-note,.svc-note,.promo-line", td[1]).forEach(function (x) { if (!x.hidden && !(x.getAttribute("data-end") && new Date(x.getAttribute("data-end") + "T23:59:59") < new Date())) s.notas.push(x.textContent.trim()); });
      if (!Object.keys(s.p).length) { var h = $("b", td[1]); s.notas.unshift(td[1].firstChild && td[1].firstChild.nodeType === 3 ? (td[1].firstChild.nodeValue + (h && h.parentNode === td[1] ? h.textContent : "")).trim() : ""); }
      s.f = re && re[1].indexOf(s.n) !== -1 ? re[2] : base;
      var ms = /verificados el (\d{1,2} de [a-z]+ de \d{4})/.exec(s.notas.join(" ")); if (ms) s.f = ms[1];
      S.push(s);
    });
    var M = Object.keys(montos).map(Number).sort(function (a, b) { return a - b; }); if (M.length < 2 || S.length < 2) return;
    var sel = M.indexOf(500) !== -1 ? 500 : M[0];
    var rc = el("div", "rc"), hoy = new Date();
    // Promo de enero: anunciada por prensa, sin confirmar en etecsa.cu. Solo sale en enero de 2027.
    if (hoy.getFullYear() === 2027 && hoy.getMonth() === 0) {
      var pr = el("div", "rc-promo"), pi = el("span", "rc-pi"), pt = el("div"), pe = el("a", "", "verE");
      pi.setAttribute("aria-hidden", "true"); pt.appendChild(el("span", "rc-tag", "porConf")); pt.appendChild(el("b", "", "enero")); pt.appendChild(el("p", "", "eneroT"));
      pe.href = "https://www.etecsa.cu/index.php/es/taxonomy/term/116"; pe.target = "_blank"; pe.rel = "noopener"; pt.appendChild(pe);
      pr.appendChild(pi); pr.appendChild(pt); rc.appendChild(pr);
    }
    rc.appendChild(el("h3", "rc-q", "cuanto"));
    var seg = el("div", "rc-seg"); seg.setAttribute("role", "group");
    M.forEach(function (m) { var b = txt("button", "", m.toLocaleString("es-ES", { useGrouping: "always" })); b.type = "button"; b.setAttribute("data-m", m); b.setAttribute("aria-label", b.textContent + " CUP"); b.addEventListener("click", function () { sel = m; pinta(true); }); seg.appendChild(b); });
    rc.appendChild(seg);
    var res = el("p", "rc-res"); res.setAttribute("aria-live", "polite"); rc.appendChild(res);
    var ul = el("ul", "rc-lista"); rc.appendChild(ul);
    S.forEach(function (s) {
      var li = el("li", "rc-it"), fila = el("div", "rc-fila"), av = el("span", "t2-av"), me = el("div", "rc-me"), pz = el("div", "rc-pz"), ma = el("div", "rc-mas"), pie = el("div", "rc-pie"), b = chev(s.n);
      av.textContent = s.n.slice(0, 2).toUpperCase(); av.setAttribute("aria-hidden", "true");
      if (window.CC_logo) window.CC_logo(av, s.n, s.a.href);
      me.appendChild(txt("b", "", s.n)); s.sub = el("span", "rc-sub"); me.appendChild(s.sub);
      s.ta = el("span", "rc-best", "mejor"); me.insertBefore(s.ta, me.firstChild);
      if (s.afi) me.appendChild(el("span", "rc-afi", "afi"));
      if (/solo en la app/i.test(s.notas.join(" "))) me.appendChild(el("span", "rc-afi", "app"));
      s.pr = txt("b", "", ""); s.eq = el("span"); pz.appendChild(s.pr); pz.appendChild(s.eq);
      fila.appendChild(av); fila.appendChild(me); fila.appendChild(pz); fila.appendChild(b); li.appendChild(fila);
      s.notas.concat(s.dinero ? [s.dinero] : []).filter(Boolean).forEach(function (x) { ma.appendChild(txt("p", "", x)); });
      if (s.f) { var fp = el("p", "rc-fecha"); fp.appendChild(el("span", "", "visto")); fp.appendChild(D.createTextNode(" " + s.f + ". ")); fp.appendChild(el("span", "", "conf")); ma.appendChild(fp); }
      li.appendChild(ma); pliega(b, ma);
      var go = D.createElement("a"); ["href", "target", "rel"].forEach(function (k) { if (s.a.getAttribute(k)) go.setAttribute(k, s.a.getAttribute(k)); });
      go.className = "rcmp-go rc-ir"; go.appendChild(el("span", "", "ir")); go.appendChild(D.createTextNode(" ↗")); go.addEventListener("click", function () { }); pie.appendChild(go); li.insertBefore(pie, ma);
      s.li = li;
    });
    var fuera = el("div", "rc-fuera"), fl = el("ul", "rc-lista"); fuera.appendChild(el("p", "rc-ft", "sin")); fuera.appendChild(fl); rc.appendChild(fuera);
    function vale(p) { return p.c === "$" ? (cambio ? p.v / cambio : p.v) : p.v; }
    function pinta(anim) {
      var antes = new Map(); if (anim && activas()) S.forEach(function (s) { antes.set(s, s.li.getBoundingClientRect().top); });
      $$("button", seg).forEach(function (b) { b.setAttribute("aria-pressed", +b.getAttribute("data-m") === sel ? "true" : "false"); });
      var A = S.filter(function (s) { return s.p[sel]; }).sort(function (a, b) { return vale(a.p[sel]) - vale(b.p[sel]); }), B = S.filter(function (s) { return !s.p[sel]; });
      A.forEach(function (s, i) {
        var p = s.p[sel], v = vale(p); s.pr.textContent = eur(p.v) + " " + p.c; s.eq.textContent = p.c === "$" && cambio ? "≈ " + eur(v) + " €" : "";
        s.sub.textContent = (sel / v).toLocaleString("es-ES", { maximumFractionDigits: 1, minimumFractionDigits: 1 }) + " " + t("porEuro"); s.ta.hidden = i !== 0; s.li.classList.toggle("es-mejor", i === 0); ul.appendChild(s.li);
      });
      B.forEach(function (s) { s.pr.textContent = s.eq.textContent = s.sub.textContent = ""; s.ta.hidden = true; s.li.classList.remove("es-mejor"); fl.appendChild(s.li); });
      fuera.hidden = !B.length; res.textContent = "";
      if (A.length > 1) { var d = vale(A[A.length - 1].p[sel]) - vale(A[0].p[sel]); res.appendChild(el("span", "", "ahorra")); res.appendChild(txt("b", "", " " + eur(d) + " € ")); res.appendChild(el("span", "", "frente")); }
      antes.forEach(function (y, s) { var dy = y - s.li.getBoundingClientRect().top; if (dy) mueve(s.li, [{ transform: "translateY(" + dy + "px)" }, { transform: "none" }], { duration: 520, easing: SUAVE }); });
    }
    var din = S.filter(function (s) { return /^s[ií]/i.test(s.dinero); });
    if (din.length) { var dd = el("div", "rc-din"); dd.appendChild(el("b", "", "dinero")); dd.appendChild(txt("p", "", din.map(function (s) { return s.n + ": " + s.dinero.replace(/^Sí, el único de la tabla:\s*/i, ""); }).join(" "))); rc.appendChild(dd); }
    ver.parentNode.insertBefore(rc, ver);
    var tb = el("button", "s2-mini", "tabla"), caja = el("div", "rc-todo"); tb.type = "button"; rc.insertAdjacentElement("afterend", tb); tb.insertAdjacentElement("afterend", caja);
    $$(":scope > .rcmp-verdict,:scope > .rcmp-promo,:scope > .rcmp-table,:scope > .rcmp-more", P).forEach(function (x) { caja.appendChild(x); }); pliega(tb, caja);
    pinta(false); new MutationObserver(function () { pinta(false); }).observe(R, { attributes: true, attributeFilter: ["lang"] });
  }

  /* ---------- Perfil, Ajustes y lista ---------- */
  function ventanas() {
    var det = $("#profDetailBody");
    function fila() {
      var set = $(".prof-set", det); if (!set || $(".s2-sw", set)) return;
      var r = el("div", "s2-sw"), tx = el("div"), b = el("button", "s2-tog"); tx.appendChild(el("b", "", "anim")); tx.appendChild(el("span", "", "animS"));
      b.type = "button"; b.setAttribute("role", "switch"); b.setAttribute("data-s2a", "anim"); b.setAttribute("aria-label", t("anim")); b.setAttribute("aria-checked", activas() ? "true" : "false"); b.appendChild(el("i"));
      b.addEventListener("click", function () {
        var a = !activas(); try { localStorage.setItem(KEY, a ? "1" : "0"); } catch (e) { }
        pon(); b.setAttribute("aria-checked", activas() ? "true" : "false");
        if (a && D.body.getAttribute("data-fest") && !window.CC_fx) { var s = D.createElement("script"); s.src = "assets/fest/fest-fx.js?v=4"; D.head.appendChild(s); }
      });
      r.appendChild(tx); r.appendChild(b); set.insertBefore(r, $(".prof-setrow", set));
    }
    if (det) { new MutationObserver(function () { prueba(fila); }).observe(det, { childList: true }); fila(); }
    var L = $("#listPanel"); if (!L) return;
    info($("#listTitle"), [$(".lst-head p", L)]);
    var bb = $("#budBox"), bt = bb && $(".bud-t", bb);
    if (bb && bt) { var c = el("div", "s2-cuerpo"), b = chev(bt.textContent.trim()), cab = el("div", "s2-cab"); $$(":scope > *", bb).forEach(function (x) { if (x !== bt) c.appendChild(x); }); cab.appendChild(bt); cab.appendChild(b); bb.appendChild(cab); bb.appendChild(c); pliega(b, c); cab.addEventListener("click", function (e) { if (!e.target.closest("button")) b.click(); }); }
  }

  /* ---------- Mi perfil con la sesión iniciada ----------
     Los botones originales de la cuenta siguen en su tarjeta (ocultos); los nuevos los pulsan. */
  function cuenta() {
    var P = $("#profilePanel"), card = $("#acctCard"), aj = $("#profSettingsBtn"), vista = $("#profMenuView"); if (!P || !card || !aj || !vista) return;
    function pulsa(k) { return function (e) { e.stopPropagation(); var b = card.querySelector('[data-acct="' + k + '"]'); if (b) b.click(); }; }
    function fila(id, key, sub) {
      var b = el("button", "profile-item"); b.type = "button"; b.id = id; var ic = el("span", "p-ic"); ic.setAttribute("aria-hidden", "true");
      var m = el("span", "p-main"); m.appendChild(el("span", "p-label", key)); m.appendChild(el("span", "p-sub", sub)); b.appendChild(ic); b.appendChild(m);
      var ch = $(".p-chev", aj); if (ch) b.appendChild(ch.cloneNode(true)); return b;
    }
    var menu = aj.parentNode, cl = fila("s2Clave", "clave", "claveS"); cl.addEventListener("click", pulsa("go-newpass")); menu.appendChild(cl);
    // «Borrar mis recomendaciones» pasa a ser una fila más; su explicación queda debajo.
    var rb = $("#profRecoBtn"), pie = $(".profile-foot", P);
    if (rb) { rb.className = "profile-item s2-reco"; var ic = el("span", "p-ic"), m = el("span", "p-main"); ic.setAttribute("aria-hidden", "true"); var tx = Array.prototype.filter.call(rb.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0], l = el("span", "p-label"); if (tx) l.appendChild(tx); m.appendChild(l); m.appendChild(el("span", "p-sub", "recoS")); rb.insertBefore(m, rb.firstChild); rb.insertBefore(ic, m); menu.appendChild(rb); }
    var fin = el("div", "s2-fin"), sal = el("button", "s2-salir", "salir"); sal.type = "button"; sal.addEventListener("click", pulsa("signout")); fin.appendChild(sal); fin.appendChild(el("p", "", "privS")); vista.appendChild(fin);
    function mira() {
      var q = $(".acct-who", card), np = !!$("#acctNewPassForm", card), so = card.querySelector('[data-acct="signout"]');
      if (P.classList.contains("s2-dentro") !== !!q || P.classList.contains("s2-clave") !== np) P.scrollTop = 0;
      P.classList.toggle("s2-dentro", !!q); P.classList.toggle("s2-clave", np);
      cl.hidden = fin.hidden = !q; sal.disabled = !!(so && so.disabled);
      if (q && !$(".s2-ava", card)) { var a = el("span", "s2-ava"); a.setAttribute("aria-hidden", "true"); a.setAttribute("data-no-i18n", ""); a.textContent = (q.textContent.trim().charAt(0) || "·").toUpperCase(); card.insertBefore(a, card.firstChild); }
    }
    new MutationObserver(function () { prueba(mira); }).observe(card, { childList: true }); mira();
    if (pie) pie.classList.add("s2-pie");
  }

  /* ---------- Instalar app ----------
     Con instalación directa (Android) sigue el botón original. Si no la hay (iPhone), pasos en una ventana. */
  function instala() {
    var b = $("#ccInstallBtn"), hoja = $("#ccSheet"); if (!b) return;
    function cierraHoja() { if (hoja) hoja.hidden = true; var m = $('[data-ccnav="mas"]'); if (m) m.setAttribute("aria-expanded", "false"); }
    function abre() {
      var ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), dentro = /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|BytedanceWebview|Line\/|WhatsApp|; wv\)/i.test(ua);
      var pasos = dentro ? ["f1", "f2", "f3"] : ios ? [/CriOS|FxiOS|EdgiOS|OPiOS|OPT\//.test(ua) ? "i1n" : "i1", "i2", "i3"] : ["a1", "a2", "a3"];
      var bd = el("div", "s2-bd"), v = el("div", "s2-inst"), cab = el("div", "s2-icab"), ic = el("img"), x = el("button", "lst-x s2-ix"), h = el("h3", "", "insT"), ol = el("ol"), ok = el("button", "s2-iok", dentro ? "insCop" : "insOk");
      v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); h.id = "s2InstT"; v.setAttribute("aria-labelledby", h.id); ic.src = "/apple-touch-icon.png"; ic.alt = ""; ic.width = ic.height = 56;
      x.type = ok.type = "button"; x.textContent = "×"; x.setAttribute("data-s2a", "insX"); x.setAttribute("aria-label", t("insX"));
      var tx = el("div"); tx.appendChild(h); tx.appendChild(el("p", "", "insS")); cab.appendChild(ic); cab.appendChild(tx); cab.appendChild(x);
      pasos.forEach(function (k) { var li = el("li"); li.appendChild(el("span", "", k)); ol.appendChild(li); });
      v.appendChild(cab); v.appendChild(ol); v.appendChild(ok);
      function fuera() { D.removeEventListener("keydown", tecla); bd.remove(); v.remove(); var m = $('[data-ccnav="mas"]'); if (m && m.offsetWidth) m.focus({ preventScroll: true }); }
      function tecla(e) { if (e.key === "Escape") fuera(); else if (e.key === "Tab") { e.preventDefault(); (D.activeElement === ok ? x : ok).focus(); } }
      bd.addEventListener("click", fuera); x.addEventListener("click", fuera); D.addEventListener("keydown", tecla);
      ok.addEventListener("click", function () {
        if (!dentro) return fuera();
        var u = location.origin + "/", hecho = function () { ok.setAttribute("data-s2", "insCopiado"); ok.textContent = t("insCopiado"); }, viejo = function () { var i = el("input"); i.value = u; v.appendChild(i); i.select(); try { if (D.execCommand("copy")) hecho(); } catch (e) { } i.remove(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(hecho, viejo); else viejo();
      });
      D.body.appendChild(bd); D.body.appendChild(v); ok.focus({ preventScroll: true });
    }
    D.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("#ccInstallBtn")) return;
      cierraHoja(); if (window.CC_inst) { window.CC_inst = 0; return; }
      e.stopPropagation(); e.preventDefault(); abre();
    }, true);
  }

  /* ---------- Pedir desde Cuba: ventana pequeña con la foto y lo que trae ----------
     La lista sigue sin fotos (conexiones lentas): cada foto se pide solo al tocar su producto. */
  // Leído en la ficha oficial el 2 ene 2027. Solo vale mientras el precio siga igual: si la tienda
  // cambia el combo, deja de salir. La nota del producto («Incluye: …») siempre tiene preferencia.
  var TRAE = {
    "combo-economico": [43.89, "5 lb de pollo|5 lb de arroz|1 pomo de aceite de 900 ml|1 picadillo mixto de 400 g|1 paquete de salchichas de 10 unidades|1 café La Llave de 284 g|1 tomate frito de 390 g|1 paquete de fideos de 400 g"],
    "combo-especial": [57.75, "5 lb de arroz|5 lb de frijoles negros|5 lb de pollo|2 salchichas cocktail de 350 g|2 pomos de aceite de 900 ml|1 aceitunas sin hueso de 314 g|1 café La Llave de 284 g"],
    "todo-listo": [54.74, "1 picadillo MDM de pollo de 450 g|1 carne de res molida Columba de 1 kg|1 pasta boloñesa en lata Huertas de 415 g|2 garbanzos Arbel de 1 kg|1 refresco gaseado Santa Naranja, 6 uds|1 agua mineral Ciego Montero, 12 uds de 500 ml|1 set de cubiertos, 25 uds|1 leche en polvo Mumilk de 1 kg|1 aceite de girasol Abril de 1 l|1 galleta Cristal Todeschini de 420 g"],
    "combo-albondigas": [20, "3 albóndigas de res Alleza de 500 g|2 espaguetis vegetales Gallo de 400 g|2 tomates fritos Didi de 390 g|1 queso de mezcla tierno Maese Becquer de 200 g"],
    "combo-trinidad": [32.95, "1 botella de aceite de 900 ml (marca según disponibilidad)|1 bolsa de leche en polvo de 1 kg|1 paquete de café"]
  };
  function trae(p) {
    var m = /(?:incluye:|contiene:?|este lleva|contenido[^:.]{0,80}:)\s*([^]+?)(?=\.\s+[A-ZÁÉÍÓÚÑ]|\.\s*$|$)/i.exec(p.note || ""), g = TRAE[p.id]; if (!m) return g && g[0] === p.price ? g[1].split("|") : [];
    var L = m[1].replace(/\s*\(según su ficha oficial\)/i, "").split(/,\s+(?![^(]*\))/), u = L.pop().split(/\s+y\s+(?![^(]*\))/);
    L = L.concat(u.length > 1 ? [u.slice(0, -1).join(" y "), u[u.length - 1]] : u).map(function (x) { return x.trim(); }).filter(Boolean);
    return L.length > 1 ? L : [];
  }
  function pedido() {
    var P = $("#pedPanel"); if (!P || !window.findProduct || !window.imgTag || !window.fmt) return;
    function marca() {
      $$(".ped-row", P).forEach(function (r) {
        var i = $(".ped-info", r), b = $("[data-ped-add],[data-ped-remove]", r); if (!i || !b || i._s2) return; i._s2 = 1;
        var id = b.getAttribute("data-ped-add") || b.getAttribute("data-ped-remove"), p = window.findProduct(id); if (!p) return;
        i.setAttribute("role", "button"); i.tabIndex = 0; i.setAttribute("data-s2p", id); i.setAttribute("aria-haspopup", "dialog");
        i.appendChild(el("span", "s2-vf", p.cat === "Combos" ? "pVerC" : "pVer"));
      });
    }
    function abre(id, origen) {
      var p = window.findProduct(id); if (!p) return;
      var S = window.state, bd = el("div", "s2-bd"), v = el("div", "s2-inst s2-prod"), x = el("button", "lst-x s2-ix"), ph = el("div", "s2-foto"), c = el("div", "s2-pc"), h = txt("h3", "", p.name), combo = p.cat === "Combos", L = trae(p);
      v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); h.id = "s2ProdT"; v.setAttribute("aria-labelledby", h.id);
      x.type = "button"; x.textContent = "×"; x.setAttribute("data-s2a", "insX"); x.setAttribute("aria-label", t("insX"));
      ph.innerHTML = p.img ? window.imgTag(p) : window.noPhotoHTML(p); var im = $("img", ph); if (im) im.loading = "eager";
      c.appendChild(h); c.appendChild(txt("p", "s2-ti", p.store + " · " + p.cat));
      var pr = el("div", "s2-pr"); pr.appendChild(txt("b", "", window.fmt(window.convert(p, S.cur), S.cur)));
      if (p.cur !== S.cur) { var o = txt("span", "", window.fmtVal ? window.fmtVal(p.price, p.cur) + " " : ""); if (o.textContent) { o.appendChild(el("span", "", "pEn")); pr.appendChild(o); } }
      if (p.was && window.fmtVal) { var w = el("span"); w.appendChild(el("span", "", "pAntes")); w.appendChild(D.createTextNode(" " + window.fmtVal(p.was, p.cur))); pr.appendChild(w); }
      if (window.isOutUI && window.isOutUI(p)) pr.appendChild(el("span", "badge-out", "pOut"));
      c.appendChild(pr); var vn = window.CC_vende && window.CC_vende(id, function () { fuera(); }); if (vn) c.appendChild(vn);
      if (combo) {
        c.appendChild(el("h4", "", "pTrae"));
        if (L.length) { var ul = el("ul", "s2-trae"); L.forEach(function (i) { ul.appendChild(txt("li", "", i.charAt(0).toUpperCase() + i.slice(1))); }); c.appendChild(ul); c.appendChild(el("p", "s2-pn", "pTraeS")); }
        else c.appendChild(el("p", "s2-pn", "pSin"));
      }
      var dl = window.deliveryLabel ? window.deliveryLabel(p) : ""; if (dl) { var d = el("p", "s2-pn"); d.innerHTML = dl; c.appendChild(d); }
      var nota = window.noteHTML ? window.noteHTML(p) : ""; if (nota && !L.length) { var n = el("div", "s2-pn"); n.innerHTML = nota; c.appendChild(n); }
      var pie = el("div", "s2-pp"), ya = !!P.querySelector('[data-ped-remove="' + id + '"]'), ad = el("button", "s2-iok", ya ? "pAdded" : "pAdd"), a = el("a", "s2-at", "pTienda");
      ad.type = "button"; ad.disabled = ya; ad.setAttribute("data-ped-add", id); a.href = window.purl(p); a.target = "_blank"; a.rel = window.linkRel(p.store);
      pie.appendChild(ad); pie.appendChild(a); v.appendChild(x); v.appendChild(ph); v.appendChild(c); v.appendChild(pie);
      function fuera() { D.removeEventListener("keydown", tecla, true); bd.remove(); v.remove(); var r = origen && origen.isConnected ? origen : P.querySelector('[data-s2p="' + id + '"]'); if (r) r.focus({ preventScroll: true }); }
      function tecla(e) {
        if (e.key === "Escape") { e.stopPropagation(); e.preventDefault(); return fuera(); }
        if (e.key !== "Tab") return; var F = $$("button:not(:disabled),a[href]", v), k = F.indexOf(D.activeElement); e.preventDefault(); F[(k + (e.shiftKey ? F.length - 1 : 1)) % F.length].focus();
      }
      bd.addEventListener("click", fuera); x.addEventListener("click", fuera); D.addEventListener("keydown", tecla, true);
      // El propio botón de la lista añade el producto; aquí solo cambia el texto y se cierra.
      ad.addEventListener("click", function () { setTimeout(function () { ad.disabled = true; ad.setAttribute("data-s2", "pAdded"); ad.textContent = t("pAdded"); setTimeout(fuera, 650); }, 0); });
      D.body.appendChild(bd); D.body.appendChild(v); x.focus({ preventScroll: true });
    }
    P.addEventListener("click", function (e) { var i = e.target.closest("[data-s2p]"); if (i) abre(i.getAttribute("data-s2p"), i); });
    P.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.hasAttribute("data-s2p")) { e.preventDefault(); abre(e.target.getAttribute("data-s2p"), e.target); } });
    info($("#pedTitle"), [$("#pedSub")]);
    ["#pedResults", "#pedMine"].forEach(function (q) { var u = $(q); if (u) new MutationObserver(function () { prueba(marca); }).observe(u, { childList: true }); }); marca();
  }

  /* ---------- movimiento ---------- */
  /* Barra inferior: la burbuja sigue al dedo con un muelle, se estira con la velocidad y hace
     de lupa (dentro lleva una copia de los botones, ampliada). Al soltar, abre la pestaña de debajo. */
  function menu() {
    var nav = $("#ccBnav"); if (!nav || !window.PointerEvent) return;
    var bs = $$("button", nav), pil = el("span", "s2-pil"), len = el("span", "s2-lente"), copias = [];
    pil.setAttribute("aria-hidden", "true"); pil.appendChild(len); nav.insertBefore(pil, nav.firstChild); nav.classList.add("con-pil");
    function copia() { len.textContent = ""; copias = bs.map(function (b) { var c = el("span"); $$(":scope > .bnav-ic", b).forEach(function (x) { c.appendChild(x.cloneNode(true)); }); c.appendChild(D.createTextNode(b.textContent.trim())); len.appendChild(c); return c; }); }
    var M = null, x = 0, vx = 0, w = 0, g = 0, vg = 0, tx = 0, tg = 0, raf = 0, ant = 0, dedo = null, goma = 0, vgo = 0, tgo = 0, mudo = 0;
    function mide() { M = { W: nav.clientWidth, H: nav.clientHeight, b: bs.map(function (b) { return { l: b.offsetLeft, w: b.offsetWidth }; }) }; }
    function activo() { for (var k = 0; k < bs.length; k++) if (bs[k].classList.contains("on")) return k; return -1; }
    function cerca(c) { var m = 0, d = 1e9; M.b.forEach(function (b, k) { var q = Math.abs(b.l + b.w / 2 - c); if (q < d) { d = q; m = k; } }); return m; }
    function pinta() {
      var v = Math.min(Math.abs(vx) / 2600, .3), sx = (1 + .17 * g) * (1 + v), sy = (1 + .2 * g) * (1 - v * .55), z = 1 + .15 * g, c = x + w / 2, lupa = g > .02 || v > .02;
      pil.style.width = w + "px"; pil.style.transform = "translate3d(" + x + "px,0,0) scale(" + sx + "," + sy + ")"; pil.style.setProperty("--g", Math.max(0, Math.min(1, g)).toFixed(3));
      var h = pil.offsetHeight || M.H - 8, kx = z / sx, ky = z / sy;
      len.style.width = M.W + "px"; len.style.transform = "translate(" + (w / 2 - c * kx) + "px," + (h / 2 * (1 - ky)) + "px) scale(" + kx + "," + ky + ")";
      nav.classList.toggle("s2-lupa", lupa);
      var a = c - w * sx / 2, e = c + w * sx / 2, n = cerca(c);
      bs.forEach(function (b, k) {
        var q = M.b[k], i0 = a - q.l, i1 = e - q.l, m = lupa && i1 > 0 && i0 < q.w ? "linear-gradient(90deg,#000 " + (i0 + 3) + "px,transparent " + (i0 + 7) + "px,transparent " + (i1 - 7) + "px,#000 " + (i1 - 3) + "px)" : "";
        if (b._m !== m) { b._m = m; b.style.webkitMaskImage = m; b.style.maskImage = m; }
        var cl = k === n ? "s2-c on" : "s2-c"; if (copias[k] && copias[k].className !== cl) copias[k].className = cl;
      });
      nav.style.setProperty("--goma", goma.toFixed(2) + "px"); nav.style.setProperty("--crece", (1 + .018 * g).toFixed(4)); nav.style.setProperty("--luz", c + "px");
    }
    function paso(t) {
      var dt = Math.min((t - ant) / 1000, .034) || .016; ant = t;
      for (var k = 0; k < 4; k++) { // muelle en pasos pequeños: no se desboca si el móvil va justo
        var d = dt / 4, r = dedo ? 900 : 300, f = dedo ? 52 : 25;
        vx += ((tx - x) * r - vx * f) * d; x += vx * d; vg += ((tg - g) * 420 - vg * 27) * d; g += vg * d; vgo += ((tgo - goma) * 380 - vgo * 26) * d; goma += vgo * d;
      }
      if (!dedo && Math.abs(tx - x) < .2 && Math.abs(vx) < 4 && Math.abs(g - tg) < .004 && Math.abs(vg) < .05 && Math.abs(goma) < .1) { x = tx; g = tg; vx = vg = goma = vgo = 0; raf = 0; pinta(); return; }
      pinta(); raf = requestAnimationFrame(paso);
    }
    function anda() { if (!raf) { ant = performance.now(); raf = requestAnimationFrame(paso); } }
    function pos(ya) {
      if (!nav.clientWidth) return; mide(); var k = activo(); if (dedo) return;
      pil.style.opacity = k < 0 ? "0" : "1"; if (k < 0) return;
      var nuevo = !w; w = M.b[k].w; tx = M.b[k].l; tg = 0; tgo = 0;
      if (ya === true || nuevo || !activas()) { cancelAnimationFrame(raf); raf = 0; x = tx; g = vx = vg = goma = vgo = 0; pinta(); } else anda();
    }
    function local(e) { var r = nav.getBoundingClientRect(); return (e.clientX - r.left) / r.width * nav.offsetWidth - nav.clientLeft; }
    function sigue(e) {
      var c = local(e), lo = M.b[0].l, hi = M.b[M.b.length - 1].l, t = c - w / 2;
      tx = Math.max(lo, Math.min(hi, t)); var f = t - tx; tgo = f ? (f > 0 ? 1 : -1) * Math.min(14, Math.sqrt(Math.abs(f)) * 1.6) : 0;
    }
    nav.addEventListener("pointerdown", function (e) {
      if (!activas() || dedo || (e.button && e.button !== 0) || !e.isPrimary) return;
      mide(); if (!w || pil.style.opacity === "0") { w = M.b[0].w; x = Math.max(0, local(e) - w / 2); pil.style.opacity = "1"; }
      dedo = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), m: false }; nav.classList.remove("s2-encoge");
      tg = 1; var k = cerca(local(e)); tx = M.b[k].l; anda();
    });
    window.addEventListener("pointermove", function (e) {
      if (!dedo || e.pointerId !== dedo.id) return;
      if (!dedo.m && Math.abs(e.clientX - dedo.x) > 6) dedo.m = true;
      if (dedo.m) sigue(e);
    }, { passive: true });
    function suelta(e) {
      if (!dedo || e.pointerId !== dedo.id) return;
      var d = dedo, k = cerca(tx + w / 2), fuera = e.type === "pointercancel" || e.clientY < nav.getBoundingClientRect().top - 90; dedo = null; tgo = 0; tg = 0;
      if (!fuera && (d.m || performance.now() - d.t > 400)) { mudo = performance.now() + 450; bs[k].click(); }
      // Un toque normal lo abre el propio clic del botón; aquí solo vuelve la burbuja a su sitio.
      setTimeout(pos, d.m || fuera ? 0 : 60);
    }
    window.addEventListener("pointerup", suelta); window.addEventListener("pointercancel", suelta);
    nav.addEventListener("click", function (e) { if (e.isTrusted && performance.now() < mudo) { e.stopPropagation(); e.preventDefault(); } }, true);
    nav.addEventListener("contextmenu", function (e) { if (dedo) e.preventDefault(); });
    // Como en el iPhone: al bajar leyendo se encoge un poco; al subir o tocarla, vuelve.
    var uy = window.pageYOffset, ac = 0;
    window.addEventListener("scroll", function () {
      var y = window.pageYOffset, d = y - uy; uy = y; ac = d > 0 === ac > 0 ? ac + d : d; if (!activas() || dedo) return;
      if (y < 60 || ac < -14) nav.classList.remove("s2-encoge"); else if (ac > 40) nav.classList.add("s2-encoge");
    }, { passive: true });
    copia(); var mo = new MutationObserver(function () { pos(); }); bs.forEach(function (b) { mo.observe(b, { attributes: true, attributeFilter: ["class"] }); }); // solo los botones: nunca lo que pinta esta función
    new MutationObserver(function () { setTimeout(function () { copia(); pos(true); }, 120); }).observe(R, { attributes: true, attributeFilter: ["lang", "data-anim", "style"] });
    window.addEventListener("resize", function () { pos(true); }); pos(true); setTimeout(function () { copia(); pos(true); }, 600);
  }
  function movimiento() {
    var visto = new WeakSet(), io = window.IntersectionObserver && new IntersectionObserver(function (es) {
      var k = 0; es.forEach(function (e) {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        if (e.boundingClientRect.bottom < 0) return;
        mueve(e.target, [{ opacity: 0, transform: "translateY(24px) scale(.985)" }, { opacity: 1, transform: "none" }], { duration: 560, delay: Math.min(k++, 5) * 55, easing: SUAVE, fill: "backwards" });
      });
    });
    function mira() {
      if (!io || !activas()) return; var p = $(".tabpanel:not([hidden])"); if (!p) return;
      $$(":scope > *:not(.sec-block), :scope > .sec-block > *, .cat-tile, .store-mini, #grid > .card, #stores .store-card, .rc-it, .coupon-card, .guide-art, .ship-card", p).forEach(function (e) { if (!visto.has(e)) { visto.add(e); io.observe(e); } });
    }
    mira(); var tm; $$(".tabpanel").forEach(function (p) {
      new MutationObserver(function () { if (p.hidden) return; mueve(p, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 380, easing: SUAVE }); clearTimeout(tm); tm = setTimeout(mira, 80); }).observe(p, { attributes: true, attributeFilter: ["hidden"] });
    });
    var PUL = "button, a.cta, a.ver, .cat-tile, .store-mini, .rc-ir, .coupon-go, .t2-web, .pb-btn";
    D.addEventListener("pointerdown", function (e) { var b = e.target.closest && e.target.closest(PUL); if (b && !b.closest("#ccBnav")) mueve(b, [{ scale: "1" }, { scale: ".95", offset: .35 }, { scale: "1.02", offset: .75 }, { scale: "1" }], { duration: 380, easing: "ease-out" }); }, { passive: true, capture: true });
    D.addEventListener("click", function (e) { var f = e.target.closest && e.target.closest(".fav"); if (f) mueve($("svg", f) || f, [{ scale: "1" }, { scale: "1.5" }, { scale: ".85" }, { scale: "1" }], { duration: 480, easing: "ease-out" }); }, true);
    $$(".cartnav-btn,.favnav-btn").forEach(function (b) { var ult = b.textContent; new MutationObserver(function () { if (b.textContent !== ult) { ult = b.textContent; mueve(b, [{ transform: "none" }, { transform: "translateY(-6px) scale(1.14)" }, { transform: "none" }], { duration: 460, easing: MUELLE }); } }).observe(b, { childList: true, characterData: true, subtree: true }); });
  }
  function todo() { [recargas, cabeceras, inicio, inicio2, guias, ofertas, envios, ventanas, cuenta, instala, pedido, menu, movimiento].forEach(prueba); }
  // Recargas lee importes y cambio cuando la web ya los ha recalculado.
  if (D.readyState === "complete") todo(); else window.addEventListener("load", todo);
})();
