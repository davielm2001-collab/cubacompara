#!/usr/bin/env python3
"""CubaCompara · Tarjeta v2 (ene 2027).

Uso:  python3 -I aplicar_portada.py <carpeta_del_sitio>

Aplica sobre index.html, sin tocar datos ni precios:
  - tarjeta del catálogo: tienda arriba, botón «Ver oferta» en una línea,
    porcentaje real de la oferta, señal de frescura y foto de reserva con
    icono de categoría;
  - barra inferior legible en modo oscuro automático.

Es re-aplicable: si ya está aplicado no hace nada, y si el código de la
web ha cambiado y no encuentra un punto de anclaje, se detiene sin
escribir nada.
"""
import re
import sys

MARCA = "cc-tarjeta-v2"


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def una(texto, viejo, nuevo, nombre):
    n = texto.count(viejo)
    if n != 1:
        fallo("anclaje «%s» aparece %d veces (esperaba 1)" % (nombre, n))
    return texto.replace(viejo, nuevo)


CSS = """
<style id="cc-tarjeta-v2">
/* ===== Tarjeta v2 (ene 2027): solo aspecto, ningún dato ===== */
#grid .card .photo { background: #fff; }
#grid .card .photo img { object-fit: contain; padding: 10px; box-sizing: border-box; }
#grid .card .photo .nophoto { background: var(--surface-2); font-size: 0; gap: 0; padding: 0; }
#grid .card .photo .nophoto br { display: none; }
#grid .card .photo .nophoto svg { width: 48px; height: 48px; }
#grid .card .store { order: -1; font-size: .6875rem; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#grid .card h3 { height: 2.7em; overflow: hidden; }
#grid .card .cta { border-radius: 12px; white-space: nowrap; min-height: 2.75rem; }
#grid .card .offerflag { background: var(--good); color: #fff; }
.cc-fr { display: inline-flex; align-items: center; gap: 6px; align-self: flex-start; font-size: .75rem; font-weight: 600; line-height: 1.5; white-space: nowrap; border-radius: 999px; }
.cc-fr i { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }
.cc-fr.ok { color: var(--good); }
.cc-fr.mid { color: var(--warn); }
.cc-fr.old { color: var(--warn); background: var(--warn-soft); padding: 0 8px; }
:root[data-theme="dark"] #grid .card .cta:not(.cta-out) { background: #1f6fd8; }
:root[data-theme="dark"] #grid .card .offerflag { color: #04150c; }
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) #grid .card .cta:not(.cta-out) { background: #1f6fd8; }
  :root:not([data-theme="light"]) #grid .card .offerflag { color: #04150c; }
  /* Barra inferior: antes solo se oscurecía con el tema elegido a mano. */
  html:not([data-theme="light"]) .cc-bnav { background: #0e1c30; }
  html:not([data-theme="light"]) .cc-bnav button.on { color: #7db4f0; box-shadow: inset 0 3px 0 #7db4f0; }
}
</style>
"""

