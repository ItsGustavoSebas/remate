---
name: Cajón de madera, con lo dibujado a mano de Margen
description: App de trabajo para el cierre del Abasto. Fondo de pino, botones color nogal y tinta de madera oscura; lo único de color es el análisis de la fruta. Encima, lo dibujado a mano de la plantilla Margen (dibujos de Open Doodles y propios del equipo, íconos a lápiz, el subrayado y las notas a mano) en tonos de madera. Sin mascota: se ilustra con dibujos propios del equipo.
colors:
  papel: "#f6efe3"
  hoja: "#fffcf6"
  tinta: "#2a1c12"
  accion: "#5a3a22"
  accion-suave: "#efe2d0"
  alerta: "#b3261e"
  alerta-suave: "#fbe2dc"
  ok: "#3b6b26"
  ok-suave: "#e4eedb"
  regla: "#e3d5bf"
  pino: "#e6c79c"
  etapa-verde: "#17766a"
  etapa-punto: "#c48600"
  etapa-madura: "#a84e05"
  etapa-pasada: "#4a2c55"
  etapa-moho: "#56656d"
typography:
  titular:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontWeight: 800
    letterSpacing: "-0.02em"
  texto:
    fontFamily: "Geist, system-ui, sans-serif"
    fontSize: "16px como mínimo"
    fontWeight: 400
  ceja:
    fontFamily: "Geist"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.12em"
    textTransform: uppercase
  mano:
    fontFamily: "Kalam, cursive"
    fontSize: "1.25rem"
    fontWeight: 400
rounded:
  boton: "16px (rounded-2xl)"
  tarjeta: "24px (rounded-3xl)"
  hoja-que-sube: "24px arriba"
components:
  boton:
    backgroundColor: "{colors.accion}"
    textColor: "#ffffff"
    rounded: "{rounded.boton}"
    minHeight: "48px"
    shadow: "inset 0 -3px 0 0 rgb(0 0 0 / 0.28)"
  boton-claro:
    backgroundColor: "{colors.hoja}"
    textColor: "{colors.tinta}"
    border: "2px tinta al 15 %"
    rounded: "{rounded.boton}"
    minHeight: "48px"
  tarjeta:
    backgroundColor: "{colors.hoja}"
    border: "1px {colors.regla}"
    rounded: "{rounded.tarjeta}"
---

# Design System: Rescate del Abasto

> **De dónde sale.** La base es **«Cajón de madera»**, elegida el 5-dic-2026, con sus valores
> en `src/estilos.css`. Encima va lo dibujado a mano de **«Margen»**, una de las plantillas
> que el equipo preparó para la hackathon: los dibujos de Open Doodles, los íconos a lápiz,
> el subrayado y las notas a mano, pintados con los tonos de la madera. La paleta original de
> Margen (crema y amarillo) **no se usa**: la portada lleva su propia versión en madera (kraft,
> ver «La portada»). **No hay mascota:** la mandarina con el motor de Soyi se descartó el 6-dic-2026;
> donde iba, va un dibujo propio o nada. Soyi y la paleta «Cosecha» no se usan.

**Un mundo para lo que ve la casera y quien recibe (cambiado el 6-dic-2026).** La **portada**, la vista **«Entrar»**,
**toda la app de la casera** y **la del convenio** van en el mundo de la portada (`.margen`): kraft, titulares en Geist con una
palabra subrayada a mano, la trama en movimiento detrás del titular, los botones vivos (`.boton-principal`
y `.boton-secundario` con `.boton-vivo`), los íconos a mano (`DoodleIcon`) y los dibujos propios. Así lo
pidió el equipo: la app tiene que sentirse la misma que la landing.

Antes, esta sección separaba «dos mundos» y decía que una pantalla de la app no tomaba las piezas de la
portada. **Esa regla fue el error:** con ella, el primer rediseño de la casera salió en «Cajón de madera»
(Archivo, botón nogal, sin subrayado, sin trama, sin el hover) y se sintió de otro producto.

**Siguen en «Cajón de madera», hasta que se pasen:** el escenario, la economía y el laboratorio. Lo que no cambia en ningún mundo: los colores de las etapas solo dentro del análisis,
`alerta` y `ok` para los estados, 48 px y el texto con su palabra.

## Overview

**Creative North Star: «El cajón del puesto, con una nota a lápiz»**

Una herramienta de trabajo para el cierre del mercado, que la casera usa de pie, con una mano
y con poca luz o al sol. Se ve como el cajón de madera donde viaja la fruta: fondo de pino,
botones color nogal y letras grandes. Lo único que tiene color es lo que la app vio en la
fruta. En los márgenes (la primera vez, una pantalla vacía, el aviso de que salió), alguien dejó un
dibujo a lápiz.

**Key Characteristics:**

- **Madera, no pantalla.** El fondo es `papel` (pino claro) y lo que se apoya va en `hoja`. La
  acción es `accion` (nogal), con su borde de abajo más oscuro, como una tabla.
- **El color es del análisis.** Las cinco etapas de la fruta (verde, en punto, madura, pasada
  y moho) solo aparecen dentro del análisis: los aros de la foto, el conteo y sus leyendas.
  `alerta` se usa solo para lo que pide algo, y `ok` para lo que salió bien.
- **Grande y al pulgar.** Botones de 48 px como mínimo, letra de 16 px como mínimo y hojas que
  suben desde abajo (`Hoja`).
- **Lo dibujado a mano va al margen.** Un dibujo o una nota por pantalla como mucho, nunca
  encima de un dato.

## Colors

Los valores viven en `src/estilos.css` (Tailwind: `bg-papel`, `text-tinta`, `bg-accion`,
`border-regla`…).

- **Papel** (`papel`): el fondo de todas las pantallas.
- **Hoja** (`hoja`): lo que se apoya, como las tarjetas, las hojas que suben y el botón claro.
- **Tinta** (`tinta`): el texto. Las jerarquías son tinta con opacidad, y `/70` es el piso
  de lo que se lee.
- **Acción** (`accion`): el botón principal. `accion-suave` es el fondo de lo elegido.
- **Alerta** (`alerta`, `alerta-suave`): solo lo que pide algo («Revisar», un error). Siempre
  con texto.
- **Ok** (`ok`, `ok-suave`): lo que salió bien (aceptado, entregado).
- **Regla** (`regla`): bordes y divisiones.
- **Pino** (`pino`): **solo** el acento de los dibujos de Open Doodles. Nunca es fondo de
  bloque ni color de texto.
- **Etapas de la fruta** (`verde`, `punto`, `madura`, `pasada`, `moho`): solo dentro del
  análisis. Pasan 3:1 sobre blanco y se distinguen con deuteranopia. El moho lleva además aro
  doble.

### Named Rules

**La regla del color del análisis.** En pantalla, el color lo pone la fruta. Un bloque, un
botón o un adorno nunca usan un color de etapa, para que nadie confunda un adorno con un dato.

**La regla del estado con palabras.** Ningún estado depende solo del color: «Revisar» lleva
además línea cortada y «?», y el moho lleva aro doble.

**La regla de la acción en nogal.** Lo que se toca primero es el botón nogal. Hay uno por
pantalla.

## Typography

