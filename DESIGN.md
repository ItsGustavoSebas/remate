---
name: Cajón de madera, con lo dibujado a mano de Margen
description: App de trabajo para el cierre del Abasto. Fondo de pino, botones color nogal y tinta de madera oscura; lo único de color es el análisis de la fruta. Encima, lo dibujado a mano de la plantilla Margen (dibujos de Open Doodles, íconos a lápiz, el subrayado y las notas a mano) en tonos de madera, y una mascota mandarina que acompaña los estados.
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
> ver «La portada»). La mascota usa **el motor de Soyi** (GranoScan) con otro personaje, una
> mandarina; por ahora no está en ninguna pantalla. Soyi y la paleta «Cosecha» no se usan.

**Dos mundos, un mismo material.** La **portada** (`src/portada/`, dentro de `.margen`) es para
mirar: kraft, titulares grandes en Geist, dibujos y aire. **La app** (todo lo demás) es para
trabajar: «Cajón de madera», Archivo, letra grande y un botón nogal. Comparten la tinta, la hoja
y lo dibujado a mano. Una pantalla nueva de la app **no** toma los colores ni las piezas grandes
de la portada.

## Overview

**Creative North Star: «El cajón del puesto, con una nota a lápiz»**

Una herramienta de trabajo para el cierre del mercado, que la casera usa de pie, con una mano
y con poca luz o al sol. Se ve como el cajón de madera donde viaja la fruta: fondo de pino,
botones color nogal y letras grandes. Lo único que tiene color es lo que la app vio en la
fruta. En los márgenes, alguien dejó un dibujo o una nota a lápiz. Y, cuando se sume, una
mandarina con cara acompaña lo que está pasando: revisa la caja, se pone feliz cuando un
convenio acepta y se duerme cuando no hay nada.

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
- **La mascota acompaña estados**, no decora (ver «La mascota»).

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
- **Ceja:** la etiqueta chica en mayúsculas encima de un bloque (`.ceja`).
- **A mano:** Kalam (`font-mano`), solo para una nota corta al lado de un dibujo, con su
  flechita (`NotaAMano`). Nunca va en un titular, un botón ni un dato.

Las fuentes viven en `public/fuentes/`. Kalam tiene licencia OFL (`public/fuentes/OFL.txt`).

### Named Rules

**La regla del subrayado.** Un titular grande, como el del escenario o el de una pantalla
vacía, puede llevar **una** palabra subrayada a mano (`Subrayado`): la que dice lo que importa.
Nunca va en el cuerpo, en un botón ni en una pantalla de trabajo llena de datos.

## Lo dibujado a mano

Viene de Margen y está en `src/componentes/AMano.tsx`. Todo tiembla con el filtro `temblor`
(`BoilFilter`, montado una vez en `main.tsx`).

### Open Doodles (`DibujoAbierto`)

Son 33 dibujos de personas de [Open Doodles](https://www.opendoodles.com) (Pablo Stanley,
CC0) y los propios del equipo (por ahora `casera-puesto`), en `public/doodles/`. La lista está en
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

**Uno por pantalla.** Cada pantalla lleva como mucho un dibujo **o** la mascota, nunca los dos.

**Dónde sí:** el escenario, las pantallas vacías («todavía no hay lotes») y el cierre del día.
**Dónde no:** la cámara, el resultado del análisis, las tarjetas de lote, los formularios y
el laboratorio.

**El dibujo mira a la acción.** Si se mueve hacia un lado, ese lado es el del botón (se da
vuelta con `-scale-x-100`).

## La mascota

Es una mandarina con su cabito y una hoja, con dos ojos y sin boca. Se mueve con el motor de
Soyi (BoopFace). **Las reglas completas están en `.agents/rules/mascota.md`.** El nombre está
por elegir (`NOMBRE_DE_LA_MASCOTA` en `src/lib/mascota.ts`).

