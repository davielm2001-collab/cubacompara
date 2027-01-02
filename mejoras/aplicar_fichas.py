#!/usr/bin/env python3
"""CubaCompara · Ficha v2 (ene 2027).

Uso:  python3 -I aplicar_fichas.py <carpeta_del_sitio>

Pasa cada ficha /p/<producto>/index.html al diseño nuevo. Solo cambia el
aspecto: nombre, precio, fechas, notas, fotos y enlaces salen tal cual de
la propia ficha. Lo que añade (formas de pago y tarifa de envío de la
tienda) sale de index.html, de los mismos datos que ya usa la portada.

Es re-aplicable: una ficha ya convertida se salta, y una ficha con una
estructura que no reconoce se deja exactamente como estaba.
"""
import html
import json
import os
import re
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
MESES = {"ene": 1, "feb": 2, "mar": 3, "abr": 4, "may": 5, "jun": 6, "jul": 7, "ago": 8, "sep": 9, "oct": 10, "nov": 11, "dic": 12}
FORM = "https://docs.google.com/forms/"

ICONOS = {
    "Aseo": '<path d="M12 3.5c3 3.6 5 6.2 5 9a5 5 0 0 1-10 0c0-2.8 2-5.4 5-9z"/>',
    "Comida": '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 4c-1 1.5 1 2.5 0 4M13 4c-1 1.5 1 2.5 0 4"/>',
    "Combos": '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>',
    "Hogar": '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
}
OTRO = '<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>'


def icono(cat, lado):
    return ('<svg width="%d" height="%d" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" '
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">%s</svg>') % (lado, lado, ICONOS.get(cat, OTRO))


def sin_foto(cat, lado):
    return '<div class="noph" role="img" aria-label="Foto oficial por confirmar">%s</div>' % icono(cat, lado)


LUPA = ('<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '
        'stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.6-4.6"/></svg>')
CORAZON = ('<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" '
           'stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/></svg>')
FLECHA = ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" '
          'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 16 16 8M9 8h7v7"/></svg>')
B = "https://cuba-compara.com/"
CABECERA = ('<header class="tb"><div class="tb-in"><a class="logo" href="' + B + '">' + LUPA + '<b>Cuba<span>Compara</span></b></a>'
            '<span class="beta">BETA</span>'
            '<nav class="tnav" aria-label="Principal"><a href="' + B + '#inicio">Inicio</a><a href="' + B + '#catalogo">Catálogo</a>'
            '<a href="' + B + '#comparar">Comparar</a><a href="' + B + '#tiendas">Tiendas</a><a href="' + B + '#recargas">Recargas</a>'
            '<a href="' + B + '#guia">Guías</a></nav></div></header>')


def _ic(d, relleno=False):
    return ('<svg width="22" height="22" viewBox="0 0 24 24" fill="%s" stroke="currentColor" stroke-width="2" stroke-linecap="round" '
            'stroke-linejoin="round" aria-hidden="true">%s</svg>') % ("currentColor" if relleno else "none", d)


BARRA = ('<nav class="bnav" aria-label="Principal">'
         '<a href="' + B + '#inicio">' + _ic('<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>') + 'Inicio</a>'
         '<a href="' + B + '#catalogo">' + _ic('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>') + 'Catálogo</a>'
         '<a href="' + B + '#comparar">' + _ic('<path d="M4 8h14l-3-3M20 16H6l3 3"/>') + 'Comparar</a>'
         '<a href="' + B + '#recargas">' + _ic('<rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 17.5h2"/>') + 'Recargas</a>'
         '<a href="' + B + '#tiendas">' + _ic('<path d="M4 9l1.500-5h13L20 9M5 9v11h14V9M4 9h16M10 20v-6h4v6"/>') + 'Tiendas</a>'
         '</nav>')

