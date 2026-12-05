# LoteScan
Una frase: con una foto del lote de reciclables sobre una lona, la asociación de recolectoras sabe qué tiene, qué grado le corresponde y cuánto vale, y entrega con una boleta que el comprador no puede discutir «a ojo».

## 1. Problema
- **Quién lo sufre:** las recolectoras organizadas en asociaciones con centro de acopio. En Santa Cruz de la Sierra están la Red de Recolectores (263 socios), ARECICRUZ (346) y Bolivia Unida (156). En el país son unas 15.000 personas (dato de 2017), el 85 % mujeres, con un ingreso de unos Bs 1.790 al mes (Diagnóstico Nacional, 2025).
- **Qué pasa hoy:** venden casi siempre a intermediarios y juntan unos ocho bolsones de 150 kg antes de vender (El Deber). El precio se fija mirando el bolsón: si hay botellas de color o basura mezclada, se paga el lote entero como de menor calidad, y nadie tiene cómo demostrar cuánto había de cada cosa.
- **Prueba de que existe:**
  - El Diagnóstico Nacional (2.ª ed., dic-2025, datos 2022) dice que la industria exige «plásticos clasificados, separados por color», que el sistema de precios favorece al acopiador y que la industria nacional no consigue el 38 % del material que necesita, mientras el 58 % de lo recuperado se exporta. Se aprovecha el 26,9 % de los reciclables.
  - Precios de referencia de Green Way (20-sep-2026; aclara que no son oferta de compra): PET cristal Bs 2,00 por kg y PET color Bs 1,20 por kg. Un bolsón de 150 kg de cristal vale Bs 300; pagado como color, Bs 180. Son **Bs 120 de diferencia por bolsón** (cálculo propio).
  - Que el comprador castigue el lote «a ojo» por mezclado: **NO VERIFICADO**. No existe una tabla boliviana publicada de descuentos por impureza. Hay que confirmarlo con un acopiador.

## 2. Usuario y cliente
- **Quién lo usa:** quien recibe y arma los lotes en el centro de acopio de la asociación. Del otro lado, el comprador ve la boleta.
- **Quién paga:**
  - Lo más probable: el comprador industrial (la recicladora o la fábrica que usa el material), porque le falta el 38 % del material y lo necesita limpio y clasificado. Pagaría por recibir lotes con grado verificado y foto.
  - Otra opción: un programa de responsabilidad extendida o una ONG que ya trabaje con las asociaciones.
  - Las recolectoras no pueden pagar mucho: para ellas tiene que ser gratis o casi.
  - Todo esto es **supuesto**: nadie lo confirmó todavía.

## 3. Solución en 3 pasos
1. **Foto:** se extiende una muestra del lote sobre una lona de color y se toma una foto con el teléfono, sin internet.
2. **Conteo y grado:** el teléfono separa cada pieza, la clasifica (PET cristal, PET color, plástico duro, lata, cartón, contaminante o «no reconozco»), estima el peso con el peso unitario medido en balanza y calcula la fracción de PET y el grado.
3. **Precio y boleta:** con la tabla de precios del comprador, sale el precio del lote y lo que se ganaría separando las piezas que bajan el grado. Quien recibe confirma y se genera una boleta con foto y QR.

## 4. La demo ante el jurado
- **Recorrido en vivo:**
  1. Se vuelca sobre la lona un puñado real: unas 32 botellas de PET cristal, 3 de color, 1 de otro plástico, latas y una bolsa. El teléfono está en modo avión, a la vista.
  2. Aparecen los aros sobre cada pieza, la composición y el grado. Al lado, lo que dice la regla de color sobre la misma foto.
  3. Una pieza rara queda en «Revisar» y no entra en el cálculo. Quien recibe la corrige con un toque y confirma.
  4. Se sacan las 3 botellas de color, se toma otra foto y el grado sube de B a A. El precio sube.
  5. Sale la boleta con QR; alguien del jurado la escanea.
- **Qué hay que llevar físicamente:**
  - una lona de color liso;
  - un bolsón con botellas limpias de PET cristal y de color, algunas latas, cartón y una bolsa;
  - una balanza de cocina o colgante, para mostrar de dónde sale el peso unitario;
  - el teléfono de la demo y uno de respaldo;
  - una luz pareja o un aro de luz.
