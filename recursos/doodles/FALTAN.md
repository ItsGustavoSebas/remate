# Dibujos que faltan

Los 33 dibujos de esta carpeta son de [Open Doodles](https://www.opendoodles.com), de Pablo Stanley, con licencia CC0. Sirven, pero son de oficina y de vida diaria: ninguno muestra el mercado, la fruta ni a quien la recibe. Para verlos todos juntos, abre `catalogo.html` con `npm run dev` en `http://localhost:5173/recursos/doodles/catalogo.html`.

Para la portada se pidieron seis propios, y ya están todos (el séptimo, el logo, se descartó):

| # | Archivo | Va en | Reemplaza a | Mira hacia |
|---|---|---|---|---|
| 1 | `casera-puesto.svg` ✓ lista | Entrada, a la izquierda | `unboxing` | la derecha (el centro de la página) |
| 2 | `recibe-cajas.svg` ✓ lista | Entrada, a la derecha | `plant` | la izquierda (salió hacia la derecha: se espeja en la página) |
| 3 | `foto-caja.svg` ✓ lista | Cómo funciona, «Una foto de la caja» | la foto real del puesto | la derecha |
| 4 | `animales-fruta.svg` ✓ lista | A dónde va, al pie de la escalera | `petting` | la izquierda |
| 5 | `decide-destino.svg` ✓ lista | Cómo funciona, «Te decimos a quién le sirve» | íconos | (sin persona) |
| 6 | `conversan.svg` ✓ lista | Preguntas, debajo del titular | la foto real de las verduras | uno frente al otro |
| 7 | `logo-remate.svg` (descartado) | El logo | — | — |
| 8 | `casera-descansa.svg` (falta) | La app: «Mis lotes» vacío | `foto-caja` (repetido con la cámara sin permiso) | la derecha |

*El logo (5-dic):* el cajón con fruta no convenció en la cápsula, y tampoco el nombre con un trazo a mano que temblaba debajo ni el garabato hecho «R». Quedó el garabato de la plantilla Margen con el nombre en texto (`Logo` en `src/portada/Cabecera.tsx`). `logo-remate.*` queda guardado por si se retoma.

Para una pantalla de la app que necesite un dibujo nuevo, se sigue el mismo camino: un prompt con las referencias de abajo, la imagen en esta carpeta y `node recursos/doodles/vectorizar.mjs`, que la deja en dos capas (trazo y acento).

En «Cómo funciona», el ritmo es fijo: **arriba de la línea, ilustraciones** (paradas 1 y 3); **abajo, íconos** (paradas 2 y 4).

## Hecho: la portada ya no tiene fotos reales

Las dos fotos del Abasto (Wikimedia Commons) se cambiaron por `foto-caja` y `conversan`. Con ellas
se fueron `FotoPegada`, el filtro `madera` y su crédito. Si alguna vez vuelve una foto, que sea
propia del equipo.

En `conversan` el acento va partido en dos: el delantal toma `--casera` y el chaleco `--recibe`
(`vectorizar.mjs` con un cuarto argumento, el corte: la fracción del ancho donde se separan).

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

CRATES, TABLES AND FRUIT, if any: simple, in the same slight three-quarter perspective as the
figure (never a flat front view next to a figure in three-quarter view), drawn with the same thick,
wobbly lines, never ruler-straight. A crate is a plain outline with 3 horizontal slats and a small
gap between them, its open top slightly visible. No wood grain, knots, nails, dots or extra details.
Tangerines are plain round outlines, no dots or texture, a few small leaves at most.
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

**3. La foto de la caja** (la misma casera de la entrada, para que la historia siga; referencias: `casera-puesto`, `recibe-cajas` y `unboxing` o `Doggie`):

```
[base] It must look like part of the same set as the attached market vendor and crate-carrier
illustrations: same line weight, same head size, same hands and feet, same simple crates.
The woman is THE SAME CHARACTER as in the attached vendor illustration.

Scene: the same Bolivian market vendor woman (long thick black braids, small black bowler hat,
solid-black pollera skirt, black shoes, apron with the crooked hot-pink checkered pattern)
standing upright and relaxed, weight on one hip, next to a simple, low wooden market table at her
waist height (just a flat top and four plain legs) with ONE small crate of tangerines on top of it,
on her right side. She holds a smartphone horizontally with both big hands at chest height,
pointing it down at the fruit to take a photo from above, and looks at the phone with a gentle,
focused smile. The phone is a plain rounded rectangle with a blank screen: no buttons, no circles,
no icons. Two or three small spark lines between the phone and the crate.
Body in three-quarter view, facing right.
```
*Pide:* la casera de pie, junto a una mesa baja de puesto con un solo cajón encima, fotografiándolo desde arriba con un teléfono liso. Que no parezca una selfie.

*Tercer intento (5-dic):* la pose y el teléfono quedaron bien, pero la mesa y el cajón salieron de frente y con regla, mientras ella está en tres cuartos (culpa de la regla «front view» de la base, que ya se corrigió). Se arregla editando la imagen con:

```
Keep this exact illustration: same woman, pose, phone, hands, face, braids, hat, apron, skirt,
shoes, line style and pink fill. Change only the table and the crate so they match the
three-quarter view of the woman:
- draw the table in a slight three-quarter perspective, seen a little from above: the top as a
  thin slanted shape where you can see its surface, and the four legs slightly angled, with one
  back leg partly visible;
- the crate on the table in the same perspective, with its open top visible and the tangerines
  sitting inside it;
- both drawn with the same thick, wobbly, imperfect brush lines as the woman: no ruler-straight
  lines, no wood grain, no nails, no extra details.
Black and one pink only, pure white background.
```

*Historia (5-dic):* en cuclillas, la pollera quedaba como un bulto. De pie con dos cajones apilados, los cajones se volvieron una columna alta y el teléfono salió con pantalla, botones y circulitos. Por eso: mesa baja, un solo cajón y teléfono liso. Si la pose ya está bien, editar la imagen con:

```
Keep this exact illustration: same woman, pose, hands, face, braids, hat, apron, skirt, shoes,
line style and pink fill. Change only two things:
1. Replace the tall stack of crates with a simple, low wooden market table at her waist height
   (just a flat top and four plain legs, drawn with a few loose lines), with ONE small crate of
   tangerines on top of it. Flat, simple, no wood grain, no extra details.
2. Make the phone a plain rounded rectangle with a blank screen: no buttons, no circles, no icons.
   Keep the two or three small spark lines between the phone and the fruit.
Same thick wobbly black brush lines, black and one pink only, pure white background.
```

**5. Te decimos a quién le sirve** (sin personas: el cajón y los tres destinos; referencias: `animales-fruta`, `foto-caja` y `Doggie`). Este es completo, no lleva la base de personas:

```
Hand-drawn illustration that must look exactly like Open Doodles by Pablo Stanley (opendoodles.com).
Match the attached reference images' style precisely: same line weight, same simple crate and the
same pig as in the attached illustrations.

LINE: drawn with a thick, loose ink brush or fat marker. Heavy, bold outlines with natural variation
in thickness, slightly wobbly and imperfect, small gaps or overshoots at joints. Nothing looks traced,
vector-perfect or thin.

COLOR: only black ink plus ONE flat accent color (#ff5678), used sparingly: the pig's spots and the
steam of the pot. Printed slightly off-register, like a screen print. Everything else white and
unfilled. No shading, gradients, texture, text, frame or background.

AVOID: clean vector line art, thin uniform strokes, realistic drawing, children's-book cuteness,
any text or letters, extra details.

Scene, no people: on the left, ONE simple wooden crate full of tangerines (plain round outlines,
a few small leaves), in a slight three-quarter view. From the crate, three loose hand-drawn arrows
fan out to the right, each ending at one small destination, spaced apart:
- top: a big round cooking pot (a community soup pot) with a little steam rising;
- middle: a small friendly pig, like the attached one, facing left toward the crate;
- bottom: a small mound of compost soil with a tiny green sprout on top.
All three destinations about the same size, smaller than the crate. Landscape 4:3, the whole group
centered, about 75% of the height, nothing cut off by the edges.
```
*Pide:* un cajón de mandarinas con tres flechas a mano hacia una olla común, un chanchito y un montoncito de compost con un brote. Sin texto. *Primer intento (5-dic):* la casera con el teléfono que habla y un letrero de tres flechas; salió con tres manos y el letrero no decía nada. Se cambió por los tres destinos, sin persona.

**6. Conversan** (la casera y quien recibe, los mismos de la entrada; referencias: `casera-puesto`, `recibe-cajas` y `unboxing` o `Doggie`). Este es completo:

```
Hand-drawn illustration that must look exactly like Open Doodles by Pablo Stanley (opendoodles.com).
Match the attached reference images' style precisely. The two people are THE SAME CHARACTERS as in
the two attached illustrations: the market vendor woman and the young man with the cap and the
striped vest. Same line weight, same head size, same hands and feet.

LINE: drawn with a thick, loose ink brush or fat marker. Heavy, bold outlines with natural variation
in thickness (thicker on curves), slightly wobbly and imperfect. Lines overshoot or leave small gaps
at joints. Nothing looks traced, vector-perfect or thin.

ANATOMY: loose and gestural, not realistic. Long noodle-like arms and legs, oversized hands and feet,
simple mitten-like hands, relaxed S-curves in the bodies. Simple small heads, minimal faces: two dot
eyes, a tiny nose line, a short smile. Each person has exactly two arms and two hands.

COLOR: only black ink plus ONE flat accent color (#ff5678), on her apron (crooked checks) and his
vest (wobbly stripes) only. Printed slightly off-register, like a screen print. Everything else
white and unfilled. No shading, gradients, texture, text, frame or background, only 2–3 tiny grass
strokes.

OBJECTS: simple, in the same slight three-quarter perspective as the people, drawn with the same
thick wobbly lines, never ruler-straight. No wood grain, nails, dots or extra details.

AVOID: clean vector line art, thin uniform strokes, realistic proportions, children's-book cuteness,
digital perfection, speech bubbles, any text or letters.

Scene: the vendor woman (left, facing right) and the young man (right, facing left) standing and
chatting in a friendly way, one simple wooden crate of tangerines on the ground between them.
She gestures with one open hand as if explaining something; he listens with a smile, one hand
resting on the crate or on his hip. Landscape 4:3, both full body, centered, about 80% of the
height, nothing cut off by the edges.
```
*Pide:* la casera y quien recibe conversando junto a un cajón. Que sean los mismos dos, con dos manos cada uno y sin globos de diálogo. (Hecho: con este dibujo la portada quedó sin fotos reales y se fueron `FotoPegada`, el filtro `madera`, `abasto-01.webp` y el crédito de Wikimedia del pie.)

**7. El logo: un cajón con tres frutas** (referencias: `decide-destino` o `foto-caja`, para el cajón y el trazo, y `Doggie`). Cuadrado, solo tinta y con muy pocas líneas: tiene que leerse a 28 px. Pedir unas 6 variantes y elegir achicándolas a 32 px. Es completo:

```
Hand-drawn logo symbol in the exact style of Open Doodles by Pablo Stanley (opendoodles.com).
Match the line style of the attached reference illustrations: the same wooden crate and the same
thick, loose ink brush lines, slightly wobbly and imperfect, with rounded ends.

This is a LOGO, not an illustration: it must stay readable at 28 pixels. Very few lines, big simple
shapes, nothing small or thin.

Subject: ONE simple wooden produce crate in a slight three-quarter view, with three different market
products peeking out of the top: one banana curving over the top edge, one tangerine with a short
stem and a small leaf, and one tomato with its small star-shaped calyx. Each one is an imperfect,
slightly lumpy hand-drawn shape, never a perfect circle. The crate is just a plain outline with
2 horizontal slats and a small gap between them, drawn with the same wobbly lines. No wood grain,
nails, dots, texture or extra details.

COLOR: black ink only (#000000) on a pure white background. No other colors, no shading, no
gradients, no ground, no grass, no shadow, no frame, no background shape, no text or letters.

Composition: square 1:1, the symbol centered and filling about 70% of the canvas, with even white
space around it. Compact and balanced, slightly taller than wide.

AVOID: clean vector line art, thin uniform strokes, realistic drawing, children's-book cuteness,
any text, any detail that would disappear at small size.
```
*Primer intento (5-dic):* las frutas salieron como círculos perfectos y solo una con hojita. Para corregirlo sobre la imagen:

```
Keep this exact logo: same crate, same composition, same black ink on white. Change only the fruits
and the line quality:
- redraw each fruit as an imperfect, hand-drawn round shape, slightly lumpy and uneven, not a perfect
  circle, with the same thick, wobbly brush line as the attached reference illustrations (line
  thickness varies a little, small gaps or overshoots where lines meet);
- give EVERY fruit a short stem and one small leaf on top, each leaf at a slightly different angle;
- make the crate lines a little wobblier too, so the whole symbol looks drawn by hand, not traced.
Keep it simple and bold: it must stay readable at 28 pixels. No dots on the fruits, no texture,
no shading, no ground, no text. Black ink only, pure white background, square 1:1.
```

*Segundo ajuste (5-dic):* solo naranjas parecía una frutería de cítricos. Ahora son tres productos de la app con formas distintas (banana, mandarina y tomate; la papaya, a tamaño chico, es una mancha). Para editar la imagen que ya hay:

```
Keep this exact crate and composition, black ink on white. Replace the fruits with a mix of three
different market products peeking out of the top: one banana curving over the top edge of the crate,
one tangerine with a short stem and a small leaf, and one tomato with its small star-shaped calyx on
top. Each fruit is an imperfect, slightly lumpy hand-drawn shape, never a perfect circle, with the
same thick, wobbly brush line as the attached reference illustrations. Make the crate lines a little
wobblier too, so the whole symbol looks drawn by hand, not traced. Keep it simple and bold: it must
stay readable at 28 pixels. No dots, no texture, no shading, no ground, no text. Black ink only,
pure white background, square 1:1.
```

*Pide:* un cajón simple con una banana, una mandarina con hojita y un tomate asomando, imperfectos y solo en tinta. Que la banana se lea como banana a 32 px.

*Tercer ajuste (5-dic):* los huecos entre las tablas dejaban ver el interior vacío y blanco, como si el cajón estuviera hueco. Se rellenan de negro, como la sombra de adentro (más peso y más legible a tamaño chico):

```
Keep this exact logo: same crate, same banana, tomato and tangerine, same composition, black ink on
white. Change only the gaps between the crate slats: fill every gap between the horizontal slats with
solid black, on the front and on the side, as if it were the dark shadow inside the crate. The slats
stay white with their wobbly black outline. Keep everything else unchanged: simple and bold, readable
at 28 pixels, no texture, no shading, no ground, no text, pure white background, square 1:1.
```
*Cuarto ajuste (5-dic):* con los huecos en negro, el cajón pesaba demasiado y le robaba protagonismo a la fruta. Quedan dos caminos (generar los dos y compararlos a 32 px):

**7a. El mismo cajón, con los costados cerrados:**

```
Keep this exact logo: same banana, tomato and tangerine, same crate shape and composition, black ink
on white. Change only the crate sides: close the gaps between the slats, so the slats touch each other
and the sides are solid, separated only by a single wobbly line. No black fills anywhere on the crate,
no shadow inside. Simple and bold, readable at 28 pixels, no texture, no ground, no text, pure white
background, square 1:1.
```

**7b. Otra idea: una mandarina cuya hoja es una flecha** (la fruta que sigue su camino; se lee a 16 px):

```
Hand-drawn logo symbol in the exact style of Open Doodles by Pablo Stanley (opendoodles.com), with
the same thick, loose, slightly wobbly ink brush line as the attached reference illustrations.
This is a LOGO: it must stay readable at 16 pixels. One simple, bold idea, very few lines.

Subject: ONE round tangerine, an imperfect, slightly lumpy hand-drawn circle (never perfect), with a
short stem on top. From the stem grows ONE leaf that curves to the right and ends in a clear arrow
point, as if the leaf were an arrow showing the fruit where to go. No dots or texture on the fruit.

COLOR: black ink only (#000000) on a pure white background. No other colors, no shading, no ground,
no shadow, no frame, no background shape, no text or letters.
Composition: square 1:1, the symbol centered, filling about 70% of the canvas.
AVOID: clean vector line art, thin uniform strokes, realistic drawing, cuteness, a face on the fruit,
any extra detail.
```
Que se vea la fruta por los huecos se descartó: a tamaño de logo es una mancha.

*Quinto ajuste (5-dic):* la 7a (costados cerrados) funcionó, pero la fruta se veía demasiado sana, como de supermercado. El producto rescata la fruta madura que sobra y todavía sirve: imperfecta, no podrida.

```
Keep this exact logo: same crate with closed sides, same composition, same wobbly black ink lines on
white. Make the fruits look ripe and imperfect, the kind of fruit that is left over at the end of the
market day but still good: give the banana three or four small solid black ripe spots, give the
tomato a soft small dent on one side of its outline, and let the tangerine's leaf droop a little.
Not rotten, no mold, no flies, no sad faces. Keep it simple and bold, readable at 28 pixels, no
texture, no shading, no ground, no text, pure white background, square 1:1.
```
Si a 32 px las pecas de la banana se vuelven una mancha, dos o tres pecas, no más. Reemplaza al garabato de Margen (la portada) y a `public/icono.svg` (la app), que además usaba dos colores de las etapas de la fruta.

**4. Los animales** (referencias: `Doggie` de Open Doodles, para cómo se dibujan los animales, y la casera o quien recibe, para el trazo). Este es completo, no lleva la base de personas:

```
Hand-drawn illustration that must look exactly like Open Doodles by Pablo Stanley (opendoodles.com).
Match the attached reference images' style precisely: draw the animals like the dog in the attached
Open Doodles "Doggie" illustration, with the same line weight as the attached market illustrations.

LINE: drawn with a thick, loose ink brush or fat marker. Heavy, bold outlines with natural variation
in thickness (thicker on curves), slightly wobbly and imperfect. Lines overshoot or leave small gaps
at joints. Nothing looks traced, vector-perfect or thin.

STYLE: loose, simple and friendly, not realistic and not cartoonish: no big shiny eyes, no smiles
with teeth. Small dot eyes. Big areas of solid black where it balances the drawing.

COLOR: only black ink plus ONE flat accent color (#ff5678). The color is printed slightly
off-register, shifting a little outside the outlines in places, like a screen print.

Everything else is white and unfilled. No shading, gradients, texture, text, frame or background,
only 2–3 tiny grass strokes. Landscape 4:3, the group centered, about 75% of the height.

AVOID: clean vector line art, thin uniform strokes, realistic animals, children's-book cuteness,
digital perfection.

FRUIT: in the same slight three-quarter perspective as the animals, drawn with the same wobbly
lines. Tangerines and peels are plain round or curved outlines, no dots or texture.

Scene: a pig and two chickens eating together from a small pile of tangerine peels and pieces of
fruit on the ground. The pig is the main figure, seen from the side in a slight three-quarter view,
facing left, its snout in the pile, with a curly tail and a few irregular hot-pink spots on its back.
The two chickens are smaller: one pecks at the pile, the other stands with its head up, looking at
the pile. All three are on the same ground line, close together, as one compact group.
```
*Pide:* un chancho con manchas y dos gallinas comiendo de un montón de cáscaras, mirando hacia la izquierda. Pocos elementos: sin corral ni comedero.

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

## Para la app de la casera (6-dic)

Sin mascota, las pantallas de la app que necesitan compañía llevan un dibujo propio. Hoy se reusan:
`casera-puesto` (el puesto, la primera vez), `foto-caja` (la cámara sin permiso y «Mis lotes» vacío) y
`recibe-cajas` («Avisamos a…»). Falta uno para que «Mis lotes» vacío no repita el de la cámara.

**8. La casera descansa** (referencias: `casera-puesto`, `foto-caja` y `unboxing` o `Doggie`). Va en «Mis
lotes» cuando todavía no mandó nada: tranquila, sin pendientes.

```
[base] It must look like part of the same set as the attached market vendor illustrations: same line
weight, same head size, same hands and feet, same simple crates.
The woman is THE SAME CHARACTER as in the attached vendor illustration.

Scene: the same Bolivian market vendor woman (long thick black braids, small black bowler hat,
solid-black pollera skirt, black shoes, apron with the crooked hot-pink checkered pattern) sitting
relaxed on an upside-down wooden crate, legs crossed at the ankles, holding a small cup with both
big hands, a thin wisp of steam rising from it. Next to her, on her right, two empty wooden crates
stacked loosely. She looks calm, eyes half closed, with a soft smile. Body in three-quarter view,
facing right.
```
*Pide:* la misma casera sentada en un cajón dado vuelta, con una taza, junto a dos cajones vacíos. Cuando
esté: vectorizar a `public/doodles/casera-descansa.svg`, sumarlo a `DIBUJOS` y ponerlo en el vacío de
`MisLotes.tsx`.