TARJETA = re.compile(
    r'<header>.*?</header>\s*<main>\s*<div class="crumb">(?P<crumb>.*?)</div>\s*'
    r'<div class="card">\s*(?P<foto><img class="ph"[^>]*>|<div class="nophoto">[^<]*</div>)\s*'
    r'<h1>(?P<h1>.*?)</h1>\s*<div class="price">(?P<precio>[^<]*)(?:<span class="was">(?P<antes>[^<]*)</span>)?</div>\s*'
    r'<p class="store">(?P<s1>.*?)</p>\s*<p class="store">(?P<s2>.*?)</p>\s*'
    r'(?P<notas>(?:<div class="note">.*?</div>\s*)*)'
    r'(?P<comprar><a class="btn"[^>]*>.*?</a>)?\s*(?P<ver><a class="btn btn2"[^>]*>.*?</a>)\s*(?P<mal><a class="btn btn2"[^>]*>.*?</a>)\s*'
    r'<p>(?P<pie>.*?)</p>\s*</div>\s*(?:<h2>(?P<reltit>[^<]*)</h2>\s*<div class="rel">(?P<rel>.*?)</div>\s*)?</main>', re.S)
REL = re.compile(r'<a href="(?P<href>[^"]+)">(?P<foto><img class="" src="(?P<src>[^"]*)" alt="(?P<alt>[^"]*)"[^>]*>|<div class="nophoto">[^<]*</div>)'
                 r'<br>(?P<nombre>.*?)<br><strong>(?P<precio>[^<]*)</strong> · (?P<tienda>[^<]*)</a>', re.S)


def attr(tag, nombre):
    m = re.search(r'\s' + nombre + r'="([^"]*)"', tag)
    return m.group(1) if m else ""


def numero(txt):
    """'1.234,56 USD' -> (1234.56, 'USD')."""
    m = re.match(r'^\s*([\d.]+(?:,\d+)?)\s+([A-Z]{3})\s*$', txt)
    if not m:
        return None, None
    return float(m.group(1).replace(".", "").replace(",", ".")), m.group(2)


