# Sal y Brasa · Piloto de agente de reservas con IA

Demo comercial para restaurantes y negocios similares. Tiene tres partes:

1. **La web del restaurante** (`web/`): restaurante ficticio de Valencia con datos de ejemplo.
2. **El agente de reservas** (chat en la sección *Reservas* de la web): reserva, consulta, cambia y cancela mesas. Comprueba la disponibilidad real, anota las observaciones del cliente (alergias, celebraciones…) y deja como *pendientes* los grupos grandes. Usa Claude (`claude-opus-5-5`).
3. **El panel del restaurante** (`/panel`): agenda del día, mapa de ocupación de mesas, reservas manuales (crear, editar, cambiar estado, mover de mesa), gestión de mesas y zonas (interior, terraza…) y reglas de reserva. Se actualiza solo y avisa cuando el agente crea o cambia una reserva.

## Arrancar la demo

Hace falta Node 20 o superior y una clave de IA.

1. Copia `server/.env.example` como `server/.env` y pon **una** clave:
   - **Claude (producción):** `ANTHROPIC_API_KEY` (de pago, en console.anthropic.com). Modelo por defecto: Claude Haiku 5.5 con esfuerzo bajo, menos de 1 céntimo por reserva.
   - **Gemini gratis (solo pruebas):** `GEMINI_API_KEY` (gratis en aistudio.google.com/apikey). En el nivel gratuito Google puede usar los datos: solo con datos inventados.
2. Arranca:
   ```powershell
   cd server
   npm install
   npm start
   ```

- Web con el agente: http://localhost:5173 · Carta: http://localhost:5173/carta.html
- Panel: http://localhost:5173/panel (PIN 1234)

Para presentar: abre la web y el panel lado a lado, haz una reserva por el chat y en el panel aparecerá al momento (con aviso 🤖). En *Ajustes → Restablecer datos de demo* vuelves a los datos de ejemplo antes de cada reunión.

Variables opcionales en `.env`: `AGENT_PROVIDER` (`anthropic`/`gemini`), `AGENT_MODEL`, `AGENT_EFFORT` (`low`), `PANEL_PIN`, `PORT`.

## WhatsApp

El mismo agente atiende por WhatsApp con la API oficial de Meta (WhatsApp Cloud API): reserva, consulta, cambia y cancela igual que en la web. En WhatsApp no pide el teléfono (llega solo) y propone el nombre del perfil. Las reservas aparecen en el panel con la etiqueta 💬 WhatsApp.

**1. Crear la app en Meta (gratis para probar)**
1. Entra en developers.facebook.com → *Mis apps* → *Crear app* → tipo *Empresa* (Business).
2. Añade el producto **WhatsApp** → *Configuración de la API*. Meta te da un **número de prueba**.
3. En esa pantalla copia:
   - el **token de acceso temporal** (dura 24 h) → `WHATSAPP_TOKEN`
   - el **Identificador del número de teléfono** → `WHATSAPP_PHONE_NUMBER_ID`
4. En *Para*, añade tu móvil y confírmalo con el código que te llega (con el número de prueba solo se puede hablar con hasta 5 números añadidos así).
5. En *Configuración de la app → Básica*, copia la **clave secreta de la app** → `WHATSAPP_APP_SECRET`.
6. Inventa un texto largo para `WHATSAPP_VERIFY_TOKEN`.

**2. Hacer visible tu servidor local (Meta necesita una URL pública https)**
```powershell
winget install --id Cloudflare.cloudflared
cloudflared tunnel --url http://localhost:5173
```
Te da una dirección tipo `https://algo-aleatorio.trycloudflare.com` (cambia cada vez que lo arrancas).

**3. Configurar el webhook en Meta**
En *WhatsApp → Configuración*: URL de devolución de llamada `https://…trycloudflare.com/webhook/whatsapp` y el mismo token de verificación. Pulsa *Verificar y guardar* y suscríbete al campo **messages**.

**4.** Reinicia el servidor (`npm start`): en consola debe salir `WhatsApp: activo`. Escribe al número de prueba desde tu móvil.

**Para producción:** número propio del restaurante verificado en el Business Manager, token permanente (usuario del sistema) y el servidor publicado en un hosting con https (sin túnel). Cambia también `SITE.whatsapp` en `web/js/data.js` por ese número.
Coste de Meta: los mensajes de respuesta dentro de las 24 h desde que escribe el cliente no se cobran; los avisos que inicie el restaurante (p. ej. recordatorios) usan plantillas y sí tienen coste.

