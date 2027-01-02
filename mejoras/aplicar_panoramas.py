#!/usr/bin/env python3
"""CubaCompara · Portadas panorámicas de las fiestas (ene 2027).

Uso:  python3 -I aplicar_panoramas.py <carpeta_del_sitio>

Para las fiestas de PANORAMAS, cambia la ilustración pequeña de la esquina
por una panorámica a todo el ancho, como el diseño normal de Cuba:
arte_ancho/<fiesta>-m.webp para móvil y <fiesta>-g.webp para pantallas
anchas. Solo se descarga los días de esa fiesta. Va después de
aplicar_arte.py. No toca productos, precios ni enlaces. Es re-aplicable.
"""
import os
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = "cc-panoramas-v1"
# fiesta: (cielo arriba, cielo abajo, color del velo "r,g,b")
PANORAMAS = {"reyes": ("#0d1428", "#1d2a46", "10,16,34")}

REGLAS = """
/* %(f)s */
%(s)s .hero::after { background: linear-gradient(180deg, %(c1)s 0%%, %(c2)s 100%%); }
%(s)s .hero-in { position: relative; z-index: 3; }
%(s)s .hero-decor { inset: auto 0 0 0; height: 27.25vw; zoom: 1;
  background: url(assets/fest/%(f)s-g.webp) center bottom / 100%% 100%% no-repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 20%%); mask-image: linear-gradient(to bottom, transparent 0, #000 20%%); }
@media (max-width: 899px) {
  %(s)s .hero-in { padding-bottom: calc(27.25vw - 14px); }
}
@media (max-width: 699px) {
  %(s)s .hero-in { padding-bottom: calc(45vw - 22px); }
  %(s)s .hero-decor { height: 45vw; background-image: url(assets/fest/%(f)s-m.webp);
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 9%%); mask-image: linear-gradient(to bottom, transparent 0, #000 9%%); }
}
@media (min-width: 900px) {
  %(s)s .hero { min-height: clamp(306px, 25vw, 460px); }
  %(s)s .hero-decor { background: radial-gradient(ellipse 60%% 50%% at 24%% 33%%, rgba(%(v)s,.9) 0%%, rgba(%(v)s,.8) 42%%, rgba(%(v)s,.45) 64%%, rgba(%(v)s,0) 90%%), url(assets/fest/%(f)s-g.webp) center bottom / 100%% 100%% no-repeat; }
}
"""


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_panoramas.py <carpeta_del_sitio>")
    sitio = sys.argv[1].rstrip("/")
    ruta = sitio + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return
    if "cc-arte-v1" not in h:
        fallo("primero hay que aplicar aplicar_arte.py")
    if h.count("</head>") != 1:
        fallo("no encuentro un único </head>")
    archivos = ["%s-%s.webp" % (f, t) for f in PANORAMAS for t in "mg"]
    for a in archivos:
        if not os.path.isfile(os.path.join(AQUI, "arte_ancho", a)):
            fallo("falta arte_ancho/%s junto al script" % a)
    css = "".join(REGLAS % {"f": f, "s": 'html body[data-fest="%s"]' % f, "c1": c1, "c2": c2, "v": v}
                  for f, (c1, c2, v) in PANORAMAS.items())
    for a in archivos:
        shutil.copyfile(os.path.join(AQUI, "arte_ancho", a), "%s/assets/fest/%s" % (sitio, a))
    open(ruta, "w", encoding="utf-8").write(h.replace("</head>", '\n<style id="cc-panoramas-v1">' + css + "</style>\n</head>"))
    print("Portadas panorámicas aplicadas: " + ", ".join(PANORAMAS))


if __name__ == "__main__":
    main()
