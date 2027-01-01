#!/usr/bin/env python3
"""CubaCompara · Festivos por país (ene 2027).

Uso:  python3 -I aplicar_festivos.py <carpeta_del_sitio>

La web ya enciende y apaga sola cada decoración por fecha. Esto añade que
el Día de la Madre y el Día del Padre sigan el país del comprador:

  - Estados Unidos: Madre el segundo domingo de mayo (36 U.S.C. § 117) y
    Padre el tercer domingo de junio (36 U.S.C. § 109).
  - España y el resto de países: como hasta ahora (Madre el primer domingo
    de mayo; Padre el 19 de marzo).

El país es el elegido en «Compras desde» y, si no hay ninguno guardado, el
que se deduce de la zona horaria del dispositivo. Al cambiar de país a
mano, si la decoración que toca es otra, la página se recarga sola.

Es re-aplicable: si ya está aplicado no hace nada, y si no encuentra un
punto de anclaje se detiene sin escribir nada.
"""
import sys

MARCA = "CC_festFechas"


def fallo(msg):
    print("ERROR: " + msg + ". No he escrito nada.")
    sys.exit(1)


def cambia(texto, viejo, nuevo, nombre, veces=1):
    n = texto.count(viejo)
    if n != veces:
        fallo("anclaje «%s» aparece %d veces (esperaba %d)" % (nombre, n, veces))
    return texto.replace(viejo, nuevo)


CALENDARIO = r'''      // ===== Festivos por país (ene 2027) =====
      // Único sitio con las fechas del Día de la Madre y del Padre: lo usan
      // la cabecera, el primer pintado, el diseño de temporada y las recomendaciones.
      // País: el elegido en «Compras desde» (guardado en este dispositivo)
      // y, si no hay, el deducido de la zona horaria. No sale del dispositivo.
      window.CC_festPais = function () {
        try {
          var o = JSON.parse(window.localStorage.getItem("cubacompara:v1") || "null");
          if (o && typeof o.origin === "string" && o.origin) return o.origin;
        } catch (e) { /* sin preferencias legibles: se deduce */ }
        var tz = "";
        try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) { }
        if (tz === "Europe/Madrid" || tz === "Atlantic/Canary" || tz === "Africa/Ceuta") return "España";
        var US = ["America/New_York", "America/Chicago", "America/Denver", "America/Los_Angeles",
          "America/Anchorage", "America/Phoenix", "America/Detroit", "America/Boise", "America/Juneau",
          "America/Sitka", "America/Nome", "America/Adak", "America/Metlakatla", "Pacific/Honolulu",
          "America/Indiana/Indianapolis", "America/Kentucky/Louisville", "America/North_Dakota/Center",
          "America/North_Dakota/New_Salem", "America/North_Dakota/Beulah"];
        return US.indexOf(tz) !== -1 ? "Estados Unidos" : "";
      };
      window.CC_festFechas = function (year, pais) {
        function domingo(mes, n) { var d1 = new Date(year, mes, 1); return new Date(year, mes, 1 + ((7 - d1.getDay()) % 7) + 7 * (n - 1)); }
        if (pais === "Estados Unidos") {
          var fin = domingo(5, 3); // tercer domingo de junio
          return { madre: domingo(4, 2), padreIni: new Date(year, 5, fin.getDate() - 6), padreFin: fin };
        }
        // España y calendario general: primer domingo de mayo y 19 de marzo.
        return { madre: domingo(4, 1), padreIni: new Date(year, 2, 17), padreFin: new Date(year, 2, 19) };
      };
      // ¿Toca hoy Madre o Padre para ese país? ("madre", "padre" o "").
      window.CC_festMP = function (pais) {
        var n = new Date(), hoy = new Date(n.getFullYear(), n.getMonth(), n.getDate());
        var f = window.CC_festFechas(n.getFullYear(), pais), ini = new Date(f.madre);
        ini.setDate(f.madre.getDate() - 6);
        if (hoy >= f.padreIni && hoy <= f.padreFin) return "padre";
        if (hoy >= ini && hoy <= f.madre) return "madre";
        return "";
      };
      window.CC_festMPInicial = window.CC_festMP(window.CC_festPais());
'''


def main():
    if len(sys.argv) != 2:
        fallo("uso: aplicar_festivos.py <carpeta_del_sitio>")
    ruta = sys.argv[1].rstrip("/") + "/index.html"
    h = open(ruta, encoding="utf-8").read()
    if MARCA in h:
        print("Ya estaba aplicado: no cambio nada.")
        return

    # 1) calendario, al principio del primer script de la cabecera
    ancla = "      // Restaura el modo claro/oscuro y el tamaño del texto guardados en\n"
    h = cambia(h, ancla, CALENDARIO + ancla, "cabecera")

    # 2) primer pintado y diseño de temporada (dos bloques gemelos)
    h = cambia(h, "var md = mothersDay(y), mdA = new Date(md);",
               "var ccF = window.CC_festFechas(y, window.CC_festPais()); var md = ccF.madre, mdA = new Date(md);", "madre (diseño)", 2)
    h = cambia(h, 'else if (m === 3 && d >= 17 && d <= 19) fest = "padre";',
               'else if (between(today, ccF.padreIni, ccF.padreFin)) fest = "padre";', "padre (diseño)", 2)

    # 3) temporada de la cabecera y recomendaciones (otros dos bloques gemelos)
    h = cambia(h, "t >= dayMs(y, 2, 17) && t <= dayMs(y, 2, 19)",
               'window.CC_festMP(window.CC_festPais()) === "padre"', "padre (temporada)", 2)
    h = cambia(h, "var mothers = dayMs(y, 4, 1 + ((7 - may1.getDay()) % 7));",
               "var mothers = window.CC_festFechas(y, window.CC_festPais()).madre.getTime();", "madre (temporada)", 2)

    # 4) al cambiar de país a mano: si toca otra decoración, se recarga
    h = cambia(h, 'if (manual) { state.origin = ""; savePrefs(); }',
               'if (manual) { state.origin = ""; savePrefs(); ccFestRevisa(); }', "país vacío")
    viejo = '''        savePrefs();
        renderAll();
      }
      $("originSel").addEventListener("change", function (e) { applyOrigin(e.target.value, true); });'''
    nuevo = '''        savePrefs();
        if (manual && ccFestRevisa()) return;
        renderAll();
      }
      // Festivos por país: si con el país nuevo toca otra decoración de
      // Madre o Padre, se recarga para pintarla (las preferencias ya
      // están guardadas). Fuera de esas semanas no hace nada.
      function ccFestRevisa() {
        try {
          if (window.CC_festMP(window.CC_festPais()) !== window.CC_festMPInicial) { window.location.reload(); return true; }
        } catch (e) { /* sin calendario: la página sigue igual */ }
        return false;
      }
      $("originSel").addEventListener("change", function (e) { applyOrigin(e.target.value, true); });'''
    h = cambia(h, viejo, nuevo, "cambio de país")

    open(ruta, "w", encoding="utf-8").write(h)
    print("Festivos por país aplicados en " + ruta)


if __name__ == "__main__":
    main()
