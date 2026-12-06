# Pitch de la final: Rescate del Abasto

Guion para la Final Nacional del National Tech Hackathon Bolivia 2026: 3 minutos de pitch, 1 minuto de demo y 2 minutos de
preguntas. Va con la presentación de la app, y cada bloque dice qué diapositiva está en pantalla.

**Hay dos versiones:**

| | Versión 1: con el video | Versión 2: con la demo en vivo |
|---|---|---|
| Dirección | `#/presentacion` | `#/presentacion-en-vivo` |
| Diapositivas | 16 | 5: portada, problema, el video, «Ahora, en vivo» y cómo está hecho |
| El video | Es la demo, al final (diapositiva 16) | Va antes, como previa (diapositiva 3) |
| La demo | El video | En vivo, con la voz con IA y las lenguas originarias |
| Guion | Secciones 1 y 2 | Sección 2b |

Si la demo en vivo falla, se abre la versión 1 en la diapositiva 16: el video hace de demo.

- **Abrir la presentación:** `npm run dev` y luego `http://localhost:5173/#/presentacion`, o en producción
  https://remate-abasto.vercel.app/#/presentacion.
  - Funciona sin internet: las letras y el QR salen de la app.
  - Va casi sin dibujos, fotos ni celulares de la portada, a propósito: lo visual queda para la portada y el video.
  - **F** pone la pantalla completa.
  - **→** o la barra espaciadora avanzan; **←** vuelve.
  - `#/presentacion/8` abre directo la diapositiva 8, y `#/presentacion-en-vivo/3`, la 3 de la versión 2.
- **El video de la demo:** guardarlo como `public/presentacion/demo.mp4`, y su portada como `public/presentacion/demo.jpg`.
  Aparece solo en la última diapositiva y empieza al llegar a ella.
- **Rúbrica:** `docs/rubrica.md`. Cifras y fuentes: `docs/fuentes.md`, `docs/entrenamiento-ia/README.md`, `PRD.md` §22–23.

**Reglas para decirlo:**
- Tratar de «tú», sin voseo.
- Leer las cifras tal como están en pantalla.
- Decir «de ejemplo» y «supuesto» cuando corresponde.
- No decir nunca que hay convenios firmados: son de ejemplo, sin contacto.

---

## 1. El pitch (3:00)

Unas 430 palabras, a un ritmo tranquilo. **Quién habla** es una propuesta: cambiarla según el equipo.

### Diapositiva 1. Portada · 0:00–0:10 · Persona 1

> Al cierre del Nuevo Abasto, cada puesto de fruta se queda con cajas que mañana ya no se venden. Somos Rescate del Abasto,
> y hacemos que esa fruta llegue a quien la aprovecha.

### Diapositiva 2. El problema · 0:10–0:30 · Persona 1 · criterio C

> En Bolivia, el 59,5 % de la basura es orgánica, y de eso se aprovecha el 0,2 %. Lo dice el Diagnóstico Nacional de
> residuos. Solo el Nuevo Abasto saca más de 20 toneladas de orgánicos por día, y la planta municipal de compost procesa 7.
> Antes de compostar, hay que rescatar.

*Si preguntan por el 52 % del enunciado: el Diagnóstico 2025, con datos de 2022, dice 59,5 %. En las dos cifras el
orgánico es más de la mitad.*

### Diapositiva 3. Nuestro enfoque · 0:30–0:45 · Persona 1 · criterio C

> Elegimos una sola persona y una sola decisión: la casera del sector frutas, al cierre, decidiendo a quién le sirve la caja
> que le sobró, en vez de botarla al contenedor.

### Diapositiva 4. Cómo funciona · 0:45–1:05 · Persona 2 · criterio A

> Toma una foto de la caja. En el mismo teléfono, sin internet, vemos cada fruta: cuántas hay, cómo está cada una y si
> tiene un defecto. Le decimos a quién le sirve y por qué, en voz alta, y confirma ella. El convenio acepta o dice por qué
> no; si no contesta a tiempo, el lote pasa al siguiente. Y quien recoge ve el puesto en el mapa.

### Diapositiva 5. A dónde va · 1:05–1:15 · Persona 2 · criterio E

