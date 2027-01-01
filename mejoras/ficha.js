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

  function listo() { frescura(); moneda(); favoritos(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", listo); else listo();
})();
