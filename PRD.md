# PRD: Rescate del Abasto

Con una foto y la voz, cada caja de fruta que sobra al cierre del mercado va a quien le sirve (personas, animales o compost) antes de terminar en el contenedor.

> **Versión 0.2 (giro del 5-dic-2026):** se sacó el remate (pizarra pública, precio que baja, reserva). Ahora el centro son los convenios con destinos (donación, criadores y ganaderos, compost) y una IA que ve el moho y aprende a qué convenio ofrecer primero. La sección 22 manda sobre cualquier parte de este documento que diga otra cosa.

| | |
|---|---|
| Versión | 0.2 (convenios por destino, IA que ve el moho y ordena los convenios, voz de ida y vuelta). La 0.1 era el remate |
| Fecha | 5-dic-2026 |
| Evento | National Tech Hackathon Bolivia 2026, Final Nacional. Reto: «De la basura al recurso: gestionar mejor los residuos de Bolivia» |
| Formato | Sprint de 12 horas con commits continuos, congelamiento de código 15 minutos antes del final, 3 min de pitch + 1 min de demo + 2 min de preguntas |
| Fechas clave | Final nacional: 4 al 6-dic-2026. **Falta confirmar el día y la hora del sprint** |
| Equipo | 3 personas, de Santa Cruz (ganadoras de la etapa regional con GranoScan) |
| Estado | Nada construido. Hay un video conceptual (composición `Remate` en `~/granoscan/videos/`, renderizado en `~/Descargas/Remate.mp4`) y una primera propuesta en `docs/propuesta-v1.pdf` |

Lo que este documento da por cierto sin haberlo comprobado está marcado como **[SUPUESTO]**. Lo que se tomó del resumen de un buscador sin abrir la página, como **[SOLO BUSCADOR]**. La sección 19 reúne lo que hay que confirmar antes del sprint.

**Regla del evento que manda sobre este documento:** el código se escribe durante las 12 horas, con commits continuos, sin un commit único ni código precompilado. Se permiten librerías, frameworks y plantillas de código abierto. Antes del sprint solo se preparan documentos, datos (si la organización lo permite) y el material físico de la demo.

## 1. Resumen

Al cierre del Mercado Mayorista Nuevo Abasto, en Santa Cruz de la Sierra, quedan cajas de fruta madura que mañana ya no se venderán enteras. La comerciante está cerrando el puesto y no tiene tiempo de buscar a quién dársela. Quien la aprovecharía (un banco de alimentos, un comedor, un criadero, una lombricultura) no se entera de que existe. Lo que no sale termina en el contenedor y viaja al relleno.

Rescate del Abasto es una app web instalable. La casera fotografía la caja y la app, en el mismo teléfono y sin internet:
- cuenta las frutas y estima los kilos;
- marca sobre la foto el estado de cada fruta (verde, en punto, madura, pasada o con moho) y los daños;
- aplica las reglas de seguridad (el moho, solo a compost);
- recomienda a qué convenio mandarla y por qué: primero personas, después animales, al final compost.

La casera corrige con un toque o con la voz, confirma y la app le lee el resumen en voz alta. El convenio recibe el aviso y acepta o dice que no; si no contesta a tiempo, el lote pasa solo al siguiente, y la planta municipal de compost recibe lo que nadie toma. Con cada respuesta, la app aprende a quién ofrecer primero. Al recoger, una segunda foto confirma que es el mismo lote y queda una constancia.

**Decisiones del 5-dic-2026:**
- Remate del Abasto (hoy Rescate del Abasto, sección 22) es la idea principal de la final. LoteScan queda como respaldo (`docs/ficha-lotescan.md`).
- No es un marketplace abierto: el centro son **destinos con convenio**. Desde la versión 0.2 no hay pizarra pública (sección 22).
- La IA tiene que ver algo que al comprador ausente le sirva: **vida útil y daño por fruta, con un criterio parejo entre puestos**. No basta con repetir lo que la casera ya sabe.
- Debe ser interactivo y accesible: **voz de ida y vuelta**, pizarra en vivo donde el jurado reserva y controles grandes para usar al sol.

## 2. Problema

### Lo que está comprobado
- En Bolivia el 59,5 % de los residuos es orgánico (50,8 % en Santa Cruz de la Sierra), y de los orgánicos se aprovecha el **0,2 %**. Diagnóstico Nacional, 2.ª ed., dic-2025, datos de 2022.
- La planta municipal de compostaje de Santa Cruz, inaugurada en abril de 2026, procesa hasta 7 t/día (Swisscontact, 14-may-2026).
- Cuando la fruta y la verdura no salen a tiempo, se venden a pérdida:
  - En mayo de 2026, con los bloqueos, los productores de hortalizas saturaron el Abasto «a bajo precio».
  - Asohfrut, con unos 5.000 afiliados, habló de una pérdida de Bs 35 por caja de tomate (El Día, 25-may-2026).
- Cuando el orgánico se acumula, el mercado pierde:
  - En abril de 2026, con el recojo de basura suspendido, las comerciantes del Antiguo Abasto y de La Ramada denunciaron pérdidas y una caída drástica de ventas por el olor (Red Uno, 26-abr-2026).
  - La nota no da cifras.

### Lo que se dice pero no está comprobado
- El Nuevo Abasto genera más de 20 t/día de orgánicos (Swisscontact, 28-abr-2026). **Verificada el 5-dic-2026** (ver `docs/investigacion/notas/economia.md`).
- La caja de tomate costaba Bs 51 entre producción y traslado y se vendía a Bs 25–30; las pérdidas eran de Bs 500.000 por día (El Diario, 6-jun-2026) **[SOLO BUSCADOR]**.
- El diésel pasó de Bs 9,80 a 17,95 por litro (D.S. 5716, 19-sep-2026) **[SOLO BUSCADOR]**.
- Las frutas y verduras pierden el 24 % a escala mundial (FAO, 2019) **[SOLO BUSCADOR]**.

### Lo que no sabemos (y decide si la idea vale)
- **Si la casera bota fruta que todavía se podría vender.** Es probable que ya la rebaje al cierre o la venda a quien cría animales. Si es así, al contenedor solo llega lo podrido, y el valor de la app está en los destinos de animales y compost, no en la venta **[SUPUESTO]**.
- Cuántos kilos sobran por puesto y a qué hora.
- Si hay compradores dispuestos a un convenio.

### Sobre la cifra del enunciado
El reto cita «52 % orgánico y 48 % seco» atribuido al Diagnóstico, pero el Diagnóstico dice 59,5 % orgánico. Se cita la versión del Diagnóstico con su año y sin contradecir al jurado: en las dos, el orgánico es más de la mitad.

## 3. Objetivos

### 3.1 Para la final (rúbrica oficial, ver `docs/rubrica.md`)
- **A (25):** flujo completo en vivo, de la foto a la reserva y la entrega, con un repositorio limpio.
- **B (25, primer desempate):** decir qué usa IA y qué no, y por qué. Comparar la red contra una regla de color y contra el criterio de una persona, sobre las mismas fotos, con métricas e intervalo de confianza.
- **C (20):** problema entendido, con un impacto calculado y sus supuestos a la vista.
- **D (10):** pitch claro y respuestas preparadas.
- **E (10):** datos, privacidad, sesgos, alucinaciones y supervisión humana.
- **F (10):** costos (incluidos tokens) y cómo se adopta y se mantiene.
- **Bonus (hasta +5):** sin conexión, inglés y técnica avanzada (ajuste fino de una red preentrenada) con mejora medida.

