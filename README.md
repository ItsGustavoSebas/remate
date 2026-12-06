# Rescate del Abasto

Con una foto y la voz, cada caja de fruta que sobra al cierre del Mercado Mayorista Nuevo Abasto (Santa Cruz de la Sierra) va a quien le sirve: personas, animales o compost, antes de terminar en el contenedor.

Antes se llamaba Remate del Abasto y tenía una pizarra de remate. Desde el 5-dic-2026 el centro son los convenios por destino (PRD §22).

Proyecto para la Final Nacional del National Tech Hackathon Bolivia 2026, reto «De la basura al recurso».

**Estado:** prototipo del sprint. Funciona en el teléfono sin conexión; la red propia se entrena en la misma app.

## Cómo correrla

Hace falta Node 22.12 o más nuevo.

```bash
npm install
npm run dev        # abre http://localhost:5173 y también en la red local, para probar en el teléfono
npm test           # métricas del criterio B, órdenes de voz, reglas de seguridad, cascada y ordenador
npm run build      # tipos y paquete de producción en dist/
npm run recorrido  # recorre la app con Chromium y deja capturas (usa /usr/bin/chromium-browser)
```

La cámara del teléfono solo abre con HTTPS o en `localhost`. En la red local, usa «Elegir una foto».

## Pantallas

| Ruta | Para quién | Qué hace |
|---|---|---|
| `/` (sin nada) | Quien llega | La portada: cuenta en paralelo la historia de la casera y la de quien recibe. «Probar la app» lleva a `#/`. |
| `#/` | Casera | Foto de la caja, conteo y estado por fruta (moho incluido), vida útil y a qué convenio mandarla, con su porqué. Corrige con un toque o con la voz. |
| `#/lotes` | Casera | Sus lotes del día: a quién se ofreció cada uno y en qué quedó. Entrega con foto y constancia. |
| `#/convenio?id=<id>` | Convenio | Lotes que le ofrecen ahora (acepta o rechaza con motivo), advertencias de seguridad y lista de recojo con el mínimo por viaje. `#/pizarra` lleva aquí. |
| `#/escenario` | Jurado y público | Lotes en vivo, QR para responder como convenio, kilos que no van al relleno, lo aprendido y modo Real (6 horas por convenio, por defecto) o Demo (25 s, para ver la cascada entera). |
| `#/lab` | Equipo | Etiquetar frutas (con moho incluido), entrenar la red en el navegador, compararla con la regla de color y simular el ordenador (criterio B). |
| `#/prueba` | Equipo | Banco de prueba del análisis con las fotos de ejemplo y la máscara. |
| `#/economia` | Equipo y jurado | Calculadora de viabilidad: el acopio, la alcaldía, las caseras y el criador, con cada supuesto a la vista. |

## Cómo decide

- **Visión, en el teléfono:** separa las frutas por color vivo y valles de sombra, las cuenta con la transformada de distancia y clasifica cada una con la red propia (TensorFlow.js) o, si no hay red, con la regla de color.
- **Seguridad, reglas escritas y no IA** (`src/destino/seguridad.ts`): el moho, solo a compost; la fruta pasada, nunca a personas; el tomate verde, nunca a animales; los cítricos, nunca a lombricultura. Fuentes en `docs/investigacion/notas/destinos-seguros.md`.
- **Ordenador, aprendido** (`src/destino/ordenador.ts`): entre los convenios permitidos, puntaje = jerarquía (personas, animales, compost) × probabilidad de que acepte × cercanía. La probabilidad es una regresión logística por convenio que aprende de cada sí, no o silencio y explica su porqué. Si nadie acepta, la cascada termina en la planta municipal de compost.
- **Convenios de ejemplo** (`src/destino/convenios.ts`): ninguno fue contactado. Capacidades, precios por kilo y distancias son [SUPUESTO].
- **Kilos y vida útil:** `src/reglas.ts`, [SUPUESTO] hasta medirlos en el Abasto.
- **Voz:** Web Speech API. El asistente (`src/asistente/`) entiende sin internet las frases cortas con reglas (`src/voz/ordenes.ts` y las de cada pantalla). Lo demás lo entiende un modelo de lenguaje desde la función `supabase/functions/asistente`, que solo elige entre las acciones que la pantalla ofrece. Prueba de las navegaciones y acciones: `node pruebas/asistente.mjs`.

