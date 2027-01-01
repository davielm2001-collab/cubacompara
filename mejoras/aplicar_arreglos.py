#!/usr/bin/env python3
"""CubaCompara · Arreglos pequeños (ene 2027).

Uso:  python3 -I aplicar_arreglos.py <carpeta_del_sitio>

1. «Pedir desde Cuba» y «Mi lista»: con la lista vacía, la web ya marca como
   ocultos el subtotal y los botones «Enviar por WhatsApp» y «Copiar enlace»,
   pero su estilo los dejaba a la vista y al pulsarlos no pasaba nada. Este
   arreglo hace que lo marcado como oculto no se vea.
Solo añade una regla de estilo. Es re-aplicable.
"""
import sys

MARCA = "cc-arreglos-v1"
CSS = """
<style id="cc-arreglos-v1">
/* Lo que la web marca como oculto en las listas, no se muestra (antes se veía con la lista vacía). */
.lst-actions[hidden], .lst-total[hidden] { display: none !important; }
</style>
"""


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_arreglos.py <carpeta_del_sitio>")
    ruta = sys.argv[1].rstrip("/") + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return
    if h.count("</head>") != 1:
        fallo("no encuentro un único </head>")
    if 'id="pedActions"' not in h:
        fallo("la página ya no tiene el bloque de acciones de «Pedir desde Cuba»")
    open(ruta, "w", encoding="utf-8").write(h.replace("</head>", CSS + "</head>"))
    print("Arreglos aplicados.")


if __name__ == "__main__":
    main()
