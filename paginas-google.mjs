// Páginas para Google de CubaCompara. Lo ejecuta deploy.yml al publicar, sobre la web ya descomprimida.
//   node paginas-google.mjs _site
// SOLO AÑADE: crea /precios/ y /tiendas-cuba/ y amplía sitemap.xml. Nunca modifica index.html ni assets.
// Lee los productos del propio index.html. Si algo no cuadra, sale con error y no deja nada a medias.
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const web = process.argv[2] ?? "_site", BASE = "https://cuba-compara.com";
const html = fs.readFileSync(path.join(web, "index.html"), "utf8");
const fallo = (m) => { console.error("ERROR: " + m + ". No he tocado nada."); process.exit(1); };

/** Evalúa el literal sin acceso a nada. Las constantes sueltas (p. ej. un código de afiliado) no hacen falta: valen texto vacío. */
function evaluar(codigo) {
  const caja = Object.create(null);
  for (let i = 0; i < 60; i++) try { return vm.runInNewContext("(" + codigo + ")", caja, { timeout: 5000 }); }
    catch (e) { const f = /^(\w+) is not defined$/.exec(e.message ?? ""); if (!f) fallo("no puedo leer los datos: " + e.message); caja[f[1]] = ""; }
  fallo("demasiadas constantes desconocidas");
}
/** Saca un literal («var X = [...]» o {...}) respetando textos y comentarios, y lo evalúa aislado, sin acceso a nada. */
function literal(nombre) {
  const m = new RegExp(`var ${nombre} = (?=[\\[{])`).exec(html); if (!m) fallo(`no encuentro ${nombre}`);
  const ini = m.index + m[0].length; let n = 0, q = "";
  for (let i = ini; i < html.length; i++) { const c = html[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = ""; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "/" && html[i + 1] === "/") { i = html.indexOf("\n", i); continue; }
    if (c === "/" && html[i + 1] === "*") { i = html.indexOf("*/", i) + 1; continue; }
    if (c === "[" || c === "{") n++; else if ((c === "]" || c === "}") && --n === 0) return evaluar(html.slice(ini, i + 1)); }
  fallo(`${nombre} está incompleto`);
}
const RATES = literal("RATES"), STORES = literal("STORES");
const P = literal("PRODUCTS").filter((p) => p && p.id && p.name && p.store && p.price > 0 && RATES[p.cur] > 0 && !p.paused && !STORES[p.store]?.closed).map((p) => ({ ...p, eur: p.price / RATES[p.cur] }));
if (P.length < 1000) fallo(`solo leo ${P.length} productos`);

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const eur = (n) => n.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €", num = (n) => n.toLocaleString("es-ES");
const hoy = new Date(), fecha = hoy.toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" }), iso = hoy.toISOString().slice(0, 10);

// Lo que la gente busca para enviar. Cuenta un producto si su nombre EMPIEZA por esa palabra (así «crema de arroz» no es arroz).
const TIPOS = { "arroz": "Arroz", "frijol|frijoles": "Frijoles", "aceite": "Aceite", "azucar": "Azúcar", "cafe": "Café", "leche": "Leche", "leche en polvo": "Leche en polvo", "huevo|huevos": "Huevos", "pollo|muslo|muslos|pechuga|pechugas": "Pollo", "cerdo|lomo de cerdo|bistec de cerdo|pierna de cerdo": "Carne de cerdo",
  "picadillo": "Picadillo", "salchicha|salchichas|perro caliente|perros calientes": "Salchichas", "jamonada|jamonilla": "Jamonada y jamonilla", "jamon": "Jamón", "queso": "Queso", "atun": "Atún", "sardina|sardinas": "Sardinas", "pasta|espagueti|espaguetis|spaghetti|macarrones|coditos": "Pastas", "harina": "Harina", "galleta|galletas": "Galletas",
  "mantequilla": "Mantequilla", "mayonesa": "Mayonesa", "pure de tomate|salsa de tomate": "Puré y salsa de tomate", "agua": "Agua", "refresco|refrescos": "Refrescos", "malta|maltas": "Maltas", "cerveza|cervezas": "Cervezas", "ron": "Ron", "chocolate|chocolates": "Chocolate", "compota|compotas": "Compotas",
  "detergente": "Detergente", "jabon": "Jabón", "champu|shampoo": "Champú", "papel higienico|papel sanitario": "Papel higiénico", "panal|panales|culeros": "Pañales", "pasta dental|pasta de dientes|crema dental|dentifrico": "Pasta de dientes", "desodorante": "Desodorante", "almohadilla sanitaria|almohadillas sanitarias|compresas": "Almohadillas sanitarias",
  "ventilador": "Ventiladores", "refrigerador|nevera": "Refrigeradores", "lavadora": "Lavadoras", "split|aire acondicionado": "Aires acondicionados", "olla|olla arrocera|olla electrica": "Ollas", "televisor|smart tv|tv": "Televisores", "celular|iphone|samsung galaxy|xiaomi|redmi": "Celulares", "panel solar|kit solar": "Paneles solares", "estacion de energia|ecoflow|generador|planta electrica": "Estaciones de energía y generadores",
  "bombillo|bombillos|lampara recargable|lampara": "Bombillos y lámparas", "combo|combos": "Combos de comida" };

