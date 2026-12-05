# Análisis: qué cobra la casera en «¿A quién le sirve?» y cómo debería pagarse

Análisis del 5-dic-2026. **No es implementación.** Revisa los números que hoy muestra la recomendación, explica por qué no le sirven a la casera y propone un modelo de pago con cuentas por producto.

Se apoya en la calculadora económica (`src/economia.ts`, PRD §22.6) y en sus fuentes (`docs/investigacion/notas/economia.md`). Lo marcado **[SUPUESTO]** hay que confirmarlo en la visita al Abasto (PRD §19).

---

## 1. Qué muestra hoy la tarjeta y de dónde sale cada número

Para un lote, la tarjeta del convenio recomendado dice, por ejemplo:

> **Recomendado · Animales — Criadero de cerdos**
> te paga Bs 11 · acepta 60 % (sin respuestas todavía)

| Lo que se ve | De dónde sale | ¿Le sirve a la casera? |
|---|---|---|
| «sin pago» | El banco de alimentos, el comedor y el compost tienen un precio por kilo de Bs 0 (`src/destino/convenios.ts`) | Solo le dice que no gana nada. No le da ninguna razón para preferir ese destino frente a botar la fruta |
| «te paga Bs 11» | Kilos del lote × precio fijo del convenio: Bs 0,30/kg el criadero y Bs 0,20/kg la lechería, **los dos [SUPUESTO]** e iguales para cualquier fruta | Es el único número que le importa. Pero el precio es el mismo para banana y para tomate, y eso no tiene sentido (§3) |
| «acepta 60 %» | Lo que calcula el ordenador: la probabilidad de que ese convenio acepte un lote así. Sin respuestas arranca en 60 % (`PRIOR` en `src/destino/ordenador.ts`) | **No.** Es un dato interno para ordenar la cascada. Al lado de un precio se lee como un descuento («¿me paga el 60 %?») |
| «sin respuestas todavía» | Cuántas respuestas lleva ese convenio | No. Es información para el jurado o el laboratorio |
| Porcentajes de «Lo que dice el modelo» (personas 72 %, animales 20 %…) | El modelo de aptitud, cuando hay uno entrenado | No. A la casera le basta con la recomendación y su motivo |

**Conclusión:** la tarjeta mezcla dos públicos. Lo que necesita la casera (cuánto gana, quién se lo lleva y a qué hora) está mezclado con lo que explica la IA (probabilidades y respuestas), que le sirve al jurado y al Laboratorio.

---

## 2. El problema de fondo: hoy botar la fruta le cuesta cero

**Botar no tiene costo extra.** Cada puesto mayorista paga una tasa fija de aseo de unos **Bs 7 por día** (dato de 2019, **[SUPUESTO]** que siga vigente; ver `economia.md` §6). Bote 5 kg o 50 kg, paga lo mismo. Cualquier destino que le pida algo de esfuerzo (separar, esperar el recojo, sacar una foto) tiene que dejarle algo a cambio.