```tsx
import { MascotaViva } from '@/componentes/mascota/MascotaViva';

<MascotaViva lado={140} alListo={(m) => m.pedir('lupa', { sinFin: true })} />
```

**Cuándo aparece (propuesta, todavía no está en las pantallas):**

| Momento                                       | Expresión            |
| --------------------------------------------- | -------------------- |
| Corre el análisis de la foto                  | `lupa`, sin fin      |
| La foto no sirve (poca luz, movida)           | `triste`, con el aviso |
| El lote se confirmó o un convenio lo aceptó   | `feliz`, una vez     |
| Un lote espera respuesta del convenio         | `atento`, sin fin    |
| Llegó un lote nuevo (pantalla del convenio)   | `sorpresa`           |
| Mis lotes vacío                               | `dormido`, sin fin   |
| La tocan                                      | `boop` (lo pone el motor) |
| Cierre del pitch en el escenario              | `corazon` (solo ahí) |

En la portada no se usa por ahora: cada escena lleva un dibujo de Open Doodles.

**La regla de la fruta de verdad.** Cuando los aros del análisis están a la vista, la mascota
se va. Su naranja no compite con los colores de las etapas: la mascota revisa la caja
**antes** del resultado, no al lado.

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
- **Cada público tiene su color:** `casera` `#f6d5b3` (mandarina suave) y `recibe` `#d6e2bd`
  (verde hoja). Pintan sus bloques, sus puertas y sus rayitas. Con `tinta/70` como piso pasan
  AA (5,2:1 y 5,3:1).
- Los colores de las etapas solo aparecen dentro de la pantalla de muestra del análisis.
- **Titulares en Geist 500 muy juntos** (`.titular`, tracking `-0.04em`), no en Archivo: la portada
  es la parte que se mira. Una palabra subrayada a mano por titular.
- **Sin mascota por ahora**: cada escena lleva un dibujo.

Secciones, en orden:

1. **Entrada, centrada:** el titular, la bajada y dos **puertas** del mismo peso («Vendo en el
   mercado» a `#/` y «Quiero recibir fruta» al formulario). A los costados, un dibujo por lado:
   `casera-puesto` (la casera) y `plant` (quien recibe, hasta que esté `recibe-cajas`). Nada de
   texto a un lado e imagen al otro.
2. **Video:** `VIDEO` en `Portada.tsx`. Mientras sea `null`, se ve su portada de muestra.
3. **Cómo funciona:** cuatro paradas sobre una línea a mano que se dibuja al bajar. El fondo
   pasa del color de la casera al de quien recibe en la última parada.
4. **Las dos historias:** una fila de momentos (La foto, El aviso, El recojo) y dos celulares
   con pantallas de muestra hechas con los textos reales de la app (`PANTALLAS`). En el celular,
   la fila queda fija arriba.
5. **A dónde va:** la escalera personas → animales → compost, con lo que recibe, lo que nunca
   y el «ojo» de cada escalón (de `seguridad.ts` y PRD §22.3).
6. **Preguntas** en dos grupos: «Si vendes» y «Si recibes».
7. **Cierre:** «Probar la app» y el formulario de quien recibe, que todavía no guarda nada y lo
   dice.

Las fotos son del Abasto de Santa Cruz (Wikimedia Commons, CC BY-SA 4.0) y van «pegadas»
(`FotoPegada`), con su crédito al pie y **pasadas a un duotono de madera** (el filtro `madera`:
lo oscuro a la tinta y lo claro al kraft), para que convivan con los dibujos. Los dibujos de la
portada, cuáles faltan y cómo pedirlos: `recursos/doodles/`. Los créditos completos están en
`public/ejemplos/CREDITOS.md`. **«Entrar» no lleva a ningún lado** (no hay cuentas).

## Lo que viene: el login y las pantallas de la app

Las pantallas nuevas van en el mundo de **la app** («Cajón de madera»), no en el de la portada,
aunque se llegue a ellas desde una de sus puertas. Antes de diseñar una, seguir los pasos de
`.agents/rules/ui-styling.md` (o pedírsela al agente `disenador`).