> Primero personas, después animales, al final compost. Qué puede ir a dónde no lo decide la IA: son reglas escritas con su
> fuente. Por ejemplo, el moho va siempre al compost.

### Diapositiva 6. Dónde usamos IA · 1:15–1:35 · Persona 3 · criterio B, comparación sin IA

> Usamos IA donde una regla no alcanza. Una regla de color no distingue el moho de una cáscara verde, así que una red
> neuronal mira cada fruta. Otro modelo aprende de cada sí y cada no a qué convenio ofrecer primero. Donde un error enferma
> a alguien, a propósito, no hay IA.

### Diapositiva 7. Cómo está hecho · 1:35–1:45 · Persona 3 · criterio B, implementación

> Es una MobileNetV2 de 1,7 megas con ajuste fino en Colab, sobre 14.660 imágenes públicas. Corre en el teléfono con
> TensorFlow.js. El servidor solo guarda lotes y respuestas, y solo responde quien representa al convenio.

### Diapositiva 8. Cómo sabemos que funciona · 1:45–2:05 · Persona 3 · criterio B, evidencia y desempate

> La medimos en 2.199 fotos que nunca vio. Acierta la madurez en el 89 % de los casos; sin IA, diciendo siempre la etapa
> más común, se acierta el 44 %. Ve el 97,7 % de la fruta podrida. Y en cajas de verdad, con la confirmación por píxeles, no
> marcó ni una fruta sana.

### Diapositiva 9. Lo que probamos · 2:05–2:15 · Persona 3 · criterio B

> El ordenador de convenios aprende: en una simulación, lo aceptan al primer aviso el 69 % de las veces, contra 54 %. Y lo
> que no mejoró no lo publicamos: la red de moho fallaba en cajas reales.

### Diapositiva 10. Uso responsable · 2:15–2:25 · Persona 1 · criterio E

> La IA propone y una persona confirma. La casera no tiene cuenta, y las fotos son de fruta. Si la red duda de moho, ese lote
> no va a personas ni a animales hasta que alguien lo mire.

### Diapositiva 11. Impacto · 2:25–2:40 · Persona 1 · criterio C

> Con supuestos a la vista: si desviamos el 15 % de los orgánicos del Abasto, son 3 toneladas por día fuera del relleno. La
> alcaldía ahorra unos 300 bolivianos por día, y las caseras reciben unos 240 por lo que va a animales.

### Diapositiva 12. Cómo se sostiene · 2:40–2:50 · Persona 2 · criterio F

> La app no gasta tokens y cuesta 45 dólares al mes de servidor. El negocio es un punto de acopio que cobra a la alcaldía
> menos de lo que hoy le cuesta enterrar, y cierra desde 1,1 toneladas por día.

### Diapositivas 13 y 14. Además y declaración de IA · 2:50–2:55 · Persona 2 · bonus y reglas

> Funciona sin internet y en inglés. Programamos con Claude Code y entrenamos en Colab; el problema, las reglas y qué no
> publicar los decidimos nosotros.

### Diapositiva 15. Cierre · 2:55–3:00 · Persona 1

> La caja que sobra hoy ya tiene destino. Se los mostramos.

---

## 2. La demo (1:00) · diapositiva 16

**En vivo es mejor que en video:** la rúbrica pide una demo en vivo del flujo completo y no una maqueta (criterio A,
15 puntos). El video es el respaldo si falla la red, el proyector o el teléfono.

**Antes de empezar:**
- recargar los datos de demostración en `#/lab`, sección 7 («Quitar» y luego «Cargar»), para que los lotes de hoy sean de
  la última hora;
- el teléfono de la casera, con la app abierta en `#/` y el puesto ya guardado;
- el escenario (`#/escenario`) en la laptop, con el mapa y el QR a la vista;
- una cuenta de Google ya unida a un convenio, en el segundo teléfono.

