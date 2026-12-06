> **Descartada el 6-dic-2026.** La mascota no va en ninguna pantalla del proyecto: se ilustra con dibujos
> propios del equipo (`DESIGN.md`, «Sin mascota»). Esta regla queda como referencia del motor.

# La mascota

Es una **mandarina** con su cabito y una hoja, dos ojos y sin boca. Se mueve con **el motor
de Soyi**, que viene de GranoScan: mismo motor, mismas expresiones y la cara en el mismo
lugar. Pero **no es Soyi**, porque Soyi no se usa en este proyecto (`CLAUDE.md`). El nombre
está por elegir: `NOMBRE_DE_LA_MASCOTA` en `src/lib/mascota.ts`. Mientras sea `null`, no se
muestra ningún nombre.

## Dónde vive

| Qué                                                         | Dónde                                    |
| ----------------------------------------------------------- | ---------------------------------------- |
| La geometría y los colores: **la fuente**                   | `src/lib/mascota.ts`                     |
| La quieta (SVG), variantes `papel` y `sticker`              | `src/componentes/mascota/Mascota.tsx`    |
| El motor: vestido, ojos, hoja, expresiones                  | `src/componentes/mascota/motor.ts`       |
| El componente: quieta primero, viva después                 | `src/componentes/mascota/MascotaViva.tsx`|
| El laboratorio con el motor de verdad                       | `docs/mascota/laboratorio.html`          |
| La licencia del motor                                       | `public/licencias/boopface.txt`          |

El laboratorio se abre con `npm run dev` y `http://localhost:5173/docs/mascota/laboratorio.html`.

## El motor

**BoopFace** (`boopface` 0.9.0, MIT, **fijada sin `^`**) pone el movimiento: seguir el
puntero, girar, aplastarse, la gelatina, acariciar y parpadear. Acá se le cambia la cabeza
por la silueta de la mandarina y se le dibujan encima los ojos y las expresiones. El motor
usa partes internas del paquete, así que **toda versión nueva se prueba en el laboratorio
antes de subirla**.

Donde la mascota aparezca en algo público (el escenario o el video), los créditos dicen:
«La mascota se mueve con BoopFace (MIT, © 2026 CX ART Lab)».

## Las expresiones

Son Quieto, Parpadeo, Mirando, Atento, Atento a la izquierda, Pensando, Feliz, Corazón,
Triste, Sorpresa, Guiño, Dormido, Mareado, Lupa y Boop. Se piden con `motor.pedir('feliz')`.
Con `pedir(clave, { sinFin: true })`, la mascota se queda en el bucle hasta que se pida otra.

Para cada momento de la app, mirar la tabla «La mascota» de `DESIGN.md`. Cuando se ponga en
una pantalla, se anota allá.

## Lo que no se negocia

- **Acompaña un estado, no decora.** Aparece solo si la pantalla tiene un estado que cambia y
  que se puede decir con una cara: esperar, revisar, salir bien, fallar o no tener nada todavía.
- **Una por pantalla**, y nunca junto con un dibujo (`DibujoAbierto`).
- **Nunca junto a los aros del análisis.** Revisa la caja antes del resultado y se va cuando
  llegan los aros.
- **No habla.** El texto lo dice la app en primera persona del plural, al lado. Su cara nunca
  es la única señal: lo que pide algo también va escrito y en `alerta`.
- **No va** en tarjetas de lote, formularios, tablas, la constancia de entrega ni el
  laboratorio. No se usa como ícono ni como viñeta.
- **`corazon`, solo en el cierre del pitch** (escenario). Nunca en la app de la casera.
- **En la portada no va** (decisión del equipo): ahí manda lo dibujado a mano, y cada escena ya
  tiene su dibujo.
- **El gesto que no viene de un estado lo pone la persona**: `boop` al tocarla y `mareado` si
  la sacude. Después vuelve sola a la cara de su estado.
- **Quieta primero, viva después.** Con «Reducir movimiento» o con ahorro de datos no se
  carga el motor y queda el SVG. Si el motor no carga, también.

## El accesorio: el cabito con la hoja

Es un objeto aparte del cuerpo, igual que el sombrero de Soyi. Va en dos capas: el borde de
papel detrás y la hoja delante. Cada cuadro se coloca sobre la coronilla con su propio
resorte (`moverAccesorio` en `motor.ts`): se atrasa, se inclina contra el movimiento, se
levanta cuando la mandarina frena y vuelve a asentarse. Por eso los puntitos de `pensando` y
las zetas de `dormido` salen por la izquierda, lejos de la hoja. `soltarAccesorio()` la hace
caer desde arriba, para una entrada.

## Los colores

- **Cáscara:** `cuerpo` `#f29a2e`, con la sombra en `#de7f1f`, los poros en `#e0832a` y los
  brillos en `#fde4b8`.
- **Hoja:** `verde` `#5e8f37`, con la nervadura en `verdeOscuro` `#3b6b26`. El cabito va en
  `#6b4a2b`.
- **Ojos y delineado:** la tinta de Cajón, `#2a1c12`.
- **Borde de papel:** la `hoja` de Cajón, `#fffcf6`.

Todos están en `COLORES_DE_LA_MASCOTA` y **no se usan fuera de la mascota**: el naranja no es
un color de la interfaz.

## Cómo se ve

- Ojos de tinta, alargados y sin boca: el motor solo anima los ojos.
- Cáscara lisa con una medialuna de sombra, pocos poros, tres brillos, el borde de papel y el
  cabito con su hoja. Nada más.
- **Tamaño mínimo:** 24 px quieta y 64 px viva (más chica, la hoja no se lee).
- No se rota (salvo el sticker, que viene torcido −7°), no se estira y no va sobre una foto
  sin un recuadro de papel.
- Si la misma variante se repite en una pantalla, cada una lleva su `clave`, porque los
  `clipPath` y los filtros se referencian por id.
- Para cambiar la forma, se cambia solo `src/lib/mascota.ts`. La silueta tiene que poder
  verse entera desde (100, 116), sin entradas profundas, y los ojos se quedan donde están.