**El login (propuesta, nada decidido todavía).** Hoy no hay cuentas: «Entrar» de la portada no hace
nada. Lo que ya está decidido y no cambia:
- **La casera no inicia sesión.** La app le pide el número de puesto una sola vez
  (`ElegirPuesto` en `Casera.tsx`, PRD §4: «sin registrarse»).
- **Quien recibe** hoy entra a sus lotes con un enlace (`#/convenio?id=`). Si se suma un login, es
  para este lado, y la pantalla de entrar es la puerta de una herramienta: tarjeta en `hoja`
  sobre `papel`, un solo botón nogal y, como mucho, un dibujo al margen.

**Las pantallas que ya existen** (`src/pantallas/`), todas en el mundo de la app:

| Pantalla | Ruta | Para quién |
|---|---|---|
| `Casera` | `#/` | La casera: elegir puesto, la foto, el análisis y a quién le sirve |
| `MisLotes` | `#/lotes` | La casera: sus lotes de hoy y la entrega |
| `Convenio` | `#/convenio` | Quien recibe: lotes ofrecidos, aceptar o rechazar, lista de recojo |
| `Escenario` | `#/escenario` | La pantalla grande del pitch (también a 1280 px) |
| `Economia` | `#/economia` | La calculadora de viabilidad |
| `Laboratorio`, `Prueba` | `#/lab`, `#/prueba` | El equipo: entrenar y probar la red |

## Components

En `src/componentes/`:

- **`Hoja`**: una hoja que sube desde abajo, al alcance del pulgar.
- **`BotonVoz`**: el micrófono flotante. Muestra lo que entendió.
- **`FotoMarcada`**: la foto con un aro por fruta. El color dice el estado, el aro doble es
  moho, la línea cortada es «revisar» y la cruz es daño.
- **`Recomendacion`**: a quién le sirve el lote, con su porqué, la cascada y lo que las reglas
  de seguridad no dejan.
- **`TarjetaLote`** y **`EtiquetaEstado`**: un lote y su estado.
- **`ResumenConvenio`** (`#/resumen`): la semana de un convenio, con kilos recibidos, barras por día y
  por producto, los puestos que más le dan, la hora de las ofertas y los lotes que se le pasaron. Todo
  sale de los lotes y sus respuestas; con datos de demostración, lo dice.
- **`AMano`**: `DibujoAbierto`, `Subrayado`, `NotaAMano` y `Separador`.
- **`mascota/`**: `Mascota` (quieta), `MascotaViva` y `motor.ts`.

Clases en `src/estilos.css`: `.boton`, `.boton-claro`, `.tarjeta` y `.ceja`.

## Motion

- Las transiciones son cortas (150 a 250 ms): la app es una herramienta, no una vitrina.
- Los trazos a mano se dibujan una vez, al entrar a la vista.
- La mascota viva no carga con «Reducir movimiento» ni con ahorro de datos: queda la quieta.
- Fuera de la vista, la mascota pausa su dibujo.

## Do's and Don'ts

### Do:

- **Do** dejar el color para el análisis y los estados.
- **Do** poner un solo botón nogal por pantalla.
- **Do** usar la mascota o un dibujo para que una pantalla vacía no se sienta rota, junto con
  el texto que dice qué hacer.
- **Do** mirar cada pantalla a 375 px (y el escenario también a 1280).

### Don't:

- **Don't** usar Soyi, la paleta «Cosecha» ni el amarillo de Margen. El kraft, `casera` y `recibe`,
  solo en la portada.
- **Don't** pintar un bloque con un color de etapa ni con `pino`.
- **Don't** poner la mascota y un dibujo en la misma pantalla.
- **Don't** poner la mascota junto a los aros del análisis, en una tarjeta de lote ni en un
  formulario.
- **Don't** usar Kalam fuera de una nota a mano.
- **Don't** inventar cifras, convenios ni testimonios: lo de ejemplo se marca.