### 3.2 Para el producto
- Que lo que sobra salga del puesto con destino y precio antes del cierre.
- Que la casera lo haga en menos de un minuto por lote, con una foto y la voz.
- Que el comprador confíe en la calidad sin ver la caja.
- Que cada entrega quede con foto, kilos, destino y hora.

### 3.3 Metas medibles del prototipo
Todas son **[SUPUESTO]** hasta medir. Los números del pitch salen de la medición, no de esta tabla.

| Meta | Cómo se mide |
|---|---|
| Etapa de madurez por fruta: la red supera a la regla de color en macro-F1 | Conjunto de prueba nunca visto, con la etiqueta de una comerciante o del equipo (se dice cuál) |
| Error grave («pasada» propuesta para mesa) cercano a cero | Conteo en la matriz de confusión |
| Conteo de frutas redondas con error menor al 10 % | Contar a mano las mismas cajas |
| Del toque en «Tomar foto» al resultado, menos de 3 s en un Android de gama media | Cronómetro en el teléfono de la demo |
| Publicar un lote con voz, en menos de 30 s | Cronómetro en el ensayo |
| Todo el flujo de la casera funciona en modo avión | Prueba en el escenario |

### 3.4 Fuera de los objetivos
- Ley de botaderos, tarifas o impuestos de aseo, conflictos, sanciones o fiscalización (fuera de alcance según la rúbrica).
- Pagos dentro de la app: se paga en efectivo o por QR del banco, fuera de la app.
- Garantizar la inocuidad de la fruta para consumo humano: la app clasifica por aspecto, no reemplaza normas sanitarias.

## 4. Usuarios y cliente

| Quién | Qué hace | Qué necesita |
|---|---|---|
| **La casera** (comerciante de frutas y verduras del Nuevo Abasto) | Fotografía, corrige, confirma y entrega | Rapidez, manos libres, letra grande, que funcione sin señal y no tener que registrarse |
| **El comprador con convenio** (juguería o pensión, quien cría animales, compost) | Recibe el aviso, acepta y recoge | Calidad confiable sin ver la caja, kilos, hora y lista de recojo |
| **El comprador ocasional** | Ve la pizarra y reserva | Ver la foto y el precio, y saber cuánto falta para el cierre |
| **Quien administra** (el equipo, más adelante un programa del mercado) | Da de alta convenios y ve los kilos rescatados | Datos por sector, destino y día |

**Quién paga** **[SUPUESTO]**:
- comisión por venta, cobrada al comprador o compartida;
- suscripción para el comprador con convenio, que recibe los lotes antes que la pizarra;
- alianza con programas que ya trabajan con orgánicos en el Abasto (Ciudades Circulares de Swisscontact, Semilla Urbana, el piloto de CompostArte en el sector frutas), para los que los kilos rescatados son un indicador. Sin contacto todavía.

## 5. Alcance

### 5.1 Imprescindible en el sprint
1. Foto con control de calidad (luz, nitidez, encuadre).
2. Conteo de frutas, madurez y daño por fruta, con aros sobre la foto.
3. Vida útil estimada, destino y precio propuestos.
4. La casera corrige y confirma. La app lee el resumen en voz alta y entiende órdenes cortas.
5. El lote va al comprador con convenio de ese destino. Si no lo acepta, pasa a la pizarra.
6. Pizarra en vivo con cuenta regresiva, precio que baja y reserva desde un QR.
7. Comparación red, regla y persona sobre el conjunto de prueba, con su tabla.
8. Español e inglés.

### 5.2 Si sobra tiempo
- Dictar el lote con una frase libre («tres cajas de banana para jugo, a veinte»).
- Foto de entrega comparada con la de publicación.
- Lista de recojo por comprador al cierre.
- Contador de impacto (kilos rescatados, bolivianos para las caseras) en la pantalla del escenario.

### 5.3 Solo en el pitch, como siguiente paso
- Convenios firmados.
- Quechua y aymara revisados por hablantes.
- Notificaciones a compradores.
- Otros mercados (La Ramada, Mutualista).

## 6. Flujo principal

1. La casera abre la app (sin registro: elige su número de puesto una vez).
2. Toca «Tomar foto» o dice «foto». La app avisa si hay poca luz, si la foto salió movida o si la caja no entra entera.
3. En menos de 3 segundos, sobre la foto: aros por fruta con el color de su etapa, daños resaltados, conteo y kilos estimados.
4. Abajo, la propuesta: producto, vida útil («para hoy», «aguanta a mañana», «solo animales o compost»), destino y precio.
5. Corrige lo que quiera con un toque o con la voz («ponle veinticinco»).
6. Confirma. La app lee: «Listo: 3 cajas de banana para jugo, 25 bolivianos, puesto 112».
7. El comprador con convenio para «jugo» recibe el lote y lo acepta. Si no responde a tiempo [SUPUESTO: 15 min], el lote pasa a la pizarra.
8. En la pizarra, el precio baja cada cierto tiempo hasta la mitad. Quien reserva ve el puesto y la hora límite de recojo.
9. Al recoger, la casera toma otra foto. La app confirma que es el mismo lote y lo marca «Entregado».
10. Lo no reservado al cierre se ofrece al destino compost.

## 7. Requisitos funcionales

### Captura
- RF1. Cámara trasera a pantalla completa, con un marco guía para la caja.
- RF2. Control previo de la foto:
  - nitidez (varianza del laplaciano);
  - luz (brillo medio e histograma);
  - encuadre (que se detecte el borde de la caja).
  Cada problema da un mensaje que dice qué hacer: «Hay poca luz. Acércate a la entrada del puesto y toma la foto de nuevo».
- RF3. Disparo por botón de 48 px como mínimo o por voz («foto»).

### Análisis de imagen
- RF4. Separar las frutas de la caja y contarlas (ver §10).
- RF5. Clasificar cada fruta en una etapa: verde, en punto, madura o pasada. Marcar el daño: mancha, golpe o moho.
- RF6. Reconocer el producto de la caja: banana, tomate, mandarina y papaya en el prototipo.
- RF7. Estimar los kilos:
  - frutas redondas: conteo × peso promedio medido con balanza;
  - banana: peso por caja tipo, declarado y editable.
- RF8. Vida útil por regla: etapa y producto → «hoy», «mañana» o «no apta para mesa». Es una tabla editable **[SUPUESTO]**.
- RF9. Destino y precio por regla: proporción de frutas por etapa → destino, y destino → precio, con una tabla que la casera puede editar.
- RF10. Baja confianza → «Revisar»: la fruta no entra en el cálculo y se marca en la foto.

### Voz
- RF11. Lectura en voz alta del resultado y de cada confirmación (síntesis de voz del navegador).
- RF12. Órdenes cortas reconocidas en el teléfono: «foto», «confirmar», «bajar precio», «leer», «cancelar».
- RF13. (Si sobra tiempo) Frase libre → campos del lote, con un modelo de lenguaje detrás de una función del servidor. La persona ve y confirma los campos antes de guardar. Es opcional: el flujo funciona sin él.

### Lote, destino y convenios
- RF14. Un lote tiene puesto, producto, cajas, kilos, etapa predominante, destino, precio, fotos y hora límite.
- RF15. Cada destino tiene, como máximo, un comprador con convenio que recibe el lote primero.
- RF16. Si el comprador no acepta a tiempo, el lote pasa a la pizarra.