- **Titulares:** Archivo 600 a 800, tracking `-0.02em` (`font-titular`, ya puesto en
  `h1`, `h2` y `h3`).
- **Texto:** Geist (`font-texto`), 16 px como mínimo. Las cifras que se comparan llevan
  `tabular-nums`.
- **Ceja:** la etiqueta chica en mayúsculas (`.ceja`). **No va encima de un titular** (`impeccable` lo prohíbe: el
  titular se sostiene solo); en la casera, el puesto que iba ahí pasó a la cabecera.
- **A mano:** Kalam (`font-mano`), solo para una nota corta al lado de un dibujo, con su
  flechita (`NotaAMano`). Nunca va en un titular, un botón ni un dato.

Las fuentes viven en `public/fuentes/`. Kalam tiene licencia OFL (`public/fuentes/OFL.txt`).

### Named Rules

**La regla del subrayado.** El titular de cada pantalla de la casera (y de la portada) lleva **una**
palabra subrayada a mano (`Subrayado`): la que dice lo que importa («Toma la _foto_ de tu caja»). Nunca va
en el cuerpo, en un botón ni encima de un dato.

## Lo dibujado a mano

Viene de Margen y está en `src/componentes/AMano.tsx`. Todo tiembla con el filtro `temblor`
(`BoilFilter`, montado una vez en `main.tsx`).

### Open Doodles (`DibujoAbierto`)

Son 33 dibujos de personas de [Open Doodles](https://www.opendoodles.com) (Pablo Stanley,
CC0) y los propios del equipo (`casera-puesto`, `recibe-cajas`, `foto-caja`, `animales-fruta`, `decide-destino` y `conversan`), en `public/doodles/`. La lista está en
`DIBUJOS`. El catálogo, los que faltan y cómo se generan y vectorizan: `recursos/doodles/`. El trazo usa `currentColor` y el
acento usa `--acento`, así que se pintan con la escena:

```tsx
<DibujoAbierto nombre="meditating" className="w-[220px]" />                  // pino sobre papel
<DibujoAbierto nombre="sprinting" trazo="var(--color-papel)" />            // sobre tinta
```

- `acento`: `pino` por defecto. Nunca lleva un color de etapa ni `alerta`.
- Se cargan al usarse y son decorativos (`aria-hidden`). Lo que cuentan también se dice con texto.
- Para sumar uno de Open Doodles: bajarlo, revisar que no traiga scripts ni enlaces, hacer los
  tres reemplazos de color (negro → `currentColor`, rosa → `var(--acento)`, su sombra →
  `var(--acento-sombra)`) y agregarlo a `DIBUJOS`. Uno propio (generado con IA): con
  `recursos/doodles/vectorizar.mjs`, que ya lo deja en dos capas.

### Íconos a mano (`DoodleIcon`)

Vienen de [Oreo Doodle Icons](https://doodle.oreoui.com) (`@oreo-design/doodle-icons` 0.3.2,
MIT, fijada sin `^`) y toman `currentColor`:

```tsx
<DoodleIcon name="check" boilId="temblor" size={28} />
```

Son para los íconos **de contenido** en lo que se mira más que se usa, como el escenario, una
pantalla vacía o un resumen del día. Los de la interfaz (navegación, voz, cerrar, cámara)
siguen en `lucide-react`.

### `Subrayado`, `NotaAMano` y `Separador`

- `Subrayado`: el trazo debajo de la palabra que importa. Se dibuja la primera vez que entra
  a la vista.
- `NotaAMano`: una nota en Kalam con su flechita. Va `absolute` y es corta y en minúscula.
- `Separador`: una línea a mano con una estrellita, entre bloques grandes del escenario. En
  las pantallas de trabajo, el corte es `border-regla`.

### Named Rules

**La regla del margen.** Un dibujo vive al margen de lo que se lee. Nunca tapa un dato, un
aro de la foto ni un botón.

**Uno por pantalla.** Cada pantalla lleva como mucho un dibujo.

**Dónde sí:** el escenario, la primera vez (el puesto), las pantallas vacías («todavía no hay lotes»),
la cámara cuando no abre y el aviso de que el lote salió.
**Dónde no:** la cámara, el resultado del análisis, las tarjetas de lote, los formularios y
el laboratorio.

**El dibujo mira a la acción.** Si se mueve hacia un lado, ese lado es el del botón (se da
vuelta con `-scale-x-100`).

## Sin mascota

La mandarina con el motor de Soyi se **descartó el 6-dic-2026**. Ninguna pantalla la lleva. Donde una
pantalla necesita compañía (la primera vez, un vacío, «Avisamos a…»), va un dibujo propio del equipo
(`DibujoAbierto`) o nada. Si el dibujo no existe, se escribe su prompt (como los de
`recursos/doodles/FALTAN.md`), el equipo lo genera y se vectoriza con `vectorizar.mjs`; mientras tanto se
reusa uno de los propios. El código de la mascota (`src/componentes/mascota/`, `src/lib/mascota.ts`,
`docs/mascota/`) queda sin uso.

## La portada

La portada (`src/portada/`) es la vista inicial: se abre sin nada en la dirección o con una de
sus secciones (en `secciones.ts`). La app de trabajo empieza en `#/`, y la app instalada abre
ahí (`start_url` del manifiesto).

**Cuenta dos historias en paralelo**: la de la casera que tiene fruta de sobra y la de quien la
recibe (comedor, criadero o compost). Viene de la plantilla Margen (lo dibujado a mano, el
aire, la cabecera que flota y el scroll con inercia, con Lenis 1.3.30 fijada y GSAP), **hecha de
madera**: kraft de fondo y la tinta y la hoja de la app. Sus colores viven en `.margen`
(`src/estilos.css`):

- `crema` `#f3e8d6` (kraft), `boton-suave` `#e8d9c2` y las franjas en `tinta`.
- **Cada público tiene su tono, de la misma madera y distinto por la luz:** `casera` `#f1dfb6`
  (paja clara) y `recibe` `#dfc596` (madera tostada). Pintan sus bloques, sus tarjetas de «Entrar», sus rayitas
  y el acento de los dibujos. Con `tinta/70` como piso pasan AA (5,3:1 y 4,7:1). No usar dos
  tonos opuestos (durazno y verde): se leen como semáforo y no combinan con el kraft.
- Los colores de las etapas solo aparecen dentro de la pantalla de muestra del análisis.
- **Titulares en Geist 500 muy juntos** (`.titular`, tracking `-0.04em`), no en Archivo: la portada
  es la parte que se mira. Una palabra subrayada a mano por titular.
- **Sin mascota**: cada escena lleva un dibujo.
- **Los botones** (`.boton-vivo` en `estilos.css`): al pasar el mouse suben 2 px y, mientras siguen en el
  aire, su fondo tiembla como trazado a mano, con `temblor-suave` (la mitad de intenso y más lento que el `temblor` de
  los dibujos: es un gesto que se repite en cada hover); el texto
  queda quieto (el fondo va en una capa propia, `::before`, y solo ella lleva el filtro). Al sacar el mouse bajan y quedan quietos; en el celular, lo mismo mientras el dedo está
  apoyado. Se probaron una sombra, un contorno a lápiz, un temblor de una vez y un vaivén: no
  convencieron. Lo llevan los «Entrar», las tarjetas de la vista «Entrar», los de «Las dos historias» y el ▶.