AYUDAS = r'''      // ===== Tarjeta v2 (ene 2027) =====
      // Señal de frescura: sale SOLO de la fecha «seen» propia del
      // producto (ownSeen); sin fecha propia no se pinta nada.
      function ccFreshHTML(p) {
        var s = ownSeen(p);
        if (!s) return "";
        var t = s.split("-"), d = new Date(+t[0], +t[1] - 1, +t[2]), n = new Date();
        var days = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - d) / 86400000);
        if (days < 0) days = 0;
        // Si la web ya pone su propio aviso de «precio visto hace N días», no se repite.
        if (days > 7 && typeof seenDaysOld === "function") return "";
        var cls = days <= 1 ? "ok" : days <= 7 ? "mid" : "old";
        var txt = days === 0 ? "Visto hoy" : days === 1 ? "Visto ayer" : "Visto hace " + days + " días";
        return '<span class="cc-fr ' + cls + '"><i aria-hidden="true"></i>' + txt + "</span>";
      }
      // Icono de reserva por categoría para las fichas sin foto.
      function ccCatIcon(p) {
        var c = (p && p.cat) || "";
        var d = c === "Aseo" ? '<path d="M12 3.5c3 3.6 5 6.2 5 9a5 5 0 0 1-10 0c0-2.800 2-5.400 5-9z"/>'
          : c === "Comida" ? '<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 4c-1 1.500 1 2.500 0 4M13 4c-1 1.500 1 2.500 0 4"/>'
          : c === "Combos" ? '<path d="M4 8l8-4 8 4v8l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v8"/>'
          : c === "Hogar" ? '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'
          : '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 17.500h2"/>';
        return '<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>";
      }
'''


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_portada.py <carpeta_del_sitio>")
    ruta = sys.argv[1].rstrip("/") + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return

    # --- tramo que pinta las tarjetas del catálogo
    ini = h.find('$("grid").innerHTML = shown.map(function (p) {')
    if ini < 0 or h.count('$("grid").innerHTML = shown.map(function (p) {') != 1:
        fallo("no encuentro el pintado del catálogo")
    fin = h.find('}).join("");', ini)
    seg = h[ini:fin]

    seg = una(seg, """'>Ver en ' + esc(p.store) + "</a>" +""",
              """'>' + (outUI ? "Ver en " + esc(p.store) : "Ver oferta") + "</a>" +""", "botón")
    seg = una(seg, """<div class="store">' + esc(p.store) + "</div>" +""",
              """<div class="store">' + esc(p.store) + (isAffStore(p.store) ? " · Afiliado" : "") + "</div>" +""", "tienda")
    seg = una(seg, """'<div class="price-row"><span class="price-main">' + main + "</span>" + orig + was + drop + "</div>" +""",
              """'<div class="price-row"><span class="price-main">' + main + "</span>" + orig + was + drop + "</div>" + ccFreshHTML(p) +""", "precio")
    seg = una(seg, """if (p.was) flags += '<span class="offerflag">Oferta</span>';""",
              """if (p.was) { var ccPct = offerPct(p); flags += '<span class="offerflag">' + (ccPct > 0 ? "−" + ccPct + " %" : "Oferta") + "</span>"; }""", "oferta")
    seg, n = re.subn(r"noPhotoHTML\(p, '<svg[^']*'\)", "noPhotoHTML(p, ccCatIcon(p))", seg)
    if n != 1:
        fallo("anclaje «sin foto» aparece %d veces" % n)
    h = h[:ini] + seg + h[fin:]

    # --- funciones de ayuda, junto a ownSeen
    h = una(h, "      function seenCompare(a, b) {", AYUDAS + "      function seenCompare(a, b) {", "ayudas")
    for f in ("function ownSeen(p)", "function offerPct(p)", "function isAffStore(store)", "function findProduct("):
        if f not in h:
            fallo("falta la función %s" % f)

    # --- foto rota en una tarjeta: mismo icono de categoría
    viejo = '''          rep.className = "nophoto";
          rep.innerHTML = "Foto no disponible<br/>en esta comparativa<br/>foto oficial por confirmar";'''
    nuevo = viejo + '''
          var ccCard = im.closest("#grid .card");
          if (ccCard) {
            var ccFb = ccCard.querySelector("[data-fav]");
            rep.innerHTML = ccCatIcon((ccFb && findProduct(ccFb.getAttribute("data-fav"))) || {}) + rep.innerHTML;
          }'''
    h = una(h, viejo, nuevo, "foto rota")

    # --- traducción al inglés de los textos nuevos
    h = una(h, '"Oferta": "Offer", ', '"Oferta": "Offer", "Ver oferta": "View offer", "Visto hoy": "Seen today", "Visto ayer": "Seen yesterday", ', "diccionario")
    pat = '      [/^Ver en (.+) ↗$/, function (m) { return "View at " + m[1] + " ↗"; }],'
    h = una(h, pat, pat + '\n      [/^Visto hace (\\d+) días$/, function (m) { return "Seen " + m[1] + " days ago"; }],\n      [/^(.+) · Afiliado$/, function (m) { return m[1] + " · Affiliate"; }],', "patrones")

    # --- estilos
    h = una(h, "</head>", CSS + "</head>", "head")

    open(ruta, "w", encoding="utf-8").write(h)
    print("Tarjeta v2 aplicada en " + ruta)


if __name__ == "__main__":
    main()