### Pizarra y reserva
- RF17. Tarjetas con foto, producto, destino, kilos, precio actual y cuenta regresiva hasta el cierre.
- RF18. El precio baja un porcentaje fijo cada cierto tiempo, hasta la mitad **[SUPUESTO: −10 % cada 20 min]**.
- RF19. Reservar desde el teléfono, con un QR que abre la pizarra. Al reservar, la tarjeta pasa a «Reservado» para todos, en tiempo real.
- RF20. El contacto de la casera se muestra solo después de que acepta la reserva.

### Entrega e impacto
- RF21. Foto de entrega comparada con la de publicación (§10.4). Coincide → «Entregado».
- RF22. Contador de kilos rescatados por destino y de bolivianos que vuelven a las caseras.
- RF23. Lo no reservado al cierre se ofrece a compost.

## 8. Requisitos no funcionales

- **Sin conexión:** la captura, el análisis, la voz básica y el borrador del lote funcionan en modo avión. Lo pendiente se publica cuando vuelve la señal (cola en IndexedDB).
- **Al sol y con prisa:** controles de 48 px, contraste AA como mínimo, letra grande y el estado dicho con color, forma y palabra.
- **Móvil primero:** se diseña a 375 px; la pizarra también se ve en una pantalla grande.
- **Idiomas:** español (tuteo, español neutro boliviano) e inglés. Quechua y aymara, solo como borrador marcado.
- **Privacidad:** la cámara apunta a la caja. Sin nombres ni carnet: el puesto es el número.
- **Rendimiento:** el modelo pesa menos de 10 MB y se guarda en el service worker **[SUPUESTO]**.
- **Robustez de la demo:** un teléfono de respaldo con todo cargado, y fotos de reserva por si falla la luz.

## 9. Arquitectura propuesta

| Capa | Qué | Por qué |
|---|---|---|
| App | PWA con Vite, React, TypeScript y Tailwind | El equipo ya la domina (GranoScan). Se instala sin tienda |
| Visión | OpenCV.js o canvas propio para la separación y los controles de foto, y una red pequeña en TensorFlow.js u ONNX Runtime Web para la etapa y el daño | Corre en el teléfono, sin conexión y sin costo por foto |
| Voz | Web Speech API para reconocer y `speechSynthesis` para hablar | Ya probado en GranoScan (`src/voz.ts`). Falta verificar el reconocimiento sin conexión en el teléfono de la demo |
| Datos locales | IndexedDB con una cola de publicación | Sin señal no se pierde nada |
| Servidor | Supabase: Postgres con políticas por fila y tiempo real para la pizarra y las reservas | Tiempo real listo para usar. Proyecto nuevo, a crear en el sprint |
| IA de texto (opcional) | Función del servidor que llama a un modelo de lenguaje barato, con la clave en sus secretos | Solo para frases libres. Nunca en el camino principal ni en el cliente |
| Alojamiento | Vercel o Netlify, en plan gratuito | Despliegue en minutos |

## 10. Visión por computadora

### 10.1 Enfoque
Primero se separa con visión clásica y después se clasifica con una red, igual que en GranoScan. Es lo que permite explicar qué hace la IA y qué no.

1. **Controles de la foto** (clásico): nitidez, luz y borde de la caja.
2. **Separación** (clásico):
   - frutas redondas (tomate, mandarina): segmentación por color, transformada de distancia y *watershed* para separar las que se tocan;
   - banana: se segmenta por racimo y no se cuentan los dedos; los kilos salen del peso por caja tipo.
3. **Clasificación** (IA): cada recorte pasa por una red preentrenada pequeña (MobileNet o EfficientNet-Lite) ajustada con fotos propias. Salidas: etapa (4 clases), daño (sí o no) y producto.
4. **Reglas** (no IA): vida útil, destino, precio y kilos.

Plan B si la separación falla con frutas encimadas: cuadrícula de recortes sobre la caja, sin conteo por fruta, con los kilos por caja tipo.

### 10.2 Comparación para el criterio B
- **Tres métodos sobre las mismas fotos:**
  - la regla de color: porcentaje de píxeles marrones o negros, con umbrales afinados sobre las fotos de entrenamiento, para darle su mejor versión;
  - la red;
  - la estimación de una persona sin experiencia.
- **Referencia:** la etiqueta de una comerciante con experiencia. Si no se consigue, la del equipo, y se dice.
- **Métricas:**
  - exactitud y macro-F1 por fruta;
  - matriz de confusión con el error grave («pasada» propuesta para mesa);
  - error del conteo;
  - acierto del destino por caja.
- **Confianza:** conteos con intervalo de Wilson al 95 %, y la tabla pareada «acierta la red / acierta la regla» (McNemar, si el jurado la pide).
- **Lo honesto:** en etapas que se notan por el color, la regla puede empatar. La red debería ganar en daño (manchas y moho contra pintas normales de la banana madura) y en frutas que se tocan. Si empata, se muestra.
- **Bonus por técnica avanzada:** la tabla incluye una red pequeña entrenada desde cero y la red preentrenada con ajuste fino.

### 10.3 Datos
- **Fotos propias:** fruta comprada en el mercado en distintos estados, sobre cajas reales, con varias luces y por varias personas.
  - Conjunto de prueba: 15 a 20 cajas y unas 150 frutas que nadie mira hasta la evaluación final.
  - **Falta confirmar con la organización si se pueden traer fotos tomadas antes del sprint.**
- **Para preentrenar:** conjuntos públicos de fruta fresca y podrida. **Verificar la licencia antes de usarlos.** No se parecen a una caja del Abasto: el número del pitch sale de las fotos propias.

### 10.4 Foto de entrega
Se compara con la de publicación mediante puntos característicos (ORB) y coincidencia geométrica, que es clásico, no IA. Si la coincidencia es baja, se pide revisar. No es antifraude infalible y se dice.

### 10.5 Límites que hay que decir
- Clasifica por aspecto. No mide azúcar, firmeza ni inocuidad.
- Solo ve la capa de arriba de la caja: las frutas de abajo se suponen iguales **[SUPUESTO]**.
- Entrenada con fruta de Santa Cruz y con estos cuatro productos.
- La vida útil es una regla por etapa, no una predicción medida en el tiempo.

## 11. Modelo de datos

| Tabla | Campos principales |
|---|---|
| `puestos` | id, número, sector, idioma |
| `compradores` | id, nombre, tipo (juguería, pensión, crianza, compost), contacto |
| `convenios` | id, comprador, destino, productos, minutos para aceptar |
| `lotes` | id, puesto, producto, cajas, kilos, etapa predominante, vida útil, destino, precio inicial, precio actual, estado (borrador, ofrecido, en pizarra, reservado, entregado, a compost), hora límite |
| `fotos` | id, lote, tipo (publicación, entrega), ruta, conteo, resultado del análisis |
| `reservas` | id, lote, comprador, hora, estado |
| `correcciones` | id, lote, fruta, etapa propuesta, etapa corregida (sirve para reentrenar) |

## 12. Pantallas