**Rebajar casi siempre gana.** Una caja de tomate se vendía entre **Bs 40 y 80** en el Abasto en junio de 2026, y el kilo osciló entre Bs 3 y 15 a lo largo del año ([El Día, 8-jun-2026](https://www.eldia.com.bo/2026-06-08/economia/mientras-escasea-en-otras-regiones-el-tomate-se-vende-a-bs-3-el-kilo-en-santa-cruz.html); [Red Uno, 26-oct-2026](https://www.reduno.com.bo/noticias/lunes-de-compras-estos-son-los-precios-de-las-verduras-en-el-antiguo-abasto-2026102685854); **[SOLO BUSCADOR]**). Lo que paga un criador por esa misma caja es Bs 4 a 6. La app no compite con la venta: **solo sirve para lo que ya no se vende**, al cierre o porque está pasado. Hay que decirlo así en el pitch y en la app.

**Donar sin incentivo casi no funciona.** En la Central de Abasto de Ciudad de México, solo unos **100 de unos 9.500 locales** donaban al banco de alimentos de la ciudad ([Milenio](https://www.milenio.com/negocios/central-abasto-diario-desperdician-561-toneladas-comida); **[SOLO BUSCADOR]**). La buena voluntad sola no mueve volumen.

**La jerarquía queda al revés.** Hoy donar paga Bs 0 y los animales pagan, así que a la casera le conviene mandar a animales lo que podría comer una persona. El PRD §22.4 ya lo anotaba. El modelo de pago tiene que corregirlo.

---

## 3. Cuánto vale de verdad cada destino

### 3.1 Animales: el precio tiene que depender del producto

Lo máximo que un criador pagaría es lo que la fruta le ahorra en maíz, menos su flete. El cálculo va por materia seca, porque la fruta es casi toda agua.

- Maíz a Bs 2,83/kg con 86,7 % de materia seca: **Bs 3,26 por kg de materia seca** (`economia.md` §3, **[SUPUESTO]** el precio del maíz).
- Flete del criador: Bs 450 por viaje de 3 t, o sea **Bs 0,15/kg** (**[SUPUESTO]**).

| Producto | Materia seca | Vale como reemplazo del maíz | Menos el flete | **Precio propuesto** (la mitad de lo que queda) | Hoy |
|---|---|---|---|---|---|
| Banana | 21,9 % | Bs 0,61–0,71/kg | Bs 0,46–0,56 | **Bs 0,25/kg** | Bs 0,30 (cerdos), Bs 0,20 (vacas) |
| Papa | ≈ 21 % **[SUPUESTO]** | ≈ Bs 0,68/kg | ≈ Bs 0,53 | **Bs 0,20/kg**: hay que cocinarla para cerdos (Feedipedia, AHDB) | Bs 0,30 |
| Mandarina | 15,8 % | Bs 0,52/kg | Bs 0,37 | **Bs 0,15/kg**: los cítricos van en poca cantidad | Bs 0,30 |
| Papaya | 8,2 % | Bs 0,20–0,27/kg | Bs 0,05–0,12 | **Bs 0: recojo gratis** | Bs 0,30 |
| Tomate | 7,3 % | Bs 0,24/kg | Bs 0,09 | **Bs 0: recojo gratis** (y nunca verde) | Bs 0,30 |
| Cebolla | — | No va a animales (anemia; Merck) | — | — | — |

Materia seca: Feedipedia, Verificada en `economia.md`. El valor por energía digestible es un poco menor que por materia seca.

**Qué dice la tabla:**
- **El precio fijo de Bs 0,30 está mal en los dos sentidos.** Por el tomate y la papaya el criador pagaría el doble de lo que valen, así que los rechazaría (y el ordenador aprendería «suele rechazar tomate», que es justo lo que pasa en la simulación). Por la banana, en cambio, se podría pagar algo más.
- **«La mitad de lo que queda»** es un punto de partida **[SUPUESTO]**. La otra mitad paga el riesgo del criador: la fruta no es pareja, hay que picarla o cocinarla, y engorda menos que el maíz. El precio real se cierra en el convenio.
- **El tomate y la papaya valen poco como alimento** porque son casi agua. Al criador le sirven solo si no paga nada, y aun así la calculadora sugiere mandarlos a compost (PRD §22.6).

### 3.2 Compost: de ahí no sale plata para la casera
- El compost a granel se vende a unos **Bs 105/m³**, unos Bs 0,19 por kg de compost (planta de Tiquipaya; `economia.md` §8). De 1 kg de fruta sale bastante menos de 1 kg de compost.
- Quien composta podría hasta cobrar por recibir. La planta municipal lo recibe gratis porque la paga la alcaldía.
- **Para la casera: Bs 0.** Lo que gana es no tener que cargarlo hasta el contenedor.

### 3.3 Personas: el que paga tiene que ser un tercero
- El banco de alimentos y el comedor no pagan, y está bien que no paguen.
- La exención de impuestos por donar no le sirve a la casera. En Bolivia la donación se descuenta del impuesto a las utilidades (IUE) hasta el 10 % de la utilidad, y la mayoría de las caseras están en el Régimen Tributario Simplificado, que no paga IUE ([RA 05-0041-99](https://www.impuestos.gob.bo/wp-content/uploads/2025/10/RA05-0041-99.pdf); **NO VERIFICADO** para el régimen simplificado, consultar al SIN).

### 3.4 La alcaldía: la única que tiene plata en juego en todos los destinos
- Recoger, llevar y enterrar una tonelada le cuesta **Bs 329**, unos **Bs 0,33 por kg** (Diagnóstico Nacional, datos de 2022, Verificada; hoy probablemente más).
- **Cada kilo que no va al relleno le ahorra lo mismo, vaya a personas, a animales o a compost.** Es la fuente natural del incentivo, y no depende del destino.

---

## 4. Modelo de pago propuesto

### 4.1 Tres reglas
1. **Lo apto para personas se ofrece primero a personas, sin elegir.** Si la app lo clasifica apto para personas, la casera no lo puede mandar primero a un criador, aunque el criador pague. Así funciona la jerarquía en los programas de rescate: el orden es obligatorio. Hoy la app deja elegir; con esta regla, el criador cobra solo lo que las personas no aceptaron o no podían recibir.
2. **Por cada kilo rescatado, la casera gana un bono que paga la alcaldía con lo que se ahorra, más alto si va a personas.** Se cobra como **descuento en la tasa de aseo del puesto**, no en efectivo: no hace falta manejar plata, y la constancia de entrega ya existe en la app.
3. **El criador paga según el producto (tabla 3.1).** El tomate y la papaya se recogen gratis, sin pago.

**De dónde sale la idea del descuento:** Italia lo hace desde 2016. La Ley 166/2016 («Ley Gadda») permite a los municipios bajar la tasa de basura (TARI) de quien dona excedentes de comida, en proporción a lo que dona y con su comprobante de entrega. Castellanza, por ejemplo, aplica tres tramos: **10, 14 y 16 %** de la parte variable de la tasa ([diritto.it](https://www.diritto.it/?p=33518); [Il Sole 24 Ore](https://ntplusfisco.ilsole24ore.com/art/AEYdBR0C); **[SOLO BUSCADOR]**).

### 4.2 Cuánto sería [SUPUESTO, para negociar con la alcaldía]

| Destino | Bono de la alcaldía | Paga el criador | **Total para la casera** |
|---|---|---|---|
| Personas | Bs 0,08/kg | — | **Bs 0,08/kg** + constancia |
| Animales | Bs 0,03/kg | Bs 0 a 0,25/kg según el producto | **Bs 0,03 a 0,28/kg** |
| Compost | Bs 0,03/kg | — | **Bs 0,03/kg** |
| Relleno (descarte) | Bs 0 | — | Bs 0 |

Con la regla 1, que una banana pague más en animales (Bs 0,28) que en personas (Bs 0,08) ya no tuerce la decisión: la banana apta va primero a personas. Lo que paga el criador es por lo que las personas no reciben.

**¿Le alcanza a la alcaldía?** Con los supuestos de la calculadora (3 t desviadas por día: 20 % a personas, 40 % a animales y 40 % a compost):
- **Bono total:** 600 kg × 0,08 + 2.400 kg × 0,03 = **Bs 120 por día**.
- **La alcaldía igual gana:** paga Bs 230/t al acopio y se ahorra Bs 329/t, o sea Bs 297 por día. Después del bono **sigue ahorrando unos Bs 177 por día**.
- **El acopio no cambia:** el bono no sale de su ingreso. Sigue con unos Bs 199 por día de margen.

**¿Le importa a la casera?** Un puesto que rescata 20 kg por día, mitad para personas y mitad banana para animales:
- 10 × 0,08 + 10 × 0,28 = **Bs 3,60 por día**, unos **Bs 94 por mes**.
- Es más o menos **la mitad de su tasa de aseo** (Bs 7 × 26 días = Bs 182 por mes).
- Botarlo le deja Bs 0. Es un incentivo que se nota, en el mismo orden que los tramos italianos.

### 4.3 Qué debería mostrar la tarjeta (para cuando se implemente)

| Hoy | Propuesta |
|---|---|
| «te paga Bs 11» | «**Te deja Bs 3,60** (Bs 2,80 del criador + Bs 0,80 de descuento en tu tasa)». Siempre el total del lote en bolivianos, nunca por kilo |
| «sin pago» | «**Bs 0,80 de descuento en tu tasa** + constancia». Donar nunca debería decir «sin pago» |
| «acepta 60 % (sin respuestas todavía)» | Se saca de la vista de la casera. En su lugar, cuándo se lo llevan: «**Recoge hoy de 17:00 a 18:30**» |
| Las razones del ordenador («suele rechazar tomate») | Solo cuando cambian la recomendación, en palabras: «El criadero no recibe tomate». Así no hace falta mostrar porcentajes |
| Porcentajes del modelo de aptitud | Solo en el Laboratorio y en la pantalla del escenario, para el jurado |
| — | Una línea de comparación: «**Si lo botas: Bs 0**» |

La probabilidad de aceptar sigue ordenando la cascada por dentro, pero la casera no la ve. La pantalla del escenario la muestra para el criterio B.

---

## 5. Qué hay que confirmar en la visita al Abasto
1. **Tasa de aseo:** cuánto se paga hoy por puesto y por día, y si es fija.
2. **Rebaja al cierre:** cuánto bajan el precio y a qué hora el producto ya no se vende.
3. **Criadores:** si ya hay quienes recogen fruta en el Abasto, cuánto pagan, por cuál fruta, y si cobran o pagan por llevársela.
4. **Alcaldía o Emacruz:** si aceptarían un descuento en la tasa a cambio de una constancia por kilo, y cuánto le cuesta hoy una tonelada (los datos son de 2022).
5. **Impuestos:** en qué régimen están las caseras mayoristas, y si alguna donación les sirve ante el SIN.
6. **Banco de alimentos y comedor:** si aceptarían la regla «personas primero» con el horario de recojo del cierre.

## 6. Resumen
- **El problema no son los números, son los incentivos.** Botar es gratis, donar no paga nada y los animales pagan un precio fijo que no sigue el valor de la fruta.
- **La plata está en el ahorro de la alcaldía**, Bs 0,33 por kilo, igual para cualquier destino. Una parte puede volver a la casera como descuento en su tasa, más alto si dona.
- **El criador paga según la materia seca.** Unos Bs 0,25/kg por banana, Bs 0,15–0,20 por mandarina y papa, y Bs 0 por tomate y papaya.
- **A la casera se le muestran bolivianos y horarios, no probabilidades.**