def convertir(t, datos, version):
    m = TARJETA.search(t)
    if not m:
        return None
    g = m.groupdict()
    precio, mon = numero(g["precio"])
    # Precio en revisión (sin cifra ni botón de compra): se respeta tal cual.
    en_revision = precio is None
    if en_revision and (g["comprar"] or g["antes"] or not g["precio"].strip()):
        return None
    if not en_revision and not g["comprar"]:
        return None
    antes, mon2 = numero(g["antes"]) if g["antes"] else (None, None)
    ms = re.match(r'^En <strong>(.*?)</strong>(?: · Categoría: (.*))?$', g["s1"].strip(), re.S)
    if not ms:
        return None
    tienda_h, cat_h = ms.group(1), (ms.group(2) or "").strip()
    tienda, cat = html.unescape(tienda_h), html.unescape(cat_h)
    href_comprar, rel_comprar = (attr(g["comprar"], "href"), attr(g["comprar"], "rel")) if g["comprar"] else ("", "")
    href_ver, href_mal = attr(g["ver"], "href"), attr(g["mal"], "href")
    if (not href_comprar and not en_revision) or "?producto=" not in href_ver or not href_mal.startswith(FORM):
        return None
    pid = href_ver.split("?producto=", 1)[1]
    afiliado = "sponsored" in rel_comprar
    agotado = "schema.org/OutOfStock" in t

    # --- foto
    if g["foto"].startswith("<img"):
        foto = '<img src="%s" alt="%s" decoding="async" onerror="ccNoFoto(this)">' % (attr(g["foto"], "src"), attr(g["foto"], "alt"))
    else:
        foto = sin_foto(cat, 56)
    oferta = ""
    if antes and mon2 == mon and antes > precio:
        pct = round((1 - precio / antes) * 100)
        if pct > 0:
            oferta = '<span class="off">−%d %%</span>' % pct

    # --- fecha del precio
    md = re.search(r'Precio visto el (\d{1,2}) ([a-z]{3}) (\d{4})', g["s2"])
    if md and md.group(2) in MESES:
        iso = "%s-%02d-%02d" % (md.group(3), MESES[md.group(2)], int(md.group(1)))
        fecha = "%s %s %s" % (md.group(1), md.group(2), md.group(3))
        frescura = '<span class="fr" data-seen="%s" data-seen-txt="%s"><i aria-hidden="true"></i><span>Precio visto el %s</span></span>' % (iso, fecha, fecha)
    else:
        frescura = '<span class="fr"><span>%s</span></span>' % g["s2"].strip()

    # --- envío y pago (datos de la portada; si no hay, se dice)
    ids = datos["payments"].get(tienda) or []
    nombres = dict(datos["payMethods"])
    pagos = "".join('<span class="pay">%s</span>' % html.escape(nombres[i]) for i in ids if i in nombres)
    env = datos["envio"].get(tienda)
    bloque = '<section class="sec"><h2>Envío y pago</h2>'
    if env:
        bloque += '<div class="kv"><b>Envío</b><span>%s</span></div>' % html.escape(env["nota"])
        if env["fecha"]:
            bloque += '<p class="sub" style="margin:0;font-size:13px">Tarifa publicada por %s, revisada el %s. El total lo confirma la tienda al pagar.</p>' % (tienda_h, html.escape(env["fecha"]))
    else:
        bloque += '<div class="kv"><b>Envío</b><span>El coste y el plazo de envío los confirma %s antes de pagar.</span></div>' % tienda_h
    if pagos:
        bloque += '<div class="kv"><b>Formas de pago</b><div class="pays">%s</div></div>' % pagos
    bloque += '</section>'
    notas = re.findall(r'<div class="note">(.*?)</div>', g["notas"], re.S)
    if notas:
        bloque += '<details class="sec"><summary>Cómo comprobamos este precio</summary>%s</details>' % "".join("<p>%s</p>" % n for n in notas)

    # --- relacionados
    rel = ""
    if g["rel"]:
        filas = []
        resto = REL.sub("", g["rel"]).strip()
        if resto:
            return None
        for r in REL.finditer(g["rel"]):
            rv, rc = numero(r.group("precio"))
            if r.group("foto").startswith("<img"):
                mini = '<img src="%s" alt="" loading="lazy" decoding="async" onerror="ccNoFoto(this)">' % r.group("src")
            else:
                mini = sin_foto("", 24)
            if rv is not None:
                k = len(filas)
                pr = ('<span class="pr" data-price="%s" data-cur="%s" data-sub-el="rs%d">%s</span><div class="sub" id="rs%d" hidden></div>'
                      % (repr(rv), rc, k, r.group("precio"), k))
            else:
                pr = '<span class="pr">%s</span>' % r.group("precio")
            filas.append('<a class="row" href="%s"><span class="th">%s</span><span class="rn"><b>%s</b><span>%s</span></span><span class="rp">%s</span></a>'
                         % (r.group("href"), mini, r.group("nombre").strip(), r.group("tienda").strip(), pr))
        rel = '<section class="sec relw"><h2>%s</h2><div class="rel">%s</div></section>' % (g["reltit"] or "Productos relacionados", "".join(filas))

    cuerpo = (
        CABECERA + '<main><div class="crumb">' + g["crumb"] + '</div>'
        '<div class="top"><div class="ph">' + foto + oferta +
        '<button type="button" class="fav" data-fav="' + pid + '" aria-pressed="false" aria-label="Guardar en favoritos"><span>' + CORAZON + '</span></button></div>'
        '<div class="info"><div class="st">' + tienda_h + (" · " + cat_h if cat_h else "") + (" · Afiliado" if afiliado else "") + '</div>'
        '<h1>' + g["h1"] + '</h1>'
        '<div class="prow">' + ('<span class="pr" style="font-size:22px;line-height:30px">' + g["precio"].strip() + '</span>' if en_revision else '<span class="pr" data-price="' + repr(precio) + '" data-cur="' + mon + '" data-sub-el="ccOrig"' + (' data-was-el="ccWas"' if antes else '') + '>' + g["precio"].strip() + '</span>')
        + ('<span class="was" id="ccWas" data-was="' + repr(antes) + '">' + g["antes"].strip() + '</span>' if antes else '') + '</div>'
        '<div class="sub" id="ccOrig" data-largo="1" hidden></div>'
        + ('<span class="out">Agotado en la tienda</span>' if agotado else '') + frescura +
        ('' if en_revision else '<a class="cta" href="' + href_comprar + '" rel="' + rel_comprar + '" target="_blank">' + ('Ver en ' if agotado else 'Comprar en ') + tienda_h + FLECHA + '</a>') +
        '<div class="acts"><a class="ghost" href="' + href_ver + '">Ver en CubaCompara</a>'
        '<a class="ghost" href="' + href_mal + '" target="_blank" rel="noopener">¿Precio mal?</a></div>'
        '</div></div>'
        '<div class="cols"><div class="colA">' + bloque + '</div>' + rel + '</div>'
        '<p class="lead">' + g["pie"] + '</p></main>')

    nuevo = t[:m.start()] + cuerpo + t[m.end():]
    cab, n = re.subn(r'<style>.*?</style>',
                     '<link rel="stylesheet" href="/assets/ficha.css?v=%s"><script src="/assets/ficha.js?v=%s"></script>' % (version, version),
                     nuevo, count=1, flags=re.S)
    if n != 1 or cab.count("<body>") != 1 or cab.count("</body>") != 1:
        return None
    cab = cab.replace("<body>", '<body data-cc-ficha="2" data-cat="%s">' % html.escape(cat, quote=True))
    cab = cab.replace("</body>", BARRA + "</body>")
    return cab