- **¿Se puede mostrar en vivo, sin internet?** Sí. La clasificación, el grado, el precio y la boleta corren en el teléfono. Para escanear el QR desde otro teléfono hace falta conexión, o se muestra la boleta en pantalla.
- **El momento «wow»:** sacar 3 botellas de color de la lona y ver que el grado sube de B a A y el precio sube en bolivianos, en el mismo minuto y en modo avión. Con el ejemplo del video: de 88,9 % a 97 % de PET cristal y de Bs 255 a Bs 300 por 150 kg (valores de ejemplo).

## 5. Tecnología
- **Piezas principales:**
  - App web instalable (PWA) con Vite, React y TypeScript, la misma base de GranoScan.
  - Separación de piezas sobre la lona con visión clásica (umbral de color de la lona y contornos), casi igual a `src/vision/`.
  - Una red propia pequeña que clasifica cada recorte, corre en el navegador (TensorFlow.js) y no necesita conexión.
  - Reglas escritas para el peso (conteo × peso unitario), el grado (umbrales configurables, tomados de la norma NAPCOR de EE. UU. como supuesto: A ≥ 94 % de PET, B 83–93 %, C 73–82 %) y el precio.
  - Boleta con QR y guardado local. Supabase solo para sincronizar el historial cuando hay señal.
- **Lo más difícil:**
  - Juntar y etiquetar suficientes fotos propias durante el sprint. Los conjuntos públicos (Drinking Waste, RealWaste) sirven para preentrenar, pero no se parecen a una lona de acopio.
  - Separar piezas que se tocan o se encimen.
  - Que la red le gane a la regla de color: en «cristal contra color» la regla compite bien. La red gana en clases de forma (lata, plástico duro, bolsa) y en piezas que se tocan.
- **Lo que ya sabemos hacer o podemos reutilizar:**
  - Todo el camino de GranoScan: separar objetos en una foto, clasificarlos con una red propia en el teléfono, sin conexión, mostrar los aros, el estado «Revisar», la boleta con QR, la interfaz en español e inglés y el asistente de voz.
  - En la regional ya mostramos una comparación así: 89 % de la red contra 38 % de la regla.
  - **Hay que confirmar con la organización qué código previo se puede reutilizar**, porque la rúbrica pide commits continuos y no acepta código precompilado.

## 6. Factibilidad en el tiempo del evento
- **Versión mínima que tiene que funcionar:**
  - foto → piezas separadas → clase de cada pieza → fracción de PET → grado → precio → boleta, todo sin conexión;
  - la comparación red contra regla sobre un conjunto de prueba que no se usó para entrenar (120 a 150 piezas y 10 a 15 lotes), con su tabla de resultados;
  - el estado «Revisar» y la confirmación de quien recibe.
- **Lo que queda fuera:**
  - fardos compactados o sacos cerrados: se mide una muestra extendida;
  - distinguir PET de PVC y medir la humedad del cartón: se declaran;
  - el panel del comprador, el historial por asociación y los pagos;
  - el asistente de voz con frases libres, salvo que sobre tiempo.

