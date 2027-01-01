#!/usr/bin/env python3
"""CubaCompara · Diseño universal sin estaciones (ene 2027).

Uso:  python3 -I aplicar_universal.py <carpeta_del_sitio>

Quita el diseño de las cuatro estaciones del año (invierno, primavera,
verano y otoño) y sus partículas, y deja un único diseño para todo el año
con la panorámica de Cuba de arte_base (Capitolio, Morro, bandera, coches
clásicos, casas coloniales) a todo el ancho de la portada: universal.webp
para móvil y universal-g.webp para pantallas anchas. Las fechas señaladas siguen
cambiando la portada como antes. No toca productos, precios ni enlaces.
Las recomendaciones de julio y agosto («Verano») no se tocan: solo el
aspecto. Es re-aplicable: si falta un punto de anclaje, no escribe nada.
"""
import os
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = "cc-universal-v1"

# (texto a buscar, veces que debe aparecer, texto nuevo)
CAMBIOS = [
    ('document.body.setAttribute("data-season", season);', 2, '/* cc-universal-v1: sin estaciones */'),
    ('else if (season === "invierno") fx = "snow";', 1, ''),
    ('else if (season === "otono") fx = "leaves";', 1, ''),
    ('else if (season === "primavera") fx = "petals";', 1, ''),
    ('else if (season === "verano") fx = "sun";', 1, ''),
    ('else if (m === 6 || m === 7) season = "verano";', 1, ''),
    ('if (SEASON) document.documentElement.setAttribute("data-season", SEASON);', 1,
     'if (SEASON && SEASON !== "verano") document.documentElement.setAttribute("data-season", SEASON);'),
]

CSS = """
<style id="cc-universal-v1">
/* ===== Diseño universal de Cuba, sin estaciones (ene 2027) =====
   Panorámica a todo el ancho de la portada; el texto va sobre el cielo. */
html body:not([data-fest]) .hero-decor { display: block; position: absolute; left: 0; right: 0; top: auto; bottom: 0; height: 27.25vw; z-index: 1; pointer-events: none; overflow: hidden;
  background: url(assets/fest/universal.webp) center bottom / 100% 100% no-repeat;
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 24%); mask-image: linear-gradient(to bottom, transparent 0, #000 24%); }
/* cielo propio del diseño (tapa la foto de fondo, que chocaba con la panorámica) */
html body:not([data-fest]) .hero::after { background: linear-gradient(180deg, #06193a 0%, #0e2a58 60%, #1a407a 100%); }
html body:not([data-fest]) .hero-decor > * { display: none !important; }
html body:not([data-fest]) .hero-in { position: relative; z-index: 3; }
@media (max-width: 899px) {
  html body:not([data-fest]) .hero-in { padding-bottom: calc(27.25vw - 14px); }
}
@media (min-width: 700px) {
  html body:not([data-fest]) .hero-decor { background-image: url(assets/fest/universal-g.webp); }
}
@media (min-width: 900px) {
  html body:not([data-fest]) .hero { min-height: clamp(306px, 25vw, 460px); }
  /* velo azul solo detrás del texto, para que se lea sin apagar el resto */
  html body:not([data-fest]) .hero-decor { background-image: radial-gradient(ellipse 66% 50% at 24% 33%, rgba(5,22,48,.97) 0%, rgba(5,22,48,.92) 42%, rgba(5,22,48,.58) 64%, rgba(5,22,48,0) 90%), url(assets/fest/universal-g.webp);
    background-size: 100% 100%, 100% 100%; background-position: center, center bottom; background-repeat: no-repeat;
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 10%); mask-image: linear-gradient(to bottom, transparent 0, #000 10%); }
}
</style>
"""


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_universal.py <carpeta_del_sitio>")
    sitio = sys.argv[1].rstrip("/")
    ruta = sitio + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return
    imgs = ["universal.webp", "universal-g.webp"]
    for i in imgs:
        if not os.path.isfile(os.path.join(AQUI, "arte_base", i)):
            fallo("falta arte_base/%s junto al script" % i)
    if h.count("</head>") != 1:
        fallo("no encuentro un único </head>")
    for pieza in ('class="hero-decor"', 'class="hero-in"'):
        if pieza not in h:
            fallo("la portada ya no tiene «%s»" % pieza)
    for viejo, veces, _ in CAMBIOS:
        if h.count(viejo) != veces:
            fallo("esperaba %d vez/veces «%s» y hay %d" % (veces, viejo[:60], h.count(viejo)))
    for viejo, _, nuevo in CAMBIOS:
        h = h.replace(viejo, nuevo)
    h = h.replace("</head>", CSS + "</head>")
    os.makedirs(sitio + "/assets/fest", exist_ok=True)
    for i in imgs:
        shutil.copyfile(os.path.join(AQUI, "arte_base", i), sitio + "/assets/fest/" + i)
    open(ruta, "w", encoding="utf-8").write(h)
    print("Diseño universal aplicado: estaciones fuera, ilustración única puesta.")


if __name__ == "__main__":
    main()
