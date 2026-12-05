# Remate del Abasto

Proyecto para la Final Nacional del National Tech Hackathon Bolivia 2026. Reto: «De la basura al recurso: gestionar mejor los residuos de Bolivia». Equipo de 3 personas de Santa Cruz, que ganó la etapa regional con GranoScan (`~/granoscan`).

Responder siempre en español.

## Qué es

Una app web instalable para el cierre del Mercado Mayorista Nuevo Abasto (Santa Cruz de la Sierra). La casera fotografía una caja de fruta que le sobró. En el teléfono y sin internet, la app:
- cuenta las frutas y marca la madurez y el daño de cada una;
- estima cuántos días le quedan;
- propone un destino (mesa, jugo o cocina, animales, compost) y un precio.

La casera corrige con un toque o con la voz, y la app le confirma en voz alta. El lote va primero a un comprador con convenio para ese destino. Lo que nadie se lleva pasa a una pizarra en vivo, donde el precio baja hasta el cierre.

Decisiones del 5-dic-2026:
- Remate es la idea principal. LoteScan queda de respaldo.
- No es un marketplace abierto: el centro son los destinos con convenio.
- La IA tiene que aportar lo que al comprador ausente le sirve: vida útil y daño por fruta, con un criterio parejo entre puestos.

## Dónde está cada cosa

- `PRD.md`: requisitos, arquitectura, visión, demo, plan de 12 horas, riesgos y pendientes. **Leerlo antes de construir.**
- `docs/rubrica.md`: resumen de la rúbrica oficial de la final, con criterios, reglas y desempate.
- `docs/fuentes.md`: cada cifra con su enlace y si está verificada o es «solo buscador».
- `docs/propuesta-v1.pdf` (y su `.html`): primera propuesta en el formato de la rúbrica, anterior a las mejoras de voz, vida útil y convenios.
- `docs/ficha-lotescan.md`: la idea de respaldo (lote de reciclables por foto), con puntaje.
- `docs/investigacion/`: el informe de las 15 ideas y las notas con fuentes de la investigación inicial.
- Video conceptual: composición `Remate` en `~/granoscan/videos/src/ideas/Remate.tsx`, renderizado en `~/Descargas/Remate.mp4`.

## Reglas del proyecto

- **El código se escribe durante el sprint de 12 horas**, con commits continuos. Nada de código precompilado ni de un commit único (regla del evento). Antes del sprint, solo documentos, datos (si la organización lo permite) y material de la demo.
- **No inventar cifras ni empresas.** Lo no comprobado se marca como [SUPUESTO], «NO VERIFICADO» o [SOLO BUSCADOR]. Los compradores con convenio son «propuestos, sin contacto» hasta que alguien hable con ellos.
- **El análisis de imagen va en el teléfono**, sin conexión. El modelo de lenguaje es opcional, solo para frases libres, y se llama desde una función del servidor con la clave en sus secretos. Nunca va en la app ni en el repositorio.
- **La app reemplaza el «a ojo»,** no las normas sanitarias: clasifica por aspecto.
- **No subir nada** (push, PR, despliegue) sin que se pida en ese momento.
- **Commits y PR sin Claude como coautor:** sin `Co-Authored-By` ni la firma «Generated with Claude Code».
- **Un solo trabajo pesado a la vez** en esta máquina (entrenamientos, renders, builds).
- **Textos:** español neutro boliviano, tratando de «tú», sin voseo. Las personas, sin género fijo.
- **Identidad visual:** paleta «Cajón de madera» (elegida el 5-dic-2026, tokens en `src/estilos.css`). Soyi y la paleta «Cosecha» son de GranoScan; no usarlos.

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
