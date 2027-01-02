/* CubaCompara · Efectos de las fechas señaladas (ene 2027).
   Solo se descarga los días de fiesta. No bloquea toques (pointer-events: none),
   no se ejecuta si el dispositivo pide reducir movimiento y, si algo falla, se apaga solo. */
(function () {
  "use strict";
  try {
    var B = document.body, F = B && B.getAttribute("data-fest");
    if (!F || window.CC_fx) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!Element.prototype.animate || !window.WeakMap) return;
    try { if (localStorage.getItem("cubacompara:anim") === "0") return; } catch (e) { }
    window.CC_fx = F;
    var BASE = (document.currentScript && document.currentScript.src || "assets/fest/x").replace(/[^\/]*$/, "");
    var SEL = ".btn-search, .card .cta, body[data-cc-ficha] a.cta, a.ver, .btn-compare, .btn-guide, .ped-card-btn, .ah-card-btn, .pb-btn";
    var T0 = Date.now(), GROW = 38000;

    /* ---------- dibujos ---------- */
    var HEART = "M8 14.5C2.5 10.5 0 7.6 0 4.5 0 2 2 0 4.4 0 5.9 0 7.2.8 8 2 8.8.8 10.1 0 11.6 0 14 0 16 2 16 4.5c0 3.1-2.5 6-8 10z";
    var SPARK = "M6 0l1.4 4.6L12 6 7.4 7.4 6 12 4.6 7.4 0 6l4.6-1.4z";
    function svg(vb, inner, w, h) {
      return '<svg viewBox="' + vb + '" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false">' + inner + "</svg>";
    }
    function flower(c, w) {
      return svg("0 0 16 20", '<path d="M8 20V11" stroke="#2c9455" stroke-width="1.6"/><g fill="' + c + '"><circle cx="8" cy="3.6" r="3"/><circle cx="12.2" cy="6.6" r="3"/><circle cx="10.6" cy="11.4" r="3"/><circle cx="5.4" cy="11.4" r="3"/><circle cx="3.8" cy="6.6" r="3"/></g><circle cx="8" cy="7.8" r="2.3" fill="#ffd34d"/>', w, w * 1.25);
    }
    function egg(c, w) {
      return svg("0 0 12 15", '<path d="M6 0C9.5 0 12 5.5 12 9.2 12 12.6 9.4 15 6 15S0 12.6 0 9.2C0 5.500 2.5 0 6 0z" fill="' + c + '"/><path d="M.8 8.4l2-2 2.1 2 2.1-2 2.1 2 2-1.8" stroke="#fff" stroke-width="1.2" fill="none"/>', w, w * 1.25);
    }
    function heart(c, w) { return svg("0 0 16 15", '<path d="' + HEART + '" fill="' + c + '"/>', w, w * 0.94); }
    function spark(c, w) { return svg("0 0 12 12", '<path d="' + SPARK + '" fill="' + c + '"/>', w, w); }
    var ART = {
      snow: '<svg viewBox="0 0 100 14" preserveAspectRatio="none" width="100%" height="100%" aria-hidden="true" focusable="false"><path d="M0 9C0 6 3 4.500 7 5 10 2 18 1.500 22 4.200 27 1 38 .5 43 3.800 50 1.500 60 2 64 4.800 70 2 80 1.500 85 4.300 90 3 97 3.500 100 8V9.500Q96 13.500 92 10.500T84 10T76 12.500T68 9.500T60 11T52 13T44 10T36 11.500T28 9.500T20 12.500T12 10T4 11.500Q1 12 0 9z" fill="#fff" stroke="#a9c4ea" stroke-width=".7" vector-effect="non-scaling-stroke"/></svg>',
      crown: svg("0 0 20 14", '<path d="M1.500 13L.5 3l5 4 4.500-6.500L14.500 7l5-4-1 10z" fill="#f3c33c" stroke="#b8860b" stroke-width=".8" stroke-linejoin="round"/><circle cx="10" cy="9.500" r="1.500" fill="#d6336c"/><circle cx="5.500" cy="10" r="1" fill="#2f6fb2"/><circle cx="14.500" cy="10" r="1" fill="#2c9455"/>', 25, 17.5),
      bow: svg("0 0 22 12", '<path d="M0 1l9 4v2l-9 4zM22 1l-9 4v2l9 4z" fill="#2f6fb2" stroke="#144a85" stroke-width=".6" stroke-linejoin="round"/><rect x="8.500" y="3.500" width="5" height="5" rx="1.200" fill="#144a85"/>', 27, 14.8),
      web: svg("0 0 16 16", '<g fill="none" stroke="#fff" stroke-opacity=".95" stroke-width="1" stroke-linecap="round"><path d="M.5.5L15.500 2.500M.5.5L12.500 9M.5.5L9 12.500M.5.5L2.500 15.500"/><path d="M6.500 1.300Q6 6 1.300 6.500M11.500 2Q10.500 10.500 2 11.500"/></g>', 12.5, 12.5),
      pumpkin: svg("0 0 16 14", '<path d="M8 3.400V.8" stroke="#3f7d2a" stroke-width="1.800" stroke-linecap="round"/><ellipse cx="8" cy="8.500" rx="7.500" ry="5.500" fill="#f28a1c"/><ellipse cx="8" cy="8.500" rx="3.400" ry="5.500" fill="#f9a23c"/><path d="M4.600 6.800l1.500 1.900h-3zM11.400 6.800l1.500 1.900h-3z" fill="#3a1d05"/><path d="M4.500 10.600q3.500 2.200 7 0" stroke="#3a1d05" stroke-width="1.100" fill="none" stroke-linecap="round"/>', 21, 18.4),
      bat: svg("0 0 20 10", '<path d="M10 3c1-2 2-2 2.400-.4C15 1 18 2 20 5c-2-1-3-.6-4 1-1-1.600-2.400-1.600-3.200 0-.8 1.400-1.400 2.400-2.800 4-1.400-1.600-2-2.600-2.800-4-.8-1.600-2.200-1.600-3.200 0C3 4.400 2 4 0 5 2 2 5 1 7.600 2.600 8 1 9 1 10 3z" fill="#7b4bd1"/>', 18, 9),
      butterfly: '<svg viewBox="0 0 30 24" width="30" height="24" aria-hidden="true" focusable="false"><g class="ccfx-wing"><path d="M15 12C10 2 2 0 1 6c-1 5 4 8 14 6z" fill="#ff7eb6"/><path d="M15 12c-8 1-12 5-9 9 3 3 8-1 9-9z" fill="#ffb3d1"/></g><g class="ccfx-wing" transform="translate(30 0) scale(-1 1)"><path d="M15 12C10 2 2 0 1 6c-1 5 4 8 14 6z" fill="#ff7eb6"/><path d="M15 12c-8 1-12 5-9 9 3 3 8-1 9-9z" fill="#ffb3d1"/></g><ellipse cx="15" cy="12" rx="1.300" ry="6" fill="#5a2a4a"/></svg>',
      plane: svg("0 0 34 22", '<path d="M0 10L34 0 20 22l-5-8z" fill="#fff" stroke="#9db7d8" stroke-width=".8" stroke-linejoin="round"/><path d="M15 14L34 0 18 12z" fill="#cfe0f5"/>', 34, 22),
      balloon: svg("0 0 26 44", '<path d="M13 24q-3 8 1 18" stroke="#fff" stroke-opacity=".7" stroke-width="1" fill="none"/><path transform="translate(0 1) scale(1.625)" d="' + HEART + '" fill="#e6395f"/><ellipse cx="7.500" cy="7" rx="2.600" ry="1.600" fill="#fff" opacity=".55" transform="rotate(-30 7.500 7)"/>', 26, 44)
    };
    var PAL = {
      navidad: ["#ffffff", "#eaf3ff", "#dbe9fb"],
      anonuevo: ["#ffd34d", "#ffffff", "#ff6b6b", "#7fd1ff"],
      reyes: ["#ffd34d", "#ffe9a3", "#e9b949"],
      sanvalentin: ["#e75480", "#d6336c", "#ff8fab"],
      padre: ["#2f6fb2", "#144a85", "#ffd34d", "#dceefb"],
      pascua: ["#c9a7eb", "#ffd86b", "#9ee3c1", "#ff9ec4"],
      madre: ["#f2668b", "#ff9ec4", "#ffffff", "#ef4f7d"],
      halloween: ["#7b4bd1", "#f28a1c"],
      blackfriday: ["#d4af37", "#f5f5f5", "#b8860b"]
    };
    var pal = PAL[F] || PAL.navidad;
    function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
    function rnd(a, b) { return a + Math.random() * (b - a); }

    /* ---------- estilos ---------- */
    var css = ".ccfx-layer{position:absolute;top:0;left:0;width:100%;height:0;pointer-events:none;z-index:90}" +
      ".ccfx-layer *,.ccfx-zone,.ccfx-zone *{pointer-events:none}" +
      ".ccfx-cap{position:absolute;inset:0;pointer-events:none}.ccfx-cap *{pointer-events:none}" +
      ".ccfx-t{position:absolute;line-height:0;transform-origin:50% 100%;transition:transform 1.3s linear,opacity .3s}" +
      ".ccfx-t svg{display:block}" +
      ".ccfx-snow{left:5px;right:5px;filter:drop-shadow(0 1px 1.5px rgba(20,50,100,.45))}" +
      ".ccfx-in{position:absolute;top:1px;left:1px;line-height:0}" +
      ".ccfx-shine{position:absolute;inset:0;overflow:hidden}" +
      ".ccfx-shine i{position:absolute;top:0;bottom:0;left:-40%;width:34%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.34),rgba(255,255,255,0));animation:ccfxShine 5.5s ease-in-out infinite}" +
      "@keyframes ccfxShine{0%,62%{transform:translateX(0)}100%{transform:translateX(460%)}}" +
      ".ccfx-p{position:absolute;top:0;left:0;line-height:0;will-change:transform,opacity}" +
      ".ccfx-p svg{display:block}" +
      ".ccfx-zone{position:absolute;overflow:hidden;z-index:2}" +
      ".ccfx-a{position:absolute;left:0;top:0;line-height:0;will-change:transform}" +
      ".ccfx-a img{display:block;height:100%;width:auto}" +
      ".ccfx-hop{animation:ccfxHop .56s cubic-bezier(.3,0,.5,1) infinite}" +
      "@keyframes ccfxHop{0%,100%{transform:translateY(0) scale(1.04,.94)}45%{transform:translateY(-32%) scale(.97,1.04) rotate(-5deg)}}" +
      ".ccfx-bob{animation:ccfxBob 2.6s ease-in-out infinite}" +
      "@keyframes ccfxBob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-9%) rotate(4deg)}}" +
      ".ccfx-wing{transform-box:view-box;transform-origin:15px 12px;animation:ccfxFlap .24s ease-in-out infinite alternate}" +
      "g.ccfx-wing+g.ccfx-wing{animation-name:ccfxFlap2}" +
      "@keyframes ccfxFlap{to{transform:scaleX(.25)}}" +
      "@keyframes ccfxFlap2{from{transform:translate(30px,0) scale(-1,1)}to{transform:translate(30px,0) scale(-.25,1)}}" +
      ".ccfx-tw{animation:ccfxTw 1.8s ease-in-out infinite}" +
      "@keyframes ccfxTw{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1)}}";
    var st = document.createElement("style");
    st.id = "ccfx-css";
    st.textContent = css;
    document.head.appendChild(st);

    var layer = document.createElement("div");
    layer.className = "ccfx-layer";
    layer.setAttribute("aria-hidden", "true");
    // En la ficha el menú inferior va en una capa más baja que en la portada: los adornos pasan por debajo.
    if (B.hasAttribute("data-cc-ficha")) layer.style.zIndex = "40";
    B.appendChild(layer);

    /* ---------- adornos que crecen sobre los botones ---------- */
    // Cada adorno: [html, ancho, alto, lado ("l" | "r"), separación al borde, umbral de crecimiento]
    var TOPS = {
      navidad: "snow",
      madre: [[flower("#f2668b", 18), 18, 22.5, "r", 8, 0], [flower("#ffffff", 14), 14, 17.5, "r", 29, .3], [flower("#ff9ec4", 15), 15, 18.75, "l", 10, .55]],
      sanvalentin: [[heart("#e75480", 18), 18, 16.9, "r", 8, 0], [heart("#ff8fab", 12), 12, 11.3, "r", 28, .4]],
      padre: [[ART.bow, 27, 14.8, "r", 9, 0]],
      pascua: [[egg("#c9a7eb", 14), 14, 17.5, "r", 8, 0], [egg("#ffd86b", 12), 12, 15, "r", 24, .35], [egg("#9ee3c1", 12), 12, 15, "l", 10, .6]],
      halloween: [[ART.pumpkin, 21, 18.4, "r", 8, 0]],
      anonuevo: [[spark("#ffd34d", 16), 16, 16, "r", 7, 0], [spark("#ffffff", 10), 10, 10, "r", 25, .3]]
    };

    var caps = new WeakMap(), resets = new WeakMap(), live = [], passId = 0;

    function makeCap(el) {
      var c = document.createElement("div"), top = TOPS[F], items = [];
      c.className = "ccfx-cap";
      if (top === "snow") {
        var s = document.createElement("div");
        s.className = "ccfx-t ccfx-snow";
        s.innerHTML = ART.snow;
        c.appendChild(s);
        items.push({ el: s, snow: true, th: 0 });
      } else if (top) {
        top.forEach(function (t) {
          var d = document.createElement("div");
          d.className = "ccfx-t";
          d.innerHTML = t[0];
          d.style.width = t[1] + "px";
          d.style.height = t[2] + "px";
          d.style[t[3] === "l" ? "left" : "right"] = t[4] + "px";
          c.appendChild(d);
          items.push({ el: d, h: t[2], th: t[5] });
        });
      }
      if (F === "halloween") {
        var w = document.createElement("div");
        w.className = "ccfx-in";
        w.innerHTML = ART.web;
        c.appendChild(w);
      }
      if (F === "blackfriday") {
        var sh = document.createElement("div");
        sh.className = "ccfx-shine";
        sh.innerHTML = "<i></i>";
        sh.firstChild.style.animationDelay = (-Math.random() * 5).toFixed(2) + "s";
        try { sh.style.borderRadius = getComputedStyle(el).borderRadius; } catch (e) { }
        c.appendChild(sh);
      }
      c._items = items;
      c._el = el;
      // Va dentro del propio botón: se mueve con él, sin retraso.
      c.setAttribute("aria-hidden", "true");
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.appendChild(c);
      return c;
    }

    // Hueco libre que hay justo encima del botón (texto, campos o imágenes), para no pisar nada.
    function gapAbove(el, r) {
      var c = el.parentElement, top = -1e9, n, k, q, count = 0;
      if (!c) return 12;
      if (c.children.length < 2 && c.parentElement) c = c.parentElement;
      top = Math.max(top, c.getBoundingClientRect().top);
      function see(rc) {
        if (rc.width < 1 || rc.height < 1) return;
        if (rc.right <= r.left + 1 || rc.left >= r.right - 1) return;
        if (rc.top >= r.top - 0.5) return;
        if (rc.bottom > top) top = rc.bottom;
      }
      var w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, null);
      while ((n = w.nextNode()) && count < 260) {
        count++;
        if (!n.nodeValue || !n.nodeValue.trim() || el.contains(n)) continue;
        var pe = n.parentElement, ppe = pe && pe.parentElement;
        // texto solo para lectores de pantalla (caja de 1 px): no ocupa sitio a la vista
        if (!pe || (pe.offsetWidth <= 1 && pe.offsetHeight <= 1) || (ppe && ppe !== c && ppe.offsetWidth <= 1 && ppe.offsetHeight <= 1)) continue;
        var rg = document.createRange();
        rg.selectNodeContents(n);
        q = rg.getClientRects();
        for (k = 0; k < q.length; k++) see(q[k]);
      }
      var solid = c.querySelectorAll("input, select, textarea, img, button, a, svg");
      for (k = 0; k < solid.length && k < 80; k++) {
        if (solid[k] === el || el.contains(solid[k]) || solid[k].contains(el)) continue;
        see(solid[k].getBoundingClientRect());
      }
      return r.top - top;
    }

    function pass() {
      if (document.hidden) return;
      passId++;
      var els = document.querySelectorAll(SEL), vh = window.innerHeight, now = Date.now();
      var sx = window.pageXOffset, sy = window.pageYOffset, n = 0;
      for (var i = 0; i < els.length && n < 44; i++) {
        var el = els[i], r = el.getBoundingClientRect();
        if (el.closest(".cc-car")) continue;
        if (r.width < 64 || r.height < 26 || r.bottom < -vh * 0.5 || r.top > vh * 1.6) continue;
        var c = caps.get(el);
        if (!c) { c = makeCap(el); caps.set(el, c); live.push(c); }
        c._pass = passId;
        n++;
        if (c.parentNode !== el) el.appendChild(c);
        var key = Math.round(r.width) + ":" + Math.round(r.left) + ":" + Math.round(r.top + sy);
        if (c._key !== key || (passId + i) % 7 === 0) { c._key = key; c._gap = gapAbove(el, r); }
        var P = Math.max(0, Math.min(9, c._gap - 2));
        var g = Math.min(1, (now - (resets.get(el) || T0)) / GROW);
        for (var k = 0; k < c._items.length; k++) {
          var it = c._items[k], s;
          if (it.snow) {
            it.el.style.height = (P + 7) + "px";
            it.el.style.bottom = "calc(100% - 7px)";
            it.el.style.opacity = P < 3 ? "0" : "1";
            it.el.style.transform = "scaleY(" + (0.3 + 0.7 * g).toFixed(3) + ")";
          } else {
            // Asoma como mucho P píxeles por arriba; el resto se apoya dentro del botón.
            it.el.style.bottom = "calc(100% - " + Math.max(2, it.h - P).toFixed(1) + "px)";
            it.el.style.opacity = (P < 4 || it.h - P > 12.5) ? "0" : "1";
            s = Math.max(0, Math.min(1, (g * 3.2 + 0.25 - it.th * 3.2)));
            it.el.style.transform = "scale(" + s.toFixed(3) + ")";
          }
        }
      }
      for (var j = live.length - 1; j >= 0; j--) {
        if (live[j]._pass !== passId) {
          caps.delete(live[j]._el);
          if (live[j].parentNode) live[j].parentNode.removeChild(live[j]);
          live.splice(j, 1);
        }
      }
    }
    var tPass = 0;
    function soon(ms) { clearTimeout(tPass); tPass = setTimeout(pass, ms || 60); }
    setInterval(pass, 1200);
    window.addEventListener("resize", function () { soon(120); zoneFit(); });
    window.addEventListener("hashchange", function () { soon(80); });
    document.addEventListener("click", function () { soon(70); setTimeout(pass, 450); }, true);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) soon(50); });
    try {
      var grid = document.getElementById("grid");
      if (grid && window.MutationObserver) new MutationObserver(function () { soon(90); }).observe(grid, { childList: true });
    } catch (e) { }

    /* ---------- lo que salta al tocar un botón ---------- */
    function piece() {
      if (F === "sanvalentin") return heart(pick(pal), rnd(8, 13));
      if (F === "reyes" || F === "anonuevo") return spark(pick(pal), rnd(7, 12));
      if (F === "halloween") return ART.bat;
      var s = rnd(4, 8), c = pick(pal);
      if (F === "navidad") return '<svg width="' + s + '" height="' + s + '" aria-hidden="true"><circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + s / 2 + '" fill="' + c + '" stroke="#b9cfee" stroke-width=".5"/></svg>';
      if (F === "madre") return '<svg width="9" height="12" viewBox="0 0 9 12" aria-hidden="true"><path d="M4.500 0C8 3 9 7 4.500 12 0 7 1 3 4.500 0z" fill="' + c + '"/></svg>';
      return '<svg width="' + s + '" height="' + s * 0.6 + '" aria-hidden="true"><rect width="' + s + '" height="' + s * 0.6 + '" rx="1" fill="' + c + '"/></svg>';
    }
    var flying = 0;
    function burst(x, y, w, host, n) {
      if (flying > 40) return;
      var up = F !== "navidad", vw = document.documentElement.clientWidth;
      for (var i = 0; i < (n || 9); i++) {
        (function () {
          var p = document.createElement("div"), x0 = x + rnd(6, Math.max(8, w - 6));
          p.className = "ccfx-p";
          p.innerHTML = piece();
          (host || layer).appendChild(p);
          flying++;
          var dx = rnd(-26, 26), dy = up ? rnd(-46, -18) : rnd(20, 44);
          if (!host) { if (x0 + dx > vw - 14) dx = vw - 14 - x0; if (x0 + dx < 4) dx = 4 - x0; }
          var a = p.animate([
            { transform: "translate(" + x0 + "px," + y + "px) rotate(0deg) scale(.6)", opacity: 0 },
            { transform: "translate(" + (x0 + dx * 0.5) + "px," + (y + dy * (up ? 0.75 : 0.4)) + "px) rotate(" + rnd(-60, 60) + "deg) scale(1)", opacity: 1, offset: 0.35 },
            { transform: "translate(" + (x0 + dx) + "px," + (y + dy + (up ? 12 : 0)) + "px) rotate(" + rnd(-160, 160) + "deg) scale(.85)", opacity: 0 }
          ], { duration: rnd(620, 880), easing: "ease-out" });
          a.onfinish = a.oncancel = function () { flying--; if (p.parentNode) p.parentNode.removeChild(p); };
        })();
      }
    }
    var lastShake = new WeakMap();
    function shake(el) {
      var c = caps.get(el), now = Date.now();
      if (!c || now - (lastShake.get(el) || 0) < 1400) return;
      lastShake.set(el, now);
      var r = el.getBoundingClientRect();
      burst(r.left + window.pageXOffset, r.top + window.pageYOffset - 2, r.width);
      if (TOPS[F]) {
        c._items.forEach(function (it) {
          it.el.animate([{ transform: it.el.style.transform, opacity: 1 }, { transform: it.el.style.transform + " translateY(10px)", opacity: 0 }], { duration: 320, easing: "ease-in" });
        });
        resets.set(el, now + 250);
        soon(300);
      }
    }
    document.addEventListener("pointerdown", function (e) {
      try {
        var el = e.target && e.target.closest && e.target.closest(SEL);
        if (el) shake(el);
        actorTap(e.clientX, e.clientY);
      } catch (err) { }
    }, { capture: true, passive: true });
    document.addEventListener("pointerover", function (e) {
      try {
        if (e.pointerType !== "mouse") return;
        var el = e.target && e.target.closest && e.target.closest(SEL);
        if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) shake(el);
      } catch (err) { }
    }, { capture: true, passive: true });

    /* ---------- personaje de la portada ---------- */
    var hero = document.getElementById("heroBanner"), zone = null, Z = { w: 0, h: 0 }, actor = null, alive = true;
    var KIND = { pascua: "bunny", halloween: "ghost", madre: "butterfly", padre: "plane", reyes: "comet", anonuevo: "fireworks", sanvalentin: "balloon" }[F];

    // La zona del personaje es solo la parte de la portada donde no hay texto.
    function zoneFit() {
      if (!zone || !hero) return;
      var hr = hero.getBoundingClientRect(), inn = hero.querySelector(".hero-in");
      var x = 0, y = 0, w = hr.width, h = hr.height, ok = true;
      if (window.innerWidth < 900) {
        var pb = inn ? parseFloat(getComputedStyle(inn).paddingBottom) || 0 : 0;
        if (pb < 60) ok = false;
        y = hr.height - pb + 4; h = pb - 4;
      } else {
        var right = 0, nodes = hero.querySelectorAll("h1, .lead, .hero-in p");
        for (var i = 0; i < nodes.length; i++) {
          var rg = document.createRange();
          rg.selectNodeContents(nodes[i]);
          var rs = rg.getClientRects();
          for (var k = 0; k < rs.length; k++) right = Math.max(right, rs[k].right);
        }
        x = Math.max(right - hr.left + 28, hr.width * 0.5); w = hr.width - x;
        if (w < 200) ok = false;
      }
      Z.w = w; Z.h = h; Z.ok = ok;
      zone.style.cssText = "left:" + x.toFixed(0) + "px;top:" + y.toFixed(0) + "px;width:" + w.toFixed(0) + "px;height:" + h.toFixed(0) + "px;display:" + (ok ? "block" : "none");
    }
    function sprite(html, h, cls) {
      var o = document.createElement("div"), inn = document.createElement("div");
      o.className = "ccfx-a";
      inn.className = cls || "";
      inn.style.height = h + "px";
      inn.innerHTML = html;
      o.appendChild(inn);
      o.style.opacity = "0";
      zone.appendChild(o);
      return { o: o, i: inn, h: h };
    }
    function wait(ms, fn) { setTimeout(function () { if (alive) { try { fn(); } catch (e) { } } }, ms); }
    function idle() { return document.hidden || !Z.ok; }

    var run = {
      // Cruza la franja a saltos, de un lado a otro, llevando su huevo.
      bunny: function () {
        var small = Z.h < 120, h = small ? Math.min(58, Z.h * 0.64) : 66, w = h * 1.02;
        var a = sprite('<img src="' + BASE + 'conejo.webp" alt="" width="170" height="168">', h, "ccfx-hop");
        a.w = w; actor = a;
        var dir = 1;
        (function cross() {
          if (idle()) return wait(2500, cross);
          var y = Z.h - h - 3, from = dir > 0 ? -w - 6 : Z.w + 6, to = dir > 0 ? Z.w + 6 : -w - 6;
          a.i.style.transform = "";
          a.o.style.opacity = "1";
          a.o.firstChild.style.scale = dir > 0 ? "1 1" : "-1 1";
          a.y = y;
          a.anim = a.o.animate([{ transform: "translate(" + from + "px," + y + "px)" }, { transform: "translate(" + to + "px," + y + "px)" }], { duration: Math.abs(to - from) / 62 * 1000, easing: "linear", fill: "forwards" });
          a.anim.onfinish = function () { dir = -dir; wait(rnd(3500, 6500), cross); };
        })();
        a.tap = function () {
          a.i.animate([{ transform: "translateY(0)" }, { transform: "translateY(-70%) rotate(-14deg)" }, { transform: "translateY(0)" }], { duration: 620, easing: "ease-out" });
          var r = a.o.getBoundingClientRect(), zr = zone.getBoundingClientRect(), e = document.createElement("div");
          e.className = "ccfx-a";
          e.innerHTML = egg(pick(pal), 13);
          e.style.transform = "translate(" + (r.left - zr.left + r.width / 2 - 6) + "px," + (Z.h - 18) + "px)";
          zone.appendChild(e);
          e.animate([{ opacity: 0, scale: ".3" }, { opacity: 1, scale: "1", offset: 0.08 }, { opacity: 1, scale: "1", offset: 0.85 }, { opacity: 0, scale: "1" }], { duration: 6500 }).onfinish = function () { if (e.parentNode) e.parentNode.removeChild(e); };
        };
      },
      // Flota despacio por la zona libre; si lo tocas, se asusta y reaparece en otro sitio.
      ghost: function () { wander('<img src="' + BASE + 'fantasma.webp" alt="" width="147" height="168">', Z.h < 120 ? Math.min(54, Z.h * 0.6) : 70, 0.875, "ccfx-bob", 9000, 0.9, "poof"); },
      butterfly: function () { wander(ART.butterfly, 24, 1.25, "", 3600, 1, "dart"); },
      balloon: function () {
        var h = Z.h < 120 ? 40 : 52, w = h * 0.59;
        var a = sprite(ART.balloon.replace('width="26" height="44"', 'width="' + w + '" height="' + h + '"'), h, "");
        a.w = w; actor = a;
        (function rise() {
          if (idle()) return wait(2500, rise);
          var x = rnd(8, Math.max(10, Z.w - w - 8)), sway = rnd(-18, 18);
          a.o.style.opacity = "1"; a.popped = false;
          a.anim = a.o.animate([{ transform: "translate(" + x + "px," + (Z.h + 4) + "px)" }, { transform: "translate(" + (x + sway) + "px," + (Z.h * 0.45) + "px)" }, { transform: "translate(" + x + "px," + (-h - 6) + "px)" }], { duration: Math.max(5200, Z.h * 36), easing: "linear", fill: "forwards" });
          a.anim.onfinish = function () { wait(rnd(2200, 4200), rise); };
        })();
        a.tap = function () {
          if (a.popped) return;
          a.popped = true;
          var r = a.o.getBoundingClientRect(), zr = zone.getBoundingClientRect();
          burst(r.left - zr.left - 6, r.top - zr.top + 14, 30, zone, 7);
          a.o.style.opacity = "0";
          a.anim.finish();
        };
      },
      plane: function () {
        var a = sprite(ART.plane, 22, "");
        a.w = 34; actor = a;
        (function fly() {
          if (idle()) return wait(2500, fly);
          var y0 = rnd(4, Math.max(6, Z.h - 40)), y1 = Math.min(Z.h - 26, y0 + rnd(6, 20));
          a.o.style.opacity = "1";
          a.anim = a.o.animate([{ transform: "translate(-40px," + y1 + "px) rotate(-8deg)" }, { transform: "translate(" + Z.w * 0.5 + "px," + y0 + "px) rotate(-3deg)" }, { transform: "translate(" + (Z.w + 40) + "px," + y1 + "px) rotate(6deg)" }], { duration: Math.max(4200, Z.w * 11), easing: "linear", fill: "forwards" });
          a.anim.onfinish = function () { wait(rnd(3000, 6000), fly); };
        })();
        a.tap = function () { a.i.animate([{ transform: "rotate(0)" }, { transform: "rotate(-360deg)" }], { duration: 700, easing: "ease-in-out" }); };
      },
      // Reyes: destellos pequeños y una estrella fugaz, solo por el cielo (la estrella guía va en la imagen).
      comet: function () {
        [[0.06, 8, 9], [0.17, 20, 7]].forEach(function (q, k) {
          var g = document.createElement("div");
          g.className = "ccfx-a ccfx-tw";
          g.innerHTML = spark("#ffe9a3", q[2]);
          g.style.left = (Z.w * q[0]).toFixed(0) + "px";
          g.style.top = q[1] + "px";
          g.style.animationDelay = (k * 0.8) + "s";
          zone.appendChild(g);
        });
        if (Z.h < 200) return; // en móvil no hay cielo libre sobre los Reyes
        (function shoot() {
          if (idle()) return wait(2500, shoot);
          var c = document.createElement("div"), len = Z.h < 120 ? 46 : 70;
          c.className = "ccfx-a";
          c.style.cssText = "width:" + len + "px;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,233,163,0),#ffe9a3 70%,#fff)";
          zone.appendChild(c);
          var x0 = rnd(0, Z.w * 0.35), y0 = rnd(2, Z.h * 0.06), d = Math.min(Z.w * 0.4, Z.h * 0.5);
          c.animate([{ transform: "translate(" + x0 + "px," + y0 + "px) rotate(18deg)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: "translate(" + (x0 + d) + "px," + (y0 + d * 0.32) + "px) rotate(18deg)", opacity: 0 }], { duration: 950, easing: "ease-in" }).onfinish = function () { if (c.parentNode) c.parentNode.removeChild(c); wait(rnd(4500, 8000), shoot); };
        })();
      },
      // Fuegos artificiales pequeños en la zona libre; al tocar ahí, estalla uno donde tocas.
      fireworks: function () {
        function boom(x, y) {
          var c = pick(pal), n = 11, R = Z.h < 120 ? 20 : 34;
          for (var i = 0; i < n; i++) {
            (function (i) {
              var d = document.createElement("div"), ang = i / n * 6.283, s = 3;
              d.className = "ccfx-a";
              d.style.cssText = "width:" + s + "px;height:" + s + "px;border-radius:50%;background:" + c;
              zone.appendChild(d);
              d.animate([{ transform: "translate(" + x + "px," + y + "px)", opacity: 1 }, { transform: "translate(" + (x + Math.cos(ang) * R) + "px," + (y + Math.sin(ang) * R) + "px)", opacity: 1, offset: 0.6 }, { transform: "translate(" + (x + Math.cos(ang) * R * 1.15) + "px," + (y + Math.sin(ang) * R * 1.15 + 5) + "px)", opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = function () { if (d.parentNode) d.parentNode.removeChild(d); };
            })(i);
          }
        }
        (function loop() {
          if (!idle()) boom(rnd(24, Math.max(26, Z.w - 24)), rnd(Z.h * 0.18, Z.h * 0.55));
          wait(rnd(1700, 3200), loop);
        })();
        actor = { zoneTap: boom };
      }
    };

    // Movimiento libre por la zona (fantasma, mariposa).
    function wander(html, h, ratio, cls, legMs, op, react) {
      var a = sprite(html, h, cls), w = h * ratio;
      a.w = w; actor = a;
      var x = rnd(0, Math.max(1, Z.w - w)), y = rnd(0, Math.max(1, Z.h - h));
      a.o.style.transform = "translate(" + x + "px," + y + "px)";
      a.o.animate([{ opacity: 0 }, { opacity: op }], { duration: 900, fill: "forwards" });
      function leg(fast) {
        if (idle()) return wait(2500, leg);
        var nx = rnd(0, Math.max(1, Z.w - w)), ny = rnd(0, Math.max(1, Z.h - h));
        a.o.firstChild.style.scale = nx < x ? "-1 1" : "1 1";
        a.anim = a.o.animate([{ transform: "translate(" + x + "px," + y + "px)" }, { transform: "translate(" + nx + "px," + ny + "px)" }], { duration: fast ? 700 : legMs * rnd(0.8, 1.25), easing: "ease-in-out", fill: "forwards" });
        x = nx; y = ny;
        a.anim.onfinish = function () { a.o.style.transform = "translate(" + x + "px," + y + "px)"; wait(rnd(300, 1400), leg); };
      }
      leg();
      a.tap = function () {
        if (a.busy) return;
        if (react === "dart") { try { a.anim.cancel(); } catch (e) { } return leg(true); }
        a.busy = true;
        a.i.animate([{ scale: "1", opacity: 1 }, { scale: "1.35", opacity: 1, offset: 0.35 }, { scale: ".2", opacity: 0 }], { duration: 520, easing: "ease-in", fill: "forwards" });
        wait(2600, function () { a.i.animate([{ scale: ".6", opacity: 0 }, { scale: "1", opacity: 1 }], { duration: 700, fill: "forwards" }); a.busy = false; });
      };
    }

    function actorTap(cx, cy) {
      if (!actor || !zone || !Z.ok) return;
      if (actor.zoneTap) {
        var zr = zone.getBoundingClientRect();
        if (cx >= zr.left && cx <= zr.right && cy >= zr.top && cy <= zr.bottom) actor.zoneTap(cx - zr.left, cy - zr.top);
        return;
      }
      if (!actor.o || !actor.tap) return;
      var r = actor.o.getBoundingClientRect(), m = 12;
      if (cx >= r.left - m && cx <= r.right + m && cy >= r.top - m && cy <= r.bottom + m) actor.tap();
    }

    if (hero && KIND && run[KIND]) {
      zone = document.createElement("div");
      zone.className = "ccfx-zone";
      zone.setAttribute("aria-hidden", "true");
      hero.appendChild(zone);
      zoneFit();
      wait(1400, function () { zoneFit(); run[KIND](); });
    }
    pass();
    soon(800);
  } catch (err) { /* un adorno nunca debe romper la web */ }
})();
