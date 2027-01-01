// Lee de index.html los datos que necesitan las fichas (tipos de cambio,
// formas de pago y tarifas de envío por tienda) y los imprime como JSON.
//   node datos.mjs <carpeta_del_sitio>
// Mismo método que paginas-google.mjs: saca cada literal respetando textos
// y comentarios y lo evalúa aislado, sin acceso a nada.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const web = process.argv[2] ?? "_site";
const html = fs.readFileSync(path.join(web, "index.html"), "utf8");
const fallo = (m) => { console.error("ERROR: " + m); process.exit(1); };
function evaluar(codigo) {
  const caja = Object.create(null);
  for (let i = 0; i < 60; i++) try { return vm.runInNewContext("(" + codigo + ")", caja, { timeout: 5000 }); }
    catch (e) { const f = /^(\w+) is not defined$/.exec(e.message ?? ""); if (!f) fallo("no puedo leer los datos: " + e.message); caja[f[1]] = ""; }
  fallo("demasiadas constantes desconocidas");
}
function literal(nombre) {
  const m = new RegExp(`var ${nombre} = (?=[\\[{"])`).exec(html); if (!m) fallo(`no encuentro ${nombre}`);
  const ini = m.index + m[0].length; let n = 0, q = "";
  if (html[ini] === '"') return JSON.parse(html.slice(ini, html.indexOf('"', ini + 1) + 1));
  for (let i = ini; i < html.length; i++) { const c = html[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = ""; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "/" && html[i + 1] === "/") { i = html.indexOf("\n", i); continue; }
    if (c === "/" && html[i + 1] === "*") { i = html.indexOf("*/", i) + 1; continue; }
    if (c === "[" || c === "{") n++; else if ((c === "]" || c === "}") && --n === 0) return evaluar(html.slice(ini, i + 1)); }
  fallo(`${nombre} está incompleto`);
}
const RATES = literal("RATES"), SHIPPING = literal("SHIPPING");
if (!(RATES.EUR === 1 && RATES.USD > 0)) fallo("RATES no cuadra");
const envio = {};
for (const [t, v] of Object.entries(SHIPPING)) if (v && typeof v.note === "string") envio[t] = { nota: v.note, fecha: typeof v.date === "string" ? v.date : "" };
console.log(JSON.stringify({
  rates: RATES, ratesDate: literal("RATES_DATE"), symbols: literal("SYMBOLS"),
  payMethods: literal("PAY_METHODS"), payments: literal("PAYMENTS"), envio,
}));