| Segundo | Qué se ve | Qué se dice |
|---|---|---|
| 0–10 | Una caja real con fruta en distintos estados. El teléfono en modo avión, a la vista | «Estamos en modo avión. Foto.» |
| 10–25 | Los aros sobre cada fruta, el conteo, los kilos y la vida útil. Si hay moho, el aviso de sacar esas frutas | «Ve cada fruta en el teléfono: estas tienen moho, estas están en punto.» |
| 25–35 | La recomendación con su porqué. Se vuelve a activar la señal y se toca «Confirmar y avisar»; la app lo lee en voz alta | «Nos dice a quién le sirve y por qué. Confirmo yo.» |
| 35–50 | En el segundo teléfono, el convenio con sesión ve la oferta y toca «No me sirve». En el escenario, el lote pasa solo al siguiente, que acepta. Suben los kilos que no van al relleno | «El banco dice que no; pasa solo al siguiente. Y el ordenador ya aprendió una respuesta más.» |
| 50–60 | El mapa 3D con el pin del puesto y, para cerrar, el botón EN | «Quien recoge sabe a qué puesto ir. Y todo funciona en inglés.» |

**El video ya hecho** (`public/presentacion/demo.mp4`, con su portada `demo.jpg`):
- Una pantalla a la vez, como el de GranoScan. Primero el flujo de la casera, con su dibujo: la foto, la visión, la
  corrección y el destino. Después el de quien recibe, con el suyo: la oferta, el mapa del recojo y su resumen semanal.
- Son capturas reales de la app, animadas en Remotion (`videos/`). Las saca `pruebas/video/capturas.mjs`.
  - La cámara es un archivo con la foto de ejemplo de tomates, porque el navegador automático no tiene cámara.
  - El modo avión es real: el navegador se queda sin red mientras se toma y se analiza la foto.
  - Los lotes anteriores son los datos de demostración, simulados, y los convenios son de ejemplo. El video lo dice.
- No tiene sonido: lo relata quien expone. Está en H.264, se ve en cualquier navegador.
- **Una foto real del Abasto lo mejora mucho:** una caja con fruta en distintos estados, o con moho, muestra mejor lo
  que ve la red que los tomates de ejemplo, que salen todos «en punto». Para rehacerlo con otra foto:
  1. cambiar `FOTO` en `pruebas/video/capturas.mjs`;
  2. con `npx vite --port 5183` corriendo, `node pruebas/video/capturas.mjs`;
  3. en `videos/`, `npm run render` (o `npx remotion studio src/index.ts` para mirarlo);
  4. copiar `videos/out/demo.mp4` a `public/presentacion/demo.mp4`.
- `videos/node_modules` puede ser un enlace a las dependencias de Remotion de otro proyecto, o `npm install` en `videos/`.

---

## 2b. Versión 2: el video como previa y la demo en vivo

`#/presentacion-en-vivo`. Deja fuera «Cómo funciona», «A dónde va» y «Uso responsable» (eso lo cuenta el video), y
también las otras diapositivas de la versión 1. El tiempo que se ahorra va a la demo en vivo.

**Lo que se muestra en vivo:**
- **Una voz con IA que acompaña todo el proceso**, a la casera y a quien recibe. **Ya está en la app** (`src/asistente/`):
  navega, llena datos (puesto, cajas, destino, supuestos de la calculadora), acepta o rechaza ofertas cuando se le pide y
  hace dos recorridos guiados («muéstrame cómo funciona»). El modelo de lenguaje se llama desde la función
  `supabase/functions/asistente`, con la clave en sus secretos: nunca en la app ni en el repositorio (`CLAUDE.md`). Sin
  internet entiende las frases cortas. Qué fruta puede ir a quién lo siguen decidiendo las reglas escritas, no la IA.
- **La app y la voz en aymara, quechua y guaraní**, además del castellano y el inglés. **Ya está en la app**, en todas las
  pantallas y en la portada: la sigla del idioma, arriba, abre la lista. Lo que hay que saber:
  - La traducción la hizo la IA y **está por revisar con un hablante de cada lengua** antes de mostrarla. La app lo dice
    debajo de la lista de idiomas. Las dudas de cada lengua están en `docs/idiomas.md`.
  - Los navegadores no traen voz en esas lenguas: la app lee el texto con la voz en castellano, y el micrófono escucha en
    castellano. Una voz propia en cada lengua es parte de la voz con IA.

Para la demo, la función tiene que estar desplegada en Supabase con la clave cargada. Si la red del lugar falla, el
asistente sigue con las frases cortas («abre mis lotes», «tres cajas», «muéstrame cómo funciona»).

