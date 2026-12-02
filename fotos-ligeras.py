#!/usr/bin/env python3
"""Arreglo «fotos ligeras» para CubaCompara.
Lo ejecuta solo .github/workflows/deploy.yml en cada publicación, sobre el index.html ya descomprimido.
Si ya está aplicado, o si el código de las fotos ha cambiado, no toca nada."""
import sys
ruta = sys.argv[1] if len(sys.argv) > 1 else "index.html"
t = open(ruta, encoding="utf8", newline="").read()
if "bndPhoto" in t: sys.exit("Ya estaba aplicado: no he tocado nada.")
NL = "\r\n" if "\r\n" in t else "\n"
INI = "      function bndSetAll(p, src) {"
FIN = "      function bndScan(root) {"
if t.count(INI) != 1 or t.count(FIN) != 1 or t.index(INI) > t.index(FIN): sys.exit("ERROR: el código de las fotos ha cambiado. No he tocado nada.")
NUEVO = '''      function bndSetAll(p, src) {
        document.querySelectorAll('img[data-bnd="' + p + '"]').forEach(function (im) { im.src = src; });
      }
      // Fotos ligeras: cada foto se pide cuando está cerca de verse y solo
      // se descarga SU trozo del paquete (petición Range), no el paquete
      // entero. Si el servidor no admite trozos, se usa el paquete completo.
      var bndWait = {};
      function bndPhoto(p) {
        if (bndWait[p]) return bndWait[p];
        var e = BND[p], fin = e[1] + e[2];
        bndWait[p] = fetch(BND_FILES[e[0]], { headers: { Range: "bytes=" + e[1] + "-" + (fin - 1) } }).then(function (r) {
          if (r.status !== 206) throw new Error("sin trozos");
          return r.arrayBuffer();
        }).then(function (b) {
          if (b.byteLength !== e[2]) throw new Error("trozo incompleto");
          return b;
        }).catch(function () {
          return bndLoad(e[0]).then(function (b) { return b.slice(e[1], fin); });
        }).then(function (b) {
          bndUrl[p] = URL.createObjectURL(new Blob([b], { type: bndMime(p) }));
          return bndUrl[p];
        });
        // Si falla (sin conexión), se podrá volver a intentar más tarde.
        bndWait[p].catch(function () { delete bndWait[p]; delete bndBuf[e[0]]; });
        return bndWait[p];
      }
      function bndShow(img) {
        var p = img.getAttribute("data-bnd");
        if (!p || !BND[p]) return;
        if (bndUrl[p]) { img.src = bndUrl[p]; return; }
        bndPhoto(p).then(function (u) { bndSetAll(p, u); }).catch(function () { img.removeAttribute("data-bnd-ok"); });
      }
      var bndEye = window.IntersectionObserver ? new IntersectionObserver(function (es) {
        es.forEach(function (x) { if (x.isIntersecting) { bndEye.unobserve(x.target); bndShow(x.target); } });
      }, { rootMargin: "500px 0px" }) : null;
      function bndResolve(img) {
        var p = img.getAttribute("data-bnd");
        if (!p || img.getAttribute("data-bnd-ok") || !BND[p]) return;
        img.setAttribute("data-bnd-ok", "1");
        if (bndUrl[p] || !bndEye) bndShow(img); else bndEye.observe(img);
      }
'''.replace("\n", NL)
open(ruta, "w", encoding="utf8", newline="").write(t[:t.index(INI)] + NUEVO + t[t.index(FIN):])
print("Arreglo aplicado en", ruta)