def main():
    if len(sys.argv) != 2:
        print("uso: aplicar_fichas.py <carpeta_del_sitio>")
        sys.exit(1)
    sitio = sys.argv[1].rstrip("/")
    datos = json.loads(subprocess.run(["node", os.path.join(AQUI, "datos.mjs"), sitio], check=True, capture_output=True, text=True).stdout)
    version = re.sub(r"[^0-9a-z]", "", datos["ratesDate"].lower()) + "f"
    os.makedirs(sitio + "/assets", exist_ok=True)
    open(sitio + "/assets/ficha.css", "w", encoding="utf-8").write(open(os.path.join(AQUI, "ficha.css"), encoding="utf-8").read())
    js = open(os.path.join(AQUI, "ficha.js"), encoding="utf-8").read()
    if js.count("/*DATOS*/null/*FIN*/") != 1:
        print("ERROR: ficha.js no tiene el hueco de datos.")
        sys.exit(1)
    js = js.replace("/*DATOS*/null/*FIN*/", json.dumps({"rates": datos["rates"], "ratesDate": datos["ratesDate"], "symbols": datos["symbols"]}, ensure_ascii=False))
    open(sitio + "/assets/ficha.js", "w", encoding="utf-8").write(js)

    hechas = ya = 0
    sin_tocar = []
    for d in sorted(os.listdir(sitio + "/p")):
        ruta = "%s/p/%s/index.html" % (sitio, d)
        if not os.path.isfile(ruta):
            continue
        t = open(ruta, encoding="utf-8").read()
        if 'data-cc-ficha="2"' in t:
            ya += 1
            continue
        nuevo = convertir(t, datos, version)
        if nuevo is None:
            sin_tocar.append(d)
            continue
        open(ruta, "w", encoding="utf-8").write(nuevo)
        hechas += 1
    print("Fichas convertidas: %d · ya convertidas: %d · sin tocar (estructura distinta): %d" % (hechas, ya, len(sin_tocar)))
    for d in sin_tocar[:40]:
        print("  sin tocar: " + d)


if __name__ == "__main__":
    main()
