# PRD: Remate del Abasto

Con una foto y la voz, cada caja de fruta que sobra al cierre del mercado sale con destino y precio antes de terminar en el contenedor.

| | |
|---|---|
| Versión | 0.1 (destinos con convenio, IA que ve la vida útil, voz de ida y vuelta) |
| Fecha | 5-dic-2026 |
| Evento | National Tech Hackathon Bolivia 2026, Final Nacional. Reto: «De la basura al recurso: gestionar mejor los residuos de Bolivia» |
| Formato | Sprint de 12 horas con commits continuos, congelamiento de código 15 minutos antes del final, 3 min de pitch + 1 min de demo + 2 min de preguntas |
| Fechas clave | Final nacional: 4 al 6-dic-2026. **Falta confirmar el día y la hora del sprint** |
| Equipo | 3 personas, de Santa Cruz (ganadoras de la etapa regional con GranoScan) |
| Estado | Nada construido. Hay un video conceptual (composición `Remate` en `~/granoscan/videos/`, renderizado en `~/Descargas/Remate.mp4`) y una primera propuesta en `docs/propuesta-v1.pdf` |

Lo que este documento da por cierto sin haberlo comprobado está marcado como **[SUPUESTO]**. Lo que se tomó del resumen de un buscador sin abrir la página, como **[SOLO BUSCADOR]**. La sección 19 reúne lo que hay que confirmar antes del sprint.

**Regla del evento que manda sobre este documento:** el código se escribe durante las 12 horas, con commits continuos, sin un commit único ni código precompilado. Se permiten librerías, frameworks y plantillas de código abierto. Antes del sprint solo se preparan documentos, datos (si la organización lo permite) y el material físico de la demo.

## 1. Resumen

Al cierre del Mercado Mayorista Nuevo Abasto, en Santa Cruz de la Sierra, quedan cajas de fruta madura que mañana ya no se venderán enteras. La comerciante está cerrando el puesto y no tiene tiempo de buscar comprador. Quien la compraría para jugo, cocina, animales o compost no se entera de que existe. Lo que no sale termina en el contenedor y viaja al relleno.

Remate del Abasto es una app web instalable. La casera fotografía la caja y la app, en el mismo teléfono y sin internet:
- cuenta las frutas y estima los kilos;
- marca la madurez y los daños de cada fruta sobre la foto;
- estima cuántos días le quedan y propone un destino (mesa, jugo o cocina, animales, compost) y un precio.

La casera corrige con un toque o con la voz, confirma y la app le lee el resumen en voz alta. El lote va primero a un comprador con convenio para ese destino. Lo que nadie se lleva aparece en la pizarra del remate, donde el precio baja solo hasta el cierre. Al entregar, una segunda foto confirma que es el mismo lote.

**Decisiones del 5-dic-2026:**
- Remate del Abasto es la idea principal de la final. LoteScan queda como respaldo (`docs/ficha-lotescan.md`).
- No es un marketplace abierto: el centro son **destinos con convenio**, y la pizarra pública es para lo que sobra.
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
- El Nuevo Abasto genera más de 20 t/día de orgánicos (Swisscontact) **[SOLO BUSCADOR]**.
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

La identidad visual está por decidir. Soyi y la paleta «Cosecha» son de GranoScan: no usarlos sin decidirlo.

## 13. Demo (1 minuto)

| Segundo | Qué pasa |
|---|---|
| 0–10 | Una caja real con fruta en distintos estados. Teléfono en modo avión a la vista. «Foto», dicho en voz alta |
| 10–25 | Aparecen los aros, el conteo, los kilos y la vida útil. Al lado, lo que dijo la regla de color sobre la misma foto |
| 25–35 | Una fruta queda en «Revisar». La casera la corrige y dice «confirmar». La app lee el resumen en voz alta |
| 35–50 | Con señal: el lote llega al comprador con convenio, que no responde, y pasa a la pizarra de la pantalla grande. Alguien del jurado escanea el QR y lo reserva. Sube el contador |
| 50–60 | Cambio a inglés y tabla de resultados del conjunto de prueba |

Hay que llevar:
- dos cajas con banana, tomate y mandarina en distintos estados;
- una balanza;
- un aro de luz;
- el teléfono de la demo y uno de respaldo;
- fotos de reserva.

## 14. Pitch (3 minutos)

1. El momento del cierre del Abasto, con datos verificados: 0,2 % de los orgánicos aprovechados, y una planta de 7 t/día.
2. Quién pierde: el productor que vendió a pérdida, la comerciante a la que el olor le espantó clientes y la ciudad. Solo lo verificado, más lo que diga la visita al Abasto.
3. Qué hace la app, en una frase. La demo.
4. Por qué IA aquí y no una regla: la tabla.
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
- **Ingreso:** comisión por venta y suscripción del comprador con convenio **[SUPUESTO]**. Ninguna tarifa de referencia encontrada (Too Good To Go, Cheaf y Cirkula no la publican).
- **Impacto de ejemplo** **[SUPUESTO, reemplazar con la visita]**:
  - Valores: 20 puestos × 15 kg/día × 40 % rescatado = 120 kg/día (3.120 kg/mes en 26 días). A Bs 2/kg son Bs 240/día para las caseras.
  - Si se rescata la mitad, todo se reduce a la mitad.
- **Adopción:** sin instalar ni registrarse; se empieza por el sector frutas y un comprador por destino.
- **Mantenimiento:** el modelo se reentrena con las correcciones de las caseras, que se guardan con su foto.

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
