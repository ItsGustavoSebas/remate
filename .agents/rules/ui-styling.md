# Interfaz

Esta regla dice **cómo se trabaja**. Cómo se ve la app está en `DESIGN.md`. Viene de las
plantillas de la hackathon («Margen») y está adaptada a Rescate del Abasto.

## El diseño vive en DESIGN.md

**`DESIGN.md` es la fuente del mundo visual**: la idea central, la paleta «Cajón de madera»,
las letras, lo dibujado a mano, las piezas y el movimiento. Hay que leerlo entero
antes de diseñar una pantalla. Lo que diga `DESIGN.md` manda sobre cualquier gusto propio o de
una skill.

## Cómo se arma una pantalla nueva desde un pedido

1. Leer `DESIGN.md`, `PRODUCT.md`, esta regla y la parte del `PRD.md` que toque.
2. Decir en una línea **para quién es** y **en qué mundo va**. Para quién: la casera, el
   convenio, el escenario o el laboratorio; cada uno tiene su contexto (de pie con una mano, en
   una oficina, en una pantalla grande). Mundo: **la portada** (`.margen`) para todo lo que ven la
   casera y el convenio, «Entrar» y la landing; **«Cajón de madera»** solo para el escenario, la
   economía y el laboratorio, hasta que se pasen. Ver «Un mundo para lo que ve la casera y quien recibe» en `DESIGN.md`.
   **Reusar las piezas de la portada**: `.boton-principal`/`.boton-secundario` con `.boton-vivo`,
   `Subrayado` en el titular, `Trama` detrás, `DoodleIcon` para los íconos de contenido y la cápsula.
   En la PC, una composición de PC (columnas), no la columna del celular centrada.
3. **Reusar antes de crear**: las piezas que lista `DESIGN.md` y lo que ya hay en `src/`. Una
   pieza nueva se agrega a `DESIGN.md` con su nombre.
4. Bocetar **a 375 px**. El escenario también se boceta a 1280 px, y en lo ancho puede tener
   otra composición.
5. Escribir los estados: con datos, vacío y cargando, y con error si algo puede fallar. Decidir
   si en alguno va un dibujo (no hay mascota). Si el dibujo que
   hace falta no existe, pedirlo con `recursos/doodles/FALTAN.md`.
6. Pasar la pantalla por «Lo que la portada le deja a la app» (`DESIGN.md`): un renglón por
   idea, una acción por bloque, movimiento una vez y nada que robe la atención.
7. Mirarla de verdad en el navegador (Playwright, con las capturas en `.playwright-mcp/`)
   antes de darla por hecha.
8. Pasarle `impeccable` con `critique` o `polish`.

El agente `disenador` (`.claude/agents/disenador.md`) hace los pasos 1 a 5 en texto, sin
código, cuando la pantalla es grande o hay dudas.

## Lo que no se negocia

- **Tokens, nunca valores fijos.** Los colores, letras y radios salen de `src/estilos.css`,
  como clases de Tailwind o `var(--color-…)`. Un color escrito a mano ya no responde al sistema.
- **Contraste AA** en todo lo que se lee.
- **Al pulgar:** cero desplazamiento horizontal a 375 px, objetivos táctiles de 48 px y la
  acción principal abajo.
- **Funciona sin señal.** Nada de lo que se necesita para trabajar puede depender de internet.
- **Clases condicionales con `cn()`** de `src/lib/utils.ts`, nunca concatenadas a mano.
- **Ningún estado depende solo del color**: lo que pide algo también se dice con texto.

## Lo que delata una interfaz hecha por IA (prohibido)

- **Tres o cuatro tarjetas iguales en fila**, con un ícono o un número en un círculo, un
  título y una frase.
- **La etiqueta en píldora encima del titular** («✨ Nuevo»).
- **Texto con degradado**, tarjetas de vidrio decorativas, brillos y bordes de neón.
- **Íconos en círculos de color** como decoración de cada bloque.
- **Todo en tarjetas con sombra**: si todo es tarjeta, nada lo es.
- **Cifras, convenios o testimonios inventados** para llenar.
- **Movimiento en bucle** que no dice nada, sombras que saltan al pasar el mouse y trazos que
  tiemblan junto al texto.

## Textos

**Español neutro boliviano, tratando de «tú»:** «Toma la foto», «¿Le quitas las que tienen
moho?». **Nada de voseo** («tomá», «tenés»).

- Cada rótulo dice qué es o qué pasa, con la palabra que usa quien está en el puesto («caja»,
  «lote», «casera»).
- **El producto habla en primera persona del plural**: «No pudimos leer la foto». Las cosas no
  hablan: nada de «la app te dice».
- **Las personas, sin género fijo**: «quien recoge», «quien compra».
- Los errores dicen qué hacer, nunca muestran un mensaje interno.
- **Un número lleva su singular**: «1 caja», no «1 cajas».
- **Las citas van entre «»**.
- **No inventar cifras, empresas ni convenios.** Lo de ejemplo se dice, y lo no comprobado se
  marca como [SUPUESTO] o «NO VERIFICADO» (`CLAUDE.md`).

## Imágenes e íconos

- **Sin fotos de terceros.** Se probaron fotos del Abasto en la portada y no combinaban con
  el trazo. En la app, la única foto es la de la caja de la casera (para probar el análisis hay fotos
  de ejemplo de uso libre en `public/ejemplos/`, con su fuente en `CREDITOS.md`). Si vuelve una foto
  como ilustración, que sea propia del equipo y con `width` y `height`.
- Dibujos: `DibujoAbierto`. Si ninguno muestra el momento, se pide uno propio
  (`recursos/doodles/FALTAN.md`) y se vectoriza con `vectorizar.mjs`.
- Íconos de la interfaz: `lucide-react`. Íconos de contenido a mano: `DoodleIcon`
  (`DESIGN.md`). **Nunca un emoji haciendo de ícono.**

## Skills de diseño

| Skill                      | Cuándo                                                          |
| -------------------------- | --------------------------------------------------------------- |
| `impeccable`               | Diseñar, criticar y pulir: `critique`, `polish`, `distill`, `layout`, `clarify`, `audit` |
| `design-taste-frontend-v1` | Jerarquía, espaciado y tipografía de una pantalla nueva         |
| `animate`                  | Construir una animación                                         |
| `review-animations`        | Criticar una animación existente                                |
| `ask-sonner`               | Avisos con Sonner, si se suman                                  |
| `pantalla-por-filas`       | Crear o editar algo con muchos campos (por ejemplo, un convenio)|

**`DESIGN.md` y esta regla son la restricción, y las skills trabajan dentro de ella.** Una
skill no reabre la paleta ni las letras.
