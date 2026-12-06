# Agente telefónico con ElevenLabs (demo)

ElevenLabs pone la voz, entiende al cliente y decide qué decir. Para consultar y gestionar reservas llama a las **herramientas** de nuestro servidor (`/api/voz/*`), que usan el mismo sistema que la web, WhatsApp y el panel. Las reservas hechas por teléfono aparecen en el panel con la etiqueta **📞 Teléfono**.

> Decisión pendiente para producción: seguir con ElevenLabs o pasar a Twilio ConversationRelay (un único agente para todos los canales). Ver memoria del proyecto.

## Antes de empezar
1. El servidor tiene que estar en marcha (`npm start` en `server/`) y accesible desde internet con el túnel:
   ```powershell
   cloudflared tunnel --url http://localhost:5173
   ```
   Apunta la dirección `https://….trycloudflare.com` (la llamaremos **BASE**). Cambia cada vez que se reinicia el túnel: entonces hay que actualizar la URL de cada herramienta en ElevenLabs.
2. En `server/.env` está `VOICE_TOOLS_KEY`: es la clave que ElevenLabs enviará en la cabecera `X-Agent-Key`. Cópiala de ahí (no la compartas).
3. El texto del agente está siempre actualizado (con la carta de `web/js/data.js`) en: **BASE/api/voz/prompt**. Ábrelo en el navegador y cópialo entero.

## 1. Crear el agente
1. Crea una cuenta en **elevenlabs.io** (el plan gratuito permite probar).
2. Menú izquierdo → **Agents** (ElevenAgents) → **Create agent / New agent** → plantilla en blanco (*Blank*).
3. Nombre: `Sal y Brasa · Reservas`.
4. En la pestaña **Agent**:
   - **Agent language / Idioma:** Spanish (Español).
   - **First message:** `Sal y Brasa, buenas. Soy el asistente de reservas. ¿En qué puedo ayudarte?`
   - **System prompt:** pega el texto de BASE/api/voz/prompt.
   - **LLM:** uno rápido (p. ej. un modelo *Flash/Haiku/mini*). En teléfono la rapidez importa más que en el chat.
5. En **Voice:** elige una voz en **español de España** (filtra por idioma/acento). Pruébala con el botón de reproducir.
6. **Herramientas de sistema:** activa **End call** (colgar al terminar).

## 2. Añadir las herramientas
En el agente → **Tools** → **Add tool** → **Webhook**, una por cada fila de abajo. En todas:
- **Method:** `POST`
- **URL:** `BASE/api/voz/<nombre>` (por ejemplo `https://xxx.trycloudflare.com/api/voz/crear_reserva`)
- **Headers:** `X-Agent-Key` = el valor de `VOICE_TOOLS_KEY` (mejor guardarlo como *secret* de ElevenLabs)
- **Body parameters:** los de la tabla, con el tipo, la descripción y si es obligatorio. Sus valores los rellena el agente (*LLM prompt*).

| Herramienta (name) | Descripción (description) | Parámetros del cuerpo |
|---|---|---|
| `fecha_actual` | Devuelve la fecha y hora actuales en Valencia y un calendario de los próximos días. Úsala antes de gestionar cualquier reserva. | (ninguno) |
| `consultar_disponibilidad` | Comprueba si hay mesa. Sin hora, devuelve todas las horas libres de ese día. | `fecha` string obligatorio "Fecha YYYY-MM-DD" · `comensales` integer obligatorio · `hora` string opcional "HH:MM" · `zona` string opcional "Interior, Terraza… o vacío" |
| `crear_reserva` | Crea una reserva confirmada, solo tras comprobar disponibilidad y con el sí del cliente. | `fecha` string oblig. · `hora` string oblig. · `comensales` integer oblig. · `nombre` string oblig. "Nombre y al menos un apellido" · `telefono` string oblig. · `zona` string opc. · `observaciones` string opc. "Alergias, celebraciones… tal cual" |
| `buscar_reserva` | Busca las reservas futuras activas a nombre de un cliente. | `nombre` string oblig. · `fecha` string opc. |
| `modificar_reserva` | Cambia una reserva localizada por nombre. Solo enviar lo que cambia. | `nombre` string oblig. · `fecha_actual` string opc. · `hora_actual` string opc. · `fecha` string opc. "nueva fecha" · `hora` string opc. "nueva hora" · `comensales` integer opc. · `zona` string opc. · `observaciones` string opc. |
| `cancelar_reserva` | Cancela una reserva localizada por nombre (y día/hora si tiene varias). | `nombre` string oblig. · `fecha` string opc. · `hora` string opc. |
| `solicitud_grupo` | Registra una solicitud pendiente para grupos de más de 8 o eventos; el equipo llamará para confirmar. | `fecha` string oblig. · `hora` string oblig. · `comensales` integer oblig. · `nombre` string oblig. · `telefono` string oblig. · `observaciones` string opc. |

Las herramientas responden siempre con JSON; si algo no es posible devuelven `{"error": "..."}` con el motivo, para que el agente se lo explique al cliente.

## 3. Probar sin número de teléfono
En el agente, pulsa **Test AI agent** (o *Talk to agent*): hablas con él por el micrófono del navegador. Haz una reserva completa y comprueba que aparece en el panel (`/panel`) con la etiqueta 📞 Teléfono. En la consola del servidor verás cada herramienta que usa (`voz: crear_reserva → ok`).

## 4. Número de teléfono (cuando la demo funcione)
- **Prueba:** en ElevenLabs → **Phone numbers** → importar un número de **Twilio** (cuenta de prueba de Twilio con número de EE. UU.).
- **Restaurante real:** número español (+34) en Twilio o por SIP, y en la operadora del restaurante un **desvío** al número del agente (por ejemplo, "si no se contesta en 15 segundos").
