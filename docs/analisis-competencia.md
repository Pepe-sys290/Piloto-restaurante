# Análisis de competencia y decisiones de diseño

> **Alcance y límites.** La búsqueda web (herramienta estándar, sin acceso a navegar cada sitio en profundidad) devolvió guías y rankings de Valencia, no las webs oficiales de cada local. Por eso el análisis de los competidores se basa en lo que dicen las guías sobre su posicionamiento, y el de "buenas prácticas" en guías de la industria (OpenTable, Toast, DoorDash, ResDiary, ChowNow, SevenRooms), que son proveedores de software y tienen sesgo comercial. **Antes de cerrar el diseño conviene revisar a mano 4-5 de las webs de abajo** (checklist al final).

## 1. Competidores de referencia (Valencia, cocina mediterránea de autor)

| Local | Posicionamiento según guías | Qué nos enseña |
|---|---|---|
| Fraula (Ruzafa/Ensanche) | Cocina de autor, 1 estrella Michelin, 1 Sol Repsol; reinterpreta cocina valenciana, producto de temporada | Narrativa de producto y temporada como eje |
| Fierro | 1 estrella Michelin, mesa única de 12 comensales, menú degustación de pesca local | Exclusividad y escasez: la reserva anticipada es la conversión |
| Apicius (cerca de Mestalla) | Creativa de autor, mediterránea, desde +60 € (Guía Repsol) | El precio se muestra de forma transparente |
| El Poblet | Alta cocina; según Time Out no admite reservas por ciertos canales | Confirmar siempre cómo se reserva; aclararlo en la web |
| Riff | Clásico con máxima distinción Michelin | Prestigio y trayectoria como prueba social |
| La Salita | Contemporánea mediterránea de temporada, Ensanche | Competidor más cercano a nuestro concepto y precio |
| Bodega Anyora, Simposio | Aparecen en listas de referencia | Presencia en guías = tráfico: importa el SEO local |

Un patrón relevante: las guías señalan que **las mejores mesas se agotan con semanas de antelación**, así que la web debe facilitar reservar en segundos y mostrar disponibilidad/política con claridad.

## 2. Patrones comunes de las buenas webs de restaurante (fuentes de industria)

- **Móvil primero**: la mayoría del tráfico viene del móvil y de gente que decide sobre la marcha.
- **Velocidad**: menos de ~2 s de carga se asocia a mejor conversión (afirmación de DoorDash; sin cifras independientes verificadas).
- **Carta web nativa, no PDF**: mejor para móvil, SEO y conversión. OpenTable cita el PDF como el error móvil más importante. → La carta es HTML; el PDF es solo un extra.
- **Acciones clave visibles en segundos**: horario, ubicación, carta y reserva.
- **Un objetivo principal**: aquí, **reservar por WhatsApp**.
- **Simplicidad**: llamadas a la acción claras, espacio en blanco, señales de confianza.
- **Accesibilidad**: mejora también usabilidad y SEO.

## 3. Oportunidades de diferenciación

1. **Reserva conversacional por WhatsApp** (con bot): sin registro, sin formularios largos, confirmación inmediata. Muchas webs de gama alta dependen de motores externos con más fricción.
2. **Carta con filtros de alérgenos y dieta** (los 14 alérgenos UE): útil y poco habitual.
3. **Narrativa de temporada y producto** como en Fraula/Fierro, pero con tono cercano.
4. **Información práctica completa** (parking, accesibilidad, transporte).
5. **Bilingüe ES/EN** para el turismo gastronómico.

## 4. Decisiones de diseño derivadas

- Botón "Reservar por WhatsApp" fijo en cabecera y flotante en móvil.
- Hero con foto grande, dos CTAs: reservar y ver carta.
- Carta HTML con pestañas por categoría, filtros y PDF opcional (imprimible).
- Paleta cálida-oscura (carbón, crema, terracota) y tipografía serif para títulos: elegante sin ser rígido.
- Página estática, imágenes diferidas y optimizadas, sin librerías pesadas.
- JSON-LD `Restaurant` + `Menu` para SEO local.

## 5. Checklist de revisión manual (pendiente)

Abrir y anotar, para Fraula, La Salita, Apicius, Fierro y un par más de la zona: estructura de menú, cómo reservan, si la carta es PDF o HTML, peso/velocidad en móvil y si muestran precios.

## Fuentes consultadas

- Guías de restaurantes de Valencia: Time Out, Guía Repsol, visitvalencia.com, gastroranking.es, nox-agency.com.
- Buenas prácticas: DoorDash Merchants, Toast, OpenTable Restaurant Solutions, ResDiary, ChowNow, Chowly, SevenRooms.