- **Los dibujos caen a su lugar** la primera vez que se ven (`entrada` en `DibujoAbierto`, la animación
  `caer`): bajan 90 px inclinados, se pasan apenas y se asientan con un solo rebote suave, en 0,9 s. En la entrada, quien
  recibe cae 150 ms después de la casera. Al bajar, cada uno cae cuando ya está bien adentro de la
  pantalla (la mitad a la vista y por encima del último quinto), para que la caída se vea. Una sola
  vez; con «Reducir movimiento», quietos.
- **La trama** (`Trama.tsx`, traída de la portada de Venduo): círculos, rombos y cuadrados que
  crecen y se achican en olas, detrás de la entrada y del cierre. Casi del color del fondo
  (`--trama-papel` sobre el kraft, `--trama-tinta` sobre la tinta). Quieta con «Reducir
  movimiento» y parada fuera de la vista.
- **Texto:** lo secundario va en `tinta/80` (en la app el piso es `/70`) y nada que se lea baja de
  15 px, salvo dentro de los celulares de muestra.
- **Las piezas de cada lado** (las tarjetas de «Entrar», los bloques de «Las dos historias», el fondo del
  recorrido) llevan un borde fino (`ring-1 ring-tinta/10`): la paja sola casi no se separa del kraft.
- **Cada lado lleva su color en su botón**, en toda la página: las tarjetas de «Entrar», «Las dos historias» y el
  cierre.
- **El logo** (`Logo` y `Simbolo` en `Cabecera.tsx`): el garabato de la plantilla Margen con el nombre
  en texto vivo. Se probaron un cajón con fruta dibujado a mano (`recursos/doodles/logo-remate.*`,
  guardado sin uso) y el nombre con un trazo a mano que temblaba debajo (robaba la atención); se
  volvió al garabato (también se probó convertirlo en una «R»). La pestaña del navegador lleva el mismo garabato (`public/marca/favicon.svg`, en tinta y en crema si la
  pestaña está en modo oscuro). La app instalada sigue con su ícono (`public/icono.svg`, en el manifiesto).
- **Un solo «Entrar»** en toda la portada, y siempre lleva a la vista «Entrar» (`#/entrar`, abajo), donde
  se elige el lado: en la cabecera (en `boton-suave`), en la entrada y en el cierre (`BotonEntrar`, en
  tinta y con el borde de abajo de las puertas; sobre la franja oscura, en crema). Antes había una
  puerta por lado en la entrada y dos mitades en el cierre: con el selector, eran el mismo paso repetido.
  Sus enlaces: «La demo» (el video del funcionamiento), «El recorrido» (cómo funciona), «A dónde
  va» y «Preguntas». Cuando flota, la cápsula es del ancho de su contenido (nombre completo desde 1024 px, enlaces y
  botón, sin huecos).
- **Los celulares de muestra son una ilustración**: `role="img"` con una descripción de la pantalla.
- **Sin correo de contacto** hasta tener el del equipo (se sacó «¿Te falta algo? Escríbenos»).

Secciones, en orden:

1. **Entrada, centrada:** el titular, la bajada (un renglón para cada lado) y un solo **«Entrar»**
   (`BotonEntrar`, al selector). A los costados, un dibujo por lado:
   `casera-puesto` (la casera) y `recibe-cajas` (quien recibe, espejado para que camine hacia el
   centro). Nada de texto a un lado e imagen al otro.
2. **La demo** (`#video`): el video del funcionamiento (`VIDEO` en `Portada.tsx`), en dos formatos: horizontal
   (16:9) desde 640 px y vertical (9:16) en el celular; se carga solo el que toca, en silencio, al verse. Sale de
   `videos/` (Remotion): capturas reales de la app (`pruebas/video/capturas.mjs`), las mismas escenas en los dos
   formatos (en vertical, el texto arriba y el teléfono más grande), y `npm run web` los deja en `public/video/`
   (el horizontal también en la presentación). El color va a BT.709 de rango normal: sin eso, el crema se ve amarillo.
3. **El recorrido** (`#como-funciona`): cuatro paradas sobre una línea a mano que se dibuja al bajar
   y no se borra al subir (avanza hasta lo más lejos que se llegó). El fondo
   pasa del color de la casera al de quien recibe en la última parada. Arriba de la línea, un
   dibujo por parada (`foto-caja`, `decide-destino`); abajo, íconos a mano. Cada parada lleva un
   título y un solo renglón corto: el detalle lo muestran los celulares de «Las dos historias».
4. **Las dos historias:** una fila de momentos (La foto, El aviso, El recojo) y dos celulares
   con pantallas de muestra hechas con los textos reales de la app (`PANTALLAS`). En el celular,
   la fila queda fija arriba.
5. **A dónde va:** la escalera personas → animales → compost. Cada escalón muestra quién recibe y
   si paga, «Recibe» y «Nunca», en dos renglones; el resto de las reglas va en «Ver reglas», que se
   abre en su columna. Los textos salen de `seguridad.ts`, `i18n.tsx` y el PRD §22.3.
6. **Preguntas** en dos grupos: «Si vendes» y «Si recibes», con el dibujo de los dos conversando.
7. **Cierre:** centrado y sin dibujo, en la franja oscura. El titular, un renglón para cada lado y el
   mismo «Entrar», en crema. Debajo, «Convenios de ejemplo, sin contacto».

**«Entrar»** (`src/portada/Entrar.tsx`, `#/entrar`): la puerta entre la portada y la app, en el mundo
de la portada porque todavía no se eligió lado. El titular «¿Cómo entras?» y dos tarjetas del mismo
peso, cada una con su dibujo (`casera-puesto`, `recibe-cajas` espejado: los dos miran al centro), su
color (55 % con `hoja`, como «Las dos historias»), un título, un renglón y una sola acción en una
píldora clara. Toda la tarjeta es el botón (`.boton-vivo`) y lleva directo al lado que corresponde:
- **«Entrar como casera»** → la cámara (`#/`), «Entrar sin cuenta»: solo pide el número de puesto.
- **«Entrar como convenio»** → «Entrar con Google» y de vuelta a sus ofertas. Con la sesión iniciada,
  «Ver mis ofertas» y con qué correo entró; sin servidor, «Ver las ofertas».

Se usan las palabras de toda la página: «casera» y «convenio» (no «comerciante» ni «comprador»).

**La portada no lleva fotos reales:** todo es dibujado. «Preguntas» lleva a la casera y quien
recibe conversando (`conversan`), con el acento partido: el delantal en `casera` y el chaleco en
`recibe`. Los dibujos de la
portada, cuáles faltan y cómo pedirlos: `recursos/doodles/`. Los créditos completos están en
`public/ejemplos/CREDITOS.md`.

## Lo que la portada le deja a la app

La portada se rehízo muchas veces y dejó una manera de decidir que vale también para las pantallas
de trabajo. Cambia el material (kraft en la portada, «Cajón de madera» en la app), no el criterio:

