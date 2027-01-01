#!/usr/bin/env python3
"""CubaCompara · Ilustraciones festivas nuevas (ene 2027).

Uso:  python3 -I aplicar_arte.py <carpeta_del_sitio>

Para cada ilustración que haya en la carpeta «arte» junto a este script
(por ejemplo arte/sanvalentin.webp), la copia a assets/fest/ y la muestra
en la portada en lugar de los dibujos antiguos de esa fecha: abajo a la
derecha en escritorio y en una franja bajo el texto en móvil y tableta.
Cada imagen solo se descarga los días de su festividad. Necesita que antes
se haya aplicado aplicar_decoraciones.py. Es re-aplicable.
"""
import os
import shutil
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MARCA = "cc-arte-v1"
# Black Friday no entra: su cartel de neón y su cuenta atrás viven dentro de la
# misma capa de dibujos, y ya no tapaba el texto.
FIESTAS = ["navidad", "anonuevo", "reyes", "sanvalentin", "padre", "pascua", "madre", "halloween"]


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_arte.py <carpeta_del_sitio>")
    sitio = sys.argv[1].rstrip("/")
    ruta = sitio + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return
    if "cc-decor-v2" not in h:
        fallo("primero hay que aplicar aplicar_decoraciones.py")
    if h.count("</head>") != 1:
        fallo("no encuentro un único </head>")
    for pieza in ('class="hero-decor"', 'class="hero-in"'):
        if pieza not in h:
            fallo("la portada ya no tiene «%s»" % pieza)
    fiestas = [f for f in FIESTAS if os.path.isfile(os.path.join(AQUI, "arte", f + ".webp"))]
    if not fiestas:
        fallo("no hay ninguna ilustración en la carpeta arte")
    reglas = []
    for f in fiestas:
        s = 'html body[data-fest="%s"]' % f
        reglas.append(
            "%(s)s .hero-decor { display: block; position: absolute; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; "
            "background: url(assets/fest/%(f)s.webp) no-repeat right 12px bottom / auto 62%%; -webkit-mask-image: none; mask-image: none; }\n"
            "%(s)s .hero-decor > * { display: none !important; }\n"
            "%(s)s .hero-in { position: relative; z-index: 3; }\n"
            "@media (max-width: 899px) {\n"
            "  %(s)s .hero-in { padding-bottom: 92px; }\n"
            "  %(s)s .hero-decor { inset: auto 0 0 0; height: 184px; zoom: .5; background-size: auto 100%%; background-position: right 16px bottom; }\n"
            "}" % {"s": s, "f": f})
    if "halloween" in fiestas:
        reglas.append('html body[data-fest="halloween"] .hero::before { display: none; } /* la luna va ya en la ilustración */')
    css = '\n<style id="cc-arte-v1">\n/* ===== Ilustraciones festivas nuevas (ene 2027) ===== */\n' + "\n".join(reglas) + "\n</style>\n"
    os.makedirs(sitio + "/assets/fest", exist_ok=True)
    for f in fiestas:
        shutil.copyfile(os.path.join(AQUI, "arte", f + ".webp"), "%s/assets/fest/%s.webp" % (sitio, f))
    open(ruta, "w", encoding="utf-8").write(h.replace("</head>", css + "</head>"))
    print("Ilustraciones aplicadas: " + ", ".join(fiestas))


if __name__ == "__main__":
    main()