**Falta la declaración de IA:** es una regla del evento (`docs/rubrica.md`), y en la versión 1 es la diapositiva 14. En la
versión 2 se dice de palabra, al cerrar la diapositiva 5, o se suma la diapositiva.

Los tiempos son una propuesta.

### Diapositiva 1. Portada · 0:00–0:10 · Persona 1

> Al cierre del Nuevo Abasto, cada puesto de fruta se queda con cajas que mañana ya no se venden. Somos Rescate del Abasto,
> y hacemos que esa fruta llegue a quien la aprovecha.

### Diapositiva 2. El problema · 0:10–0:30 · Persona 1 · criterio C

Lo mismo que en la versión 1.

### Diapositiva 3. El recorrido, en video · 0:30–1:25 · Persona 2 · criterio A

El video empieza solo. Se relata encima, siguiendo los pasos que muestra:

> Primero la casera: toma la foto sin internet, la red ve cada fruta y su estado, y la app recomienda a quién mandarla.
> Después quien recibe: le llega la oferta, sabe a qué puesto ir y ve su semana. Ahora lo hacemos en vivo.

### Diapositiva 4. Ahora, en vivo · 1:25–1:35 · Persona 2 · bonus

> Además de lo que vieron, una voz acompaña cada paso, y la app habla aymara, quechua y guaraní. Se los mostramos.

Queda en pantalla mientras se hace la demo en vivo.

### La demo en vivo (1:00) · con la diapositiva 4 en pantalla

Lo mismo de «Antes de empezar» de la sección 2. Además, el teléfono con la lengua de la demo ya elegida.

| Segundo | Qué se ve | Qué se dice |
|---|---|---|
| 0–10 | Una caja real con fruta en distintos estados. El teléfono en modo avión, a la vista | «Estamos en modo avión. Foto.» |
| 10–25 | Los aros sobre cada fruta y el conteo. Si hay moho, el aviso de sacar esas frutas | «Ve cada fruta en el teléfono, sin internet.» |
| 25–40 | Vuelve la señal. La casera le habla al asistente y este la guía hasta «Confirmar y avisar» | «Y si prefiere hablar, la voz la acompaña.» |
| 40–50 | Se cambia la lengua a quechua, aymara o guaraní: la misma pantalla y la voz en esa lengua | «En la lengua de quien vende.» |
| 50–60 | En el segundo teléfono, el convenio recibe la oferta y la acepta | «Y del otro lado, ya saben a qué puesto ir.» |

### Diapositiva 5. Cómo está hecho · después de la demo · Persona 3 · criterio A, arquitectura

> La red y las reglas de seguridad corren en el teléfono, sin internet. El servidor guarda los lotes y llama al modelo de
> lenguaje para la voz, con su clave en secreto. Programamos con Claude Code y entrenamos en Colab; el problema, las
> reglas y qué no publicar los decidimos nosotros.

La última frase es la declaración de IA.

---

## 3. Preguntas probables (2:00)

Respuestas de unos 20 segundos. Cualquiera del equipo puede contestar, como pide la rúbrica.

**¿Por qué IA y no una regla de color?**
- En la misma foto, la regla confunde el moho azul verdoso de los cítricos con una cáscara verde, y no distingue un golpe de
  una pinta.
- Contra la base sin IA, la red sube de 44 % a 89 % en la madurez.
- La comparación con fotos propias del Abasto se hace en el laboratorio de la app (`#/lab`), con McNemar y la matriz de
  confusión.

**¿Ven el moho?**
- La red publicada no: ningún conjunto público trae moho etiquetado. El moho lo ve la regla de color, y la casera lo
  confirma.
- Probamos una red con 184 fotos de moho de Commons. En fotos sueltas lo veía 29 de 30 veces, pero en cajas reales marcaba
  21 de 78 frutas sanas, así que no la publicamos.
- Lo que falta son fotos de cajas del Abasto con moho.

**¿Las cifras son reales?**
- **Sí:** las de la red, medidas en 2.199 imágenes públicas que no vio, con su intervalo de confianza.
- **Optimistas:** son fruta suelta sobre fondo limpio, y la separación se hizo por imagen.
- **Simulación:** la del ordenador, con convenios inventados. Prueba el mecanismo, no el mercado.
- **Supuestos:** las del impacto, marcados en pantalla.