1. **Dibujado, no fotografiado.** Se probaron fotos del Abasto y no combinaban con el trazo: se
   cambiaron por dibujos. En la app, la única foto es la que saca la casera de su caja.
2. **Dibujos del rubro.** Si un momento necesita un dibujo y ninguno de Open Doodles muestra el
   mercado, la fruta o a quien recibe, se pide uno propio con los prompts de
   `recursos/doodles/FALTAN.md` y se vectoriza con `vectorizar.mjs`. Uno por escena y al margen
   (dónde sí y dónde no: «Lo dibujado a mano»).
3. **Se distingue por la luz, no por el tono.** Dos lados o dos cosas de la misma familia van en la
   misma madera, una más clara y otra más tostada, con un borde fino si se pierden contra el fondo.
   Dos colores opuestos (durazno y verde) se leen como semáforo. En la app, los únicos colores que
   significan algo son los del análisis, `alerta` y `ok`.
4. **Poco texto, el detalle a un toque.** Un título y un renglón por idea; lo demás va detrás de un
   toque («Ver reglas», una `Hoja`, un desplegable). Por eso se recortaron las paradas del recorrido
   y la escalera de «A dónde va».
5. **Una acción por bloque.** Cada bloque termina en un solo botón, y cada lado lleva el suyo. En la
   app, eso es un botón nogal por pantalla.
6. **El movimiento pasa una vez y es sutil.** Un dibujo cae una vez, un subrayado se traza una vez y
   una línea que avanza no retrocede. Nada se repite sin fin cerca de lo que se lee (salvo el indicador de
   «Revisando la caja…» mientras dura), y todo queda quieto con «Reducir movimiento».
7. **Nada que robe la atención.** Se descartaron un logo con un trazo que temblaba, un contorno a
   lápiz alrededor de cada botón y las sombras al pasar el mouse. Lo que se mueve tiene que decir algo.
8. **Lo que responde, responde con el material.** El temblor de los dibujos o la tabla que se hunde,
   no un brillo ni una sombra que salta.
9. **Lo que se probó y no sirvió queda escrito** (en «La portada»: el logo, los botones, los
   colores), para no volver a probarlo.

## Lo que viene: el login y las pantallas de la app

Las pantallas de la casera y del convenio van en el mundo de la portada (ver «Un mundo para lo que ve la casera y
quien recibe»). Antes de diseñar una, seguir los pasos de
`.agents/rules/ui-styling.md` (o pedírsela al agente `disenador`).

**La entrada.** Lo que ya está decidido:
- **La casera no inicia sesión.** La app le pide el número de puesto una sola vez
  (`ElegirPuesto` en `Casera.tsx`, PRD §4: «sin registrarse»).
- **Quien recibe** entra con Google (`EntrarConvenio` en `src/componentes/`, sesión en
  `src/datos/sesion.ts`), desde la vista «Entrar» (`#/entrar`), a la que llevan todos los «Entrar» de la portada. La
  entrada del convenio va en el mundo de la portada: el dibujo de quien recibe, el titular con «convenio» subrayado,
  por qué hace falta entrar, «Entrar con Google» (principal) y, debajo de una raya, la **cuenta de prueba**.
- **La cuenta de prueba** (`entrarDePrueba` en `sesion.ts`, `BotonPrueba`): para mirar sin Google. Es una sesión
  anónima de Supabase unida a los convenios de ejemplo que responden; acepta y rechaza de verdad. En «Entrar» va dentro de
  la tarjeta del convenio, como enlace debajo de «Entrar con Google» (la tarjeta entera sigue llevando a Google; en
  la PC, la de la casera guarda el mismo lugar abajo para que las dos píldoras queden parejas). Necesita «Allow anonymous sign-ins» prendido en
  Supabase. **Plan B**, si está apagado: la cuenta de prueba local (`pruebaLocal` en `sesion.ts` y
  `src/datos/pruebaLocal.ts`): ve las ofertas de verdad, pero lo que acepta o rechaza queda solo en ese teléfono (no se
  escribe en la base: a la casera no le llega y la cascada real no cambia). Una franja arriba lo dice («Modo prueba…»).
  Cuando se prenda la anónima, el mismo botón entra con ella. Con cualquiera de las dos, la cuenta dice «Entraste con la
  cuenta de prueba».

**Las pantallas que ya existen** (`src/pantallas/`), todas en el mundo de la app:

| Pantalla | Ruta | Para quién |
|---|---|---|
| `Casera` | `#/` | La casera: elegir puesto, la foto, el análisis y a quién le sirve |
| `MisLotes` | `#/lotes` | La casera: sus lotes de hoy y la entrega |
| `Convenio` | `#/convenio` | Quien recibe: lotes ofrecidos, aceptar o rechazar, lista de recojo |
| `Escenario` | `#/escenario` | La pantalla grande del pitch (también a 1280 px) |
| `Economia` | `#/economia` | La calculadora de viabilidad |
| `Laboratorio`, `Prueba` | `#/lab`, `#/prueba` | El equipo: entrenar y probar la red |

## La app de la casera

Va en el mundo de la portada (`.margen`), con su propio marco (`MarcoCasera`). Se rehace pantalla por
pantalla; **ya están todas:** la cámara, «revisando → el resultado», «Avisamos a…» y «Mis lotes» (con sus PDF).

**El marco (`MarcoCasera`), sin barra lateral (son dos lugares):**
- **En la PC, una cabecera con todo a la vista:** el logo (garabato y nombre), «Tomar foto» y «Mis lotes»,
  el puesto (un toque lo vuelve un campo: Enter guarda, Esc deja como estaba), el idioma y la voz.
  En la PC no se esconde nada detrás de un menú. **Sin «Escenario»:** la pantalla grande es del jurado y del
  equipo, no del puesto; está en el convenio.
- **En el celular, la cabecera compacta:** el garabato, «Puesto 112» (abre la hoja `AjustesCasera`: el
  puesto, el idioma y «Entrar como convenio») y la voz. Abajo, **la cápsula flotante de la
  landing** con «Tomar foto» y «Mis lotes» (íconos a mano; la sección actual en tinta).
- **Modo tarea** (`useModoTarea`): mientras analiza y en el resultado, la cápsula se esconde y la pantalla
  lleva su barra de acción. Nada flota encima de lo que se lee.

**Revisando → el resultado: una sola pantalla que se transforma en el lugar** (no dos pantallas con la misma
foto, que repetían). La foto queda en el mismo marco (`MarcoFoto`, a la derecha y fija al bajar en la PC,
arriba en el celular): los aros crema de lo encontrado **toman el color de cada estado**. El titular pasa de
«Estamos _revisando_ tu caja.» a «38 _tomates_.», y donde estaban los pasos entra (una vez, `entrar`) el
resultado:
**El resultado es una ficha de análisis, no tarjetas.** Es la pantalla que ve el jurado: registro técnico y
serio, sin perder la claridad para la casera. (Se pasó por dos intentos: dos tarjetas blancas con sombra, que se
veían «de IA», y un cuaderno con rayas a mano y una nota en Kalam, que quedaba informal.)
- **Rayas finas y precisas** (`border-tinta/25` bajo cada título, `/10` entre renglones), números en columnas
  (`tabular-nums`) y un dato al costado de cada título («38 frutas», la hora). **La única marca a mano es el
  subrayado del titular.** Sin nota manuscrita.
