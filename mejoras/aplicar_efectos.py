#!/usr/bin/env python3
"""CubaCompara · Efectos de las fechas señaladas (ene 2027).

Uso:  python3 -I aplicar_efectos.py <carpeta_del_sitio>

Añade a la portada los efectos de cada fiesta: nieve que se acumula en los
botones (Navidad), telarañas, calabazas y un fantasma (Halloween), un conejo
que cruza con su huevo (Pascua), flores que crecen y una mariposa (Día de la
Madre), y uno propio para las demás fechas. Copia fx/fest-fx.js y sus dos
imágenes a assets/fest/ y añade al final de la página un cargador mínimo:
el archivo de efectos solo se descarga los días de fiesta. No toca
productos, precios ni enlaces. Es re-aplicable.
"""
import os
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = "cc-efectos-v1"
ARCHIVOS = ["fest-fx.js", "conejo.webp", "fantasma.webp"]
CARGADOR = (
    '<script id="cc-efectos-v1">(function(){try{var b=document.body;if(!b||!b.getAttribute("data-fest"))return;'
    'try{if(localStorage.getItem("cubacompara:anim")==="0")return}catch(e){}'
    'if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;'
    'var go=function(){setTimeout(function(){var s=document.createElement("script");s.src="assets/fest/fest-fx.js?v=4";'
    's.async=true;document.head.appendChild(s)},500)};'
    'if(document.readyState==="complete")go();else window.addEventListener("load",go)}catch(e){}})();</script>\n'
)


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_efectos.py <carpeta_del_sitio>")
    sitio = sys.argv[1].rstrip("/")
    ruta = sitio + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    for a in ARCHIVOS:
        if not os.path.isfile(os.path.join(AQUI, "fx", a)):
            fallo("falta fx/%s junto al script" % a)
    if MARCA not in h:
        if h.count("</body>") != 1:
            fallo("no encuentro un único </body>")
        for pieza in ('id="heroBanner"', 'data-fest', 'class="btn-search"'):
            if pieza not in h:
                fallo("la portada ya no tiene «%s»" % pieza)
        h = h.replace("</body>", CARGADOR + "</body>")
        open(ruta, "w", encoding="utf-8").write(h)
        print("Efectos añadidos.")
    else:
        print("El cargador ya estaba; actualizo solo los archivos de efectos.")
    os.makedirs(sitio + "/assets/fest", exist_ok=True)
    for a in ARCHIVOS:
        shutil.copyfile(os.path.join(AQUI, "fx", a), "%s/assets/fest/%s" % (sitio, a))


if __name__ == "__main__":
    main()
