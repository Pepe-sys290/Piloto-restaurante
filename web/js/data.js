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
window.IMG = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w || 1200}`;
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

/* CARTA. diet: "v" vegetariano, "vg" vegano, "sg" sin gluten
   allergens: claves de ALLERGENS */
window.MENU = [
  { id: "entrantes", title: { es: "Entrantes", en: "Starters" }, items: [
    { n: { es: "Tomate valenciano, ventresca y albahaca", en: "Valencian tomato, tuna belly & basil" }, d: { es: "Tomate de temporada aliñado, ventresca de atún y aceite de albahaca.", en: "Seasonal tomato, tuna belly and basil oil." }, p: 16, a: ["pescado"], diet: ["sg"] },
    { n: { es: "Croquetas de gamba roja", en: "Red prawn croquettes" }, d: { es: "Cremosas, con fumet de cabezas. 4 uds.", en: "Creamy, with prawn-head fumet. 4 pcs." }, p: 14, a: ["gluten", "crustaceos", "lacteos", "huevos"], diet: [] },
    { n: { es: "Alcachofa a la brasa", en: "Charcoal-grilled artichoke" }, d: { es: "Con romesco ligero y almendra tostada.", en: "With light romesco and toasted almond." }, p: 15, a: ["frutos_secos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Ensaladilla de la casa", en: "House Russian salad" }, d: { es: "Con bonito del norte y mahonesa de encurtidos.", en: "With bonito tuna and pickle mayo." }, p: 13, a: ["huevos", "pescado", "mostaza"], diet: ["sg"] }
  ]},
  { id: "principales", title: { es: "Principales", en: "Mains" }, items: [
    { n: { es: "Arroz de leña con carabinero", en: "Wood-fired rice with scarlet prawn" }, d: { es: "Mínimo 2 personas. Fondo de roca y sofrito lento.", en: "Minimum 2 people. Rock fish stock and slow sofrito." }, p: 28, per: { es: "por persona", en: "per person" }, a: ["crustaceos", "pescado", "moluscos", "apio"], diet: ["sg"] },
    { n: { es: "Pescado del día a la brasa", en: "Catch of the day, charcoal-grilled" }, d: { es: "Según lonja, con verduras de temporada.", en: "Depending on the market, with seasonal vegetables." }, p: 26, a: ["pescado"], diet: ["sg"] },
    { n: { es: "Presa ibérica", en: "Iberian presa" }, d: { es: "Con puré de boniato ahumado y jugo de asado.", en: "With smoked sweet-potato purée and roast jus." }, p: 24, a: ["lacteos", "apio"], diet: ["sg"] },
    { n: { es: "Costilla de ternera 12 h", en: "12-hour beef rib" }, d: { es: "Glaseada con miel y mostaza antigua.", en: "Glazed with honey and wholegrain mustard." }, p: 27, a: ["mostaza", "sulfitos"], diet: [] },
    { n: { es: "Arroz meloso de setas y trufa", en: "Creamy mushroom & truffle rice" }, d: { es: "Opción vegetariana. Caldo de verduras asadas.", en: "Vegetarian option. Roasted vegetable stock." }, p: 21, a: ["lacteos", "apio"], diet: ["v", "sg"] }
  ]},
  { id: "postres", title: { es: "Postres", en: "Desserts" }, items: [
    { n: { es: "Torrija caramelizada", en: "Caramelised torrija" }, d: { es: "Con helado de leche merengada.", en: "With meringue-milk ice cream." }, p: 9, a: ["gluten", "huevos", "lacteos"], diet: ["v"] },
    { n: { es: "Tarta de queso a la brasa", en: "Charcoal cheesecake" }, d: { es: "Cremosa, con confitura de naranja.", en: "Creamy, with orange jam." }, p: 9, a: ["lacteos", "huevos", "gluten"], diet: ["v"] },
    { n: { es: "Sorbete de limón y albahaca", en: "Lemon & basil sorbet" }, d: { es: "Ligero y refrescante.", en: "Light and refreshing." }, p: 7, a: [], diet: ["vg", "v", "sg"] }
  ]},
  { id: "vinos", title: { es: "Vinos y bebidas", en: "Wine & drinks" }, items: [
    { n: { es: "Vino de la casa (copa)", en: "House wine (glass)" }, d: { es: "Blanco o tinto de la Comunitat Valenciana.", en: "White or red from the Valencian region." }, p: 4.5, a: ["sulfitos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Selección de la sumiller (copa)", en: "Sommelier's pick (glass)" }, d: { es: "Cambia cada semana.", en: "Changes weekly." }, p: 7, a: ["sulfitos"], diet: ["vg", "v", "sg"] },
    { n: { es: "Agua de Valencia", en: "Agua de Valencia" }, d: { es: "Cóctel de cava, naranja, ginebra y vodka.", en: "Cava, orange, gin and vodka cocktail." }, p: 9, a: ["sulfitos"], diet: ["vg", "v", "sg"] }
  ]},
  { id: "menus", title: { es: "Menús", en: "Set menus" }, items: [
    { n: { es: "Menú del día (martes–viernes, comida)", en: "Lunch menu (Tue–Fri)" }, d: { es: "Entrante, principal, postre y bebida.", en: "Starter, main, dessert and drink." }, p: 24, a: [], diet: [] },
    { n: { es: "Menú degustación «Brasa»", en: "“Brasa” tasting menu" }, d: { es: "7 pases con maridaje opcional (+35 €). Menú completo para toda la mesa.", en: "7 courses with optional pairing (+€35). Whole table only." }, p: 68, a: [], diet: [] }
  ]}
];