// Cada tipo solo mira su sección del catálogo, y se apartan los que empiezan igual pero son otra cosa.
const SECCION = (nombre) => { const i = Object.values(TIPOS).indexOf(nombre), corte = (n) => Object.values(TIPOS).indexOf(n); return i < corte("Detergente") ? ["Comida"] : i < corte("Ventiladores") ? ["Aseo", "Hogar"] : nombre === "Combos de comida" ? ["Combos"] : ["Equipos", "Hogar"]; };
const OTRA_COSA = /sorpresa|corporal|bronceador|masaje|de almendra|micelar|oxigenada|congris|arroz (con|frito|imperial|blanco cocido)|pasta (de|en) (tomate|aji|ajo|pollo|jamon|bocadito|guayaba|mani)|boloñesa|bolonesa|encebollado|con guarnicion|para empanizar|coffe mate|para cafe|mata mosquitos/;

// Si la web ya trae la ficha de un producto en /p/, se enlaza esa; si no, se abre en la web principal.
const FICHAS = new Map();
{
  const p = path.join(web, "p");
  if (fs.existsSync(p)) for (const d of fs.readdirSync(p)) {
    try { const m = fs.readFileSync(path.join(p, d, "index.html"), "utf8").match(/\?producto=([^"&#]+)/); if (m) FICHAS.set(decodeURIComponent(m[1]), `/p/${encodeURIComponent(d)}/`); } catch { /* sin ficha: se usa el enlace normal */ }
  }
}
const ficha = (p) => FICHAS.get(p.id) ?? `/?producto=${encodeURIComponent(p.id)}`;

const CSS = "body{margin:0;font:17px/1.6 -apple-system,system-ui,sans-serif;color:#1c2333;background:#f6f7fa}a{color:#a3262a}header,main,footer{max-width:900px;margin:auto;padding:16px 18px}header a{font-weight:800;text-decoration:none;font-size:20px}h1{font-size:30px;line-height:1.2;margin:8px 0}h2{margin-top:34px}table{width:100%;border-collapse:collapse;background:#fff}th,td{text-align:left;padding:10px 9px;border-bottom:1px solid #e3e6ee;vertical-align:top}td:nth-child(3){white-space:nowrap;font-weight:700}small{color:#5a6378;font-weight:400}.b{display:inline-block;background:#a3262a;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700}.l{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none}.l a{display:block;background:#fff;border:1px solid #dde1ea;border-radius:9px;padding:8px 12px;text-decoration:none}@media(max-width:560px){table{font-size:15px}th,td{padding:9px 6px}}";
function pagina({ ruta, titulo, desc, h1, cuerpo, migas = [], items }) {
  const url = `${BASE}/${ruta}`, ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["CubaCompara", `${BASE}/`], ...migas, [h1, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) }];
  if (items) ld.push({ "@context": "https://schema.org", "@type": "ItemList", name: h1, itemListElement: items.slice(0, 20).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${BASE}${ficha(p)}` })) });
  return { ruta, url, html: `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(titulo)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:site_name" content="CubaCompara"><style>${CSS}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>
<body><header><a href="/">CubaCompara</a> · <a href="/precios/" style="font-size:16px;font-weight:400">Precios por producto</a></header><main><h1>${esc(h1)}</h1>${cuerpo}</main>
<footer><small>CubaCompara compara, no vende: el precio final, el envío y la entrega los confirma cada tienda. Algunos enlaces de la web son de afiliado. Página actualizada el ${fecha}. Los euros son orientativos, calculados con los tipos de cambio de CubaCompara.</small></footer><script data-goatcounter="https://cubacompara.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script></body></html>` };
}
const tabla = (l) => `<table><thead><tr><th>Producto</th><th>Tienda</th><th>Precio</th></tr></thead><tbody>${l.map((p) => `<tr><td><a href="${ficha(p)}">${esc(p.name)}</a></td><td>${esc(p.store)}</td><td>${eur(p.eur)}${p.cur === "EUR" ? "" : `<br><small>${esc(num(p.price))} ${esc(p.cur)}</small>`}</td></tr>`).join("")}</tbody></table>`;
const enlaces = (l) => `<ul class="l">${l.map((x) => `<li><a href="/${x.ruta}">${esc(x.nombre)} <small>${num(x.n)}</small></a></li>`).join("")}</ul>`;
const por = (l, k) => { const m = new Map(); for (const x of l) m.set(k(x), [...(m.get(k(x)) ?? []), x]); return m; };
const MAX = 60, baratos = (l) => [...l].sort((a, b) => a.eur - b.eur || a.name.localeCompare(b.name, "es"));

const tipos = Object.entries(TIPOS).map(([pal, nombre]) => { const re = new RegExp(`^(?:${pal})(?![a-z0-9])`); const l = P.filter((p) => SECCION(nombre).includes(p.cat) && re.test(norm(p.name)) && !OTRA_COSA.test(norm(p.name)) && !(nombre === "Leche" && /polvo/.test(norm(p.name))) && !(nombre === "Mantequilla" && /mani/.test(norm(p.name)))); return { nombre, l, n: l.length, tiendas: por(l, (p) => p.store), ruta: `precios/${slug(nombre)}/` }; })
  .filter((t) => t.n >= 5 && t.tiendas.size >= 2);                                   // sin comparación de verdad no hay página
const tiendas = [...por(P, (p) => p.store)].map(([nombre, l]) => ({ nombre, l, n: l.length, ruta: `tiendas-cuba/${slug(nombre)}/` })).filter((t) => t.n >= 10).sort((a, b) => b.n - a.n);
if (tipos.length < 10 || tiendas.length < 5) fallo("salen muy pocas páginas");

const paginas = [];
for (const t of tipos) { const o = baratos(t.l), min = o[0], max = o.at(-1), b = t.nombre.toLowerCase();
  const porTienda = [...t.tiendas].map(([s, l]) => ({ s, n: l.length, m: baratos(l)[0] })).sort((a, z) => a.m.eur - z.m.eur);
  paginas.push(pagina({ ruta: t.ruta, titulo: `${t.nombre}: precios para enviar a Cuba en ${t.tiendas.size} tiendas | CubaCompara`, desc: `Compara ${num(t.n)} opciones de ${b} para enviar a Cuba, desde ${eur(min.eur)}, en ${t.tiendas.size} tiendas online. Precio en euros y en la moneda de la tienda.`, h1: `${t.nombre}: precios para enviar a Cuba`, migas: [["Precios por producto", `${BASE}/precios/`]], items: o,
    cuerpo: `<p>Hay <b>${num(t.n)} opciones</b> en <b>${t.tiendas.size} tiendas</b>, desde <b>${eur(min.eur)}</b> (${esc(min.name)}, en ${esc(min.store)}) hasta ${eur(max.eur)}. Fíjate en la cantidad de cada producto: lo más barato puede traer menos. El envío va aparte, salvo que la tienda diga lo contrario.</p><p><a class="b" href="/?q=${encodeURIComponent(t.nombre.toLowerCase())}#catalogo">Comparar con tu provincia y tu moneda</a></p>
<h2>Lo más barato en cada tienda</h2><table><thead><tr><th>Tienda</th><th>Opción más barata</th><th>Desde</th></tr></thead><tbody>${porTienda.map((x) => `<tr><td>${esc(x.s)} <small>(${x.n})</small></td><td><a href="${ficha(x.m)}">${esc(x.m.name)}</a></td><td>${eur(x.m.eur)}</td></tr>`).join("")}</tbody></table>
<h2>${t.n > MAX ? `Las ${MAX} opciones más baratas` : "Todas las opciones"}</h2>${tabla(o.slice(0, MAX))}<h2>Otros productos</h2>${enlaces(tipos.filter((x) => x !== t).slice(0, 14))}` })); }
for (const t of tiendas) { const o = baratos(t.l), cats = [...por(t.l, (p) => p.cat)].sort((a, b) => b[1].length - a[1].length);
  paginas.push(pagina({ ruta: t.ruta, titulo: `${t.nombre}: productos y precios para enviar a Cuba | CubaCompara`, desc: `${num(t.n)} productos de ${t.nombre} para enviar a Cuba, con su precio en euros. Compáralos con otras ${tiendas.length - 1} tiendas.`, h1: `${t.nombre}: productos y precios para Cuba`, migas: [["Precios por producto", `${BASE}/precios/`]], items: o,
    cuerpo: `<p>En CubaCompara hay <b>${num(t.n)} productos</b> de ${esc(t.nombre)}: ${cats.map(([c, l]) => `${esc(String(c).toLowerCase())} (${num(l.length)})`).join(", ")}. Estos son los más baratos de cada sección.</p><p><a class="b" href="/#catalogo">Ver el catálogo y comparar</a></p>${cats.map(([c, l]) => `<h2>${esc(c)}</h2>${tabla(baratos(l).slice(0, 15))}`).join("")}<h2>Otras tiendas</h2>${enlaces(tiendas.filter((x) => x !== t))}` })); }
paginas.push(pagina({ ruta: "precios/", titulo: "Precios de productos para enviar a Cuba, por tipo y tienda | CubaCompara", desc: `Precios de ${num(P.length)} productos para enviar a Cuba en ${tiendas.length} tiendas: arroz, aceite, pollo, leche, celulares, ventiladores y más.`, h1: "Precios de productos para enviar a Cuba",
  cuerpo: `<p>CubaCompara reúne <b>${num(P.length)} productos</b>. Elige qué quieres enviar y mira qué tienda lo tiene más barato.</p><h2>Por producto</h2>${enlaces(tipos)}<h2>Por tienda</h2>${enlaces(tiendas)}` }));

if (new Set(paginas.map((p) => p.ruta)).size !== paginas.length) fallo("hay páginas repetidas");
for (const d of ["precios", "tiendas-cuba"]) if (fs.existsSync(path.join(web, d))) fallo(`la web ya trae una carpeta «${d}»`);
const mapa = path.join(web, "sitemap.xml"), actual = fs.existsSync(mapa) ? fs.readFileSync(mapa, "utf8") : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n</urlset>\n';
if (!actual.includes("</urlset>")) fallo("no entiendo el sitemap.xml");
const nuevas = paginas.filter((p) => !actual.includes(`<loc>${p.url}</loc>`)).map((p) => `  <url>\n    <loc>${p.url}</loc>\n    <lastmod>${iso}</lastmod>\n  </url>\n`).join("");
// Todo listo en memoria: ahora se escribe.
try { for (const p of paginas) { const d = path.join(web, p.ruta); fs.mkdirSync(d, { recursive: true }); fs.writeFileSync(path.join(d, "index.html"), p.html); } fs.writeFileSync(mapa, actual.replace("</urlset>", nuevas + "</urlset>")); }
catch (e) { for (const d of ["precios", "tiendas-cuba"]) fs.rmSync(path.join(web, d), { recursive: true, force: true }); fs.writeFileSync(mapa, actual); fallo(e.message); }
console.log(`${paginas.length} páginas creadas (${tipos.length} de productos, ${tiendas.length} de tiendas) a partir de ${P.length} productos`);
