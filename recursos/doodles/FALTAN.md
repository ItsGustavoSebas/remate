# Dibujos que faltan

Los 33 dibujos de esta carpeta son de [Open Doodles](https://www.opendoodles.com), de Pablo Stanley, con licencia CC0. Sirven, pero son de oficina y de vida diaria: ninguno muestra el mercado, la fruta ni a quien la recibe. Para verlos todos juntos, abre `catalogo.html` con `npm run dev` en `http://localhost:5173/recursos/doodles/catalogo.html`.

Faltan cuatro, en este orden de prioridad:

| # | Archivo | Va en | Reemplaza a | Mira hacia |
|---|---|---|---|---|
| 1 | `casera-puesto.svg` ✓ lista | Entrada, a la izquierda | `unboxing` | la derecha (el centro de la página) |
| 2 | `recibe-cajas.svg` | Entrada, a la derecha | `plant` | la izquierda (el centro de la página) |
| 3 | `foto-caja.svg` | Cómo funciona, «Vemos cada fruta» | `reading` | la derecha |
| 4 | `animales-fruta.svg` | A dónde va, al pie de la escalera | `petting` | la izquierda |

---

## Lo que tienen en común (para que combinen con los 33)

### Cómo están hechos los originales

Lo revisamos en los SVG de esta carpeta. Cada dibujo tiene **dos capas nada más**:

1. **El trazo**: todas las líneas negras, que son **formas rellenas**, no líneas con grosor. Así sale al vectorizar.
2. **El acento**: una o dos manchas de color plano, casi siempre en la ropa.

**No hay relleno blanco.** La cara, la piel, las cajas y la fruta quedan **transparentes**: muestran el color de fondo de la página. Por eso, en la imagen generada, todo lo que sea blanco tiene que poder borrarse sin romper el dibujo.

### El estilo

- **Trazo negro** a mano alzada, grueso y un poco irregular, como un marcador. En un lienzo de 1024 px de ancho, unos **8 a 12 px**. El mismo grosor en todo el dibujo, con puntas redondeadas.
- **Pelo y algunas prendas en negro macizo** (por ejemplo, un pantalón o un gorro). El negro sólido equilibra el dibujo.
- **Caras mínimas**: dos puntos o dos rayitas de ojos, una línea de nariz y una sonrisa corta. Sin cejas marcadas ni mejillas.
- **Patrones simples** sobre el acento o sobre lo transparente: puntos, rayas, cuadritos o triángulos, dibujados con el mismo trazo negro.
- **Marcas de movimiento** (rayitas, curvas o chispas) solo si la pose lo pide, y pocas.
- **Sin sombras, sin degradados, sin texto, sin marco y sin piso dibujado.** Como mucho, dos o tres rayitas de pasto o de suelo bajo los pies.
- **Cuerpo de proporciones normales:** ni cabezones ni caricatura. Personas de aspecto boliviano, sin estereotipos exagerados.

### Los colores al entregar

- **Trazo:** negro puro `#000000`.
- **Acento:** un solo color de relleno, rosa fuerte `#ff5678`, igual que los originales. En la página cambia solo: mandarina para la casera y verde para quien recibe.
- **Fondo:** blanco, para poder borrarlo, o transparente.

### El formato

- **Horizontal 4:3.** Al generar, 2048 × 1536 px. El SVG final, con `viewBox="0 0 1024 768"`.
- **El personaje ocupa entre el 75 y el 85 % del alto**, centrado, con aire a los lados. Nada cortado por el borde.
- **Mirando hacia el lado de la tabla de arriba.** Si sale al revés, se espeja; no hace falta generarlo de nuevo.

---

## 1. La casera en su puesto (`casera-puesto.svg`)

**Qué cuenta:** de este lado está quien vende y tiene fruta de sobra. Es la primera persona que se ve al entrar a la página.

**La escena:**
- Una casera de pie, de cuerpo entero o casi entero, **detrás o al costado de dos o tres cajones de madera apilados** con mandarinas.
- Con una mano **ofrece una mandarina hacia la derecha**, como quien dice «esta la puedes llevar». La otra mano se apoya en el cajón de arriba.
- **Mira hacia la derecha**, con media sonrisa.
- **Ropa:** **delantal** encima de la blusa, que es la prenda típica del puesto. **Trenzas largas** en negro macizo, y puede llevar un **sombrero** chico o un pañuelo en la cabeza.

**Dónde va el acento:** **el delantal**, con un patrón de cuadritos (en el Abasto los delantales son a cuadros). Nada más lleva color.

**Detalles:**
- Los cajones con sus tablas horizontales y una rendija entre tabla y tabla, sin relleno.
- Las mandarinas, círculos sin relleno, algunas con una hojita.
- Una bolsa de red o una balanza chica al costado, solo si entra sin recargar.

**Evitar:** muchas frutas distintas, letreros con precios o texto, y una multitud de fondo.

## 2. Quien recibe (`recibe-cajas.svg`)

**Qué cuenta:** del otro lado está quien se lleva la fruta para aprovecharla (comedor, criadero o compost). Se ve en movimiento, pasando a recoger.

**La escena:**
- Una persona **caminando hacia la izquierda**, a paso tranquilo, **con dos cajones apilados en los brazos**. La barbilla asoma por encima del cajón de arriba.
- La otra opción es **empujar una carretilla** de mercado con cajones arriba. Es mejor si la persona se ve de cuerpo entero.
- Dos o tres rayitas de movimiento detrás de los talones.
- **Ropa:** gorra, **chaleco o polera**, pantalón y zapatillas.

**Dónde va el acento:** **el chaleco o la polera**, con rayas horizontales.

**Detalles:**
- Los cajones, iguales a los de la casera: así se lee que es la misma caja que cambia de manos.
- En el cajón de arriba, que asomen tres o cuatro mandarinas.

**Evitar:** una camioneta o un camión grande (tapa a la persona), logos de empresa y uniformes que parezcan de una marca real.

## 3. La foto de la caja (`foto-caja.svg`)

**Qué cuenta:** con una foto del teléfono, la app revisa cada fruta de la caja.

**La escena:**
- Una persona **en cuclillas o con una rodilla en el suelo**, al lado de **un cajón con fruta**.
- Sostiene el **teléfono con las dos manos, en horizontal, sobre el cajón**, apuntando hacia abajo, como quien saca una foto desde arriba.
- **Mira la pantalla del teléfono**. El cuerpo, de perfil o de tres cuartos, **hacia la derecha**.
- Entre el teléfono y el cajón, **dos o tres chispas o rayitas**, la señal de que está sacando la foto.
- **Opcional, y le da sentido:** en la pantalla del teléfono, unos **circulitos sobre las frutas**, como los aros que marca la app.

**Dónde va el acento:** **la polera o la blusa**, con un patrón de puntos.

**Evitar:** una selfie (el teléfono apunta a la caja, no a la cara), el teléfono vertical frente a la cara y el flash grande.

## 4. Los animales que comen fruta (`animales-fruta.svg`)

**Qué cuenta:** lo que ya no sirve para personas va a animales, y lo último va al compost. Va al pie de la escalera de destinos.

**La escena (la que recomendamos):**
- **Un chancho y dos gallinas** comiendo **de un montoncito de fruta y cáscaras** en el suelo.
- El chancho, de costado y **mirando hacia la izquierda**, con el hocico en el montón y la cola enroscada. Las gallinas, más chicas: una picoteando y la otra con la cabeza levantada.
- Dos o tres rayitas de pasto en el suelo.

**Dónde va el acento:** **manchas en el lomo del chancho**, como las del perro de `Doggie`. A lo sumo, la cresta de una gallina.

**La otra escena, si los animales no salen bien:**
- Una persona con **una pala**, dando vuelta **una pila de compost** con cáscaras, y **dos o tres lombrices** asomando.
- El acento va en la camisa.

**Evitar:** animales con cara de dibujo animado (ojos enormes, sonrisas), carne o restos de comida y basura con plástico.

---

## Si se piden a una IA de imágenes

Los prompts van en inglés, porque la mayoría de las herramientas responden mejor así. Debajo de cada uno, en una línea, qué pide. Conviene generar **4 variantes de cada uno** y elegir la que tenga el trazo más parejo.

**Adjunta siempre referencias**, en PNG o en captura: un original para el estilo (`unboxing` o `Doggie`) y, desde ahora, **la casera** (`casera-puesto`), para que los cuatro queden de la misma familia: mismo trazo, mismo tamaño de cabeza, mismas manos y pies.

**La base, igual para los cuatro** (va al principio de cada prompt). Es la que se eligió el 5-dic, con la que salió la casera:

```
Hand-drawn illustration that must look exactly like Open Doodles by Pablo Stanley (opendoodles.com).
Match the attached reference images' style precisely.

LINE: drawn with a thick, loose ink brush or fat marker. Heavy, bold outlines with natural variation
in thickness (thicker on curves), slightly wobbly and imperfect. Lines overshoot or leave small gaps
at joints. Nothing looks traced, vector-perfect or thin.

ANATOMY: loose and gestural, not realistic. Long noodle-like arms and legs, oversized hands and feet,
simple mitten-like hands, a relaxed S-curve in the body, a playful pose with the weight on one hip.
Simple small head, minimal face: two dot eyes, a tiny nose line, a short smile.

SHAPES: big areas of solid black (hair, hat, skirt or shoes) to balance the drawing. Patterns are
drawn by hand and irregular: crooked checks, uneven dots, wobbly stripes. Never a ruled grid.

COLOR: only black ink plus ONE flat accent color (#ff5678) on one garment. The color is printed
slightly off-register, shifting a little outside the outlines in places, like a screen print.

Everything else is white and unfilled. No shading, gradients, texture, text, frame or background,
only 2–3 tiny grass strokes. Landscape 4:3, figure centered, about 80% of the height.

AVOID: clean vector line art, thin uniform strokes, realistic proportions, children's-book cuteness,
digital perfection.

CRATES AND FRUIT, if any: wooden crates are flat and simple, front view: a plain outline with
3 horizontal slats and a small gap between them. No wood grain, knots, nails, dots, double edges
or side panels in perspective. Tangerines are plain round outlines, no dots or texture, a few small
leaves at most.
```

**Si la herramienta deja editar sobre una imagen ya generada**, para corregir el estilo sin perder la escena:

```
Redraw this same scene and composition in the style of the attached Open Doodles references:
much thicker, wobbly brush outlines with varying width, looser and more exaggerated anatomy
(long noodle arms, big hands and feet, S-curved body), hand-drawn crooked patterns,
large solid-black areas, and the pink fill slightly off-register. Keep it black and one pink only.
```

**1. La casera** (ya generada: este es el prompt elegido):

```
[base] Scene: a Bolivian market vendor woman, long thick black braids, a small black bowler hat,
a wide solid-black pollera skirt and black shoes. Over her blouse, an apron with a hand-drawn,
crooked hot-pink checkered pattern. She leans casually with one hip against two stacked wooden
crates of tangerines (loose round outlines, a few small leaves), one big mitten-like hand resting
on the top crate. Her other arm is long and loose, stretched toward the right, offering a single
tangerine. She faces right with a gentle smile.
```
*Lista (5-dic):* está en la entrada (`public/doodles/casera-puesto.svg`). Los cajones salieron primero con demasiado detalle (vetas, clavos, doble borde, puntitos en las mandarinas) y se simplificaron editando la imagen. La regla «CRATES AND FRUIT» de la base viene de ahí.

*Historia (5-dic):* el primer prompt («uniform line weight») dio un trazo fino y una anatomía demasiado correcta. Este salió con el estilo bueno. Se probó achicar la pollera y los zapatos con referencias de `plant` y `strolling`, y después con proporciones medidas en cabezas, pero las dos veces salió peor (piernas largas y realistas). Se quedó este.

**2. Quien recibe:**

```
[base] Scene: a person walking calmly toward the left, carrying two stacked wooden produce crates
in their arms, a few tangerines peeking out of the top crate. Wearing a cap, a hot-pink vest with
horizontal stripes, pants and sneakers. Two or three small motion lines behind the heels.
Full body visible, facing left.
```
*Pide:* alguien caminando hacia la izquierda con dos cajones en los brazos, con gorra y chaleco a rayas.

**3. La foto de la caja:**

```
[base] Scene: a person crouching next to a wooden crate of tangerines, holding a smartphone
horizontally with both hands above the crate, taking a photo from above. They look at the phone
screen; on the screen, a few small circles over the fruit. Two or three small spark lines between
the phone and the crate. Wearing a hot-pink t-shirt with black polka dots. Body in three-quarter
view, facing right.
```
*Pide:* alguien en cuclillas fotografiando desde arriba un cajón de mandarinas, con circulitos en la pantalla.

**4. Los animales:**

```
[base] Scene: a pig and two chickens eating from a small pile of fruit peels and pieces of fruit
on the ground. The pig is seen from the side, facing left, snout in the pile, curly tail, with
hot-pink spots on its back. One chicken pecks at the pile, the other looks up. Simple, friendly
animals with small dot eyes, not cartoonish.
```
*Pide:* un chancho con manchas y dos gallinas comiendo de un montón de cáscaras, mirando hacia la izquierda.

---

## De la imagen al SVG

1. **Vectorizar** la imagen a dos colores (negro y rosa), con [vectorizer.ai](https://vectorizer.ai), Illustrator («Calco de imagen», 3 colores) o Inkscape («Vectorizar mapa de bits», por colores).
2. **Borrar el blanco:** quitar el rectángulo de fondo y todo relleno blanco. Lo de adentro tiene que quedar transparente.
3. **Dejar solo dos colores:** el negro en `#000000` y el rosa en `#ff5678`. Si aparecen grises o rosas intermedios, pasarlos al más cercano.
4. **Tamaño:** `viewBox="0 0 1024 768"`, con el personaje centrado.
5. **Guardar** con el nombre de la tabla de arriba en esta carpeta (`recursos/doodles/`) y avisar.

**O dejarlo en PNG o JPG en esta carpeta**, que `vectorizar.mjs` (en esta carpeta; cómo se usa, al principio del archivo) lo vectoriza solo: recorta el margen blanco, lo deja en 4:3 y lo separa en dos capas (trazo y acento) sin cambiar el grosor del trazo.

Del resto nos encargamos en el código: pasar el negro a `currentColor` y el rosa a `var(--acento)`, revisar que no traiga scripts ni enlaces, copiarlo a `public/doodles/`, sumarlo a `DIBUJOS` y ponerlo en su escena.

**Licencia:** si en vez de generarlos se bajan de otro lado, solo los de uso libre (CC0, CC BY o MIT), y anotando la fuente en `public/doodles/LICENCIA.md`.