| Pantalla | Para | Contenido |
|---|---|---|
| Cámara | Casera | Marco guía, avisos de luz y encuadre, botón grande, micrófono |
| Resultado | Casera | Foto con aros, conteo y kilos; vida útil, destino y precio; «Revisar»; Confirmar |
| Mis lotes | Casera | Lotes de hoy por estado; entrega con foto |
| Pizarra | Comprador | Tarjetas con foto, precio que baja, cuenta regresiva, Reservar |
| Escenario | Jurado | La pizarra grande, el QR para reservar y el contador de impacto |
| Convenios | Quien administra | Compradores por destino |

La identidad visual está en `DESIGN.md` (decidida el 5-dic-2026): «Cajón de madera» en la app y su versión en kraft en la portada, con lo dibujado a mano de la plantilla Margen. Soyi y la paleta «Cosecha» son de GranoScan y no se usan.

## 13. Demo (1 minuto)

| Segundo | Qué pasa |
|---|---|
| 0–10 | Una caja real con fruta en distintos estados. Teléfono en modo avión a la vista. «Foto», dicho en voz alta |
| 10–25 | Aparecen los aros, el conteo, los kilos y la vida útil. Al lado, lo que dijo la regla de color sobre la misma foto |
| 25–35 | Una fruta queda en «Revisar». La casera la corrige y dice «confirmar». La app lee el resumen en voz alta |
| 35–50 | Con señal: la app recomienda un convenio y explica por qué. Alguien del jurado escanea el QR, entra como ese convenio y dice «no me sirve». En la pantalla grande el lote pasa solo al siguiente, que acepta, y suben los kilos que no van al relleno. El ordenador ya lleva una respuesta más |
| 50–60 | Una mandarina con moho: la red la marca y la regla de color la ve «verde». Tabla de resultados del conjunto de prueba. Cambio a inglés |

Hay que llevar:
- dos cajas con banana, tomate y mandarina en distintos estados, y algunas frutas con moho;
- una balanza;
- un aro de luz;
- el teléfono de la demo y uno de respaldo;
- fotos de reserva.

## 14. Pitch (3 minutos)

1. El momento del cierre del Abasto, con datos verificados: 0,2 % de los orgánicos aprovechados, y una planta de 7 t/día. Antes de compostar, hay que rescatar.
2. Quién pierde: el productor que vendió a pérdida, la comerciante a la que el olor le espantó clientes y la ciudad. Solo lo verificado, más lo que diga la visita al Abasto.
3. Qué hace la app, en una frase. La demo.
4. Por qué IA aquí y no una regla: el moho que la regla no ve (tabla), y el ordenador que aprende de cada respuesta (simulación, dicha como simulación). Y dónde **no** usamos IA, a propósito: la seguridad.
5. Cuánto rescata: impacto con supuestos a la vista.
6. Cómo se sostiene y qué sigue.

## 15. Plan de las 12 horas

| Hora | Persona 1: visión y modelo | Persona 2: app y voz | Persona 3: servidor, datos y pitch |
|---|---|---|---|
| 0–2 | Controles de foto y separación clásica | Proyecto, cámara, guardado local | Supabase (tablas, tiempo real), fotografiar fruta y apartar el conjunto de prueba |
| 2–5 | Regla de color; entrenar la red (ajuste fino) | Resultado con aros, corrección, lectura en voz alta | Etiquetar; pizarra en tiempo real |
| 5–8 | Congelar el modelo y exportarlo al navegador | Órdenes de voz, convenio → pizarra, inglés | Reserva con QR, precio que baja, contador |
| 8–10 | Evaluación final y tabla de resultados | Prueba en modo avión en el teléfono de la demo | Diapositivas con los números reales |
| 10–11:45 | Corregir lo que falle | Corregir lo que falle | Dos ensayos cronometrados |
| 11:45 | Congelamiento de código | | |

Un commit por cada mejora que ya se puede mostrar, durante todo el día.

## 16. Uso responsable (criterio E)

| Punto | Cómo se cumple |
|---|---|
| Datos | Fotos propias o de puestos que dieron permiso. Conjuntos públicos citados con su licencia. Cifras del problema con fuente y fecha |
| Privacidad | Sin personas en las fotos, sin nombres ni carnet. El contacto se ve solo después de aceptar la reserva |
| Sesgos | Entrenado con fruta y luz de Santa Cruz, y se dice. Se muestra la matriz de confusión y se vigila el error grave |
| Supervisión humana | La IA propone y la casera confirma. Toda corrección queda guardada para reentrenar |
| Alucinaciones | El camino principal no usa modelos de lenguaje. La frase libre se convierte en campos que la persona revisa |
| Manejo de errores | Mensajes que dicen qué hacer. «Revisar» cuando la confianza es baja |

## 17. Modelo de negocio y costos (criterio F)

- **Costo por foto:** casi cero, porque el análisis corre en el teléfono.
- **Tokens:** cero en el flujo principal. La frase libre opcional cuesta fracciones de centavo de dólar por llamada **[SUPUESTO: calcular con los precios de lista el día del sprint]**.
- **Infraestructura:** planes gratuitos en el piloto. Los precios de los planes de pago están por confirmar.
- **Ingreso (versión 0.2):** sin comisión por venta, porque ya no hay venta abierta. **[SUPUESTO]**:
  - los criadores y ganaderos pagan a la casera un precio fijo por kilo, acordado en el convenio;
  - un programa que ya mide orgánicos (Ciudades Circulares de Swisscontact, o la alcaldía con Emacruz) paga por kilo desviado del relleno, con las constancias de la app como indicador;
  - suscripción del convenio para recibir los lotes antes que los demás.
  Sin contacto todavía.
- **Impacto de ejemplo** **[SUPUESTO, reemplazar con la visita]**:
  - Valores: 20 puestos × 15 kg/día × 40 % rescatado = 120 kg/día (3.120 kg/mes en 26 días) que no van al relleno. Lo que va a animales, a Bs 0,2–0,3 por kilo (precio de ejemplo de los convenios), deja unos Bs 24–36 por día para las caseras; la donación y el compost no pagan.
  - Si se rescata la mitad, todo se reduce a la mitad.
- **Adopción:** sin instalar ni registrarse; se empieza por el sector frutas y un comprador por destino.
- **Mantenimiento:** la red se reentrena con las correcciones de las caseras, que se guardan con su foto; el ordenador se reentrena solo con cada respuesta de los convenios.

## 18. Riesgos

| Riesgo | Plan B |
|---|---|
| Ya se remata todo y solo se bota lo podrido | Llevar el peso del pitch y de la demo a los destinos de animales y compost |
| No hay compradores reales | Compradores de prueba para la demo; decir «propuesto, sin contacto» |
| La regla de color empata con la red | Mostrarlo y decir dónde gana cada una (daño, frutas que se tocan) |
| La separación falla con frutas encimadas | Cuadrícula de recortes y kilos por caja tipo |
| El reconocimiento de voz no funciona sin conexión en el teléfono | Órdenes por botón, la lectura en voz alta sigue; voz con conexión como extra |
| Pocas fotos para entrenar | Preentrenar con conjuntos públicos, fotografiar en ráfaga las dos primeras horas, congelar el modelo a la hora 8 |
| Falla la conexión del escenario para la pizarra | Punto de acceso propio del teléfono de respaldo y un video corto de reserva |
| El jurado pregunta «¿por qué no un grupo de WhatsApp?» | La foto clasificada con un criterio parejo, el convenio por destino, la pizarra con precio que baja y la prueba de entrega |

## 19. Pendiente antes del sprint

