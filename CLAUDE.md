# Rescate del Abasto (antes Remate del Abasto)

Proyecto para la Final Nacional del National Tech Hackathon Bolivia 2026. Reto: «De la basura al recurso: gestionar mejor los residuos de Bolivia». Equipo de 3 personas de Santa Cruz, que ganó la etapa regional con GranoScan (`~/granoscan`).

Responder siempre en español.

## Qué es

Una app web instalable para el cierre del Mercado Mayorista Nuevo Abasto (Santa Cruz de la Sierra). La casera fotografía una caja de fruta que le sobró. En el teléfono y sin internet, la app:
- cuenta las frutas y marca el estado de cada una (verde, en punto, madura, pasada o con moho) y el daño;
- aplica reglas de seguridad escritas (el moho, solo a compost);
- recomienda a qué convenio mandarla, siguiendo la jerarquía de rescate: personas (donación), animales (pago fijo por kilo), compost.

El convenio acepta o rechaza; si no contesta a tiempo, el lote pasa al siguiente, y la planta municipal recibe lo que nadie toma. El orden de los convenios lo aprende un modelo pequeño con cada respuesta, y lo explica.

Decisiones del 5-dic-2026:
- Es la idea principal. LoteScan queda de respaldo.
- **Giro del mismo día (PRD §22):** ya no hay remate, ni pizarra pública, ni precio que baja. El centro son los convenios con destinos. Nombre: Rescate del Abasto.
- IA híbrida: la red ve el moho (lo que la regla de color no ve), las reglas de seguridad no son IA a propósito y el ordenador aprende de las respuestas.

## Dónde está cada cosa

- `PRD.md`: requisitos, arquitectura, visión, demo, plan de 12 horas, riesgos y pendientes. **Leerlo antes de construir. La §22 (giro a convenios) manda sobre lo anterior.**
- `DESIGN.md`: **el mundo visual** («Cajón de madera» y lo dibujado a mano de Margen). Leerlo antes de diseñar una pantalla.
- `PRODUCT.md`: usuarios, propósito y principios, para `impeccable` y el agente `disenador`.
- `.agents/rules/ui-styling.md`: cómo se arma una pantalla nueva. `.agents/rules/mascota.md`: la mascota, descartada.
- `.claude/skills/` (`impeccable`, `design-taste-frontend-v1`, `animate`, `review-animations`, `ask-sonner`, `pantalla-por-filas`) y `.claude/agents/` (`disenador` y los de `impeccable`). Quien clone corre `npx impeccable install`.
- `src/portada/`: la portada (vista inicial, sin nada en la dirección). Cuenta en paralelo la historia de la casera y la de quien recibe, con lo dibujado a mano de Margen hecho de madera (colores en `.margen`). Todo dibujado, sin fotos reales; créditos en `public/ejemplos/CREDITOS.md`. La app empieza en `#/`. Lo que la portada le deja a la app está en `DESIGN.md`.
- `recursos/doodles/`: los dibujos de Open Doodles y los propios del equipo (generados con IA y vectorizados con `vectorizar.mjs`), su catálogo (`catalogo.html`) y cómo pedir uno nuevo (`FALTAN.md`). Los que usa la página están en `public/doodles/`.
- `docs/mascota/laboratorio.html`: la mascota descartada, con todas sus expresiones (queda como referencia).
- `docs/investigacion/notas/destinos-seguros.md`: qué fruta puede ir a qué animal o persona, con fuentes; base de `src/destino/seguridad.ts`.
- `docs/informe-datos-bolivia.md`: informe de datos de Fernando sobre residuos orgánicos en Bolivia y Santa Cruz.
- `docs/entrenamiento-ia/`: qué se entrenó de la IA, con qué datos y resultados (`README.md`), y las celdas de Colab explicadas (`celdas-colab.md`).
- `docs/rubrica.md`: resumen de la rúbrica oficial de la final, con criterios, reglas y desempate.
- `docs/fuentes.md`: cada cifra con su enlace y si está verificada o es «solo buscador».
- `docs/propuesta-v1.pdf` (y su `.html`): primera propuesta en el formato de la rúbrica, anterior a las mejoras de voz, vida útil y convenios.
- `docs/ficha-lotescan.md`: la idea de respaldo (lote de reciclables por foto), con puntaje.
- `docs/investigacion/`: el informe de las 15 ideas y las notas con fuentes de la investigación inicial.
- Video conceptual: composición `Remate` en `~/granoscan/videos/src/ideas/Remate.tsx`, renderizado en `~/Descargas/Remate.mp4`.