## 7. Diferenciador
- **Qué existe hoy:**
  - **El ojo del acopiador y la balanza:** la alternativa real. Pesa, pero no mide la pureza.
  - **Green Way** (Santa Cruz): recojo, puntos de acopio, precios de referencia y «Greeny», un asistente de IA que le dice al vecino qué material tiene. Resuelve otra decisión: qué es una pieza, no cuánto vale un lote.
  - **Yo Reciclo, Reciclemos y Resicash Recicla:** conectan vecinos con recolectoras o subastan material. No miden calidad.
  - **Greyparrot** (Reino Unido): mide con IA la composición de lo que pasa por las cintas de las plantas de reciclaje. Con Closed Loop Partners comparó su medición contra el conteo manual de 30.000 objetos («What's in a Bale», 2025) y cerró una Serie B de US$ 27 millones (28-jul-2026). Usa cámaras industriales fijas, no un teléfono.
- **Por qué la nuestra es distinta:**
  - En Bolivia no encontramos nada que mida la calidad de un lote. Que no apareciera en nuestras búsquedas no prueba que no exista.
  - Funciona con el teléfono que ya tienen, sin internet, en el centro de acopio.
  - Convierte la foto en grado, precio y una boleta que respalda a la recolectora frente al comprador.

## 8. Modelo de negocio
- **Cómo cobra:**
  - Suscripción mensual para el comprador industrial o el acopiador grande. La única referencia es Doctor Scrap (EE. UU.), unos US$ 10 al mes por una app de precios de chatarra. Nuestro precio: **NO VERIFICADO**.
  - Gratis para las asociaciones de recolectoras.
  - El costo por foto es casi cero, porque la IA corre en el teléfono y no consume tokens.
- **Por qué pagarían:**
  - Al comprador le falta material limpio, el 38 % según el Diagnóstico, y con LoteScan recibe lotes con grado y foto antes de mandar el camión.
  - A la asociación le sirve para cobrar por lo que entrega, y para separar mejor cuando ve cuánto le cuesta cada botella de color. Ejemplo: Bs 120 por bolsón, entre precio de cristal y de color.
  - Que el comprador quiera pagar por esto es **supuesto**.

## 9. Riesgos
- **No conseguimos precios ni descuentos reales** → llamar hoy a un acopiador o a una asociación. Si no, mostrar la tabla como supuesto editable, con la fuente de Green Way.
- **La regla de color empata con la red** → decirlo, y mostrar dónde gana cada una: la regla en color, la red en forma y en piezas que se tocan.
- **El jurado lo ve como «GranoScan con otro nombre»** → confirmar qué código se puede reutilizar, hacer commits continuos de lo nuevo (modelo, datos y pantallas) y explicar la decisión distinta: el precio de un lote de reciclables, no la calidad del grano.
- **No alcanzan las fotos para entrenar** → fotografiar en ráfaga en las dos primeras horas, preentrenar con conjuntos públicos y congelar el modelo a la hora 9.
- **El comprador no paga** → pagador alternativo: un programa de responsabilidad extendida o una ONG que trabaje con las asociaciones.
- **La luz del escenario confunde la separación** → llevar un aro de luz y probar en el lugar antes de presentar.

## 10. Puntaje (1 a 5)
| Criterio                       | Puntaje | Por qué |
|--------------------------------|---------|---------|
| Problema real y con prueba     | 4       | El Diagnóstico confirma que la industria exige material clasificado, que el precio favorece al acopiador y que falta el 38 % del material. Que el castigo «a ojo» se aplique está NO VERIFICADO |
| Impacto                        | 3       | Más ingreso para un grupo vulnerable y material más limpio para la industria. Pero los reciclables son el 20,6 % de la basura, y el orgánico (59,5 %) queda fuera |
| Innovación                     | 4       | No la encontramos en Bolivia, y tiene un referente financiado en 2025–2026. Pero clasificar residuos con IA no es nuevo en el mundo |
| Factible en el tiempo          | 5       | Reutiliza casi todo lo que ya hicimos en GranoScan. Las fotos se arman con botellas juntadas por el equipo |
| Demo en vivo convincente       | 5       | Física, en un minuto, en modo avión, con el cambio de grado y precio delante del jurado |
| Encaje con el tema del evento  | 4       | Es literal: la basura se convierte en un recurso con precio. Pero el contexto oficial pone el foco en el orgánico |
| Modelo de negocio              | 3       | Quién paga es lógico, pero nadie lo confirmó, el precio no está verificado y las recolectoras no pueden pagar |
| **Total (sobre 35)**           | **28**  | La más sólida para la rúbrica de la final, sobre todo en el criterio B, que es el primero de desempate |

## Fuentes
- Diagnóstico Nacional de la Gestión Integral de Residuos Sólidos, 2.ª ed. (dic-2025; datos de 2022): https://www.helvetas.org/Publications-PDFs/Latin-America/Bolivia/basura_cero/Publicaciones%202026/08-07-26/Diagn%C3%B3stico%20Nacional%20de%20Residuos.pdf
- Green Way Bolivia, precios de referencia (20-sep-2026): https://greenwaybolivia.com/precios
- El Deber, recolectoras de Santa Cruz: https://eldeber.com.bo/santa-cruz/recolectores-rescatan-sustento-familias-luchan-derechos_1782010952
- Recycling Today, grados de fardo de PET de NAPCOR (s/f): https://www.recyclingtoday.com/news/napcor-pet-recycling-plastic-specs
- Waste Management World, «What's in a Bale» de Greyparrot y Closed Loop Partners (2025): https://waste-management-world.com/resource-use/greyparrot-marks-breakthrough-in-recycling-and-industry-collaboration/
- Resource Recycling, Serie B de Greyparrot (28-jul-2026): https://resource-recycling.com/recycling/2026/07/28/greyparrot-secures-27m-for-growing-ai-waste-data/
- Recycling Today, Doctor Scrap (fecha NO VERIFICADA): https://www.recyclingtoday.com/news/doctor-scrap-science-app-metal-recycling-copper-zorba-training-ai
- Conjuntos de datos: Drinking Waste (CC0), https://www.kaggle.com/arkadiyhacks/drinking-waste-classification · RealWaste (CC BY 4.0), https://archive.ics.uci.edu/dataset/908/realwaste