## Cómo está hecho
| Archivo | Qué hace |
|---|---|
| `server/server.mjs` | Servidor HTTP sin dependencias extra: sirve `web/`, la API del chat (`/api/chat`) y la del panel (`/api/panel/*`, protegida con PIN) |
| `server/whatsapp.mjs` | Canal de WhatsApp: recibe los mensajes de Meta (webhook), llama al agente y responde |
| `server/agent.mjs` | Agente: prompt del sistema (sale de `web/js/data.js`: horario, carta, alérgenos), herramientas y bucle con Claude o con Gemini (pruebas) |
| `server/store.mjs` | Datos (JSON en `server/data/db.json`), horarios, disponibilidad y asignación automática de mesas |
| `web/panel.html`, `web/js/panel.js`, `web/css/panel.css` | Panel del restaurante |
| `web/js/chat.js` | Chat del agente en la web |

Herramientas del agente: `consultar_disponibilidad`, `crear_reserva`, `buscar_reserva`, `modificar_reserva`, `cancelar_reserva`, `solicitud_grupo`. Para cambiar o cancelar pide código **y** teléfono.

Asignación de mesas: elige la opción que menos plazas desperdicia, junta dos mesas *combinables* de la misma zona si hace falta y respeta la zona que pida el cliente. Una reserva ocupa la mesa durante *Duración de una reserva* (120 min por defecto).

**Limitaciones de esta versión preliminar:** el PIN del panel no es un sistema de usuarios real; las conversaciones del chat viven en memoria y se pierden al reiniciar el servidor; la base de datos es un JSON (vale para la demo, no para producción); las conversaciones de WhatsApp también viven en memoria (se reinician al reiniciar el servidor).

---

## La web del restaurante

Web (HTML + CSS + JS, sin build). Todos los datos son de ejemplo.

## Ver en local
Con `npm start` en `server/` (arriba). Si abres solo los archivos estáticos, el chat no funciona.

## Qué editar (todo en `web/js/data.js`)
| Qué | Dónde |
|---|---|
| Teléfono, **WhatsApp del bot**, email, dirección, redes | objeto `SITE` |
| Horarios (también alimenta "Abierto ahora") | `SITE.hours` |
| Carta, precios, alérgenos, dietas (ES/EN) | `MENU` |
| Equipo | `TEAM` |
| Galería y foto principal | `GALLERY`, `HERO_IMG` (ahora Unsplash; sustituye por tus fotos poniendo la ruta en `window.IMG`) |
| Reseñas | `REVIEWS` (pon reseñas reales) |

Textos fijos (historia, títulos...) están en `web/index.html`; la versión inglesa va en el atributo `data-en`.
Además, en `web/index.html` hay datos repetidos a mano (teléfono en `tel:`, dirección, título/meta SEO, canonical): **búscalos y cámbialos** al poner los reales (`salybrasa.example`, `960 00 00 00`, `Carrer de Colón`).

## Reservas
Las reservas se hacen con el chat del agente (`web/js/chat.js` → `/api/chat`). El enlace "¿Prefieres WhatsApp?" abre `wa.me` con el número de `SITE.whatsapp`. Conectar el mismo agente a WhatsApp (Meta Cloud API o Twilio) es el siguiente paso: reutiliza `server/agent.mjs` cambiando solo el canal.

## Desplegar
El chat y el panel necesitan el servidor Node (Render, Railway, Fly.io, un VPS…). La clave `ANTHROPIC_API_KEY` va solo en el servidor, nunca en la web. Después cambia el dominio en `web/index.html`, `web/robots.txt` y `web/sitemap.xml`.

## Pendiente antes de publicar
- [ ] Fotos reales del local, platos y equipo (mínimo 1800 px, optimizadas a WebP) y logo.
- [ ] Datos reales (teléfono, WhatsApp, dirección, horarios, coordenadas `geo`).
- [ ] Carta real y revisión de alérgenos por quien corresponda (responsabilidad legal del restaurante).
- [ ] Actualizar la política de privacidad: ahora el chat envía datos (nombre, teléfono, observaciones como alergias) al servidor y a Anthropic para procesarlos. Las alergias son datos de salud (RGPD).
- [ ] Completar y revisar con un profesional las páginas legales (`aviso-legal`, `privacidad`, `cookies`).
- [ ] Reseñas reales; enlace correcto a Google Maps.
- [ ] Idioma: el inglés se cambia con JS (la URL es única). Si quieres SEO en inglés, crea `/en/` con `hreflang`.
- [ ] Revisar a mano las webs de la competencia (ver `docs/analisis-competencia.md`).
- [ ] Pasar Lighthouse tras sustituir las imágenes.

## Estructura del proyecto
```
proyecto-restaurante/
├── README.md                  ← este archivo
├── docs/
│   └── analisis-competencia.md
├── server/                    ← servidor: agente, API y datos
│   ├── server.mjs · agent.mjs · store.mjs
│   └── data/db.json           ← se crea solo (no va a git)
├── web/
│   ├── index.html, panel.html, aviso-legal.html, privacidad.html, cookies.html
│   ├── css/styles.css · css/panel.css
│   ├── js/data.js (datos editables) · js/app.js · js/chat.js · js/panel.js
│   └── robots.txt, sitemap.xml
└── .claude/                   ← configuración de arranque (launch.json)
```
