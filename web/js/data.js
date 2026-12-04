/* ============================================================
   DATOS DEL RESTAURANTE — edita SOLO este archivo para cambiar
   contacto, horarios, equipo, galería y carta.
   TODO: todos los datos son FICTICIOS de ejemplo.
   ============================================================ */
window.SITE = {
  name: "Sal y Brasa",
  tagline: { es: "Cocina mediterránea de autor al fuego", en: "Fire-kissed contemporary Mediterranean cuisine" },
  cuisine: "Mediterránea de autor",
  priceRange: "€€€",
  phone: "+34 960 000 000",            // TODO: teléfono real
  phoneDisplay: "960 00 00 00",
  whatsapp: "34600000000",             // TODO: número del bot, sin + ni espacios
  whatsappDisplay: "+34 600 00 00 00",
  email: "reservas@salybrasa.example", // TODO
  address: { street: "Carrer de Colón, 24", postalCode: "46004", city: "Valencia", region: "Comunitat Valenciana", country: "ES" },
  geo: { lat: 39.4686, lng: -0.3736 },
  mapQuery: "Carrer de Colón 24, 46004 Valencia",
  url: "https://www.salybrasa.example",  // TODO: dominio real
  social: { instagram: "https://instagram.com/salybrasa", facebook: "https://facebook.com/salybrasa", tiktok: "https://tiktok.com/@salybrasa" },
  // 0 = domingo ... 6 = sábado. Vacío = cerrado
  hours: [
    { days: { es: "Lunes", en: "Monday" }, d: 1, slots: [] },
    { days: { es: "Martes – Jueves", en: "Tuesday – Thursday" }, d: 2, slots: ["13:30–16:00", "20:30–23:30"] },
    { days: { es: "Viernes – Sábado", en: "Friday – Saturday" }, d: 5, slots: ["13:30–16:30", "20:30–00:00"] },
    { days: { es: "Domingo", en: "Sunday" }, d: 0, slots: ["13:30–16:30"] }
  ]
};

// Iconos de alérgenos (14 de la normativa UE)
window.ALLERGENS = {
  gluten:   { es: "Gluten", en: "Gluten", i: "🌾" },
  crustaceos:{ es: "Crustáceos", en: "Crustaceans", i: "🦐" },
  huevos:   { es: "Huevos", en: "Eggs", i: "🥚" },
  pescado:  { es: "Pescado", en: "Fish", i: "🐟" },
  cacahuetes:{ es: "Cacahuetes", en: "Peanuts", i: "🥜" },
  soja:     { es: "Soja", en: "Soy", i: "🫘" },
  lacteos:  { es: "Lácteos", en: "Milk", i: "🥛" },
  frutos_secos:{ es: "Frutos secos", en: "Tree nuts", i: "🌰" },
  apio:     { es: "Apio", en: "Celery", i: "🥬" },
  mostaza:  { es: "Mostaza", en: "Mustard", i: "🟡" },
  sesamo:   { es: "Sésamo", en: "Sesame", i: "⚪" },
  sulfitos: { es: "Sulfitos", en: "Sulphites", i: "🍷" },
  altramuces:{ es: "Altramuces", en: "Lupin", i: "🌼" },
  moluscos: { es: "Moluscos", en: "Molluscs", i: "🐚" }
};

window.TEAM = [
  { name: "Marta Ferrer", role: { es: "Chef ejecutiva", en: "Executive chef" }, quote: { es: "El fuego no perdona: respeta el producto.", en: "Fire is unforgiving: respect the produce." }, hue: 18 },
  { name: "Andrés Olmos", role: { es: "Sous chef", en: "Sous chef" }, quote: { es: "Arroces de leña y paciencia.", en: "Wood-fired rice and patience." }, hue: 38 },
  { name: "Lucía Barberá", role: { es: "Sumiller", en: "Sommelier" }, quote: { es: "Un buen vino cuenta de dónde viene.", en: "A good wine tells where it comes from." }, hue: 350 },
  { name: "Pablo Navarro", role: { es: "Jefe de sala", en: "Maître d'" }, quote: { es: "Que te sientas en casa, pero mejor.", en: "Feel at home, only better." }, hue: 160 },
  { name: "Elena Part", role: { es: "Pastelería", en: "Pastry chef" }, quote: { es: "El postre es el último recuerdo.", en: "Dessert is the last memory." }, hue: 300 }
];