1. **Confirmar el día y la hora del sprint.**
2. **Visitar el sector frutas del Nuevo Abasto a la hora del cierre.** Primero mirar: si rebajan, quién compra, qué llega al contenedor. Después preguntar a tres caseras:
   - qué haces con lo que no vendiste hoy;
   - si alguien te lo compra o se lo lleva, y cuánto paga;
   - cuánto botas en un día normal.
   Con su permiso, una foto del contenedor del sector frutas.
3. **Conseguir al menos un posible comprador** por destino (juguería, quien cría animales, compost) dispuesto a participar en la demo.
4. **Preguntar a la organización:** si se pueden traer fotos tomadas antes, y qué se considera código previo.
5. **Abrir las fuentes marcadas [SOLO BUSCADOR]** antes de ponerlas en una diapositiva.
6. **Material físico:** cajas, fruta en distintos estados, balanza, aro de luz y dos teléfonos.
7. **Probar en el teléfono de la demo** si el reconocimiento de voz funciona sin conexión.

## 20. Referentes

- **Too Good To Go:** rescate de excedentes con descuento; dice haber salvado casi 157 millones de comidas en 2025 (cifra de la empresa).
- **Flashfood:** descuentos de productos cerca de vencer en supermercados; 32,9 millones de libras en 2025 (cifra de la empresa).
- **Cirkula** (Perú): 45.000 kg rescatados a dic-2024 (cifra de la empresa).
- **Cheaf** (México): unos 7 millones de usuarios. No está en Bolivia.
- **OneThird** (Países Bajos): frescura de frutas y verduras por escáner; Serie A de 3,5 M€ (30-ene-2025).
- **FreshSaver:** primer lugar del Aspire–Cayu Global AI Hackathon (ene-2026), con descuentos según qué tan perecedero es **[SOLO BUSCADOR]**.
- **En Bolivia:**
  - Cubierto (Cochabamba) y Cooltiva (Santa Cruz) trabajan con excedentes de restaurantes, sin actividad verificada.
  - Semilla Urbana composta en el Nuevo Abasto.
  - CompostArte / Ciudades Circulares hizo un piloto de recolección de orgánicos en el sector frutas.
  - No encontramos un producto digital para el excedente de los mercados mayoristas. Que no apareciera no prueba que no exista.

Las fuentes, con enlace y estado de verificación, están en `docs/fuentes.md`.

## 21. Estado del sprint: qué se construyó y qué cambió

Cambios respecto a este documento, decididos durante el sprint:
- **Kilos (RF7):** salen del peso de la caja tipo para los cuatro productos, no solo para la banana, porque la foto ve solo la capa de arriba. El conteo cuenta solo si da más que la caja. Pesos por caja en `src/reglas.ts`, **[SUPUESTO]** hasta pesarlos.
- **Foto de entrega (10.4):** se compara con histograma de color (Bhattacharyya) y huella perceptual (dHash), sin ORB. Es más simple y corre en cualquier teléfono. Sigue sin ser antifraude.
- **Red (10.2):** se entrena en la misma app, pantalla `#/lab`, con TensorFlow.js y recortes de 64 × 64 px. La comparación con la regla de color sale ahí mismo, con Wilson, F1 macro, matriz de confusión, error grave y McNemar exacto.
- **Modo Demo:** la ventana del convenio dura 20 s, el precio baja cada 12 s y el remate cierra a los 4 min, para que el flujo completo quepa en el minuto de demo. El modo Real usa los tiempos del cierre.

Todavía falta:
- la red preentrenada con ajuste fino;
- la comparación con una persona sin experiencia, que por ahora se anota a mano;
- el error del conteo y el acierto del destino por caja;
- el servidor: falta crear el proyecto de Supabase (`supabase/esquema.sql`).

## 22. Giro del 5-dic-2026: de remate a convenios (versión 0.2)

**Decisión del equipo:** ya no es un comercio con remate. La fruta que sobra va por convenio a quien la aprovecha, siguiendo la jerarquía de rescate de alimentos (personas, animales, compost; EPA, Wasted Food Scale, ver `docs/investigacion/notas/destinos-seguros.md`). La IA decide a dónde conviene mandarla y se lo explica a la casera. El nombre pasa a **Rescate del Abasto**.

Decisiones tomadas con el usuario:
- IA híbrida: red que ve el estado de cada fruta, moho incluido; reglas de seguridad fijas; un ordenador que aprende de las respuestas de los convenios.
- Primero la donación a personas (banco de alimentos, comedores), después animales, al final compost.
- Los criadores y ganaderos pagan un precio fijo por kilo, acordado en el convenio, no subastado. La donación y el compost no pagan.

### 22.1 Qué cambió en la app
- **Fuera:** pizarra pública, precio que baja, reserva por QR (`Pizarra.tsx`, `BAJA`, `precioActual`).
- **Destinos:** `personas`, `animales`, `compost` (`src/tipos.ts`).
- **Convenios de ejemplo** (`src/destino/convenios.ts`), sin contacto:

  | Convenio | Destino | Recibe | Kilos por día | Bs por kilo | Mínimo por viaje |
  |---|---|---|---|---|---|
  | Banco de alimentos | Personas | todo | 300 | 0 | 40 |
  | Comedor popular | Personas | todo | 60 | 0 | 10 |
  | Criadero de cerdos | Animales | todo | 400 | 0,30 | 80 |
  | Lechería | Animales | sin tomate | 250 | 0,20 | 100 |
  | Lombricultura del mercado | Compost | sin cítricos | 120 | 0 | 0 |
  | Planta municipal de compost | Compost | todo, sin esperar respuesta | 7.000 | 0 | 0 |

  Todo es **[SUPUESTO]** salvo la planta municipal, de 7 t/día (Swisscontact, 14-may-2026).
- **Cascada:**
  - el lote se ofrece al primer convenio de la ruta;
  - si dice que no o no contesta en la ventana, pasa al siguiente;
  - la ventana dura 6 horas en modo Real, por defecto (decisión del 6-dic-2026, para que los lotes se acumulen y se
    muestren en la defensa; [SUPUESTO] para el mercado), y 25 s en modo Demo, que se prende a propósito en el escenario;
  - la planta municipal cierra la ruta y lo recibe todo, así que ningún lote queda sin destino.
- **Pantallas:**
  - Casera: la recomendación, con su porqué.
  - Convenio, `#/convenio?id=`: aceptar o rechazar con motivo, advertencias, lista de recojo por puesto y kilos juntados contra el mínimo del viaje.
  - Mis lotes: entrega con foto, constancia y resumen del día.
  - Escenario: QR a la vista del convenio, kilos que no van al relleno, Bs para las caseras y lo aprendido de cada convenio.
  - Laboratorio: clase «con moho» y simulación del ordenador.

### 22.2 Qué es IA y qué no (criterio B)

| Pieza | Cómo | Por qué así |
|---|---|---|
| Estado de cada fruta: verde, en punto, madura, pasada, **con moho** | Red convolucional en el teléfono, entrenada en `#/lab` con fotos propias. Si no hay modelo, usa la regla de color | La regla ve la pelusa blanca, pero **confunde el moho azul verdoso de los cítricos con fruta verde**: mandaría fruta con moho a personas. El error grave que se mide es «moho que no vio» |
| Seguridad: qué puede ir a dónde | **Reglas escritas, sin IA** (`src/destino/seguridad.ts`), con su fuente | Un error aquí enferma a una persona o a un animal, y no hay datos para aprenderlo. Se revisan con un veterinario o con SENASAG |
| Orden de los convenios | Regresión logística por convenio (12 rasgos: producto, proporción de cada estado, daño, kilos, hora). Aprende de cada sí, no o silencio y se entrena en el teléfono en milisegundos (`src/destino/ordenador.ts`) | Aprende lo que el convenio no declara («rechaza mandarina», «prefiere lotes grandes») y lo explica con palabras. Sin respuestas, manda la jerarquía |
| Kilos y vida útil | Reglas (`src/reglas.ts`) | No hace falta IA |

