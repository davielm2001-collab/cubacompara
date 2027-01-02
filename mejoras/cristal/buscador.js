/* CubaCompara · Búsqueda que entiende lo que se pide y nunca deja la página vacía (ene 2027).
   No crea productos ni precios: solo decide cuáles de los que ya hay responden a lo escrito. */
(function () {
  "use strict";
  var D = document, W = window; if (!W.visibleProducts || !W.matchesQuery || !W.renderCatalog || !W.state) return;
  function $(q, c) { return (c || D).querySelector(q); }
  function en() { return D.documentElement.lang === "en" ? 1 : 0; }
  function el(t, c, s) { var e = D.createElement(t); if (c) e.className = c; if (s != null) e.textContent = s; return e; }
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function raiz(w) { return w.length > 4 && /[^aeiou]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) ? w.slice(0, -1) : w; }
  function trozos(s) { return norm(s).split(/[^a-z0-9]+/).filter(Boolean); }

  /* ---------- temas: [nombre es, nombre en, palabras que lo piden, qué productos son, cuáles no, sugerencias] ---------- */
  var TEMAS = [
    ["bebé", "baby", "bebe|baby|lactante|recien nacido|canastilla|embarazada|nene|infante", "panal(es)?\\b(?! de)|culeros?\\b|toallitas|bebes?\\b|baby\\b|biberon|tetero|chupete|tete\\b|compota|papilla|leche (infantil|de formula|de continuacion|maternizada)|similac|huggies|pampers|dodot|andador|cuna\\b|nenuco", "adulto|incontinencia|perro|gato|mascota|desmaquill|baby ?doll|limpiacristal|baby (carrot|back)|gustatini|muebles", "Pañales|Toallitas húmedas|Biberón|Compota|Champú bebé"],
    ["niños", "kids", "nino|nina|infantil|juguete|kid|chiquito|muchacho", "juguete|ninos?\\b|ninas?\\b|infantil|kids\\b|muneca|peluche|rompecabezas|pelota|plastilina|pistola de agua|lunchera|cuento", "panal", "Juguetes|Mochila|Peluche|Colores"],
    ["desayuno", "breakfast", "desayuno|desayunar|breakfast", "desayuno|cafe\\b|leche\\b|cereal|avena|pan de|pan tostado|tostada|mermelada|mantequilla|galletas? maria|cacao|nesquik|yogur|huevos?\\b|jugo|zumo", "crema|champu|jabon|perfume|cuerpo|corporal|cafetera|tinte|color\\b|chorizo|cake|torta|acondicionador|mascarilla|locion|gel\\b|aceite|acne", "Café|Leche en polvo|Cereal|Galletas|Huevos"],
    ["merienda", "snacks", "merienda|merendar|snack|picar|picadera|antojo|chucheria|confitura", "galleta|sorbeto|wafer|chocolate|caramelo|papas fritas|patatas fritas|snack|chicharrita|mani\\b|cacahuete|aceituna|jugo|refresco|merienda|bombon|chicle|gelatina", "crema|champu|jabon|perfume|tinte|color\\b|corporal|labial", "Galletas|Chocolate|Refresco|Maní"],
    ["limpieza del hogar", "house cleaning", "limpieza|limpiar|fregar|trapear|cleaning|desinfectar|desinfectante", "limpiador|multiusos|lejia|cloro|friegasuelos|lavavajillas|fregar|estropajo|esponja|escoba|fregona|recogedor|frazada de piso|desengrasante|limpiacristales|ambientador|haragan|trapeador|bayeta|desinfectante|bolsas? de basura|quitamanchas|guantes|cubo", "suavipiel|dental|facial|corporal|mascarilla|bano facial", "Lavavajillas|Lejía|Escoba|Friegasuelos|Estropajo"],
    ["lavar la ropa", "laundry", "lavar ropa|lavado|detergente|laundry|suavizante", "detergente|suavizante|jabon de lavar|quitamanchas|lavadora|tendedero|pinzas? de tender|jabon en barra", "lavavajillas", "Detergente|Suavizante|Lavadora|Jabón de lavar"],
    ["aseo personal", "personal care", "aseo|higiene|bano|banarse|aseo personal|toiletries|banar", "jabon|gel de (bano|ducha)|desodorante|champu|shampoo|acondicionador|papel higienico|pasta dental|crema dental|cepillo de dientes|cepillo dental|toallitas|algodon|afeitar|talco|colonia|hisopo|toalla", "lavar|lavavajillas|perro", "Jabón|Champú|Desodorante|Papel higiénico|Pasta dental"],
    ["cuidado del pelo", "hair care", "pelo|cabello|hair|peinado|calvicie|canas|rizos", "champu|shampoo|acondicionador|mascarilla capilar|tinte|capilar|cabello|keratina|peinar|secador|plancha de pelo|gomina|laca|peine|rizos", "perro", "Champú|Acondicionador|Tinte|Keratina"],
    ["belleza y piel", "beauty and skin", "belleza|piel|maquillaje|cosmetico|arrugas|makeup|skin|unas|cara", "crema (facial|corporal|de manos|hidratante|antiarrugas|solar)|locion|serum|mascarilla|labial|maquillaje|esmalte|protector solar|hidratante|facial|colageno|micelar|rimel|corporal", "capilar|cabello|chantilly|leche", "Crema facial|Protector solar|Crema corporal|Serum"],
    ["perfumes", "perfume", "perfume|colonia|fragancia|oler|olor", "perfume|colonia|parfum|toilette|fragancia|body mist", "", "Perfume mujer|Perfume hombre|Colonia"],
    ["afeitado", "shaving", "afeitar|afeitado|barba|cuchilla|maquinilla|shaving|rasurar|depilar", "afeitar|after ?shave|gillette|cuchillas?|barba|maquinilla|depila|recortadora", "licuadora|batidora|cocina|cuchillo", "Espuma de afeitar|After shave|Cuchillas"],
    ["higiene femenina", "feminine care", "menstruacion|regla|femenino|intima|intimo|almohadilla sanitaria|tampon|compresa|periodo", "compresas?|tampon|almohadillas? sanitarias?|sanitarias|intim[ao]|salvaslip|protector(es)? diario", "ropa|perro", "Compresas|Tampones|Almohadillas sanitarias"],
    ["higiene dental", "dental care", "diente|dental|muela|boca|dentadura", "dental|dientes|colgate|enjuague bucal|hilo dental|bucal|dentadura", "", "Pasta dental|Cepillo de dientes|Enjuague bucal"],
    ["personas mayores", "older adults", "anciano|abuelo|abuela|abuelita|abuelito|viejito|viejita|tercera edad|encamado|postrado|mayores|incontinencia", "panal(es)?.{0,30}adult|para adultos|incontinencia|silla de ruedas|baston\\b|ensure|andador|muletas?\\b|tensiometro|glucometro|colchon antiescara|empapador", "cerdo|bebe|infantil|cepillo", "Pañales para adultos|Andador|Silla de ruedas"],
    ["salud", "health", "salud|medicina|medicamento|enfermo|dolor|fiebre|gripe|catarro|farmacia|vitamina|health|medicine|presion arterial|botiquin|curita|herida", "vitamina|tensiometro|glucometro|termometro|paracetamol|ibuprofeno|alcohol (70|96|isoprop|en gel)|gasas?\\b|venda\\b|curitas?|tiritas|agua oxigenada|suplemento|omega|nebulizador|complejo b|multivitamin|botiquin", "crema|champu|yogur|acondicionador|serum|locion", "Vitaminas|Alcohol|Tensiómetro"],
    ["diabetes", "diabetes", "diabetes|diabetico|diabetica|sin azucar|edulcorante|insulina", "edulcorante|sin azucar|glucometro|zero azucar|stevia|sacarina", "", "Edulcorante|Galletas sin azúcar"],
    ["fiestas y cumpleaños", "parties and birthdays", "fiesta|cumpleanos|cumple|celebracion|celebrar|birthday|party|quince|boda|aniversario", "cake|torta|globos?\\b|cumpleanos|cumple\\b|fiesta|velas?\\b|buffet|celebracion|brindis|cerveza|refresco|desechable|ensalada fria|croqueta|bocadito", "antimosquito|aromatica", "Cake|Globos|Cerveza|Refrescos|Croquetas"],
    ["Navidad", "Christmas", "navidad|nochebuena|nochevieja|fin de ano|christmas|navideno|ano nuevo", "navidad|navidena|navideno|nochebuena|turron|sidra|cava\\b|panettone|uvas|pernil|pierna de cerdo|arbol de navidad", "", "Turrón|Sidra|Pierna de cerdo|Cesta navideña"],
    ["regalos", "gifts", "regalo|regalar|sorpresa|detalle|gift|enamorado|san valentin|novia|novio|dia de la madre|dia del padre|amor|romantico", "regalo|ramo|flores|rosas\\b|girasoles|perfume|bombon|ferrero|peluche|cesta|estuche|pulsera|collar|reloj|arreglo|sorpresa|brindis", "color|rosas mosqueta", "Flores|Perfume|Bombones|Cesta|Reloj"],
    ["flores", "flowers", "flor|flores|ramo|rosa|girasol|flowers", "ramo|flores\\b|rosas (rojas|blancas|naturales)|girasoles|arreglo floral|bouquet", "champu|crema|jabon|gel|aceite|suavizante|limpia|aroma", "Ramo|Girasoles|Rosas"],
    ["apagones y energía", "power cuts and energy", "apagon|apagones|corriente|luz|energia|generador|planta|blackout|sin luz|electricidad|alumbrarse|alumbrado", "ecoflow|estacion de energia|generador|panel(es)? solar|inversor|bateria|recargable|lampara|linterna|bombillo|power ?bank|planta electrica|vela\\b|litio|farol", "afeitar|cepillo|aspiradora|secador|arroz|sazon", "Estación de energía|Lámpara recargable|Ventilador recargable|Panel solar|Linterna"],
    ["calor y ventilación", "cooling", "calor|ventilar|refrescar|fresco|aire|climatizar|clima", "ventilador|aire acondicionado|split|climatizador|abanico", "hoja|freidora|colchon|compresor", "Ventilador|Aire acondicionado|Ventilador recargable"],
    ["electrodomésticos", "appliances", "electrodomestico|equipo|appliance|aparato", "refrigerador|nevera|lavadora|olla|freidora|batidora|licuadora|microondas|cafetera|ventilador|split|televisor|plancha|freezer|congelador|horno|sandwichera|hornilla|cocina (de|electrica|a gas)", "", "Refrigerador|Lavadora|Olla arrocera|Freidora|Licuadora"],
    ["refrigeración", "fridges and freezers", "refrigerador|frigider|nevera|congelador|freezer|fridge|congelar|enfriar|frio", "refrigerador|nevera|freezer|congelador|minibar|frigorifico", "portatil de playa", "Refrigerador|Freezer|Nevera"],
    ["cocinar", "cooking", "cocinar|cocina|fogon|hornilla|cooking|calderos|utensilio", "olla|fogon|hornilla|cocina (de|electrica|a gas)|sarten|caldero|cuchillo|freidora|induccion|microondas|horno|cazuela|espumadera|tabla de cortar|vajilla", "", "Olla de presión|Olla arrocera|Cocina de inducción|Sartén"],
    ["carnes", "meat", "carne|proteina|res|meat|plato fuerte", "cerdo|pollo|\\bres\\b|bistec|picadillo|pechuga|muslo|lomo|costilla|pernil|carnero|chuleta|masas|jamon|hamburguesa|salchicha|chorizo|pavo|higado|pierna", "sazon|caldo|sopa|sabor|olla|perro|gato|chicharo", "Pollo|Cerdo|Picadillo|Bistec|Salchichas"],
    ["pescado y marisco", "fish and seafood", "pescado|marisco|mar|fish|seafood|pez", "pescado|merluza|atun|sardina|camaron|langosta|salmon|tilapia|calamar|bacalao|marisco|mejillon|pulpo|claria|filete de (pescado|merluza)|surimi", "sabor|caldo|gato|champu", "Pescado|Atún|Camarones|Langosta|Sardinas"],
    ["lácteos", "dairy", "lacteo|dairy|calcio", "leche\\b|queso|yogur|mantequilla|nata\\b|natilla|helado", "crema corporal|champu|locion|corporal|limpiadora|jabon|coco|hidratante|gel\\b", "Leche en polvo|Queso|Yogur|Mantequilla"],
    ["pan y harinas", "bread and flour", "pan|panaderia|bread|harina|masa", "pan\\b|harina|bocadito|levadura|tostada|masa (de|para)|panecillo|empanada", "panal|crema|lavar", "Pan|Harina|Pan tostado"],
    ["dulces y postres", "sweets and desserts", "dulce|postre|sweet|dessert|azucarado|goloso|reposteria", "cake|torta|flan|gelatina|helado|chocolate|caramelo|natilla|bombon|dulce de|mermelada|turron|galleta|pudin|tarta|sirope|leche condensada|churro", "crema|champu|jabon|perfume|tinte|corporal|aroma|color\\b", "Cake|Flan|Helado|Chocolate|Gelatina"],
    ["bebidas", "drinks", "bebida|tomar|sed|drink|liquido", "refresco|jugo|zumo|malta|agua (mineral|natural|con gas)|cerveza|nectar|energizante|batido|soda|vino|ron\\b|te (verde|negro|helado)|power", "crema|champu|jabon|detergente|bomba|filtro|calentador|vinagre", "Refresco|Jugo|Malta|Agua|Cerveza"],
    ["bebidas alcohólicas", "alcohol", "alcohol|trago|licor|bebida alcoholica|borrachera|curda|cantina", "cerveza|ron\\b|vino\\b|whisky|vodka|tequila|ginebra|licor|sidra|cava\\b|havana club|coctel|brandy|sangria", "vinagre|salsa|gel\\b|salchicha|cocina|cepillo", "Ron|Cerveza|Vino|Whisky|Vodka"],
    ["granos", "beans and grains", "grano|legumbre|potaje|beans", "frijol|frijoles|garbanzo|lenteja|chicharos?\\b|alubia|judia|arroz\\b", "olla|arrocera|champu|cafe|mascarilla|crema", "Frijoles negros|Garbanzos|Lentejas|Chícharos"],
    ["despensa básica", "pantry basics", "mandado|mandados|compra|despensa|basico|canasta|viveres|groceries|factura|jaba|comida|alimento|food|hambre", "arroz\\b|aceite (de|vegetal)|azucar|frijol|pasta\\b|espagueti|sal\\b|cafe\\b|leche en polvo|huevos|harina|pure de tomate|pollo|atun", "crema|champu|jabon|dental|argan|corporal|capilar|sin azucar|cabello|ricino|color\\b|olla|arrocera|cafetera|panal|mascarilla", "Arroz|Aceite|Azúcar|Frijoles|Huevos|Combos de comida"],
    ["viandas y vegetales", "root vegetables and greens", "name|yuca|calabaza|quimbombo|vianda|vegetal|verdura|ensalada|agro|hortaliza|vegetable|agromercado", "vianda|malanga|yuca|boniato|platano|calabaza|papas?\\b|tomates?\\b|cebolla|ajo\\b|pimiento|pepino|aguacate|zanahoria|lechuga|col\\b|vegetales|verduras|remolacha|ensalada", "jabon|galleta|vinagre|sopa|cuadrito|troceado|frita|salsa|pure|pasta|sazon|chips|snack|crema|champu|sabor|polvo|frito", "Viandas|Malanga|Cebolla|Ajo|Tomate"],
    ["frutas", "fruit", "fruta|fruit", "fruta|mango|guayaba|pina\\b|platano|naranja|manzana|uvas?\\b|fruta bomba|melon|sandia|limon(es)?\\b|aguacate|coctel de frutas|melocoton", "jugo|refresco|nectar|zumo|sabor|aroma|champu|jabon|crema|gel|detergente|helado|yogur|mermelada|caramelo|gelatina|lavavajillas|perfume|galleta|limpia|te\\b|suavizante|desodorante|ambientador|talco|pimienta|infusion|sorbeto", "Mango|Piña|Naranja|Fruta en almíbar"],
    ["condimentos y salsas", "seasonings and sauces", "condimento|sazon|sazonar|especia|salsa|adobo|seasoning|sauce", "sazon|salsa|adobo|comino|pimienta|oregano|ketchup|mayonesa|mostaza|vinagre|caldo|perejil|ajo en polvo|laurel|achiote|bijol|condiment|canela|curry", "champu|crema|carne condimentada", "Sazón|Ketchup|Mayonesa|Vinagre|Caldo"],
    ["pastas", "pasta", "espagueti|espaguetis|macarron|coditos|fideos|italiano|italiana|pizza", "espagueti|spaguetti|macarron|codito|fideo|penne|lasana|pizza|tallarin|salsa de tomate|pure de tomate", "", "Espaguetis|Pizza|Coditos|Puré de tomate"],
    ["conservas", "canned food", "conserva|lata|enlatado|enlatada|canned|sin refrigerador|no perecedero", "lata\\b|enlatad|conserva|sardina|atun|jamonada|spam\\b|almibar|macedonia|oderich", "cerveza|refresco|malta|bebida", "Atún|Sardinas|Carne enlatada|Aceitunas"],
    ["comida preparada", "ready meals", "almuerzo|cena|comida hecha|comida lista|cocinado|cocinada|restaurante|lunch|dinner|plato", "cena\\b|almuerzo|buffet|pizza|arroz frito|cajita|asado|asada|croqueta|hamburguesa|empanada|paella|lasana|plato de", "olla|parrilla|desechable", "Pizza|Cajita|Arroz frito|Croquetas"],
    ["mascotas", "pets", "mascota|perro|gato|perrito|gatito|pet|dog|cat|cachorro|pienso", "perros?\\b|gatos?\\b|mascotas?\\b|pienso|antipulgas|arena para|cachorro|canino", "perro caliente|perros calientes|pan (de |para )?perro", "Comida para perros|Comida para gatos|Mascotas"],
    ["escuela y oficina", "school and office", "escuela|colegio|escolar|oficina|school|utiles|clases", "mochila|libreta|cuaderno|boligrafo|lapiz|colores|escolar|lunchera|calculadora|pegamento|regla\\b|tijera|plumon|uniforme|zapatillas|estuche escolar", "tinte|ventilador|labios|ojos", "Mochila|Libreta|Lunchera|Colores"],
    ["herramientas y construcción", "tools and building", "herramienta|construccion|construir|reparar|arreglar|obra|pintar|ferreteria|tool|albanil|cemento", "taladro|destornillador|martillo|cemento|pintura|brocha|azulejo|candado|llave (ajustable|inglesa|stilson)|tornillo|cinta (aislante|adhesiva)|sierra|amoladora|impermeabilizante|breaker|cable electrico|silicona|lavamanos|inodoro|fregadero|soldad|cerradura|toma ?corriente|interruptor", "ojos|unas|molde", "Taladro|Cemento|Pintura|Candado|Breaker"],
    ["agua: bombas, tanques y filtros", "water pumps, tanks and filters", "tanque|bomba|turbina|filtro|cisterna|plomeria|pila de agua|gotera", "bomba (de|para|sumergible)|tanque|filtro de agua|turbina|ducha|grifo|manguera|calentador|control automatico", "aceite|cafe|gasolina", "Bomba de agua|Filtro de agua|Ducha eléctrica|Calentador"],
    ["motos, bicis y transporte", "motorbikes and bikes", "moto|motorina|bicicleta|triciclo|transporte|bike|carro|auto|coche|goma", "moto\\b|motorina|bicicleta|triciclo|casco|neumatico|goma de|camara de|scooter|aceite de motor|bateria (de|para) (moto|auto|carro)|cargador de bateria", "galleta|bebe", "Bicicleta|Moto eléctrica|Casco"],
    ["celulares y accesorios", "phones and accessories", "celular|telefono|movil|phone|smartphone|iphone|cargador|audifono|auricular", "celular|iphone|samsung galaxy|redmi|xiaomi|tecno\\b|infinix|motorola|cargador (usb|de pared|rapido|inalambrico)|audifono|auricular|power ?bank|cable (usb|tipo|de carga)|cover|funda|esim|protector de pantalla|smartphone", "colchon|sofa|almohada", "Celular Samsung|Audífonos|Cargador|Power bank"],
    ["televisión y sonido", "TV and sound", "televisor|televisores|tv|tele|musica|bocina|sonido|speaker|altavoz|radio|pelicula", "televisor|smart ?tv|\\btv\\b|bocina|altavoz|barra de sonido|radio\\b|microfono|parlante|tv ?box|caja decodificadora", "microondas", "Televisor|Bocina|Radio|Micrófono"],
    ["informática", "computers", "computadora|laptop|ordenador|pc|computer|internet|wifi|impresora", "laptop|computadora|ordenador|tablet\\b|mouse|teclado|memoria (usb|flash|sd)|router|impresora|monitor|disco duro|usb\\b|wifi", "lampara|ventilador|linterna|bascula|bombillo", "Laptop|Tablet|Memoria USB|Router"],
    ["muebles y dormitorio", "furniture and bedroom", "mueble|cama|dormir|cuarto|dormitorio|colchon|almohada|sabana|furniture|sala|casa|hogar|decoracion", "colchon|sabana|almohada|cama\\b|silla\\b|mesa (de|plegable|redonda)|sofa|armario|cortina|estante|butaca|toalla|frazada\\b|edredon|comoda|espejo|ventilador de techo", "cocina|piso|ruedas|sanitaria|bebe", "Colchón|Sábanas|Almohada|Silla|Cortinas"],
    ["ropa", "clothes", "ropa|vestir|vestido|camisa|pantalon|clothes|blusa|camiseta|ropa interior|pulover", "camiseta|vestido|pantalon|blusa|camisa|short\\b|bikini|traje de bano|ropa interior|boxer|calcetin|medias\\b|pijama|sujetador|blumer|calzoncillo|pulover|gorra|abrigo|falda", "detergente|jabon", "Camiseta|Vestido|Bikini|Ropa interior"],
    ["calzado", "shoes", "zapato|zapatilla|tenis|chancleta|calzado|sandalia|shoes|bota", "zapat|tenis\\b|chancleta|sandalia|chancla|botas?\\b|calzado|crocs", "mesa", "Zapatillas|Chancletas|Sandalias"],
    ["playa y verano", "beach and summer", "playa|piscina|verano|beach|vacaciones|campismo|camping|sol", "playa|piscina|inflable|protector solar|bikini|traje de bano|camping|sombrilla|nevera portatil|salvavidas|tienda de campana|toalla de playa", "", "Protector solar|Traje de baño|Inflable|Nevera portátil"],
    ["mosquitos e insectos", "mosquitoes and insects", "mosquito|insecto|cucaracha|insecticida|repelente|raton|hormiga|bicho|mosquitero", "mosquito|repelente|insecticida|cucaracha|mosquitero|insectos|raticida|veneno", "", "Repelente|Insecticida|Mosquitero"],
    ["ofertas", "deals", "oferta|rebaja|descuento|ganga|sale|deal|promocion|rebajado", null, "", "Combos|Pollo|Aceite|Detergente"],
    ["combos", "combos", "combo|pack|paquete|lote|surtido|variado", "combo\\b|pack\\b", "", "Combo de comida|Combo de aseo|Combo desayuno|Combo navideño"]
  ].map(function (t) {
    return { es: t[0], en: t[1], pide: new RegExp("^(?:" + t[2] + ")$"), frases: t[2].split("|").filter(function (x) { return x.indexOf(" ") > 0; }), palabras: t[2].split("|").filter(function (x) { return x.indexOf(" ") < 0; }),
      si: t[3] && new RegExp("\\b(?:" + t[3] + ")"), no: t[4] && new RegExp("\\b(?:" + t[4] + ")"), ideas: t[5].split("|") };
  });
  // Palabras que no dicen qué se busca.
  var NADA = {}; ("a al algo algun alguna algunos algunas ahi aqui asi articulo articulos barata barato baratas baratos buena bueno buscar busco buen cosa cosas cuba cubano comprar compro como con cual dame de del desde donde economica economico economicos el ella en es esta este esto familia favor hay hacer hola la las le lo los mas mandar me mejor mejores mi mis mucho muy necesito o para pa por porfavor precio producto productos puedo q que quiero regalame relacionado se ser si sin sobre su sus tener tengo tienen tipo todo toda todos todas un una unas uno unos usar y ya enviar envio " +
    "the for of and some something things stuff want need buy cheap any to my").split(" ").forEach(function (w) { NADA[w] = 1; });
  // Cómo se dice en Cuba y cómo lo escribe la tienda.
  var IGUAL = { puerco: "cerdo", cerdo: "puerco", macho: "cerdo", frigider: "refrigerador", refrigerador: "nevera", nevera: "refrigerador", culero: "panal", panal: "culero", champu: "shampoo", shampoo: "champu", blumer: "braga", bombilla: "bombillo", bombillo: "bombilla", mani: "cacahuete", cacahuete: "mani", jugo: "zumo", zumo: "jugo", papa: "patata", patata: "papa", televisor: "tv", tv: "televisor", celular: "movil", movil: "celular", audifono: "auricular", auricular: "audifono", yogurt: "yogur", yogur: "yogurt", ketchup: "catsup", catsup: "ketchup", espagueti: "spaguetti", tenis: "zapatilla", bocina: "altavoz", altavoz: "bocina", fosforera: "encendedor", encendedor: "fosforera", split: "aire acondicionado", chicharo: "guisante", guisante: "chicharo", habichuela: "judia", pullover: "camiseta", pulover: "camiseta", jaba: "bolsa", cubalibre: "ron", estropajo: "esponja", lejia: "cloro", cloro: "lejia", planta: "generador", moto: "motorina", bistec: "bisteck", perrito: "salchicha", pasta: "pasta" };

  /* ---------- índice ---------- */
  var IDX = null, VOC = null, FON = null, FRASES = null;
  // Suena igual aunque se escriba distinto: aseite, aros, bevida, jabom.
  function suena(w) { return w.replace(/h/g, "").replace(/v/g, "b").replace(/z/g, "s").replace(/c(?=[ei])/g, "s").replace(/qu(?=[ei])/g, "k").replace(/[cq]/g, "k").replace(/ll/g, "y").replace(/g(?=[ei])/g, "j").replace(/x/g, "s").replace(/m$/, "n").replace(/(.)\1+/g, "$1"); }
  function indice() {
    if (IDX) return;
    IDX = []; VOC = {}; FON = {}; FRASES = {};
    W.visibleProducts().forEach(function (p) {
      var n = norm(p.name), t = trozos(p.name), r = {}, ro = p.name.replace(/[«»"“”()]/g, " ").split(/\s+/).filter(Boolean);
      t.forEach(function (w) { var z = raiz(w); r[z] = 1; if (w.length > 3 && !/\d/.test(w)) VOC[z] = (VOC[z] || 0) + 1; });
      var ing = typeof W.CC_enName === "function" ? norm(W.CC_enName(p.name)) : "";
      IDX.push({ p: p, n: n, r: r, h: " " + trozos(p.name + " " + p.store + " " + p.cat + " " + ing).join(" ") });
      for (var k = 2; k <= 3; k++) { if (ro.length < k) break; var f = ro.slice(0, k), u = norm(f[k - 1]); if (/[\d,+:/]/.test(f.join(" ").replace(/,$/, "")) || NADA[u] || u.length < 3) continue; var c = norm(f.join(" ")); (FRASES[c] = FRASES[c] || { t: f.join(" ").toLowerCase(), n: 0 }).n++; }
    });
    TEMAS.forEach(function (t) { t.palabras.forEach(function (w) { var z = raiz(w); VOC[z] = (VOC[z] || 0) + 12; }); });
    Object.keys(IGUAL).forEach(function (w) { VOC[w] = (VOC[w] || 0) + 3; });
    Object.keys(VOC).forEach(function (w) { var s = suena(w); if (!FON[s] || VOC[w] > VOC[FON[s]]) FON[s] = w; });
  }
  function tiene(o, t) { // t: raíz. Las palabras cortas (ron, pan, sal) tienen que ser la palabra entera.
    if (o.r[t]) return true; if (t.length <= 3) return false;
    return o.h.indexOf(" " + t) !== -1 || (t.length >= 6 && o.h.indexOf(t) !== -1);
  }
  function casa(o, t) { if (tiene(o, t)) return true; var g = IGUAL[t]; return !!g && (g.indexOf(" ") > 0 ? o.n.indexOf(g) !== -1 : tiene(o, raiz(g))); }
  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return 9; var p = [], q, i, j, m;
    for (j = 0; j <= b.length; j++) p[j] = j; var pp = null;
    for (i = 1; i <= a.length; i++) { q = [i]; m = i; for (j = 1; j <= b.length; j++) { var v = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, pp[j - 2] + 1); q[j] = v; if (v < m) m = v; } if (m > max) return 9; pp = p; p = q; }
    return p[b.length];
  }
  function corrige(t) {
    if (t.length < 3 || /\d/.test(t)) return null; var s = FON[suena(t)]; if (s && s !== t && VOC[s] >= 3) return s;
    if (t.length < 4) return null; var max = t.length >= 7 ? 2 : 1, me = null, mp = 0;
    Object.keys(VOC).forEach(function (w) { if (VOC[w] < 3) return; var d = dist(t, w, max); if (d > max || (d > 1 && w.slice(0, 2) !== t.slice(0, 2))) return; var v = Math.log(1 + VOC[w]) - d * 4 + (w[0] === t[0] ? 1.5 : 0); if (me === null || v > mp) { me = w; mp = v; } });
    return me;
  }

  /* ---------- entender la búsqueda ---------- */
  var memo = {}, nmemo = 0;
  function temasDe(toks, bruto) { return TEMAS.filter(function (t) { return toks.some(function (w) { return t.pide.test(w) || t.palabras.some(function (x) { return raiz(x) === w; }); }) || t.frases.some(function (f) { return (" " + bruto + " ").indexOf(" " + f + " ") !== -1; }); }); }
  function cuantos(t) { if (t.n == null) { var f = del(t); t.n = IDX.filter(f).length; } return t.n; }
  function suyo(t, w) { return t.pide.test(w) || t.palabras.some(function (x) { return raiz(x) === w; }) || t.frases.some(function (f) { return f.split(" ").map(raiz).indexOf(w) !== -1; }); }
  function del(t) { return function (o) { if (!t.si) return !!o.p.was; return t.si.test(o.n) && !(t.no && t.no.test(o.n)); }; }
  function plan(q) {
    var k = norm(q).trim().replace(/\s+/g, " "); if (memo[k]) return memo[k]; if (++nmemo > 60) { memo = {}; nmemo = 1; }
    indice();
    var todos = trozos(k), P = { q: k, s: {}, n: 0, modo: "normal", tema: null, corr: "" };
    // «hasta 10 euros», «menos de 20»: tope de precio en la moneda que se está viendo. «Barato»: primero lo más barato.
    var tp = /(?:menos de|hasta|maximo|max|por debajo de|under|less than)\s*(\d+(?:[.,]\d+)?)\s*(euros?|eur|dolares|usd|pesos)?|(\d+)\s*(?:euros?|dolares|usd)\b/.exec(k);
    if (tp) { P.tope = parseFloat((tp[1] || tp[3]).replace(",", ".")); todos = trozos(k.replace(tp[0], " ")); }
    P.barato = /\b(barat[oa]s?|economic[oa]s?|cheap)\b/.test(k);
    function mete(f, punt) { var c = 0; IDX.forEach(function (o) { if (P.s[o.p.id] != null || (P.tope && W.convert(o.p, W.state.cur) > P.tope) || !f(o)) return; P.s[o.p.id] = typeof punt === "function" ? punt(o) : punt; P.n++; c++; }); return c; }
    function busca(toks) {
      var todas = function (o) { return toks.every(function (w) { return casa(o, w); }); }, T = temasDe(toks, k);
      if (!T.length) return toks.length ? mete(todas, 3000) : 0;
      T.sort(function (a, b) { function v(t) { return toks.filter(function (w) { return suyo(t, w); }).length + (t.frases.some(function (f) { return (" " + k + " ").indexOf(" " + f + " ") !== -1; }) ? 2 : 0); } return v(b) - v(a) || cuantos(a) - cuantos(b); });
      var t = T[0], en2 = del(t), otros = toks.filter(function (w) { return !T.some(function (x) { return suyo(x, w); }); }), fuera = function (o) { return !!(t.no && t.no.test(o.n)); };
      P.tema = t;
      var ex = mete(function (o) { return todas(o) && (en2(o) || !t.si); }, 3000), solo = mete(function (o) { return todas(o) && !fuera(o); }, otros.length ? 2600 : 1500);
      if (!otros.length) { mete(en2, 2000); if (P.n) P.modo = "tema"; return P.n; }
      var mix = mete(function (o) { return en2(o) && otros.every(function (w) { return casa(o, w); }); }, 2500);
      if (ex + solo + mix < 12) { mete(en2, function (o) { return 1000 + 300 * toks.filter(function (w) { return casa(o, w); }).length; }); if (P.n) P.modo = ex + solo + mix ? "tema" : "parecido"; }
      return P.n;
    }
    var util = todos.filter(function (w) { return !NADA[w]; }).map(raiz);
    if (!util.length) { // «cosas», «algo barato»: ideas
      var lit = todos.length === 1 && todos[0].length > 1 ? mete(function (o) { return o.r[raiz(todos[0])] || o.h.indexOf(todos[0]) !== -1; }, 3000) : 0;
      if (lit < 5) { P.s = {}; P.n = 0; if (P.tope) mete(function (o) { return o.p.stock !== "out"; }, 1000); else popular(P); P.modo = "general"; } return memo[k] = P;
    }
    if (busca(util)) {
      // Hay algo, pero poco, y suena igual que otra palabra mucho más común: «aros» → «arroz».
      if (util.length === 1 && P.n < 25 && P.modo === "normal") { var lt = todos.filter(function (w) { return !NADA[w]; })[0], z = FON[suena(lt)] || FON[suena(util[0])]; if (z && z !== util[0] && VOC[z] > 20 && VOC[z] > 5 * (VOC[util[0]] || 0)) P.quiza = z; }
      return memo[k] = P;
    }
    // nada tal cual: ¿está mal escrito?
    var cam = false, arr = util.map(function (w) { if (VOC[w] || IDX.some(function (o) { return tiene(o, w); })) return w; var c = corrige(w); if (c) { cam = true; return c; } return w; });
    if (cam && busca(arr)) { P.corr = arr.join(" "); if (P.modo === "normal") P.modo = "corregido"; return memo[k] = P; }
    // lo que más se parezca: productos con alguna de las palabras, primero las que más dicen
    var peso = {}; arr.forEach(function (w) { var c = 0; IDX.forEach(function (o) { if (casa(o, w)) c++; }); peso[w] = c ? Math.log(IDX.length / c) : 0; });
    var mejor = 0, cand = []; IDX.forEach(function (o) { var v = 0; arr.forEach(function (w) { if (peso[w] && casa(o, w)) v += peso[w]; }); if (v) { cand.push([o.p.id, v]); if (v > mejor) mejor = v; } });
    if (cand.length) { cand.forEach(function (c) { if (c[1] >= mejor * .5) { if (!P.tope || W.convert(W.findProduct(c[0]), W.state.cur) <= P.tope) P.s[c[0]] = Math.round(2000 * c[1] / mejor); P.n++; } }); P.modo = "parecido"; return memo[k] = P; }
    // aún empezando a escribir: principio de palabra
    if (mete(function (o) { return arr.every(function (w) { return o.h.indexOf(w) !== -1; }); }, 1500)) return memo[k] = P;
    popular(P); return memo[k] = P;
  }
  function popular(P) {
    P.modo = "ideas"; var por = {};
    W.visibleProducts().filter(function (p) { return p.stock !== "out" && p.img; }).sort(function (a, b) { return (W.popScore ? W.popScore(b) - W.popScore(a) : 0); }).some(function (p) { var c = por[p.cat] = (por[p.cat] || 0) + 1; if (c <= 16) { P.s[p.id] = 100 - c; P.n++; } return P.n >= 80; });
  }
  W.CC_busca = plan;

  /* ---------- enganche: solo lo que se escribe en los buscadores; el resto de la web busca como siempre ---------- */
  var antes = W.matchesQuery, antesR = W.relScore, antesC = W.renderCatalog, antesG = W.recordSearch;
  function escrito(q) { var k = norm(q).trim(); return k && ["q", "catSearch", "pedSearch", "cmpSearch"].some(function (i) { var e = D.getElementById(i); return e && norm(e.value).trim() === k; }); }
  W.matchesQuery = function (p, q) { try { if (escrito(q)) return plan(q).s[p.id] != null; } catch (e) { } return antes(p, q); };
  W.relScore = function (p, q) { try { if (escrito(q)) { var P = plan(q), c = P.corr || trozos(q).filter(function (w) { return !NADA[w]; }).join(" "); if (P.barato || P.modo === "general") return (P.s[p.id] || 0) + (P.barato || P.tope ? 400 - Math.min(400, W.toEUR(p) * 4) : 0);
      var g = c.split(" ").map(function (w) { return IGUAL[raiz(w)] || w; }).join(" "); return (P.s[p.id] || 0) + Math.min(Math.max(antesR(p, c || q), antesR(p, g || q) - 1), 400); } } catch (e) { } return antesR(p, q); };
  if (antesG) W.recordSearch = function (q) { try { var m = plan(q).modo; if (m === "ideas" || m === "parecido" || m === "general") return; } catch (e) { } return antesG(q); };

  /* ---------- el mismo producto de varios vendedores, en una sola tarjeta ---------- */
  var grupo = {};
  var TAM = /\d\s*(kg|g|gr|ml|cl|l|lt|lb|lbs|oz|u|ud|uds|unidades|w|mah|btu|pulgadas)\b/;
  function clave(p) { var t = trozos(p.name); return (t.length > 3 || (t.length > 2 && TAM.test(norm(p.name))) ? "" : p.store + "|") + t.join(" "); }
  function vendedor(p) { var m = /\/negocio\/([^/]+)\//.exec(p.url || ""); return m ? m[1].replace(/[-_]?\d+$/, "").replace(/[-_]+/g, " ").replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }) : p.store; }
  var PROV = { "sancti spiritus": "cabaiguan|sancti spiritus|trinidad", "la habana": "habana|palatino|vedado", "villa clara": "villa clara|santa clara" };
  function cercano(p) { var S = W.state; if (!S.prov) return false; var v = norm(vendedor(p)), z = norm(S.prov); return new RegExp(PROV[z] || z).test(v) || !!(S.muni && v.indexOf(norm(S.muni)) !== -1); }
  W.CC_agrupa = function (lista) {
    try {
      var S = W.state; if (S.favOnly || S.recentOnly) { grupo = {}; return lista; }
      var G = {}, rep = {}; lista.forEach(function (p) { var k = clave(p); (G[k] = G[k] || []).push(p); });
      Object.keys(G).forEach(function (k) { var g = G[k]; g.forEach(function (p) { p._c = cercano(p) ? 0 : 1; }); var r = g.slice().sort(function (a, b) { return (a.stock === "out") - (b.stock === "out") || a._c - b._c || W.toEUR(a) - W.toEUR(b); })[0]; rep[r.id] = 1; if (g.length > 1) grupo[r.id] = g; else delete grupo[r.id]; });
      return lista.filter(function (p) { return rep[p.id]; });
    } catch (e) { return lista; }
  };
  // Listas que no ordenan por relevancia (Pedir desde Cuba y el buscador de Comparar): lo exacto, arriba.
  W.CC_ordena = function (lista, q) {
    lista = W.CC_agrupa(lista); if (!q || !String(q).trim()) return lista;
    try { var R = {}; lista.forEach(function (p) { R[p.id] = W.relScore(p, q); }); return lista.slice().sort(function (a, b) { return (a.stock === "out") - (b.stock === "out") || R[b.id] - R[a.id] || W.toEUR(a) - W.toEUR(b); }); } catch (e) { return lista; }
  };
  function T(a, b) { return en() ? b : a; }
  function precio(p) { return W.fmt(W.convert(p, W.state.cur), W.state.cur); }
  function ventana(titulo, sub) {
    var bd = el("div", "s2-bd"), v = el("div", "s2-inst s2-vds"), c = el("div", "s2-icab"), t = el("div"), x = el("button", "lst-x s2-ix", "×"), vuelve = D.activeElement;
    v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", titulo); x.type = "button"; x.setAttribute("aria-label", T("Cerrar", "Close"));
    t.appendChild(el("h3", "", titulo)); if (sub) t.appendChild(el("p", "", sub)); c.appendChild(t); c.appendChild(x); v.appendChild(c);
    function fuera() { D.removeEventListener("keydown", tecla, true); bd.remove(); v.remove(); if (vuelve && vuelve.isConnected) vuelve.focus({ preventScroll: true }); }
    function tecla(e) { if (e.key === "Escape") { e.stopPropagation(); fuera(); } else if (e.key === "Tab") { var F = Array.prototype.slice.call(v.querySelectorAll("button,a[href]")), k = F.indexOf(D.activeElement); e.preventDefault(); F[(k + (e.shiftKey ? F.length - 1 : 1)) % F.length].focus(); } }
    bd.addEventListener("click", fuera); x.addEventListener("click", fuera); D.addEventListener("keydown", tecla, true); D.body.appendChild(bd); D.body.appendChild(v); x.focus({ preventScroll: true }); return v;
  }
  function vendedores(id) {
    var g = (grupo[id] || []).slice().sort(function (a, b) { return (a.stock === "out") - (b.stock === "out") || a._c - b._c || W.toEUR(a) - W.toEUR(b); }); if (!g.length) return;
    var v = ventana(g[0].name, T("Mismo nombre, del más barato al más caro. Confirma en la tienda que es lo que buscas y que reparte donde vive tu familia.", "Same name, cheapest first. Check that the store delivers where your family lives.")), ul = el("ul", "s2-vl");
    g.forEach(function (p) { var li = el("li"), a = el("a"), i = el("span"); a.href = W.purl(p); a.target = "_blank"; a.rel = W.linkRel(p.store); i.appendChild(el("b", "", vendedor(p))); if (vendedor(p) !== p.store) i.appendChild(el("em", "", p.store)); if (p.stock === "out") i.appendChild(el("small", "", T("Agotado", "Out of stock"))); a.appendChild(i); a.appendChild(el("span", "s2-vp", precio(p))); li.appendChild(a); ul.appendChild(li); });
    v.appendChild(ul);
  }
  D.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-s2v]"); if (b) { e.preventDefault(); e.stopPropagation(); vendedores(b.getAttribute("data-s2v")); } }, true);
  function rotulo(k) {
    var g = grupo[k]; if (!g) return ""; var n = {}, ti = {}; g.forEach(function (p) { n[p.store + vendedor(p)] = 1; ti[p.store] = 1; }); n = Object.keys(n).length; ti = Object.keys(ti).length;
    return ti > 1 ? T("En " + ti + " tiendas: compara", "At " + ti + " stores: compare") : n > 1 ? T("Lo venden " + n + " negocios", n + " sellers") : T(g.length + " opciones", g.length + " options");
  }
  W.CC_vende = function (id, antes) { var r = rotulo(id); if (!r) return null; var b = el("button", "s2-vend", r); b.type = "button"; b.addEventListener("click", function (e) { e.stopPropagation(); if (antes) antes(); vendedores(id); }); return b; };
  function marcas(caja, donde, id, texto) {
    Array.prototype.forEach.call(caja, function (c) {
      var k = id(c), g = k && grupo[k], s = c.querySelector(donde); if (!g || !s || c.querySelector(".s2-vend,.s2-vt")) return;
      if (texto) { s.insertAdjacentElement("afterend", el("span", "s2-vt", rotulo(k).split(":")[0])); return; }
      var b = el("button", "s2-vend", rotulo(k)); b.type = "button"; b.setAttribute("data-s2v", k); s.insertAdjacentElement("afterend", b);
    });
  }

  /* ---------- lo que se enseña encima de los resultados ---------- */
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function firma(x) { return trozos(x).filter(function (w) { return !NADA[w]; }).map(raiz).join(" "); }
  function ideas(q, max) {
    var P = plan(q), out = [], ya = {}; ya[firma(P.q)] = 1;
    function add(x) { var f = firma(x), m; if (out.length >= max || ya[f]) return; m = plan(x).modo; if (m === "ideas" || m === "parecido" || m === "corregido") return; ya[f] = 1; out.push(x); }
    if (P.quiza) add(mayus(P.quiza === "arroz" ? "arroz" : P.quiza));
    if (P.tema) P.tema.ideas.forEach(add);
    var t = trozos(P.corr || P.q).filter(function (w) { return !NADA[w]; }).map(raiz);
    if (t.length && (P.modo === "normal" || P.modo === "corregido" || P.modo === "tema")) Object.keys(FRASES).filter(function (f) { return FRASES[f].n >= 4 && t.every(function (w) { return (" " + f).indexOf(" " + w) !== -1 && (w.length > 3 || f.split(" ").map(raiz).indexOf(w) !== -1); }); }).sort(function (a, b) { return FRASES[b].n - FRASES[a].n; }).slice(0, 14).forEach(function (f) { if (!Object.keys(ya).some(function (y) { return y !== firma(P.q) && y.length > 3 && (y.indexOf(firma(f)) === 0 || firma(f).indexOf(y) === 0); })) add(mayus(FRASES[f].t)); });
    if (!P.tema && out.length < 3 && P.n && P.modo !== "ideas" && P.modo !== "general") { // ¿de qué tema son los resultados? se ofrece lo de al lado
      var m = [], S = IDX.filter(function (o) { return P.s[o.p.id] != null; }).slice(0, 120); TEMAS.forEach(function (x) { if (!x.si) return; var f = del(x), c = S.filter(f).length; if (c >= S.length * .5) m.push([x, c / S.length - cuantos(x) / IDX.length]); });
      m.sort(function (a, b) { return b[1] - a[1]; }); if (m[0]) m[0][0].ideas.forEach(add);
    }
    if (P.modo === "ideas" || P.modo === "general" || (P.modo === "parecido" && !P.tema)) ["Combos", "Pollo", "Arroz", "Leche en polvo", "Aceite", "Aseo", "Cosas para bebé", "Apagones"].forEach(add);
    return out;
  }
  function frase(P, q) {
    var tope = P.tope ? T(" hasta ", " up to ") + W.fmt(P.tope, W.state.cur) : "";
    if (P.quiza) return T("¿Buscabas «" + P.quiza + "»?", "Did you mean “" + P.quiza + "”?");
    if (P.modo === "general") return tope ? T("Productos", "Products") + tope : P.barato ? T("Lo más buscado, del más barato al más caro", "Most popular, cheapest first") : T("Ideas para ti", "Ideas for you");
    if (P.modo === "tema") return T("Todo lo de " + P.tema.es, "Everything for " + P.tema.en) + tope;
    if (P.modo === "corregido") return T("No hay «" + q + "». Te enseñamos «" + P.corr + "»", "Nothing for “" + q + "”. Showing “" + P.corr + "”");
    if (P.modo === "parecido") return T("No hay nada exacto para «" + q + "». Esto es lo más parecido", "No exact match for “" + q + "”. These are the closest");
    if (P.modo === "ideas") return T("No hay nada para «" + q + "». Mira lo que más se busca", "Nothing for “" + q + "”. Here is what people look for most");
    return tope ? T("Resultados", "Results") + tope : "";
  }
  function tira(caja, q, usa, titulo) {
    caja.textContent = ""; var k = q.trim(); if (k.length > 40) k = k.slice(0, 40) + "…"; var P = k ? plan(q) : null, f = P ? frase(P, k) : titulo; if (f) caja.appendChild(el("p", "s2-bf", f));
    var L = k ? ideas(q, 7) : ["Combos", "Pollo", "Leche en polvo", "Cosas para bebé", "Apagones", "Aseo", "Regalos", "Desayuno"]; if (!L.length) { caja.hidden = !f; return; }
    var r = el("div", "s2-bc"); r.setAttribute("role", "group"); r.setAttribute("aria-label", T("Sugerencias de búsqueda", "Search suggestions"));
    L.forEach(function (s) { var b = el("button", "", s); b.type = "button"; b.addEventListener("click", function () { usa(s); }); r.appendChild(b); }); caja.appendChild(r); caja.hidden = false;
  }
  // Al buscar, los productos suben: la etiqueta de la búsqueda y la del orden automático repetían lo que ya se ve.
  var ac = $("#activeChips"), panel = $("#panel-catalogo");
  function limpia() {
    if (!ac) return; var quedan = 0, borra = null;
    Array.prototype.forEach.call(ac.children, function (c) { var x = c.textContent.trim(); if (/^(Borrar todo|Clear all)/i.test(x)) { borra = c; return; } var z = /^(Búsqueda|Search)\s*:/i.test(x) || /^(Orden|Sort(ed)?( by)?)\s*:\s*(Más relevantes|Most relevant)/i.test(x); c.style.display = z ? "none" : ""; if (!z) quedan++; });
    if (borra) borra.style.display = quedan ? "" : "none"; ac.style.display = quedan ? "" : "none";
  }
  if (ac) new MutationObserver(limpia).observe(ac, { childList: true });
  var cs = $("#catSearch"), zona = el("div", "s2-busca"), rl = $("#panel-catalogo .results-line"), vac = $("#emptyState"), rel = el("div", "s2-rel"); zona.hidden = true; zona.setAttribute("aria-live", "polite");
  if (rl) rl.parentNode.insertBefore(zona, rl); if (vac) { rel.hidden = true; vac.insertAdjacentElement("afterend", rel); }
  function pon(s) { if (W.setQuery) W.setQuery(s, true); else { cs.value = s; cs.dispatchEvent(new Event("input", { bubbles: true })); } if (D.activeElement === cs) cs.blur(); }
  function trasPintar() {
    var q = (W.state.q || "").trim();
    marcas(D.querySelectorAll("#grid > .card"), ".store", function (c) { var b = c.querySelector("[data-qv-name]"); return b && b.getAttribute("data-qv-name"); });
    if (q.length > 1) tira(zona, q, pon); else zona.hidden = true;
    rel.textContent = ""; rel.hidden = true; limpia(); if (panel) panel.classList.toggle("s2-con-q", !!q);
    if (vac && !vac.hidden && q && !W.state.favOnly && !W.state.recentOnly) { // los filtros lo esconden todo: se enseña lo que sí hay
      var P = plan(q), L = W.visibleProducts().filter(function (p) { return P.s[p.id] != null; }).sort(function (a, b) { return (a.stock === "out") - (b.stock === "out") || W.relScore(b, q) - W.relScore(a, q) || W.toEUR(a) - W.toEUR(b); }), vis = {}; L = L.filter(function (p) { var k = clave(p); return vis[k] ? 0 : vis[k] = 1; });
      if (L.length) {
        rel.appendChild(el("h3", "", T("Con tus filtros no sale, pero en la web sí hay", "Your filters hide it, but we do have")));
        var g = el("div", "s2-rl"); L.slice(0, 8).forEach(function (p) { var b = el("button", "s2-rc"), f = el("span", "s2-rf"); b.type = "button"; f.innerHTML = p.img ? W.imgTag(p) : ""; b.appendChild(f); b.appendChild(el("b", "", p.name)); b.appendChild(el("small", "", p.store)); b.appendChild(el("span", "s2-vp", precio(p))); b.addEventListener("click", function () { W.openQuickView(p.id); }); g.appendChild(b); }); rel.appendChild(g); rel.hidden = false;
      }
    }
  }
  W.renderCatalog = function () { var r = antesC.apply(this, arguments); try { trasPintar(); } catch (e) { } return r; };
  new MutationObserver(function () { try { Array.prototype.forEach.call(D.querySelectorAll("#grid .s2-vend"), function (b) { b.remove(); }); trasPintar(); } catch (e) { } }).observe(D.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // Inicio: ideas al tocar el buscador.
  var q0 = $("#q"); if (q0) {
    var z0 = el("div", "s2-busca s2-b0"), campo = q0.closest(".field") || q0.parentNode; z0.hidden = true; campo.appendChild(z0);
    q0.addEventListener("focus", function () { if (!q0.value.trim()) tira(z0, "", function (s) { q0.value = s; var b = $("#searchBtn"); if (b) b.click(); }, T("Ideas para buscar", "Search ideas")); });
    q0.addEventListener("input", function () { if (q0.value.trim()) z0.hidden = true; });
  }
  // Pedir desde Cuba.
  var ps = $("#pedSearch"), pr = $("#pedResults"); if (ps && pr) {
    var zp = el("div", "s2-busca"); zp.hidden = true; ps.insertAdjacentElement("afterend", zp);
    new MutationObserver(function () {
      try {
        marcas(pr.querySelectorAll(".ped-row"), ".ped-meta", function (c) { var b = c.querySelector("[data-ped-add]"); return b && b.getAttribute("data-ped-add"); }, true);
        var q = ps.value.trim(); if (q.length > 1) tira(zp, q, function (s) { ps.value = s; ps.dispatchEvent(new Event("input", { bubbles: true })); }); else zp.hidden = true;
        var no = $(".ped-none", pr), to = $("#pedChipAll"); if (no && to && !to.classList.contains("on") && !no.querySelector("button")) { var b = el("button", "s2-mini", T("Buscar en todas las categorías", "Search all categories")); b.type = "button"; b.addEventListener("click", function () { to.click(); }); no.appendChild(el("br")); no.appendChild(b); }
      } catch (e) { }
    }).observe(pr, { childList: true });
  }
  // El índice se prepara cuando el móvil está libre, para que la primera búsqueda no espere.
  (W.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { indice(); if (W.state.tab === "catalogo" || W.state.q) W.renderCatalog(); });
  W.renderCatalog();
})();
