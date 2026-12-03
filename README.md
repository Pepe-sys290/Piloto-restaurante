# Sal y Brasa · Web del restaurante

Web estática (HTML + CSS + JS, **sin build ni dependencias**) para un restaurante ficticio de Valencia. Todos los datos son de ejemplo.

## Ver en local
Abre `web/index.html` en el navegador, o con servidor local:

```powershell
npx serve web
```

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

## Reservas por WhatsApp
El botón y el formulario abren `https://wa.me/<número>?text=<mensaje>` con el mensaje redactado (fecha, hora, comensales, nombre, alergias). **No hay backend**. Conectar el bot (WhatsApp Business API, Twilio, Meta Cloud API...) es aparte y debe usar el mismo número que pongas en `SITE.whatsapp`. Para pasar a TheFork/CoverManager, sustituye el manejador `submit` en `web/js/app.js`.

## Desplegar
Netlify, Vercel o Cloudflare Pages: arrastra la carpeta `web/` (publicación directa, sin comando de build). Después cambia el dominio en `web/index.html`, `web/robots.txt` y `web/sitemap.xml`.

## Pendiente antes de publicar
- [ ] Fotos reales del local, platos y equipo (mínimo 1800 px, optimizadas a WebP) y logo.
- [ ] Datos reales (teléfono, WhatsApp, dirección, horarios, coordenadas `geo`).
- [ ] Carta real y revisión de alérgenos por quien corresponda (responsabilidad legal del restaurante).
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
├── web/                       ← la web (esto es lo que se publica)
│   ├── index.html, aviso-legal.html, privacidad.html, cookies.html
│   ├── css/styles.css
│   ├── js/data.js (datos editables) · js/app.js
│   └── robots.txt, sitemap.xml
└── .claude/                   ← servidor local de prueba (serve.ps1 + launch.json)
```
