/* CubaCompara · Ficha v2 (ene 2027).
   Todo ocurre en el dispositivo: lee las mismas preferencias locales que la
   portada («cubacompara:v1»: tema, moneda y favoritos). No envía nada. */
(function () {
  "use strict";
  var D = /*DATOS*/null/*FIN*/;
  var KEY = "cubacompara:v1";
  function leer() { try { var r = window.localStorage.getItem(KEY); var o = r ? JSON.parse(r) : null; return (o && typeof o === "object") ? o : null; } catch (e) { return null; } }
  function guardar(o) { try { window.localStorage.setItem(KEY, JSON.stringify(o)); return true; } catch (e) { return false; } }
  var prefs = leer();

  // Tema elegido en la portada (claro u oscuro); sin elección manda el sistema.
  if (prefs && (prefs.theme === "dark" || prefs.theme === "light")) document.documentElement.setAttribute("data-theme", prefs.theme);

  var ICONOS = {
    "Aseo": '<path d="M12 3.5c3 3.6 5 6.2 5 9a5 5 0 0 1-10 0c0-2.8 2-5.4 5-9z"/>',
    "Comida": '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 4c-1 1.5 1 2.5 0 4M13 4c-1 1.5 1 2.5 0 4"/>',
    "Combos": '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    "Hogar": '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'
  };
  function icono(cat, lado) {
    return '<svg width="' + lado + '" height="' + lado + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONOS[cat] || '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>') + "</svg>";
  }
  // Foto que no carga: icono de la categoría, sin texto encima.
  window.ccNoFoto = function (img) {
    var d = document.createElement("div");
    d.className = "noph";
    d.setAttribute("role", "img");
    d.setAttribute("aria-label", "Foto oficial por confirmar");
    d.innerHTML = icono(document.body ? document.body.getAttribute("data-cat") : "", img.closest && img.closest(".th") ? 24 : 56);
    img.replaceWith(d);
  };

  function dec(cur) { return (cur === "JPY" || cur === "CLP" || cur === "COP" || cur === "HUF" || cur === "ISK" || cur === "CUP") ? 0 : 2; }
  function fmt(v, cur) { var n = dec(cur); return new Intl.NumberFormat("es-ES", { style: "currency", currency: cur, minimumFractionDigits: n, maximumFractionDigits: n }).format(v); }
  function fmtOrig(v, cur) { return new Intl.NumberFormat("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(v) + " " + (D.symbols[cur] || "") + " " + cur; }
  function conv(v, de, a) { return v / D.rates[de] * D.rates[a]; }

  function frescura() {
    var els = document.querySelectorAll("[data-seen]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], s = el.getAttribute("data-seen"), t = s.split("-");
      if (t.length !== 3) continue;
      var d = new Date(+t[0], +t[1] - 1, +t[2]), n = new Date();
      var dias = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - d) / 86400000);
      if (isNaN(dias)) continue;
      if (dias < 0) dias = 0;
      var cuando = dias === 0 ? "hoy" : dias === 1 ? "ayer" : "hace " + dias + " días";
      var txt = el.querySelector("span");
      if (txt) txt.textContent = "Precio visto " + cuando + ", " + el.getAttribute("data-seen-txt");
      el.className = "fr " + (dias <= 1 ? "ok" : dias <= 7 ? "mid" : "old");
    }
  }

  // Con una moneda elegida en la portada, la ficha enseña el precio en esa
  // moneda y deja debajo el precio original de la tienda, igual que el catálogo.
  function moneda() {
    var a = prefs && prefs.cur;
    if (!D || !a || !D.rates[a]) return;
    var els = document.querySelectorAll("[data-price]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], de = el.getAttribute("data-cur"), v = parseFloat(el.getAttribute("data-price"));
      if (!de || !D.rates[de] || !(v > 0) || de === a) continue;
      el.textContent = fmt(conv(v, de, a), a);
      var w = el.getAttribute("data-was-el") ? document.getElementById(el.getAttribute("data-was-el")) : null;
      var wv = w ? parseFloat(w.getAttribute("data-was")) : 0;
      if (w && wv > 0) w.textContent = fmt(conv(wv, de, a), a);
      var sub = el.getAttribute("data-sub-el") ? document.getElementById(el.getAttribute("data-sub-el")) : null;
      if (sub) {
        sub.textContent = fmtOrig(v, de) + " en la tienda" + (sub.getAttribute("data-largo") ? (wv > 0 ? " · antes " + fmtOrig(wv, de) : "") + " · tipo de referencia del " + D.ratesDate : "");
        sub.hidden = false;
      }
    }
  }

  function favoritos() {
    var b = document.querySelector(".fav[data-fav]");
    if (!b) return;
    var id = b.getAttribute("data-fav");
    function esta() { var p = leer(); return !!(p && Array.isArray(p.favs) && p.favs.indexOf(id) !== -1); }
    function pinta() { var on = esta(); b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", on ? "Quitar de favoritos" : "Guardar en favoritos"); }
    b.addEventListener("click", function () {
      var p = leer() || {};
      if (!Array.isArray(p.favs)) p.favs = [];
      var k = p.favs.indexOf(id);
      if (k === -1) p.favs.push(id); else p.favs.splice(k, 1);
      if (guardar(p)) pinta();
    });
    pinta();
  }

  // Fiesta de hoy, con el MISMO calendario que la portada (país elegido en
  // «Compras desde» o, si no hay, el de la zona horaria). Si un día cambian
  // las fechas de la portada, hay que cambiarlas también aquí.
  function festHoy() {
    var pais = "", tz = "";
    if (prefs && typeof prefs.origin === "string" && prefs.origin) pais = prefs.origin;
    else {
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { }
      if (tz === "Europe/Madrid" || tz === "Atlantic/Canary" || tz === "Africa/Ceuta") pais = "España";
      else if (["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles", "America/Anchorage", "America/Phoenix", "America/Detroit", "America/Boise", "America/Juneau", "America/Sitka", "America/Nome", "America/Adak", "America/Metlakatla", "Pacific/Honolulu", "America/Indiana/Indianapolis", "America/Kentucky/Louisville", "America/North_Dakota/Center", "America/North_Dakota/New_Salem", "America/North_Dakota/Beulah"].indexOf(tz) !== -1) pais = "Estados Unidos";
    }
    var now = new Date(), y = now.getFullYear(), m = now.getMonth() + 1, d = now.getDate(), hoy = new Date(y, m - 1, d);
    function entre(a, b) { return hoy >= a && hoy <= b; }
    function domingo(mes, n) { var d1 = new Date(y, mes, 1); return new Date(y, mes, 1 + ((7 - d1.getDay()) % 7) + 7 * (n - 1)); }
    var madre, padreIni, padreFin;
    if (pais === "Estados Unidos") { padreFin = domingo(5, 3); madre = domingo(4, 2); padreIni = new Date(y, 5, padreFin.getDate() - 6); }
    else { madre = domingo(4, 1); padreIni = new Date(y, 2, 17); padreFin = new Date(y, 2, 19); }
    var nov1 = new Date(y, 10, 1), bf = new Date(y, 10, 1 + ((4 - nov1.getDay() + 7) % 7) + 22), bfA = new Date(bf), bfB = new Date(bf);
    bfA.setDate(bf.getDate() - 3); bfB.setDate(bf.getDate() + 3);
    var mdA = new Date(madre); mdA.setDate(madre.getDate() - 6);
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, dd = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, mm = Math.floor((a + 11 * h + 22 * l) / 451),
      es = new Date(y, Math.floor((h + l - 7 * mm + 114) / 31) - 1, ((h + l - 7 * mm + 114) % 31) + 1), esA = new Date(es);
    esA.setDate(es.getDate() - 7);
    if (entre(bfA, bfB)) return "blackfriday";
    if ((m === 12 && d === 31) || (m === 1 && d === 1)) return "anonuevo";
    if (m === 1 && d >= 2 && d <= 6) return "reyes";
    if ((m === 11 && d >= 15) || m === 12 || (m === 1 && d <= 6)) return "navidad";
    if (m === 10 && d >= 24) return "halloween";
    if (m === 2 && d >= 8 && d <= 14) return "sanvalentin";
    if (entre(padreIni, padreFin)) return "padre";
    if (entre(esA, es)) return "pascua";
    if (entre(mdA, madre)) return "madre";
    return "";
  }
  window.ccFestHoy = festHoy;
  // Adornos de la fiesta sobre los botones de la ficha: solo los días de
  // fiesta y nunca si el dispositivo pide reducir movimiento.
  function efectos() {
    try {
      var fest = festHoy();
      if (!fest || !document.body) return;
      try { if (localStorage.getItem("cubacompara:anim") === "0") return; } catch (e) { }
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      document.body.setAttribute("data-fest", fest);
      var go = function () { setTimeout(function () { var s = document.createElement("script"); s.src = "/assets/fest/fest-fx.js?v=4"; s.async = true; document.head.appendChild(s); }, 500); };
      if (document.readyState === "complete") go(); else window.addEventListener("load", go);
    } catch (e) { /* un adorno nunca debe romper la ficha */ }
  }

  function listo() { frescura(); moneda(); favoritos(); efectos(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", listo); else listo();
})();
