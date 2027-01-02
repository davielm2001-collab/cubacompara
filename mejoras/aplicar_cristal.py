#!/usr/bin/env python3
"""CubaCompara · Iconos propios y acabado de cristal (ene 2027).

Uso:  python3 -I aplicar_cristal.py <carpeta_del_sitio>

Copia cristal/cristal.css y cristal/simbolos.woff2 a assets/ y los enlaza al
final del <head> de la portada. Solo es estilo: iconos nuevos, flechas y
estrellas dibujadas (en iPhone «↗» salía como emoji) y barras, menú y
ventanas translúcidos. tiendas.js deja la sección Tiendas compacta, con los
mismos datos plegados en «Detalles». No cambia los productos, los precios ni los enlaces.
Va el último. Es re-aplicable.
"""
import hashlib
import os
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = "cc-cristal-v1"
GANCHOS = (
    ('var shown = (state.recentOnly || state.sort === "unit-asc"', "if (window.CC_agrupa) list = window.CC_agrupa(list);\n        "),
    ("var shown = all.slice(0, 80);", "if (window.CC_ordena) all = window.CC_ordena(all, q);\n      "),
    ("list = list.slice(0, 12);", "if (window.CC_ordena) list = window.CC_ordena(list, q);\n        "),
)
ARCHIVOS = ("cristal.css", "simbolos.woff2", "tiendas.js", "sistema.js", "buscador.js")


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_cristal.py <carpeta_del_sitio>")
    sitio = sys.argv[1].rstrip("/")
    ruta = sitio + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    for a in ARCHIVOS:
        if not os.path.isfile(os.path.join(AQUI, "cristal", a)):
            fallo("falta cristal/%s junto al script" % a)
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return
    if h.count("</head>") != 1:
        fallo("no encuentro un único </head>")
    if h.count("</body>") != 1:
        fallo("no encuentro un único </body>")
    v = hashlib.sha256(b"".join(open(os.path.join(AQUI, "cristal", a), "rb").read() for a in ARCHIVOS)).hexdigest()[:8]
    for a in ARCHIVOS:
        shutil.copyfile(os.path.join(AQUI, "cristal", a), sitio + "/assets/" + a)
    previo = '<script>try{var a=localStorage.getItem("cubacompara:anim");document.documentElement.setAttribute("data-anim",a==="0"||(a!=="1"&&matchMedia("(prefers-reduced-motion: reduce)").matches)?"0":"1")}catch(e){}addEventListener("beforeinstallprompt",function(){window.CC_inst=1});</script>\n'
    enlace = previo + '<link rel="stylesheet" id="cc-cristal-v1" href="assets/cristal.css?v=%s">\n' % v
    guion = '<script defer src="assets/tiendas.js?v=%s"></script><script defer src="assets/sistema.js?v=%s"></script><script defer src="assets/buscador.js?v=%s"></script>\n' % (v, v, v)
    # El mismo producto de varios vendedores se junta justo antes de pintar. Si cambia el código, se avisa y se sigue.
    for ancla, nuevo in GANCHOS:
        if h.count(ancla) == 1:
            h = h.replace(ancla, nuevo + ancla)
        else:
            print("::warning::No encuentro dónde juntar repetidos: %s" % ancla[:40])
    open(ruta, "w", encoding="utf-8").write(h.replace("</head>", enlace + "</head>").replace("</body>", guion + "</body>"))
    print("Iconos y cristal aplicados.")


if __name__ == "__main__":
    main()