- «Aguanta unos días» debajo del titular y, **primero, los avisos de seguridad** (moho, dudas, para revisar).
- **«Estado de la caja»** (`EstadoCaja`): una tabla de distribución. Cada etapa con su barra, cuántas frutas y
  qué parte del total (las que están en cero también, más claras); debajo, los defectos.
- **«Ficha del lote»** (`FichaLote`): el peso estimado con las cajas (− y +) y, en dos columnas, lo medido:
  frutas detectadas, superficie manchada en promedio, confianza media, tiempo de análisis sin internet, método
  (red propia o regla de color, con «Ver con la regla de color») y cuánto coincide con la regla de color. Todo
  sale del análisis; antes estaba escondido en «Cómo lo vimos».
- **Bajo la foto, la leyenda de los aros** (`LeyendaAros`: color = estado, aro doble = moho, línea cortada =
  revisar, cruz = daño) y «Otra foto».
- **«¿A quién le sirve?»** (`Recomendacion`), con la jerarquía al costado (personas → animales → compost): el
  primero con su ícono a mano y, en dos columnas, te deja (y de dónde sale), recoge, criterio y si lo botas. La
  cascada es una **tabla** (#, convenio, te deja, recoge; en el celular, los datos bajo el nombre), con «Poner
  primero» debajo del convenio donde se puede. Después, **«Reglas de seguridad»**: a quién no se ofrece y por qué
  (lo de seguridad, en rojo), con la nota «reglas escritas con su fuente… no las decide la IA».
- **Cada sección en su panel**, como los bloques de «Las dos historias» de la portada: tintado con el tono de
  cada lado, un borde fino (`ring-1 ring-tinta/10`) y la sombra flotante de la cápsula (`--sombra-flotante`): hojas
  sobre el kraft, no tarjetas blancas (planos se veían sin vida). «Estado de la
  caja» y «Ficha del lote», en paja (lo que vimos en la caja de la casera); «¿A quién le sirve?», en madera
  tostada (quien recibe). Entre paneles, 24–32 px.
- **La leyenda de los aros**, en cuatro columnas iguales en el celular (un solo renglón) y «Otra foto» debajo.
- **La trama más suave** en la casera (`--trama-suave`: 22 % de la trama de la portada, casi del color del kraft): acompaña sin distraer.
- **«Confirmar y avisar»** en `.boton-principal`: en la PC, debajo de lo que se decide;
  en el celular, en una barra flotante abajo con el estilo de la cápsula de la landing.
- Debajo de la foto: el chip del producto va encima (los seis, en una hoja), «Cómo lo vimos» (la red o la
  regla de color, para la demo) y «Otra foto».
- `FotoMarcada` dibuja sobre la foto original (no la de 480 px del análisis), para que no pierda nitidez al
  terminar. El lugar de la barra de desplazamiento queda reservado (`scrollbar-gutter`): la foto no se corre.

**«Avisamos a…» (después de confirmar): lo que se mandó y en qué va, en vivo.**
- **En la PC entra en una pantalla, en dos columnas:** a la izquierda el titular y el «Resumen del lote»; a la derecha
  el dibujo `recibe-cajas` (caminando hacia el texto, cae a su lugar una vez), **debajo de él «En qué va»** (quien
  recibe y lo que pasa con el lote, juntos) y debajo los dos botones, mitad y mitad, del ancho del panel. En el celular:
  dibujo, titular, «En qué va», el resumen y, al final, los botones (con `order`, sin duplicarlos). Con la trama suave.
- El titular «_Avisamos_ a Comedor popular.» (el subrayado en «Avisamos»: un nombre largo de convenio no puede
  ir subrayado, porque no se parte) y qué se mandó: cajas, producto y kilos.
- **«En qué va»** (`EnQueVa`, panel paja con la sombra flotante y «● en vivo»): la línea Avisado → Aceptado →
  Recogido (`PasosLote`, ahora en tinta) y quién lo tiene, **con la cuenta regresiva** del plazo y a quién pasa
  si no responde. Mira el lote en el almacén cada segundo: si el convenio no responde, la pantalla muestra «X no
  respondió a tiempo» y el siguiente; si acepta, «X aceptó tu caja» y la hora de recojo. Para el jurado, ver
  avanzar la cascada sola es de lo más fuerte.
- **«Resumen del lote»** (`ResumenLote`, panel madera tostada): la foto (en el celular arriba, a lo ancho), el
  producto, el peso, el destino, lo que deja, el recojo y la hora del aviso.
- «Otra foto» (`.boton-principal`) y «Ver mis lotes» (`.boton-secundario`), con íconos a mano.
- Si fue al relleno: «Anotado: va al relleno.», sin dibujo ni «En qué va».

**«Mis lotes»: lo de hoy, con respaldo (no solo un historial).**
- Titular «Tus _lotes_ de hoy.». En la PC, dos columnas: a la izquierda (fija al bajar) el **«Resumen del día»**
  (rescatados, lo que te dejan y cuántos lotes, en grande; los kilos por destino y lo que fue al relleno) con
  **«Descargar el reporte del día»** (PDF consolidado) y la nota de que los PDF se arman en el teléfono y que la
  constancia no es una factura. A la derecha, los lotes en paneles por lo que piden: **Para entregar** («Entregar
  con foto» en `.boton-principal`), **Esperando respuesta**, **Recogidos** y **Sin destino**.
- Cada lote: la foto chica, qué es, kilos, cajas y hora, con quién está (con la cuenta o la hora de recojo), lo
  que deja, la línea de pasos si está en camino y **su PDF**: «Constancia de entrega» si se recogió, «Ficha del
  lote» si todavía no.
- Vacío: el dibujo `foto-caja` (hasta que llegue `casera-descansa`), el texto y «Tomar foto».

**«Avanzado»: el tablero** (`TableroAvanzado`). Un selector **Simple / Avanzado** debajo del titular de «Mis lotes»
(se recuerda en el teléfono). Simple es la vista de la casera; **avanzado es lo mismo que simple, más lo técnico** (para quien quiere más
datos y para que el jurado vea que detrás hay un sistema que mide): en la PC, **a la izquierda (ancho) el tablero** y **a la derecha
(angosto) los lotes de hoy** (arriba de todo «Descargar el reporte del día»; después para entregar con sus
acciones y el resto con sus PDF), en una
columna fija con alto máximo y su propio desplazamiento: con muchos lotes no se alarga sin fin. En el celular: «Para entregar», el tablero y después el resto (con `order` y un envoltorio `contents`). En el celular, «Para entregar» muestra
  solo el primero y **«Ver todos (N más)»** despliega el resto. El selector Simple / Avanzado va a lo ancho en el celular. Las secciones de lotes son las mismas piezas en las dos vistas. Hecho con la skill `dataviz`, en SVG/HTML a mano, en los paneles paja:
- **Filtros en una fila arriba:** el período (hoy, 7 días, 30 días, todo; a lo ancho en el celular) y el alcance, que
  es un sí o no y por eso un **interruptor** «Ver todo el Abasto» (apagado: tu puesto), con el conteo al lado («11
  lotes de tu puesto» o «27 lotes del Abasto»). Como segundo menú de botones parecía otro período y repetía el
  «Puesto 112» de la cabecera. Si hay lotes de demostración del laboratorio, lo dice («Incluye N lotes de demostración
  (simulados)»): la verdad antes que el efecto.
- **Una cifra principal:** la tasa de rescate (qué parte de los kilos no fue al relleno) con su medidor. **Cifras de
  apoyo:** kilos rescatados, ingresos (pagos y descuentos), la mediana hasta que un convenio acepta y la
  coincidencia media de las entregas verificadas con foto.
- **A dónde fueron los kilos:** barra segmentada alta (personas, animales, compost, relleno) en una escala de madera
  de oscuro a claro (`#2f1d12 → #674126 → #97683a → #b88f5f`, validada como escala ordenada sobre el panel).
- **A qué hora se publica:** columnas de un solo tono (nogal) de 0 a 23 h, con el pico al costado del título.
- **En qué aviso se aceptó:** barras ordenadas (primer aviso, segundo, tercero o más, sin destino en gris), con la nota
  de que el orden lo aprende un modelo con cada respuesta.
- **Estado de la fruta por producto:** barras apiladas con los colores de las etapas (los de toda la app; separan
  bien en daltonismo pero no pasan la banda de luminosidad de la skill, así que van con etiqueta, leyenda,
  separación de 2 px y tabla).
- **Desempeño de los convenios:** tabla con avisos, aceptó, rechazó, no respondió, tasa de aceptación (con medidor),
  mediana de respuesta y kilos recibidos.
- Cada gráfico responde al pasar o enfocar una marca (una ventanita con el valor primero) y tiene **«Ver como
  tabla»**, para que nada dependa del color ni del mouse.

**Los PDF** (`src/lib/pdf.ts`, con jsPDF 4.2.1 fijada, que se carga solo al pedir uno y funciona sin internet):
- **Constancia de entrega / ficha del lote:** franja paja con el tipo de documento y el número de lote; fecha,
  puesto y mercado; la foto; producto, frutas, peso, vida útil y estado; el estado de la fruta con sus barras de
  colores; el destino y lo que deja; **el recorrido del lote** (cuándo se avisó, quién no respondió o dijo que no y
  por qué, quién aceptó, cuándo se entregó); **la verificación de la entrega por foto** («coincide en 96 %»); y
  líneas para firmar «Entregó» y «Recibió», por si se imprime.
- **Reporte del día:** los totales, los kilos por destino y una tabla con todos los lotes (hora, producto, peso,
  convenio, estado, lo que deja).
- **No es una factura** (en Bolivia la emite quien está inscrito en Impuestos Nacionales): es el respaldo de lo que
  pasó con el lote, y el pie lo dice, junto con «clasificado por aspecto» y «convenios de ejemplo». Todo sale de
  los datos guardados del lote; las horas, en 24 h.

**La revisión (lo que se ve mientras analiza): lo que de verdad pasa, no una animación de relleno.**
- `analizar()` avisa en qué va (`alAvanzar`): cuando encontró las frutas (cuántas y dónde) y cuando terminó
  de mirarlas con la red. La pantalla muestra eso, nada inventado.
- **La foto, sin recortar** (a la derecha en la PC, arriba en el celular). Mientras se busca y se mira, una
  franja de luz la recorre despacio (`.barrido`). Cuando aparecen las frutas encontradas, **cada una sale con
  su aro en crema, en su lugar, una tras otra** (`.aro-encontrado`): todavía sin color, porque el color es el
  estado y eso se sabe al final. Al decidir, la franja se detiene.
- **El titular** «Estamos _revisando_ tu caja.» y **los tres pasos sobre una línea**, como el recorrido de la
  portada: «Contando las frutas» → «Encontramos 38 frutas», «Viendo cómo está cada una» (si está madura,
  golpeada o con moho) y «Buscando a quién le sirve». Lo hecho, con su visto en tinta; lo que pasa, con su
  ruedita; lo que falta, hueco. Cada estado se dice también en texto.
- «Todo pasa aquí mismo, sin internet.» (es cierto: el análisis va en el teléfono) y **«Elegir otra foto»**,
  que cancela de verdad (el resultado viejo se ignora).
- **Sin destellos:** dura al menos 1,4 s y el último paso se alcanza a ver marcado; si el análisis tarda más,
  no se agrega nada. La franja y los aros son de `transform`/`opacity`: siguen suaves aunque la red ocupe el
  teléfono. Con «Reducir movimiento», sin franja y los aros aparecen quietos.

**Para la casera, que puede ser mayor (vale para todas sus pantallas):** el mundo de la portada, pero
pensado para leerse al sol, con la vista cansada y con el dedo.
- **Una sola acción grande en el celular** (72 px de alto y letra de 20 px). Lo demás, menos: la otra manera
  de dar la foto va como enlace, y «Probar con una foto de ejemplo» va como enlace discreto al final (también en el
  celular: la demo se hace en el teléfono).
- **El titular más grueso y menos apretado** que el de la landing (`font-semibold`, tracking `-0.025em`).
- **Letra de 17 o 18 px** en todo lo que se lee; nada en 15 px.
- **Nada se mueve detrás del texto en el celular**: sin trama (en la PC sí, para el jurado) y los íconos a mano
  quietos (sin `boilId`). Algo que tiembla en una herramienta parece que está cargando.
- **La voz es el asistente de toda la app** (`Asistente`): un solo micrófono flotante, el mismo en la casera y el convenio.
- **Palabras del puesto**: «Elegir una foto de la galería», no «subir».
- **Al tocar con el dedo, el botón se hunde** y no tiembla (`.casera-firme` en `estilos.css`). Con el
  mouse, el de la landing.
- Probarlo con una casera (o alguien mayor) sin explicarle nada vale más que estas reglas.

**La cámara (el primer paso):**
- **En la PC, dos columnas**, como la entrada de la portada: a la izquierda el titular «Toma la _foto_ de
  tu caja.», la bajada, lo que pasa con sus cajas de hoy, las acciones y los consejos; a la derecha, la foto.
  El bloque se centra en la altura de la pantalla. **En el celular**, una columna: titular, cajas de hoy, la
  foto y las acciones abajo, al pulgar.
- **La trama** de la portada detrás del titular, desvaneciéndose hacia abajo, **solo en la PC**.
- **La foto:** en la PC se **sube** (la cámara de la laptop apunta a la persona): una zona para soltar o
  elegir la foto, con el dibujo `foto-caja`. En el celular, el **visor** con cuatro esquinas y, como en la cámara
  del celular, **un disparador redondo flotando sobre el video** (además de «Tomar foto» abajo); en la PC,
  lo mismo al tocar «Usar la cámara». Si la cámara
  no abre, la zona de subir (en el celular dice «Toca aquí para abrir la galería», no «suelta»).
- **Acciones:** una principal en tinta (`.boton-principal`: «Tomar foto» en el celular, «Elegir una foto»
  en la PC). En la PC, también la otra manera en el gris cálido («Usar la cámara»); en el
  celular, «Elegir una foto de la galería» como enlace. Todas con el hover de la landing (`.boton-vivo`).
  «Probar con una foto de ejemplo», como enlace discreto, también en el celular.
- **Consejos** en una línea, con íconos a mano: «Con buena luz», «Toda la caja adentro», «Desde arriba» (lo
  que más falla en las fotos).
- **Un solo dibujo y sin repetir:** `foto-caja` vive en la zona de subir; el puesto lleva `casera-puesto`;
  «Avisamos a…», `recibe-cajas`; «Mis lotes» vacío espera su dibujo propio (`casera-descansa`, en
  `FALTAN.md`).

**`Recomendacion` (del primer intento, reemplazado por el cuaderno de arriba) en dos niveles:** a la vista, el primero (nombre, destino, lo que le deja y el recojo),
la cascada en un renglón («Si no responde: A → B → C») y **lo que la seguridad no deja, siempre a la vista
y con su motivo** («No va a personas: hay fruta pasada»). Con «Cambiar o ver por qué», `HojaDestinos`: la
cascada para elegir, a quién no se ofrece, el porqué del orden y «No sirve ni para compost».

## La app del convenio

Para **quien recibe** (banco de alimentos, comedor, criadero, lechería o compost), en una oficina o en la camioneta:
mira la oferta, decide rápido y sabe dónde recoger. Va en el mismo mundo que la casera (rediseño del 6-dic-2026).

**El marco** (`MarcoConvenio`, hermano de `MarcoCasera`): en la PC, la cabecera con el logo, las tres secciones
(Ofertas, Recojo, Resumen), el convenio que representa como píldora («Comedor popular · Personas ▾»), el idioma y la
voz, y «Escenario» (la pantalla grande del jurado: su «Volver» lleva a la pantalla de donde se vino). En el celular,
el logo, el convenio y la voz arriba, y la cápsula de la landing abajo con las tres secciones
(íconos a mano `inbox`, `map` y `calendar`). Sin sesión o sin convenio elegido no hay secciones ni cápsula.
**«Tu convenio»** (la píldora): una hoja con a quién representa (`OPCION`), «Representar otro convenio», el idioma,
la cuenta con «Salir» y la pantalla del escenario. El convenio elegido vive en `src/datos/convenioActual.ts`
(`?id=` en la dirección lo elige).

**Ofertas, como bandeja** (elegida por el equipo):
- En la PC, dos columnas: a la izquierda el titular («Lotes _para ti_.») y la lista; a la derecha la oferta elegida.
- **Una oferta en la lista** (`FilaOferta`): la foto chica, «Papas · 25 kg», «Puesto 214 · hasta las 15:10» y la
  barra partida de las etapas con la que más hay en texto («72 % en punto»): el estado nunca solo por color. La
  elegida, en madera tostada con borde en tinta y la sombra flotante.
- **La oferta elegida** (`Detalle`): arriba, la foto con el puesto y, al lado (en la PC ancha), «25 kg · _papas_»,
  cajas, frutas y vida útil, «Respondes hasta las 15:10» y las dos acciones («No me sirve» en el gris cálido,
  «Aceptar» en tinta). Debajo, **«Estado de la caja»** (el mismo de la casera, en paja: lo que se vio) y **«Para
  ti»** (en madera tostada: destino, lo que paga, cuándo recoge, su cupo de hoy, las advertencias y lo que aprendió
  el ordenador de sus respuestas).
- **En el celular**, la lista; al tocar, la oferta ocupa la pantalla con «← Ofertas» arriba y las dos acciones abajo,
  en una barra con el estilo de la cápsula (la cápsula se esconde: modo tarea).
- «No me sirve» abre la hoja de motivos. Al responder, arriba aparece la confirmación («Aceptaste el lote del
  puesto 214. Ya está en Recojo.» con «Ver Recojo») y la lista sigue con la próxima.
- **Sin ofertas:** toda la vista en una sola columna centrada (sin tarjeta): el titular, el dibujo de quien recibe y
  qué va a pasar. Nada a la izquierda mezclado con algo centrado. Sin cuenta regresiva: la hora límite, y en la demo
  dice que el plazo va acelerado.

**Recojo:** en la PC, el mapa grande a la izquierda (esquinas de 28 px, sombra flotante) y a la derecha **«El viaje»**
(madera tostada): los kilos juntados en grande con su barra hasta el mínimo («Ya vale el viaje»), los puestos con sus
kilos, el horario de recojo, el cupo y lo aprendido. En el celular, el mapa y debajo «El viaje».
**Tocar un punto del mapa** (o la fila del puesto) despliega ese puesto en «El viaje»: sus lotes (foto, qué y cuánto,
cajas y a qué hora se aceptó) y «Cómo llegar» (si la casera compartió su ubicación; si no, qué hacer). El punto elegido
se resalta y el mapa va hacia él. Un punto de «Te ofrecen» lleva a la oferta. Debajo del mapa, cuántos puestos no
están en él (sin ubicación). Lo aceptado entra aunque el lote sea de ayer (48 h); el cupo de hoy cuenta por la hora
en que se aceptó.
- Sin ofertas, si otros convenios que representa sí tienen, lo dice y se cambia con un toque.
- **Al menos 3 a la vista** (para la exposición): si le llegan menos de 3 ofertas, la lista se completa con lotes
  reales del día que no le tocaban y que la seguridad le permite, marcados «De ejemplo» (en la lista y en la ficha).
  Responder a uno de ejemplo no escribe nada: sale de la lista (y se recuerda en el teléfono) y lo dice.

**Resumen («Lo que _recibiste_.», `TableroConvenio`):** técnico y siempre completo (no hay vista simple), con las
mismas piezas que el tablero de la casera. Arriba, el período (hoy, 7 o 30 días). Después: la tasa de aceptación en
grande con su medidor; cifras (kilos recibidos, lo pagado o el destino, la mediana de respuesta y lo que queda por
recoger); kilos por día con el cupo como línea punteada; qué hizo con cada oferta y por qué dijo que no; a qué hora le
llegan las ofertas; **lo que aprendió el ordenador de él** (la probabilidad de que acepte un lote típico de cada
producto, del modelo que corre en el teléfono); cómo llegó la fruta (etapas por producto); los puestos que más le dan
y las últimas ofertas en tabla. Cada gráfico con «Ver como tabla». Con datos de demostración, lo dice.

## Components

En `src/componentes/`:

- **`Hoja`**: en el celular, una hoja que sube desde abajo, al alcance del pulgar (con su manija); desde 640 px,
  un modal centrado. Esquinas de 28 px, la sombra flotante, título en Geist con una línea de descripción, y entra
  una vez (quieta con «Reducir movimiento»). El foco entra a la hoja y no se escapa con Tab, vuelve a lo que la abrió,
  la página no se desplaza detrás, y Esc o el fondo la cierran. Se dibuja con un portal en `.margen` (o `body`), para
  quedar encima de la cabecera. En la casera, sus opciones son claras con borde fino y la elegida va en paja con
  borde en tinta (`OPCION`, `OPCION_ELEGIDA`); corregir una fruta cierra con «Listo».
- **`Asistente`** (`src/asistente/Asistente.tsx`): el asistente de voz de toda la app. Un micrófono redondo de 64 px,
  en tinta y con el botón vivo, que aparece **solo dentro de un rol** (la casera o el convenio; no en la portada ni en
  «Entrar»). En el celular va sobre la barra de abajo; en la PC, en la esquina de abajo a la derecha. **Se puede
  arrastrar** (`MicArrastrable`): al soltarlo, un imán lo pega al costado más cercano a la altura donde quedó (sin bajar
  sobre la cápsula ni subir sobre la cabecera), y se recuerda en el teléfono. Un toque sin mover lo abre. Abre una hoja
  (en la PC, una tarjeta en esa esquina), en el mundo de la casera (`.margen`), con lo que dijo, lo que oyó, hasta cuatro frases de ejemplo de esa pantalla y un campo para escribir. Cada pantalla se
  registra con `usePantalla` (qué ve y qué puede hacer); las frases cortas se entienden sin internet y lo demás va a la
  IA. La seguridad no pasa por ahí: la IA solo elige acciones, y la pantalla aplica sus reglas.
- **`Tour`** (`src/asistente/Tour.tsx`): el recorrido guiado. Oscurece la pantalla, ilumina una parte
  (`data-tour="…"`) con un borde de hoja y la explica en una tarjeta arriba o abajo, en voz alta. Se avanza con
  botones, con las flechas o diciendo «siguiente». Para sumar un paso: el `data-tour` en la pieza y el texto en `tour`.
- **`SelectorIdioma`**: la sigla del idioma actual («QU») abre una `Hoja` con los cinco idiomas (castellano,
  quechua, aymara, guaraní e inglés), cada uno nombrado en su propia lengua. Va en la cabecera de la portada, en la del convenio
  y en el escenario; en la casera, dentro de sus ajustes. Abajo dice que las tres lenguas originarias están por revisar con hablantes.
- **`FotoMarcada`**: la foto con un aro por fruta. El color dice el estado, el aro doble es
  moho, la línea cortada es «revisar» y la cruz es daño.
- **`Recomendacion`**: a quién le sirve el lote, como cuaderno (ver «La app de la casera»).
- **`RayaAMano`** (en `AMano`): una raya a mano quieta (del intento «cuaderno»; hoy sin uso en la casera).
- **`PasosLote`**: en qué va un lote (Avisado → Aceptado → Recogido), la línea del recorrido en versión de
  trabajo.
- **`TableroAvanzado`**: el tablero de «Mis lotes» en «Avanzado» (cifras, gráficos y la tabla de convenios).
- **`src/lib/pdf.ts`**: los PDF de la casera (constancia o ficha del lote y reporte del día).
- **`MarcoCasera`**: el marco de la casera (cabecera de PC y de celular, la cápsula de abajo).
- **`MarcoConvenio`**: el marco del convenio, con «Tu convenio» (ver «La app del convenio»).
- **`Ficha`** (`src/componentes/Ficha.tsx`): las piezas que comparten la casera y el convenio: `PANEL_CASERA` (paja)
  y `PANEL_RECIBE` (madera tostada), `Bloque` (con `tono`), `EstadoCaja`, `Aviso`, `OPCION` y `OPCION_ELEGIDA`.
- **`EntrarConvenio`**, **`UnirmeConvenio`** y **`BotonPrueba`**: la entrada del convenio, a quién representa y la
  cuenta de prueba.
- **`AjustesCasera`**: la hoja de ajustes de la casera en el celular. **`Simbolo`**: el garabato (logo).
- **`TarjetaLote`** y **`EtiquetaEstado`**: un lote y su estado.
- **`TableroConvenio`** (`#/resumen`): el resumen técnico del convenio (ver «La app del convenio»). Reusa las piezas
  de `TableroAvanzado` (`Cifra`, `Cabeza`, `Globo`, `ComoTabla`, `ColumnasHora`, `EstadoPorProducto`), que se exportan.
- **`AMano`**: `DibujoAbierto` (con `entrada`, cae a su lugar la primera vez que se ve),
  `Subrayado`, `NotaAMano` y `Separador`.

Clases en `src/estilos.css`: `.boton`, `.boton-claro`, `.tarjeta` y `.ceja` («Cajón de madera»), y
`.boton-principal` y `.boton-secundario` (los botones de la portada, para todo lo que va en `.margen`;
siempre con `.boton-vivo`).

En `src/portada/` (solo para la portada): `Portada`, `Cabecera` (con `Logo` y `Simbolo`, el garabato),
`Trama` (el fondo en olas), `ScrollSuave` (Lenis) y `secciones.ts` (las secciones que abren la
portada). En `estilos.css`, dentro de `.margen`: `.titular`, `.resplandor` y `.boton-vivo`.

## Motion

- Las transiciones son cortas (150 a 250 ms): la app es una herramienta, no una vitrina.
- **Una vez y sutil** (ver «Lo que la portada le deja a la app»): los trazos a mano se dibujan una
  vez, al entrar a la vista, y lo que avanza con el scroll no retrocede.
- En la portada: los dibujos caen a su lugar (`caer`, 0,9 s), el subrayado se traza, la línea del
  recorrido avanza, los botones suben 2 px y su fondo tiembla suave (`.boton-vivo`, filtro `temblor-suave`: la mitad de intenso y más lento que el de los dibujos, desde el 6-dic) y la trama ondula detrás
  de la entrada y el cierre. Todo queda quieto con «Reducir movimiento», salvo el subrayado, que
  aparece trazado.
- En la app de la casera: el botón nogal se hunde al presionarlo (la tabla); los dibujos caen una vez;
  el resto es estado (abrir una hoja, girar la flecha de un grupo).

## Do's and Don'ts

### Do:

- **Do** dejar el color para el análisis y los estados.
- **Do** poner un solo botón nogal por pantalla.
- **Do** usar un dibujo propio para que una pantalla vacía no se sienta rota, junto con el texto que
  dice qué hacer.
- **Do** mirar cada pantalla a 375 px (y el escenario también a 1280).
- **Do** pedir un dibujo propio (`recursos/doodles/FALTAN.md`) cuando ninguno muestra el momento.
- **Do** dejar un renglón por idea y el detalle detrás de un toque.
- **Do** separar dos cosas de la misma familia por la luz (más clara, más tostada) y un borde fino.

### Don't:

- **Don't** usar Soyi, la paleta «Cosecha» ni el amarillo de Margen. El kraft, `casera` y `recibe`,
  solo en la portada.
- **Don't** pintar un bloque con un color de etapa ni con `pino`.
- **Don't** usar la mascota (descartada) ni un dibujo junto a los aros del análisis, en una tarjeta de
  lote ni en un formulario.
- **Don't** apilar capas fijas abajo: en una tarea, la barra de acción reemplaza a la de la app.
- **Don't** usar Kalam fuera de una nota a mano.
- **Don't** inventar cifras, convenios ni testimonios: lo de ejemplo se marca.
- **Don't** ilustrar con fotos: la única foto es la de la caja de la casera (o una de ejemplo para
  probar el análisis).
- **Don't** sumar movimiento que se repite sin decir nada, sombras que saltan al pasar el mouse ni
  trazos que tiemblan junto al texto.
- **Don't** usar dos tonos opuestos para dos lados: se leen como semáforo.
