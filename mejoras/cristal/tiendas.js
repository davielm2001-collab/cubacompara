/* CubaCompara · Tiendas compactas (ene 2027).
   No crea ni cambia datos: recoloca los que la web ya pinta. Lo principal queda
   a la vista y el resto se abre con «Detalles». Si algo falla, se ve la versión de siempre. */
(function () {
  "use strict";
  try {
    var box = document.getElementById("stores");
    if (!box || !window.MutationObserver) return;
    var T = {
      ver: ["Ver productos", "See products"], det: ["Detalles", "Details"], web: ["Web oficial", "Official site"],
      pro: ["productos", "products"], uno: ["producto", "product"], des: ["desde", "from"], bus: ["Buscar tienda", "Find a store"], tod: ["Todas", "All"],
      con: ["Con productos", "With products"], env: ["Envíos y recargas", "Shipping and top-ups"], nada: ["Ninguna tienda con ese nombre.", "No store with that name."],
      sob: ["Sobre este directorio", "About this directory"]
    };
    function en() { return document.documentElement.lang === "en" ? 1 : 0; }
    function t(k) { return T[k][en()]; }
    function el(tag, cls, key) { var e = document.createElement(tag); if (cls) e.className = cls; if (key) { e.setAttribute("data-t2", key); e.textContent = t(key); } return e; }
    var COL = [["#4aa8ff", "#0f62c4"], ["#a07bf5", "#6a41d8"], ["#4fd08a", "#15935a"], ["#ffb13d", "#f2741f"], ["#ff7fb0", "#d93a7c"], ["#45d0e0", "#1292b4"], ["#ff7a6b", "#d92a1f"], ["#6f8cff", "#3a50d9"]];
    var abiertas = {}, filtro = "tod", texto = "", n = 0;
    function plano(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

    // Logos: siempre desde la web oficial de cada tienda, nunca copiados ni redibujados.
    // ICONO: icono oficial visto en su web (2 ene 2027). LOGO: logotipo ancho, solo si no hay icono.
    var ICONO = {
      "Cubakilos": "https://cubakilos.com/tienda/wp-content/uploads/2024/10/cropped-favicon-cubakilos-1-270x270.png",
      "Alawao": "https://alawao.com/wp-content/uploads/2023/08/cropped-logo-fav-alw-270x270.jpeg",
      "MercoCaribe": "https://www.mercocaribe.com/wp-content/uploads/2026/05/Logo-Icon-300x300.webp",
      "Opamercado": "https://opamercado.com/wp-content/uploads/2024/05/icono-opamercado.svg",
      "Enjoy4Cubans": "https://www.enjoy4cubans.com/assets/icons/mobile_logo.svg",
      "Katapulk": "https://www.katapulk.com/assets/header/logo_katapulk_movil.svg"
    };
    var LOGO = { "Cuballama": "https://www.cuballama.com/svg/logotipo-color.svg", "aCuba": "https://acuba.com/svg/logotipo-color.svg" };
    var WEB = {}, SIRVE = {};
    function logo(caja, nombre) {
      if (!caja || !WEB[nombre] || SIRVE[nombre] === "") return;
      var o = "", lista;
      try { var u = new URL(WEB[nombre]); o = u.protocol === "https:" ? u.origin : ""; } catch (e) { }
      lista = SIRVE[nombre] ? [SIRVE[nombre]] : [ICONO[nombre], o && o + "/apple-touch-icon.png", o && o + "/favicon.ico", LOGO[nombre]].filter(Boolean);
      caja._logo = [nombre, lista];
      if (ojo) ojo.observe(caja); else busca(caja);
    }
    // Se carga aparte y solo entra en la tarjeta cuando ya es válido.
    function busca(caja) {
      var nombre = caja._logo[0], lista = caja._logo[1], i = 0;
      (function sig() {
        if (i >= lista.length) { SIRVE[nombre] = ""; return; }
        var im = new Image();
        im.referrerPolicy = "no-referrer"; im.decoding = "async"; im.alt = ""; im.className = "t2-logo";
        im.onerror = sig;
        im.onload = function () {
          if (im.naturalWidth && im.naturalWidth < 32 && !/\.svg/.test(im.src)) return sig();
          im.onload = im.onerror = null; SIRVE[nombre] = im.src;
          caja.appendChild(im); caja.classList.add("con-logo");
        };
        im.src = lista[i++];
      })();
    }
    var ojo = window.IntersectionObserver ? new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { ojo.unobserve(e.target); busca(e.target); } });
    }, { rootMargin: "300px" }) : null;
    window.CC_logo = function (caja, nombre, web) { if (!WEB[nombre]) WEB[nombre] = web; logo(caja, nombre); };
    function mini() {
      Array.prototype.forEach.call(document.querySelectorAll(".store-mini[data-store-link] .si"), function (si) {
        if (si._logo) return;
        logo(si, si.parentNode.getAttribute("data-store-link"));
      });
    }

    function catalogo(nombre) {
      var sel = document.getElementById("storeSel");
      if (!sel) return false;
      sel.value = nombre;
      if (sel.value !== nombre) return false;
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      location.hash = "#catalogo";
      setTimeout(function () { window.scrollTo(0, 0); }, 60);
      return true;
    }

    function carta(c) {
      if (c.classList.contains("t2")) return;
      var h = c.querySelector("h3"), link = c.querySelector(":scope > a[href]");
      if (!h || !link) return;
      var nombre = h.textContent.trim(), metas = c.querySelectorAll(":scope > .meta"), tipo = metas[0], cheap = c.querySelector(":scope > .cheapest");
      var num = metas[1] && /^[\d.,\u00a0]+(?=\s)/.exec(metas[1].textContent), pre = cheap && cheap.textContent.split(" — ").pop().trim();
      var id = "t2d" + (++n), k = 0, i;
      for (i = 0; i < nombre.length; i++) k = (k * 31 + nombre.charCodeAt(i)) % 9973;
      var ini = nombre.replace(/[^\p{L}\p{N} ]/gu, "").split(/\s+/).map(function (w) { return w[0]; }).join("").slice(0, 2).toUpperCase();
      if (/^\p{Ll}?\p{Lu}/u.test(nombre) && ini.length < 2) ini = nombre.slice(0, 2).toUpperCase();
      WEB[nombre] = link.href;
      var cab = el("div", "t2-cab"), av = el("span", "t2-av"), tit = el("div", "t2-tit"), cuerpo = el("div", "t2-mas"), pie = el("div", "t2-pie");
      av.textContent = ini; av.setAttribute("aria-hidden", "true");
      av.style.background = "linear-gradient(165deg," + COL[k % COL.length][0] + "," + COL[k % COL.length][1] + ")";
      // todo lo que no sea cabecera, avisos o enlace pasa al desplegable, sin perder nada
      var resto = Array.prototype.slice.call(c.children).filter(function (x) { return x !== h && x !== tipo && x !== link && !/caution-flag|aviso|aff-note/.test(x.className); });
      var flags = Array.prototype.slice.call(c.querySelectorAll(":scope > .caution-flag"));
      tit.appendChild(h); if (tipo) tit.appendChild(tipo);
      cab.appendChild(av); cab.appendChild(tit);
      logo(av, nombre);
      c.insertBefore(cab, c.firstChild);
      flags.forEach(function (f) { tit.appendChild(f); });
      if (num) {
        var d = el("div", "t2-dato"), b = document.createElement("b");
        b.textContent = num[0]; d.appendChild(b); d.appendChild(el("span", "", num[0] === "1" ? "uno" : "pro"));
        if (pre) { var p = document.createElement("b"); p.textContent = pre; d.appendChild(el("span", "t2-sep", "des")); d.appendChild(p); }
        cab.insertAdjacentElement("afterend", d);
      }
      cuerpo.id = id; cuerpo.hidden = !abiertas[nombre];
      resto.forEach(function (x) { cuerpo.appendChild(x); });
      if (num) {
        var v = el("button", "t2-ver", "ver"); v.type = "button";
        v.addEventListener("click", function () { if (!catalogo(nombre)) link.click(); });
        pie.appendChild(v);
      }
      link.classList.add("t2-web"); link.textContent = ""; link.appendChild(el("span", "", "web")); link.appendChild(document.createTextNode("↗"));
      pie.appendChild(link);
      var m = el("button", "t2-det"); m.type = "button"; m.setAttribute("aria-controls", id); m.setAttribute("data-t2a", nombre);
      function marca(a) { m.setAttribute("aria-expanded", a ? "true" : "false"); m.setAttribute("aria-label", t("det") + ": " + nombre); }
      marca(!!abiertas[nombre]);
      m.addEventListener("click", function () { var a = cuerpo.hidden; cuerpo.hidden = !a; abiertas[nombre] = a; marca(a); });
      cab.appendChild(m);
      c.appendChild(pie); c.appendChild(cuerpo);
      c.setAttribute("data-t2n", plano(nombre));
      c.classList.add("t2");
    }

    var barra, vacio, inp;
    function aplicaFiltro() {
      var q = plano(texto), vis = 0;
      Array.prototype.forEach.call(box.querySelectorAll(".dir-group-title"), function (tt, g) {
        var lista = tt.nextElementSibling, gv = 0, ok = filtro === "tod" || (filtro === "con") === (g === 0);
        if (!lista) return;
        Array.prototype.forEach.call(lista.children, function (c) { var s = ok && (!q || (c.getAttribute("data-t2n") || "").indexOf(q) !== -1); c.hidden = !s; if (s) gv++; });
        tt.hidden = lista.hidden = !gv; vis += gv;
      });
      if (vacio) vacio.hidden = vis > 0;
    }
    function controles() {
      if (barra) return;
      barra = el("div", "t2-barra");
      var lab = el("label", "t2-bus"); inp = document.createElement("input");
      inp.type = "search"; inp.autocomplete = "off"; inp.placeholder = t("bus"); inp.setAttribute("aria-label", t("bus"));
      inp.addEventListener("input", function () { texto = inp.value.trim(); aplicaFiltro(); });
      lab.appendChild(inp); barra.appendChild(lab);
      var seg = el("div", "t2-seg"); seg.setAttribute("role", "group");
      ["tod", "con", "env"].forEach(function (k) {
        var b = el("button", "", k); b.type = "button"; b.setAttribute("aria-pressed", k === filtro ? "true" : "false");
        b.addEventListener("click", function () { filtro = k; Array.prototype.forEach.call(seg.children, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); }); aplicaFiltro(); });
        seg.appendChild(b);
      });
      barra.appendChild(seg);
      box.parentNode.insertBefore(barra, box);
      vacio = el("p", "t2-vacio", "nada"); vacio.hidden = true; box.parentNode.insertBefore(vacio, box.nextSibling);
      // los párrafos largos de presentación, plegados
      var head = box.parentNode.querySelector(".sec-head");
      if (head) {
        var ps = Array.prototype.filter.call(head.children, function (x) { return x.tagName === "P" && !x.classList.contains("ship-entry-row"); });
        if (ps.length) {
          var d = el("details", "t2-sobre"); d.appendChild(el("summary", "", "sob"));
          head.insertBefore(d, ps[0]); ps.forEach(function (x) { d.appendChild(x); });
        }
      }
    }
    function todo() {
      try { controles(); Array.prototype.forEach.call(box.querySelectorAll(".store-card:not(.t2)"), carta); aplicaFiltro(); } catch (e) { }
    }
    new MutationObserver(function () { if (box.querySelector(".store-card:not(.t2)")) todo(); }).observe(box, { childList: true });
    new MutationObserver(function () {
      Array.prototype.forEach.call(document.querySelectorAll("#panel-tiendas [data-t2]"), function (x) { x.textContent = t(x.getAttribute("data-t2")); });
      Array.prototype.forEach.call(document.querySelectorAll("#panel-tiendas [data-t2a]"), function (x) { x.setAttribute("aria-label", t("det") + ": " + x.getAttribute("data-t2a")); });
      if (inp) { inp.placeholder = t("bus"); inp.setAttribute("aria-label", t("bus")); }
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    todo(); mini();
    var tira = document.querySelector(".store-mini"); tira = tira && tira.parentNode;
    if (tira) new MutationObserver(mini).observe(tira, { childList: true });
  } catch (e) { /* se queda la versión de siempre */ }
})();