// Imágenes de ejemplo (Unsplash). TODO: sustituir por fotos reales en /img
// Acepta un id de Unsplash o una ruta propia (p. ej. "img/paella.webp")
window.IMG = (id, w) => /[\/.]/.test(id) ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w || 1200}`;
window.GALLERY = [
  { id: "1517248135467-4c7edcad34c4", alt: { es: "Sala principal del restaurante", en: "Main dining room" }, tall: true },
  { id: "1414235077428-338989a2e8c0", alt: { es: "Plato de autor", en: "Signature dish" } },
  { id: "1555396273-367ea4eb4db5", alt: { es: "Ambiente cálido y luz tenue", en: "Warm, dim lighting" } },
  { id: "1544025162-d76694265947", alt: { es: "Carne a la brasa", en: "Charcoal-grilled meat" } },
  { id: "1559339352-11d035aa65de", alt: { es: "Mesas junto a la cocina", en: "Tables by the kitchen" }, tall: true },
  { id: "1565299624946-b28f40a0ae38", alt: { es: "Elaboración del plato", en: "Plating a dish" } },
  { id: "1514933651103-005eec06c04b", alt: { es: "Detalle de coctelería", en: "Cocktail detail" } },
  { id: "1551218808-94e220e084d2", alt: { es: "Servicio de cena", en: "Dinner service" } }
];
window.HERO_IMG = "1414235077428-338989a2e8c0";

window.REVIEWS = [  // TODO: sustituir por reseñas reales (con permiso/cita de la fuente)
  { text: { es: "Ejemplo de reseña: producto de primera y un servicio muy cuidado.", en: "Sample review: top-notch produce and very attentive service." }, who: "Cliente de ejemplo", stars: 5 },
  { text: { es: "Ejemplo de reseña: el arroz de leña, imprescindible.", en: "Sample review: the wood-fired rice is a must." }, who: "Cliente de ejemplo", stars: 5 },
  { text: { es: "Ejemplo de reseña: gran carta de vinos y ambiente acogedor.", en: "Sample review: great wine list and cosy atmosphere." }, who: "Cliente de ejemplo", stars: 5 }
];

/* CARTA. diet: "v" vegetariano, "vg" vegano, "sg" sin gluten · a: claves de ALLERGENS
   img: foto del plato (id de Unsplash o ruta propia) · star: recomendado de la casa
   Cada apartado tiene intro e img (foto de cabecera). TODO: carta, precios y fotos reales. */
window.MENU = [
  { id: "picar", title: { es: "Para picar", en: "To share" }, img: "1541529086526-db283c563270",
    intro: { es: "Para abrir boca mientras llega el arroz. Pensado para compartir en el centro de la mesa.", en: "Something to start while the rice is on its way. Made for sharing." }, items: [
    { n: { es: "Pan de masa madre y aceite de la Serra", en: "Sourdough bread & local olive oil" }, d: { es: "Pan de obrador del barrio con AOVE de la Serra d'Espadà.", en: "Neighbourhood bakery bread with Serra d'Espadà extra-virgin olive oil." }, p: 3.5, a: ["gluten"], diet: ["vg", "v"] },
    { n: { es: "Tabla de embutidos y quesos valencianos", en: "Valencian charcuterie & cheese board" }, d: { es: "Embutido de Requena, queso de Catí curado, tronchón y encurtidos de la casa.", en: "Requena cured meats, aged Catí cheese, tronchón and house pickles." }, p: 18, a: ["lacteos", "sulfitos"], diet: ["sg"], img: "1541529086526-db283c563270", star: true },
    { n: { es: "Croquetas de gamba roja", en: "Red prawn croquettes" }, d: { es: "Cremosas, con fumet de cabezas. 4 uds.", en: "Creamy, with prawn-head fumet. 4 pcs." }, p: 14, a: ["gluten", "crustaceos", "lacteos", "huevos"], diet: [] },
    { n: { es: "Pinchos morunos a la brasa", en: "Charcoal-grilled pork skewers" }, d: { es: "Presa adobada con especias, encina y alioli suave.", en: "Spiced marinated pork over holm-oak embers, with mild aioli." }, p: 12, a: ["huevos"], diet: ["sg"], img: "1599487488170-d11ec9c172f0" },
    { n: { es: "Albóndigas de la abuela", en: "Grandma's meatballs" }, d: { es: "De ternera y cerdo, en salsa de tomate asado.", en: "Beef and pork, in roasted tomato sauce." }, p: 11, a: ["gluten", "huevos", "lacteos"], diet: [], img: "1529042410759-befb1204b468" },
    { n: { es: "Clóchinas al vapor (temporada)", en: "Steamed Valencian mussels (in season)" }, d: { es: "Mejillón autóctono del puerto, limón y pimienta.", en: "Local mussels from the port, lemon and pepper." }, p: 13, a: ["moluscos"], diet: ["sg"] }
  ]},
  { id: "entrantes", title: { es: "Entrantes", en: "Starters" }, img: "1592417817098-8fd3d9eb14a5",
    intro: { es: "Huerta valenciana y producto de temporada, con el punto justo de brasa.", en: "Valencian market garden and seasonal produce, with just a kiss of the embers." }, items: [
    { n: { es: "Tomate valenciano, ventresca y albahaca", en: "Valencian tomato, tuna belly & basil" }, d: { es: "Tomate de temporada aliñado, ventresca de atún y aceite de albahaca.", en: "Seasonal tomato, tuna belly and basil oil." }, p: 16, a: ["pescado"], diet: ["sg"], img: "1592417817098-8fd3d9eb14a5", star: true },
    { n: { es: "Alcachofa a la brasa", en: "Charcoal-grilled artichoke" }, d: { es: "Con romesco ligero y almendra tostada.", en: "With light romesco and toasted almond." }, p: 15, a: ["frutos_secos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Ensaladilla de la casa", en: "House Russian salad" }, d: { es: "Con bonito del norte y mahonesa de encurtidos.", en: "With bonito tuna and pickle mayo." }, p: 13, a: ["huevos", "pescado", "mostaza"], diet: ["sg"] },
    { n: { es: "Crema fría de calabacín y menta", en: "Chilled courgette & mint soup" }, d: { es: "Con yogur, aceite de hierbas y colines.", en: "With yoghurt, herb oil and breadsticks." }, p: 10, a: ["lacteos", "gluten"], diet: ["v"], img: "1626200419199-391ae4be7a41" },
    { n: { es: "Ensalada de la huerta", en: "Market garden salad" }, d: { es: "Brotes, zanahoria asada, cebolla morada, pipas y vinagreta de miel.", en: "Leaves, roasted carrot, red onion, seeds and honey vinaigrette." }, p: 12, a: ["mostaza"], diet: ["v", "sg"], img: "1540189549336-e6e99c3679fe" },
    { n: { es: "Steak tartar de vaca vieja", en: "Aged beef steak tartare" }, d: { es: "Cortado a cuchillo, yema curada y pan tostado.", en: "Hand-cut, cured yolk and toast." }, p: 19, a: ["huevos", "gluten", "mostaza", "sulfitos"], diet: [] }
  ]},
  { id: "arroces", title: { es: "Arroces de leña", en: "Wood-fired rice" }, img: "1534080564583-6be75777b70a",
    intro: { es: "Nuestra especialidad: en paella de hierro, a fuego de leña de naranjo. Mínimo 2 personas, precio por persona. Unos 25 minutos.", en: "Our speciality: in an iron paella pan over orange-wood fire. Minimum 2 people, price per person. About 25 minutes." }, items: [
    { n: { es: "Paella valenciana", en: "Valencian paella" }, d: { es: "Pollo, conejo, garrofó, judía ferraura y romero. La de siempre.", en: "Chicken, rabbit, butter beans, flat green beans and rosemary. The classic." }, p: 19, per: { es: "por persona", en: "per person" }, a: [], diet: ["sg"], img: "1534080564583-6be75777b70a", star: true },
    { n: { es: "Arroz de leña con carabinero", en: "Wood-fired rice with scarlet prawn" }, d: { es: "Fondo de roca y sofrito lento.", en: "Rock fish stock and slow sofrito." }, p: 28, per: { es: "por persona", en: "per person" }, a: ["crustaceos", "pescado", "moluscos", "apio"], diet: ["sg"], img: "1515443961218-a51367888e4b", star: true },
    { n: { es: "Arroz del senyoret", en: "\u201cSenyoret\u201d seafood rice" }, d: { es: "Todo pelado: sepia, gamba y mejillón. Para comer sin mancharse.", en: "Everything peeled: cuttlefish, prawn and mussels." }, p: 22, per: { es: "por persona", en: "per person" }, a: ["crustaceos", "moluscos", "pescado"], diet: ["sg"] },
    { n: { es: "Arroz negro con alioli", en: "Black rice with aioli" }, d: { es: "Con tinta de sepia y calamar de lonja.", en: "With cuttlefish ink and market squid." }, p: 20, per: { es: "por persona", en: "per person" }, a: ["moluscos", "pescado", "huevos"], diet: ["sg"] },
    { n: { es: "Arroz meloso de setas y trufa", en: "Creamy mushroom & truffle rice" }, d: { es: "Caldo de verduras asadas. Opción vegetariana.", en: "Roasted vegetable stock. Vegetarian option." }, p: 21, per: { es: "por persona", en: "per person" }, a: ["lacteos", "apio"], diet: ["v", "sg"], img: "1476124369491-e7addf5db371" },
    { n: { es: "Arroz de verduras de temporada", en: "Seasonal vegetable rice" }, d: { es: "Alcachofa, ajo tierno, judía y pimiento. 100 % vegetal.", en: "Artichoke, green garlic, beans and pepper. 100% plant-based." }, p: 18, per: { es: "por persona", en: "per person" }, a: ["apio"], diet: ["vg", "v", "sg"] }
  ]},
  { id: "mar", title: { es: "Del mar", en: "From the sea" }, img: "1467003909585-2f8a72700288",
    intro: { es: "Pescado de la lonja del Grau y la Vila Joiosa, según lo que traigan los barcos.", en: "Fish from the Grau and Vila Joiosa markets, depending on the day's catch." }, items: [
    { n: { es: "Pescado del día a la brasa", en: "Catch of the day, charcoal-grilled" }, d: { es: "Según lonja, con verduras de temporada. Pregunta por el de hoy.", en: "Depending on the market, with seasonal vegetables. Ask for today's." }, p: 26, a: ["pescado"], diet: ["sg"], img: "1467003909585-2f8a72700288", star: true },
    { n: { es: "Salmón ahumado en casa", en: "House-smoked salmon" }, d: { es: "Lomo marcado a la brasa, cítricos y hinojo.", en: "Ember-seared loin, citrus and fennel." }, p: 23, a: ["pescado"], diet: ["sg"], img: "1519708227418-c8fd9a32b7a2" },
    { n: { es: "Pulpo a la brasa", en: "Charcoal-grilled octopus" }, d: { es: "Sobre parmentier de patata y pimentón de la Vera.", en: "On potato parmentier with smoked paprika." }, p: 24, a: ["moluscos", "lacteos"], diet: ["sg"] },
    { n: { es: "All i pebre de anguila", en: "Eel all i pebre" }, d: { es: "Guiso tradicional de l'Albufera, patata y ñora.", en: "Traditional Albufera stew with potato and ñora pepper." }, p: 22, a: ["pescado"], diet: ["sg"] }
  ]},
  { id: "brasa", title: { es: "De la brasa", en: "From the grill" }, img: "1558030006-450675393462",
    intro: { es: "Carnes seleccionadas, maduradas en casa y asadas sobre encina.", en: "Selected meats, aged in-house and roasted over holm oak." }, items: [
    { n: { es: "Presa ibérica", en: "Iberian presa" }, d: { es: "Con puré de boniato ahumado y jugo de asado.", en: "With smoked sweet-potato purée and roast jus." }, p: 24, a: ["lacteos", "apio"], diet: ["sg"], img: "1558030006-450675393462" },
    { n: { es: "Costilla de ternera 12 h", en: "12-hour beef rib" }, d: { es: "Glaseada con miel y mostaza antigua.", en: "Glazed with honey and wholegrain mustard." }, p: 27, a: ["mostaza", "sulfitos"], diet: [], img: "1544025162-d76694265947", star: true },
    { n: { es: "Entrecot de vaca madurada", en: "Aged beef entrecôte" }, d: { es: "300 g, patatas fritas caseras y pimientos de Padrón.", en: "300 g, hand-cut chips and Padrón peppers." }, p: 29, a: [], diet: ["sg"], img: "1600891964092-4316c288032e" },
    { n: { es: "Chuletón para compartir", en: "Bone-in rib steak to share" }, d: { es: "1 kg aprox., sal en escamas. Para 2 personas.", en: "Approx. 1 kg, flaky salt. Serves 2." }, p: 68, a: [], diet: ["sg"] },
    { n: { es: "Pollo de corral a la brasa", en: "Free-range chicken over the coals" }, d: { es: "Medio pollo con limón, tomillo y patata asada.", en: "Half a chicken with lemon, thyme and roast potato." }, p: 19, a: [], diet: ["sg"] }
  ]},
  { id: "postres", title: { es: "Postres", en: "Desserts" }, img: "1533134242443-d4fd215305ad",
    intro: { es: "Hechos cada mañana por Elena, nuestra pastelera.", en: "Made every morning by Elena, our pastry chef." }, items: [
    { n: { es: "Tarta de queso a la brasa", en: "Charcoal cheesecake" }, d: { es: "Cremosa, con confitura de arándanos.", en: "Creamy, with blueberry jam." }, p: 9, a: ["lacteos", "huevos", "gluten"], diet: ["v"], img: "1533134242443-d4fd215305ad", star: true },
    { n: { es: "Torrija caramelizada", en: "Caramelised torrija" }, d: { es: "Con helado de leche merengada.", en: "With meringue-milk ice cream." }, p: 9, a: ["gluten", "huevos", "lacteos"], diet: ["v"], img: "1551024506-0bccd828d307" },
    { n: { es: "Crema de yogur y fresas", en: "Yoghurt cream with strawberries" }, d: { es: "Fresas de la huerta maceradas en naranja.", en: "Local strawberries macerated in orange." }, p: 8, a: ["lacteos"], diet: ["v", "sg"], img: "1488477181946-6428a0291777" },
    { n: { es: "Coulant de chocolate", en: "Chocolate fondant" }, d: { es: "Con helado de vainilla. 10 minutos de horno.", en: "With vanilla ice cream. 10 minutes in the oven." }, p: 9, a: ["gluten", "huevos", "lacteos", "soja"], diet: ["v"] },
    { n: { es: "Sorbete de limón y albahaca", en: "Lemon & basil sorbet" }, d: { es: "Ligero y refrescante.", en: "Light and refreshing." }, p: 7, a: [], diet: ["vg", "v", "sg"] }
  ]},
  { id: "menus", title: { es: "Menús", en: "Set menus" }, img: "1414235077428-338989a2e8c0",
    intro: { es: "Para dejarse llevar. El menú degustación se sirve a toda la mesa.", en: "Let us choose for you. The tasting menu is served to the whole table." }, items: [
    { n: { es: "Menú del día (martes a viernes, comida)", en: "Lunch menu (Tue–Fri)" }, d: { es: "Entrante, principal, postre, pan y bebida. Cambia cada semana.", en: "Starter, main, dessert, bread and a drink. Changes weekly." }, p: 24, a: [], diet: [] },
    { n: { es: "Menú arrocero", en: "Rice menu" }, d: { es: "Tres entrantes para compartir, arroz a elegir y postre. Mínimo 2 personas.", en: "Three starters to share, rice of your choice and dessert. Minimum 2 people." }, p: 39, per: { es: "por persona", en: "per person" }, a: [], diet: [] },
    { n: { es: "Menú degustación «Brasa»", en: "\u201cBrasa\u201d tasting menu" }, d: { es: "7 pases con maridaje opcional (+35 €). Para toda la mesa.", en: "7 courses with optional wine pairing (+€35). Whole table only." }, p: 68, per: { es: "por persona", en: "per person" }, a: [], diet: [], star: true }
  ]},
  { id: "bebidas", title: { es: "Vinos y bebidas", en: "Wine & drinks" }, img: "1510812431401-41d2bd2722f3",
    intro: { es: "Bodegas de la Comunitat Valenciana elegidas por Lucía, nuestra sumiller. Pregúntale por la carta completa de vinos.", en: "Wineries from the Valencia region chosen by Lucía, our sommelier. Ask her for the full wine list." }, items: [
    { n: { es: "Vino de la casa (copa)", en: "House wine (glass)" }, d: { es: "Blanco o tinto de la D.O. Valencia.", en: "White or red, D.O. Valencia." }, p: 4.5, a: ["sulfitos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Selección de la sumiller (copa)", en: "Sommelier's pick (glass)" }, d: { es: "Cambia cada semana.", en: "Changes weekly." }, p: 7, a: ["sulfitos"], diet: ["vg", "v", "sg"], img: "1510812431401-41d2bd2722f3" },
    { n: { es: "Bobal de Utiel-Requena (botella)", en: "Bobal, Utiel-Requena (bottle)" }, d: { es: "Tinto con cuerpo, fruta negra.", en: "Full-bodied red, dark fruit." }, p: 24, a: ["sulfitos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Merseguera de Alto Turia (botella)", en: "Merseguera, Alto Turia (bottle)" }, d: { es: "Blanco fresco y mineral, ideal con arroces.", en: "Fresh, mineral white, perfect with rice." }, p: 22, a: ["sulfitos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Agua de Valencia", en: "Agua de Valencia" }, d: { es: "Cóctel de cava, naranja, ginebra y vodka. Jarra para 2.", en: "Cava, orange, gin and vodka cocktail. Jug for 2." }, p: 18, a: ["sulfitos"], diet: ["vg", "v", "sg"], img: "1514933651103-005eec06c04b" },
    { n: { es: "Horchata artesana", en: "Artisan horchata" }, d: { es: "De chufa de Alboraia, sin alcohol.", en: "Tiger-nut milk from Alboraia, alcohol-free." }, p: 4, a: [], diet: ["vg", "v", "sg"] },
    { n: { es: "Cerveza artesana valenciana", en: "Valencian craft beer" }, d: { es: "Pregunta por las del mes.", en: "Ask for this month's selection." }, p: 4.5, a: ["gluten"], diet: ["vg", "v"] }
  ]}
];