**¿Qué pasa si la IA se equivoca?**
- El error grave es mandar fruta con moho a personas.
- Si la red duda, la fruta queda «en duda» y el lote no va a personas ni a animales.
- La casera confirma o corrige con un toque o con la voz.
- El convenio mira la fruta antes de repartirla, y la app dice que juzga solo por el aspecto.

**¿Hay convenios reales?**
- Todavía no: son de ejemplo, sin contacto.
- La planta municipal de compost existe (7 t por día, Swisscontact).
- El siguiente paso es hablar con un convenio por destino y con Semilla Urbana o CompostArte, que ya trabajan en el Abasto.

**¿Por qué no va todo a animales, si ahí pagan?**
- La app recomienda por jerarquía y muestra lo que paga cada opción; la casera elige.
- Cada entrega deja una constancia con kilos, destino, hora y foto. Es el indicador para que un programa pague por kilo
  donado [SUPUESTO].

**¿Cómo se paga la app?**
- El análisis corre en el teléfono: 0 tokens y Bs 0 por foto.
- El servidor cuesta US$ 45 por mes.
- El negocio es un acopio que cobra a la alcaldía Bs 230 por tonelada desviada [SUPUESTO], menos de los Bs 329 que hoy le
  cuesta recoger y enterrar (Diagnóstico Nacional, 2022).
- Cierra desde 1,1 t por día. Con 1 t por día pierde, y por eso cada convenio tiene un mínimo de kilos por viaje.

**¿Qué datos personales guardan?**
- La casera no tiene cuenta ni da su nombre, y en las fotos solo hay fruta.
- Del GPS solo se guarda la ubicación del puesto, para el recojo.
- El convenio entra con Google, y la base de datos solo lo deja responder por su convenio (seguridad por fila).

**¿Y si el GPS falla bajo techo?**
- Puede errar decenas de metros. Por eso cada lote lleva también el número de puesto, y el mapa muestra la precisión.

**¿Qué hace la IA generativa en el proyecto?**
- En la app, nada: no hay modelos de lenguaje en el camino principal.
- Para construirla, usamos Claude Code para programar y documentar, y Google Colab para entrenar.
- Las decisiones de producto y de seguridad son del equipo.

**¿Qué sigue?**
1. Fotos de cajas del Abasto, con y sin moho, para reentrenar en el dominio real.
2. Revisar las reglas con un veterinario y con el SENASAG.
3. Un convenio por destino.
4. Medir el tiempo por foto en un teléfono de gama baja.

---

## 4. Lo que cubre cada criterio

| Criterio | Puntos | Dónde está |
|---|---|---|
| A. Prototipo funcional | 25 | Demo en vivo (diapositiva 16), arquitectura (7) y el repositorio con commits durante el sprint |
| B. IA | 25 | Comparación sin IA (6 y 8), implementación (7) y evidencia (8 y 9). Es el primer criterio de desempate |
| C. Problema e impacto | 20 | Problema (2), enfoque (3) e impacto con supuestos (11) |
| D. Demo y defensa | 10 | La demo de 1 minuto y las preguntas de la sección 3 |
| E. Uso responsable | 10 | Reglas sin IA (5) y uso responsable (10) |
| F. Viabilidad | 10 | Costos, quién paga y mantenimiento (12) |
| Bonus | +5 | Sin internet, en inglés y ajuste fino con mejora medida (13) |

---

## 5. Antes de presentar

- [ ] **Declaración de IA (diapositiva 14):** confirmar con el equipo si se usó otra herramienta (por ejemplo Codex o
      Cursor) y sumarla.
- [ ] **Quién habla:** repartir los bloques entre las tres personas y ensayar dos veces con cronómetro.
- [ ] **Fuentes:** abrir antes de presentar las que dicen [SOLO BUSCADOR] en `docs/fuentes.md`. En las diapositivas no se usó
      ninguna.
- [ ] **Datos de demostración:** recargarlos en `#/lab` (sección 7) el mismo día.
- [ ] **El video:** guardarlo en `public/presentacion/demo.mp4` y probar la diapositiva 16 en el proyector.
- [ ] **Si cambian los números:** tras la visita al Abasto o al reentrenar con fotos propias, actualizar las diapositivas
      2, 8 y 11 (`src/presentacion/diapositivas.tsx`) y este guion.