## Reglas del proyecto

- **El código se escribe durante el sprint de 12 horas**, con commits continuos. Nada de código precompilado ni de un commit único (regla del evento). Antes del sprint, solo documentos, datos (si la organización lo permite) y material de la demo.
- **No inventar cifras ni empresas.** Lo no comprobado se marca como [SUPUESTO], «NO VERIFICADO» o [SOLO BUSCADOR]. Los convenios son «de ejemplo, sin contacto» hasta que alguien hable con ellos.
- **La seguridad no es IA:** qué fruta puede ir a personas o animales lo deciden reglas escritas con fuente, revisables por un veterinario o el SENASAG.
- **El análisis de imagen va en el teléfono**, sin conexión. El modelo de lenguaje es opcional, solo para frases libres, y se llama desde una función del servidor con la clave en sus secretos. Nunca va en la app ni en el repositorio.
- **La app reemplaza el «a ojo»,** no las normas sanitarias: clasifica por aspecto.
- **No subir nada** (push, PR, despliegue) sin que se pida en ese momento.
- **Commits y PR sin Claude como coautor:** sin `Co-Authored-By` ni la firma «Generated with Claude Code».
- **Un solo trabajo pesado a la vez** en esta máquina (entrenamientos, renders, builds).
- **Textos:** español neutro boliviano, tratando de «tú», sin voseo. Las personas, sin género fijo.
- **Identidad visual:** paleta «Cajón de madera» (elegida el 5-dic-2026, tokens en `src/estilos.css`). Encima, lo dibujado a mano de la plantilla «Margen» (Open Doodles y dibujos propios, íconos de Oreo, subrayado y notas en Kalam), recoloreado en madera; la crema y el amarillo de Margen no se usan. La portada, «Entrar» y toda la app de la casera y del convenio van en el mundo de la portada (kraft, `.margen`: titular con subrayado, trama, botones vivos e íconos a mano); el escenario, la economía y el laboratorio siguen en «Cajón de madera» hasta que se pasen (`DESIGN.md`, «Un mundo para lo que ve la casera y quien recibe»). Soyi y la paleta «Cosecha» son de GranoScan; no usarlos.
- **Sin mascota:** la mandarina con el motor de Soyi se descartó el 6-dic-2026. Se ilustra con dibujos propios del equipo; si falta uno, se escribe su prompt y el equipo lo genera (`recursos/doodles/FALTAN.md`).

## Diseño

Para una pantalla nueva: leer `DESIGN.md` y la regla de interfaz, reusar las piezas que ya existen, bocetar a 375 px, construir y mirarla en el navegador. Para algo grande, primero el agente `disenador`.

@.agents/rules/ui-styling.md

## Pendiente antes del sprint (PRD §19)

1. Confirmar el día y la hora del sprint.
2. Visitar el sector frutas del Abasto al cierre: mirar qué se rebaja, quién compra y qué llega al contenedor, y preguntar a tres caseras.
3. Conseguir al menos un posible comprador por destino.
4. Preguntar a la organización si se pueden traer fotos tomadas antes y qué cuenta como código previo.
5. Abrir las fuentes «solo buscador».
6. Preparar el material físico: cajas, fruta en distintos estados, balanza, aro de luz y dos teléfonos.

## Origen

La investigación, la elección de la idea y este PRD se hicieron entre el 4 y el 5-dic-2026 en una sesión de Claude Code abierta en `~/granoscan`. Su transcripción se copió a este proyecto para poder retomarla con `claude --resume` desde esta carpeta.
- La parte sobre la final está al final de la transcripción.
- Lo anterior es el trabajo de GranoScan.