## Red propia (criterio B)

1. En `#/lab`, sube fotos propias y marca el estado de cada fruta, **incluido «con moho»** (lo que más importa: la regla de color confunde el moho azul verdoso de los cítricos con fruta verde). Una de cada cuatro fotos queda para prueba y la red no la ve.
2. Entrena. Al terminar, la pantalla compara la red con la regla de color en las fotos de prueba: aciertos con intervalo de Wilson, F1 macro, matriz de confusión, moho que no vio o pasada leída como sana, y McNemar exacto.
3. «Usar en este teléfono» la guarda en IndexedDB. «Descargar» baja `model.json` y los pesos: copiarlos a `public/modelo/` para publicarla con la app.
4. «Exportar» e «Importar» pasan las etiquetas entre teléfonos del equipo.
5. «Correr la simulación» compara el orden fijo con el aprendido, con preferencias de convenios inventadas (dicho así en la pantalla).

## Servidor (opcional)

Sin servidor, todo queda en el equipo (localStorage) y entre pestañas del mismo navegador. Para que la casera, los convenios y el escenario se vean entre teléfonos:

1. Crear un proyecto en Supabase y ejecutar `supabase/esquema.sql`.
2. Copiar `.env.example` a `.env.local` y poner la URL y la clave anónima.

Lo publicado sin señal queda en cola y se sube cuando vuelve la conexión. Cada lote lleva la ubicación del puesto (GPS del teléfono, si la casera da permiso) para el mapa 3D del recojo, hecho con MapLibre y los mapas libres de OpenFreeMap (OpenStreetMap, sin clave).

Con servidor, los convenios entran solo con Google (Supabase Auth, flujo PKCE): no hay contraseñas que guardar ni correos que mandar. La casera no tiene cuenta. Las respuestas van a la tabla `respuestas`, donde solo escribe quien inició sesión y representa a ese convenio (tabla `miembros`; en la demo cada cuenta elige su convenio). Para activarlo en Supabase:

1. Authentication → URL Configuration: *Site URL* con el dominio de la app y, en *Redirect URLs*, el dominio y `http://localhost:5181`.
2. Authentication → Providers → Google: el *Client ID* y el *Client secret* de un cliente OAuth de Google Cloud (tipo «Aplicación web»), con `https://<proyecto>.supabase.co/auth/v1/callback` como URI de redirección autorizada.
3. Authentication → Providers → Email: desactivarlo, para que nadie cree cuentas con correo por la API.

## Documentos

- [PRD](PRD.md)
- [Diseño](DESIGN.md): la identidad, el mundo de la portada (también el de la casera) y cómo se arma una pantalla ([regla](.agents/rules/ui-styling.md))
- [Producto](PRODUCT.md): usuarios y principios, para diseñar
- [Dibujos](recursos/doodles/): catálogo, los que faltan y cómo generarlos
- [Rúbrica de la final](docs/rubrica.md)
- [Fuentes](docs/fuentes.md)
- [Primera propuesta (PDF)](docs/propuesta-v1.pdf)
- [Idea de respaldo: LoteScan](docs/ficha-lotescan.md)
- [Investigación](docs/investigacion/)

### El asistente de voz con IA (opcional)

Sin esto, el asistente entiende las frases cortas igual. Para que entienda frases libres:

1. Edge Functions → *Deploy a new function* → *Via Editor*, con el nombre `asistente`, y pegar `supabase/functions/asistente/index.ts`.
2. En los ajustes de la función, apagar *Verify JWT*: la casera no tiene cuenta y la app manda la clave publicable, que no es un JWT.
3. Edge Functions → *Secrets*: `OPENAI_API_KEY` con la clave de OpenAI y, si se quiere otro modelo, `OPENAI_MODEL` (por omisión, `gpt-4.1-mini`).
4. En OpenAI, ponerle un tope de gasto a la clave: la función tiene límites por tamaño y por IP, pero es pública.
