#!/usr/bin/env python3
"""CubaCompara · Decoraciones v2 (ene 2027).

Uso:  python3 -I aplicar_decoraciones.py <carpeta_del_sitio>

Mantiene los dibujos de cada festividad y solo cambia dónde se ven, para
que adornen sin tapar el texto de la portada:

  - Móvil y tableta: los dibujos pasan a una franja propia debajo del título y el
    subtítulo, en miniatura, en vez de quedar detrás del texto.
  - Escritorio: los dibujos se ven abajo y a la derecha; los que
    flotaban sobre la columna del texto dejan de verse.
  - El botón «Buscar» usa el mismo color en todas las fechas.

Solo añade una hoja de estilos que actúa con body[data-fest]: fuera de
fechas la portada queda exactamente igual. Es re-aplicable.
"""
import sys

MARCA = "cc-decor-v2"
# Festividades cuya escena de dibujos va dentro de .hero-decor.
ESCENA = ["reyes", "sanvalentin", "padre", "pascua", "madre", "halloween"]


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def sel(fiestas, resto):
    return ",\n".join('html body[data-fest="%s"] %s' % (f, resto) for f in fiestas)


def css():
    todas = ESCENA + ["navidad"]
    mascara_abajo = "linear-gradient(180deg, transparent 56%, #000 68%)"
    mascara_dcha = "linear-gradient(90deg, transparent 54%, #000 62%)"
    return """
<style id="cc-decor-v2">
/* ===== Decoraciones v2 (ene 2027): mismos dibujos, sin tapar el texto ===== */
/* Botón «Buscar»: un solo color en todas las fechas. */
html body[data-fest] .search-card .btn-search { background: #e02b20; color: #fff; border: 0; box-shadow: none; }
html body[data-fest] .search-card .btn-search:hover { background: #c01f16; }
:root[data-theme="dark"] body[data-fest] .search-card .btn-search { background: #ff4638; }
:root[data-theme="dark"] body[data-fest] .search-card .btn-search:hover { background: #e02b20; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) body[data-fest] .search-card .btn-search { background: #ff4638; }
  :root:not([data-theme="light"]) body[data-fest] .search-card .btn-search:hover { background: #e02b20; }
}

/* Móvil y tableta: franja propia para los dibujos, debajo del texto. */
@media (max-width: 899px) {
%s { padding-bottom: 92px; }
%s { inset: auto 0 0 0; height: 184px; zoom: .5; }
  /* La luna de Halloween baja a la franja. */
  html body[data-fest="halloween"] .hero::before { top: auto; bottom: 22px; right: 24%%; width: 46px; height: 46px; }
  html body[data-fest="navidad"] .hero-in { padding-bottom: 64px; }
}

/* Escritorio: dibujos abajo y a la derecha, fuera de la columna del texto. */
@media (min-width: 900px) {
%s { -webkit-mask-image: %s, %s; mask-image: %s, %s; -webkit-mask-composite: source-over; mask-composite: add; }
}
</style>
""" % (sel(ESCENA, ".hero-in"), sel(ESCENA, ".hero-decor"),
       sel(todas, ".hero-decor"), mascara_dcha, mascara_abajo, mascara_dcha, mascara_abajo)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_decoraciones.py <carpeta_del_sitio>")
    ruta = sys.argv[1].rstrip("/") + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return
    if h.count("</head>") != 1:
        fallo("no encuentro un único </head>")
    for pieza in ('class="hero-decor"', 'class="hero-in"', 'class="btn-search"', 'data-fest'):
        if pieza not in h:
            fallo("la portada ya no tiene «%s»" % pieza)
    h = h.replace("</head>", css() + "</head>")
    open(ruta, "w", encoding="utf-8").write(h)
    print("Decoraciones v2 aplicadas en " + ruta)


if __name__ == "__main__":
    main()