Puntaje de cada convenio = utilidad del destino (personas 1, animales 0,6, compost 0,25 [SUPUESTO]) × probabilidad de que acepte × cercanía. Por debajo del 15 % de probabilidad ya no se le ofrece, para no perder la ventana esperando un no, **pero solo si contestó de verdad al menos 3 veces** (que no conteste a tiempo baja su orden, no lo saca). Y cada lote se ofrece **al menos a 3 convenios** si la seguridad lo deja: si faltan, vuelven los mejores descartados como «no recomendado», después de los recomendados (decisiones del 6-dic-2026; la simulación del laboratorio mide el ordenador sin esta regla). La planta va siempre al final.

### 22.3 Reglas de seguridad (fuentes en `docs/investigacion/notas/destinos-seguros.md`)
- **Moho o podredumbre: solo compost.** Las micotoxinas pasan más allá de la mancha (Codex CAC/RCP 54-2004). La casera puede sacar las frutas con moho y tomar otra foto para que el resto vaya a personas o animales.
- **Fruta pasada: nunca a personas.** Fruta con daño: como mucho el 20 % [SUPUESTO].
- **Tomate verde: nunca a animales** (tomatina y solanina).
- **Cítricos: nunca a lombricultura;** a cerdos y aves en poca cantidad; a vacas, cortados.
- **Vacas:** fruta dulce como suplemento con forraje, de a poco y nunca a libre acceso (acidosis).
- **Cerdos:** solo residuo vegetal separado en el puesto. El REGENSA 2022 prohíbe darles restos de comida humana de restaurantes, aeropuertos y establecimientos de salud. No encontramos una norma sobre residuos vegetales de mercado: **pregunta pendiente al SENASAG.**
- **Donación:** no encontramos una ley boliviana de donación de alimentos. La entrega va con acta del convenio y el aviso de que la app juzga solo por el aspecto.
- **Compost:** sin bolsas ni etiquetas, mezclado con material seco.

### 22.4 Problemas que trae el giro y cómo se resolvieron

| Problema | Solución |
|---|---|
| La IA que «decide el destino» no tiene historial con qué entrenarse; si se entrena con datos inventados, el jurado lo nota | IA donde aporta: el moho en la foto. El ordenador arranca con la jerarquía, dice cuántas respuestas lleva y por qué ordena así. Además hay una simulación marcada como simulada (22.5) |
| Una caja de 18 kg no justifica un viaje con el diésel a Bs 17,95/L [SOLO BUSCADOR] | Cada convenio tiene un mínimo de kilos por viaje: ve cuánto se juntó y la lista de recojo por puesto. En el pitch, un punto de acopio en el mercado (Semilla Urbana, propuesta sin contacto) |
| Donar paga Bs 0 y los animales sí pagan, así que la casera preferiría animales | La app recomienda por jerarquía, muestra el pago de cada opción y la casera elige. Cada lote recogido deja una constancia (kilos, destino, hora, foto), que es el indicador para que un programa pague por kilo donado [SUPUESTO] |
| Seguridad sanitaria de personas y animales | Reglas duras (22.3), advertencias al convenio y la opción de separar el moho y tomar otra foto |
| El ordenador solo aprende de lo que ofrece (sesgo de selección): si descarta a un convenio, no se entera de que cambió | Pendiente: ofrecerle de vez en cuando aunque esté por debajo del umbral. Se dice en las preguntas |
| Fotos de los lotes llenando el teléfono | Miniatura de 360 px. Para aprender se guarda un historial sin fotos (30 días, hasta 1.500 lotes) |
| Con la clave anónima, cualquiera podía aceptar o rechazar en nombre de un convenio | Los convenios entran con Google. Sus respuestas van a una tabla aparte que solo acepta a quien inició sesión y representa a ese convenio (seguridad a nivel de fila en Supabase). La casera sigue sin cuenta. En la demo cada cuenta elige su convenio; en el mercado lo aprobaría quien administra |
| La casera no tiene cuenta: ¿cómo sabe el convenio a dónde ir? | El teléfono de la casera guarda su ubicación (GPS, sin internet) y cada lote la lleva con su precisión y el número de puesto. El convenio ve un mapa 3D del Nuevo Abasto (OpenStreetMap, OpenFreeMap) con un pin por puesto y «Cómo llegar». Bajo techo el GPS puede errar decenas de metros: por eso va también el número de puesto. El contorno del mercado sale del polígono «Abasto Sud» de OpenStreetMap [SUPUESTO: confirmar en la visita] |
| El convenio con sesión veía la cámara de la casera | Con sesión, la app muestra solo lo del convenio: «Ofertas» y «Recojo» |
| La demo perdió la reserva del jurado | El QR abre la vista del convenio: el jurado acepta o rechaza, y en la pantalla grande se ve la cascada y lo que aprende |

### 22.5 Simulación del ordenador
300 lotes al azar y cinco convenios con preferencias **inventadas por el equipo**, que el ordenador no conoce. Los dos órdenes ven los mismos lotes y las mismas respuestas (`src/lab/simulacion.ts`, prueba en `pruebas/ordenador.test.ts`, semilla 7):

| Orden | Aceptado al primer aviso | Esperas por lote | Personas | Animales | Compost |
|---|---|---|---|---|---|
| Fijo, por jerarquía | 54 % | 0,76 | 3,8 t | 7,0 t | 4,8 t |
| Aprendido | 69 % | 0,44 | 3,8 t | 6,4 t | 5,5 t |

Prueba el mecanismo, no el resultado en el mercado. **Costo a la vista:** al dejar de ofrecer a quien casi nunca acepta, se ahorra espera pero algo más termina en compost.

### 22.6 Viabilidad económica (criterio F)
La app casi no cuesta: el análisis corre en el teléfono. El negocio es **un punto de acopio** que le ahorra a la alcaldía recoger y enterrar fruta. Calculadora en `#/economia` (botón en el escenario), con el estado de cada supuesto. Modelo en `src/economia.ts`. Fuentes en `docs/investigacion/notas/economia.md`.

**Supuestos de partida:**

| Supuesto | Valor | Estado |
|---|---|---|
| Orgánicos del Nuevo Abasto | 20 t/día | Verificada (Swisscontact, 28-abr-2026) |
| Parte desviada del relleno | 15 % = 3 t/día | [SUPUESTO] |
| Reparto de lo desviado | 20 % personas, 40 % animales, 40 % compost | [SUPUESTO] |
| Costo de la alcaldía | Bs 329 por tonelada: Bs 219,8 por recoger y transportar + Bs 109 por enterrar | Verificada, precios de 2022 (Diagnóstico Nacional, tablas 24 y 25). Hoy probablemente es más |
| Cobro del acopio a la alcaldía | Bs 230 por tonelada desviada | [SUPUESTO] |
| Flete | camión de 3 a 5 t: Bs 310 por viaje a 15 km, Bs 450 a 30 km | [SUPUESTO] con el diésel a Bs 18,86 (Verificada, 1-dic-2026) |
| Persona del acopio | Bs 4.170 por mes | Salario mínimo de Bs 3.300 verificado (D.S. 5516); aportes y aguinaldo [SUPUESTO] |
| Servidor | US$ 45 por mes | Vercel Pro y Supabase Pro, Verificada. El plan gratuito de Vercel no permite uso comercial |
| Maíz | Bs 2,83 por kilo | [SUPUESTO], con base en un precio de nov-2025 |
| Materia seca | banana 21,9 %, cítricos 15,8 %, papaya 8,2 %, tomate 7,3 %, maíz 86,7 % | Verificada (Feedipedia) |

**Resultado con esos valores** (por día):
- **El acopio:** ingresa Bs 690 y gasta Bs 491 (un viaje, la persona y el servidor). Margen de **Bs 199**, unos Bs 5.200 por mes.
- **Punto de equilibrio:** cierra desde **1,1 t desviadas por día**, apenas un 5 % del orgánico del Abasto.
- **La alcaldía:** ahorra unos Bs 300 por día.
- **Las caseras:** reciben unos Bs 240 por día entre todas, por lo que va a animales.

**Dónde no cierra:**
- **Si se desvía solo el 5 % (1 t/día):** pierde Bs 261 por día, porque un viaje casi vacío cuesta lo mismo. Por eso el mínimo por viaje.
- **Si la alcaldía paga Bs 150 por tonelada:** pierde Bs 41 por día y el equilibrio sube a 2,1 t/día.
- **Para el criador:** la banana y los cítricos le convienen frente al maíz, por kilo de materia seca. **La papaya y el tomate no, porque son casi agua: mejor van a compost.**

**Otro dato:**
- **Cobro de basura en el Abasto:** en 2019 se le cobraban Bs 7 por día a cada puesto mayorista (Verificada para 2019). Si sigue vigente, es otra vía para financiar el acopio.

**Qué falta confirmar:**
- el precio del maíz de 2026;
- tres cotizaciones de flete;
- el costo actual por tonelada de la alcaldía, con su contrato;
- los cobros vigentes del Abasto.

### 22.7 Pendiente
1. **Fotos con moho:** conseguir en el Abasto fruta con moho que se iba a botar y etiquetar al menos 40 frutas en `#/lab`. Sin eso, la red no ve el moho y la comparación del criterio B no se puede hacer.
2. **Veterinario o SENASAG:** límites por especie, si la fruta pasada sirve para animales y si la norma de residuos alcanza a lo vegetal de mercado.
3. **Convenios:** hablar con al menos uno por destino. Hasta entonces, todos son «de ejemplo, sin contacto».
4. **Punto de acopio:** proponerlo a Semilla Urbana o al piloto de CompostArte.
5. **Ordenador:** exploración para no perder de vista a los convenios descartados.
6. **Lo que no cambió el nombre:** el repositorio (`remate`), el proyecto de Vercel (`remate-abasto.vercel.app`), la tabla de Supabase y las claves internas `remate:*` del teléfono. Renombrarlos no aporta para la final.

## 23. v0.3: análisis profundo y aptitud por destino (5-dic-2026)

**Pedido del equipo:** que la IA vea el estado del producto a fondo (moho, golpes y otras imperfecciones) y que, con esos datos, un modelo decida a qué sector va y valide que sirve para ese sector.

### 23.1 Qué cambió
- **El moho pasa a ser un defecto, no una etapa.** Antes una fruta madura *con* moho no se podía representar. Ahora cada unidad tiene:
  - la etapa: verde, en punto, madura o pasada;
  - los **defectos** que tiene, varios a la vez: moho, podredumbre, golpe, herida, bichos, verdeo o brotes;
  - la **superficie afectada en %**, medida por píxeles.
- **Red con tres salidas** (etapa, defectos y producto) en el teléfono. Hay dos versiones:
  - la red chica que se entrena en `#/lab`;
  - una **MobileNetV2 con ajuste fino**, entrenada en Colab (`entrenamiento/remate.ipynb`) y publicada en `public/modelo/`. Cuenta para el bonus de técnica avanzada, si la mejora se mide.
- **Validación por incertidumbre:** si la red duda de un defecto peligroso (moho, podredumbre o verdeo), la unidad queda «en duda». Mientras la casera no la revise, el lote no va a personas ni a animales. El umbral de duda se calibra para ver al menos el 95 % del moho real.
- **Modelo de aptitud** (`src/destino/aptitud.ts`): regresión logística multinomial sobre lo que midió la IA. Da la probabilidad de cada destino: personas, animales, compost o relleno.
  - Aprende del destino que eligió una persona con experiencia para cada caja, etiquetado en el Laboratorio.
  - **Candado:** solo elige entre los destinos que permiten las reglas de seguridad. Nunca sube a un destino prohibido.
  - Con menos de 30 cajas no opina, manda la jerarquía y la app lo dice.
- **Papa y cebolla** como primeras verduras. Pesos por arroba [SUPUESTO].
- **Destino «relleno»:** solo cuando la casera declara químicos o aceite, mezcla con plástico o vidrio, u otra causa. La cámara no ve químicos. Ese lote no se ofrece a ningún convenio.

### 23.2 Qué es IA y qué no (actualiza 22.2)

| Pieza | Cómo | Por qué así |
|---|---|---|
| Etapa, defectos y producto por unidad | Red convolucional de tres salidas en el teléfono. Si no hay modelo, la regla de color | La regla no distingue moho de cáscara verde ni golpe de pinta normal |
| Cuánto ocupa el daño | Píxeles (clásico) | Explicable y sin datos |
| Validación | Umbral de duda calibrado (recall de moho ≥ 95 %) + revisión de la casera | El error grave es el moho que no se ve |
| Aptitud por destino | Regresión logística multinomial, entrenada con cajas etiquetadas | Aprende criterios que no son reglas (cuánto golpe acepta un comedor) y se explica con dos rasgos |
| Qué puede ir a dónde | Reglas escritas, sin IA | Un error enferma a alguien; se citan y se revisan con un veterinario o con SENASAG |

### 23.3 Cómo se mide (criterio B)
- **Por unidad, en `#/lab` y en Colab:**
  - etapa: red contra regla, con Wilson, F1 macro, McNemar y matriz de confusión;
  - por defecto: cuánto del defecto real ve cada método, con su IC 95 %, y las falsas alarmas.
- **Por caja:** acierto del destino con solo reglas contra modelo + reglas, frente a la etiqueta de la persona experta, y cuántas veces cada uno manda a personas o animales lo que era para compost o relleno.
- **Lo honesto:**
  - el umbral se calibra sobre las mismas fotos de prueba, así que el recall sale optimista; para el pitch se mide con un tercer grupo;
  - los datos públicos solo preentrenan.

### 23.4 Hecho el 5-dic-2026 (tarde)
- **MCP de Colab** configurado (`.mcp.json`, local). Entrenamiento corrido en Colab con GPU T4 (`entrenamiento/entrenar_publicos.py`).
- **Datos públicos, todos CC BY 4.0** (licencias confirmadas con la API pública de Mendeley y la ficha de Hugging Face): AgriFreshNET, Fresh and Rotten Fruits (AgML), PotatoCare y Verduras de Bangladés. Detalle en `docs/fuentes.md`.
- **Qué aprendió la red y qué no:** etapa, producto, podredumbre y golpe (papa). **No hay moho etiquetado en los datos públicos**: la red no lo aprende, y `public/modelo/meta.json` lo dice. Para el moho, el verdeo y lo demás, la app sigue usando la regla de color.
- **Rechazos «por el estado»** como etiqueta débil del modelo de aptitud: si un convenio de personas rechaza un lote por su estado, ese lote merecía como mucho animales (`ejemplosDeRechazos`).
- **Reglas con fuente:** bichos → no a personas (Codex: «prácticamente libre de plagas»); papa a cerdos sí, mejor cocida (Feedipedia/FAO; AHDB), con advertencia al criadero.

### 23.5 Resultado del entrenamiento (Colab, T4, 330 s)
MobileNetV2 α 0,35 de 96 × 96 con ajuste fino, 1,7 MB (`public/modelo/`; métricas completas en `public/modelo/metricas.json`). Prueba: 2.199 imágenes públicas que la red no vio (15 % al azar), con IC 95 % de Wilson:

| Salida | Resultado | Referencia sin IA |
|---|---|---|
| Etapa (4 clases) | 1.958/2.199 = 89 % (87,7 a 90,3 %) | La clase más frecuente: 966/2.199 = 44 % |
| Producto (6) | 1.846/1.851 = 99,7 % (99,4 a 99,9 %); cebolla 62/62, papa 603/604 | — |
| Podredumbre | ve 863 de 883 = 97,7 % (96,5 a 98,5 %); 135 falsas alarmas en 846 sanas (16 %) | — |
| Golpe (papa) | ve 129 de 129 (97,1 a 100 %); 4 falsas alarmas en 120 | — |

**Cómo leerlo:** son fotos públicas de frutas sueltas, no cajas del Abasto, y la separación es por imagen, así que las cifras son optimistas. La comparación contra la regla de color se hace en `#/lab` con fotos propias. Las falsas alarmas de podredumbre mandan fruta sana a compost: es el error seguro, pero cuesta comida, y hay que bajarlo con fotos propias.

### 23.6 Corrección del 5-dic-2026 (noche): podredumbre falsa en cajas
**Problema:** en la foto de ejemplo de tomates, la red marcaba podredumbre en 2 tomates sanos. Les daba 0,54 y 0,52, apenas sobre el corte, mientras los píxeles veían 2 % y 0 % de mancha. La red aprendió con fruta suelta sobre fondo limpio, y en una caja confunde sombras, tallos y etiquetas. Además falla el producto por recorte: a esos tomates los toma por banana o papa.

**Corrección (`confirmarConPixeles` en `src/vision/analizar.ts`):** la red dice qué defecto es y los píxeles si hay algo.
- Moho, podredumbre o golpe se marcan solo si al menos el 5 % de la superficie está manchada [SUPUESTO, calibrar].
- Sin mancha, solo una red muy segura (≥ 0,85) deja el defecto peligroso «en duda», para que la casera mire.

| Cajas de ejemplo (78 frutas sanas, fotos de Commons que la red no vio) | Marcadas con defecto |
|---|---|
| v1 sin confirmar con píxeles | 3 (2 tomates y 1 mandarina) |
| **v1 con confirmación (publicada)** | **0** |
| v2 (mosaicos + moho), sin confirmar | 78 |
| v2, con confirmación | 21 |

**Experimento v2:** se sumaron 184 fotos de moho en fruta de Wikimedia Commons (licencias por archivo en `entrenamiento/licencias-moho.json`) y recortes armados como los de una caja. Sobre la prueba pública ve el moho 29 de 30 veces (IC 83 a 99 %), con 1 falsa alarma en 849. Pero en cajas reales empeora: ve moho en bananas maduras con pintas y no reconoce el tomate. **No se publica.** El moho sigue a cargo de la regla de color, hasta tener fotos del Abasto.

**Cajas de referencia para el modelo de aptitud:** 204 cajas armadas con fotos públicas de prueba (`entrenamiento/cajas_codex.json`), con el destino según las tolerancias Codex: nada podrido ni con moho para consumo (CXS 293-2008, formato CCFFV) y como mucho 10 % fuera de categoría. Resultado: solo reglas 31/54 y modelo + reglas 31/54, sin errores graves. El modelo no puede mejorar a las reglas, porque una sola falsa alarma de podredumbre por caja ya manda todo a compost, y eso es un candado. **No se publica:** las etiquetas no son de una persona experta y la app diría lo contrario. Lo que hay que mejorar primero son las falsas alarmas por fruta, no el modelo de destino.

### 23.7 Pendiente
1. Fotos de cajas del Abasto, sanas y con moho o podredumbre, para entrenar en el dominio real. Es lo que falló en la v2.
2. Unas 30 cajas con destino etiquetado para entrenar el modelo de aptitud.
3. Medir la red con fotos de cajas reales: las públicas son frutas sueltas sobre fondo limpio y la separación de prueba es por imagen (posible fuga en AgriFreshNET, que fotografía las mismas frutas varios días).
4. Medir el tiempo por foto en un teléfono de gama baja.

## 24. «¿A quién le sirve?»: pago y personas primero (5-dic-2026)

La recomendación se rehízo con el análisis de `docs/analisis-pago-destinos.md`. Ahí está el porqué de cada cifra.

**Qué cambió en la app:**
- **Personas primero, sin elegir.** Si el lote es apto para personas, los convenios de personas van adelante y la casera solo puede elegir entre ellos. Los de animales y compost aparecen como «Solo si personas no lo recibe». El ordenador sigue ordenando dentro de cada escalón (`nivel` y `puedeElegir` en `src/destino/ordenador.ts`). Si hay un modelo de aptitud entrenado, puede bajar un lote de escalón, nunca subirlo.
- **El criador paga según el producto**, por lo que la fruta le ahorra en maíz: banana Bs 0,25/kg, papa 0,20, mandarina 0,15, tomate y papaya 0 (se recogen gratis). Antes era un precio fijo de Bs 0,30 o 0,20 para cualquier fruta **[SUPUESTO]**.
- **Bono de la alcaldía por kilo rescatado**, como descuento en la tasa de aseo del puesto: Bs 0,08/kg si va a personas y Bs 0,03/kg si va a animales o compost **[SUPUESTO, para negociar]**. Donar ya no dice «sin pago» (`BONO_KG` y `pagoLote` en `src/destino/convenios.ts`).
- **La tarjeta habla en bolivianos y horarios:** «Te deja Bs 3,6», de dónde sale (convenio y descuento en la tasa), la hora del recojo y «Si lo botas: Bs 0».
  - Se sacaron «acepta 60 %», «sin respuestas todavía» y los porcentajes del modelo de aptitud: siguen ordenando por dentro, pero a la casera no le sirven.
  - El escenario sigue mostrando lo aprendido de cada convenio, para el jurado.
- **El pago guardado** al aceptar un lote es el total para la casera (convenio + bono), y así lo suman «Mis lotes» y el escenario.

**La simulación (22.5)** se recalculó: con personas primero, el orden aprendido acepta al primer aviso el 69 % (antes 66 %).

**Queda pendiente:** la calculadora económica (`src/economia.ts`) sigue con un pago único de Bs 0,20/kg al criador y no incluye el bono. Hay que alinearla con los precios por producto.
