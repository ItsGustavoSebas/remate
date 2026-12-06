# Entrenamiento de la IA

Qué se entrenó, con qué datos, cómo y qué resultados dio. El código de cada celda de Colab, con su propósito, está en [celdas-colab.md](celdas-colab.md).

Fecha: 5-dic-2026. Entorno: Google Colab Pro con GPU **Tesla T4**, manejado desde Claude Code con el MCP oficial de Colab ([googlecolab/colab-mcp](https://github.com/googlecolab/colab-mcp)).

## 1. Qué hace la IA en la app

La IA no decide sola a dónde va un lote. Hay cuatro piezas, y solo dos se entrenan:

| Pieza | Qué es | ¿Se entrena? | Dónde |
|---|---|---|---|
| **Red de visión** | Mira cada fruta de la foto y dice su etapa, sus defectos y el producto | **Sí, en Colab** (este documento) | `public/modelo/`, `src/vision/modelo.ts` |
| Confirmación por píxeles | Mide qué parte de la fruta está manchada. Si no hay mancha, no se le cree a la red | No: visión clásica | `confirmarConPixeles` en `src/vision/analizar.ts` |
| Reglas de seguridad | Qué puede ir a personas, animales o compost, con fuente | No, a propósito | `src/destino/seguridad.ts` |
| Modelo de aptitud | Probabilidad de cada destino, aprendida de cajas etiquetadas por personas con experiencia | Sí, en el teléfono, cuando haya etiquetas (§5) | `src/destino/aptitud.ts` |

## 2. La red de visión

### 2.1 Arquitectura
- **MobileNetV2** con α 0,35, entrada de 96 × 96 píxeles y pesos preentrenados en ImageNet (Keras). Es chica a propósito: pesa **1,7 MB** y corre en el teléfono, sin internet, con TensorFlow.js.
- Una capa `Rescaling` al inicio, porque la app manda píxeles en [0, 1] y MobileNet espera [−1, 1].
- **Tres salidas** sobre el mismo tronco:
  1. `etapa`: verde, en punto, madura o pasada (softmax);
  2. `defectos`: moho, podredumbre, golpe, herida, bichos, verdeo y brotes (sigmoide, varios a la vez);
  3. `producto`: banana, tomate, mandarina, papaya, papa o cebolla (softmax).

### 2.2 Cómo se entrenó (ajuste fino en dos fases)
1. **Fase 1, 10 épocas:** el tronco queda congelado y solo aprenden las tres cabezas (Adam, tasa 1e-3).
2. **Fase 2, 10 épocas:** se descongelan las últimas 30 capas de MobileNet y se ajustan con una tasa 100 veces menor (1e-5).

Detalles:
- **Pérdida con máscara para los defectos:** cada conjunto de datos dice algo distinto. Si una foto no dice si la fruta tiene, por ejemplo, golpe, ese defecto vale −1 y no cuenta en la pérdida. Los positivos pesan el doble: perderse un defecto es el error grave.
- **Pesos por salida:** etapa 1, defectos 2 y producto 0,5.
- **Producto desconocido** (frutas que no vendemos, como la manzana): el peso de la muestra en la salida `producto` es 0, así que solo enseña etapa y defectos.
- **Aumento de datos:** giros, rotación de ±10 % y brillo de ±15 %.
- **Prueba:** el 15 % de las imágenes, al azar, que la red nunca ve al entrenar.
- Tiempo: 330 s de entrenamiento en la T4.

Script completo: [`entrenamiento/entrenar_publicos.py`](../../entrenamiento/entrenar_publicos.py). Las celdas que lo descargan, corren, evalúan y convierten están en [celdas-colab.md](celdas-colab.md).

### 2.3 Material (todo público)

| Conjunto | Qué aporta | Cómo se etiquetó para la red | Licencia |
|---|---|---|---|
| [AgriFreshNET](https://data.mendeley.com/datasets/42m5tb7yv9/1) (Mendeley) | Banana, tomate, naranja y papaya, frescas, a medio pasar y podridas (590 fotos por clase) | Fresca → en punto; a medio pasar → madura; podrida → pasada + podredumbre. La naranja se usa en lugar de la mandarina | CC BY 4.0 |
| [Fresh and Rotten Fruits](https://huggingface.co/datasets/Project-AgML/fresh_rotten_fruit_classification) (AgML, Hugging Face; original en [Mendeley](https://data.mendeley.com/datasets/bdd69gyhv8)) | 8 frutas, frescas y podridas (3.200 fotos) | Fresca → en punto, sin podredumbre; podrida → pasada + podredumbre | CC BY 4.0 |
| [PotatoCare](https://data.mendeley.com/datasets/7vm7xskfg4) (Mendeley) | Papa sana, con podredumbre (seca, blanda, rosada, parda) y con golpes | Sana → en punto; podredumbre → pasada + podredumbre; *Blackspot Bruising* → golpe | CC BY 4.0 |
| [Verduras de Bangladés](https://data.mendeley.com/datasets/b9rvg4f2st) (Mendeley) | Cebolla y papa | Solo el producto: los defectos quedan desconocidos | CC BY 4.0 |

Total: unas 14.660 imágenes de 96 × 96. Las licencias se confirmaron con la API pública de Mendeley y la ficha de Hugging Face.

**Qué no se pudo aprender:** ningún conjunto público trae **moho, heridas, bichos, verdeo ni brotes** etiquetados. La red publicada solo usa lo que aprendió de verdad: podredumbre y golpe, según `public/modelo/meta.json`. La app saca lo demás de la regla de color.

### 2.4 Resultados (modelo publicado, v1)

Prueba: 2.199 imágenes públicas que la red no vio. Intervalos de confianza del 95 % de Wilson. Datos completos en [`public/modelo/metricas.json`](../../public/modelo/metricas.json).

| Salida | Resultado | Para comparar |
|---|---|---|
| Etapa (4 clases) | 1.958 / 2.199 = **89 %** (87,7 a 90,3 %) | Decir siempre la etapa más común: 966 / 2.199 = 44 % |
| Producto (6) | 1.846 / 1.851 = **99,7 %** (99,4 a 99,9 %). Cebolla 62/62, papa 603/604 | — |
| Podredumbre | Ve **863 de 883 = 97,7 %** (96,5 a 98,5 %). Marca 135 de 846 sanas (16 %) | — |
| Golpe (papa) | Ve **129 de 129** (97,1 a 100 %). Marca 4 de 120 sanas | — |

**En cajas reales** (las tres fotos de ejemplo de `public/ejemplos/`, 78 frutas sanas):

| Versión | Frutas sanas marcadas con un defecto |
|---|---|
| Red sola | 3 (dos tomates y una mandarina) |
| **Red + confirmación por píxeles (lo que usa la app)** | **0** |

**Cómo leer estas cifras:**
- **Optimistas:** son fotos de frutas sueltas sobre fondo limpio, no cajas del Abasto, y la prueba se separó al azar por imagen. AgriFreshNET fotografía las mismas frutas varios días, así que puede haber fuga entre entrenamiento y prueba.
- **Cambio de dominio:** en una caja la red se equivoca más. Por eso la app exige que los píxeles confirmen la mancha (§1).
- **Para el pitch:** las cifras finales tienen que salir de fotos propias del Abasto, medidas en `#/lab` contra la regla de color.

## 3. Experimento v2 (no publicado)

**Qué se probó:**
- Se sumaron **184 fotos de moho en fruta de Wikimedia Commons**, de 15 categorías (cítricos, frutillas, melón y otras), sin las de microscopio. Licencias CC BY, CC BY-SA, CC0 y dominio público; autor y licencia de cada una en [`entrenamiento/licencias-moho.json`](../../entrenamiento/licencias-moho.json).
- Se armaron **mosaicos**: la fruta al centro y pedazos de vecinas en los bordes, como los recortes que hace la app en una caja.

**Resultados en la prueba pública** ([`entrenamiento/metricas-v2-experimento.json`](../../entrenamiento/metricas-v2-experimento.json)):
- Etapa: 1.993 / 2.227 = 89,5 % (88,2 a 90,7 %).
- Producto: 99,4 %.
- Moho: lo ve 29 de 30 veces (83,3 a 99,4 %), con 1 falsa alarma en 849.

**En cajas reales empeora:**
- Con confirmación por píxeles marca 21 de 78 frutas sanas, y sin ella las 78.
- Ve moho en bananas maduras con pintas.
- Reconoce como tomate 0 de 38 tomates.

**Por eso no se publicó.** Aprendió el moho en primeros planos, pero no en recortes de caja.

## 4. Lo que se entrena en el teléfono

En el Laboratorio de la app (`#/lab`) se puede entrenar una red chica de 4 capas convolucionales, de 64 × 64, con las mismas tres salidas.
- Usa las fotos propias que etiqueta el equipo.
- Calibra el umbral de duda para ver al menos el 95 % del moho.
- Muestra la comparación contra la regla de color, con McNemar y la matriz de confusión.

Código: `src/lab/entrenar.ts`. Las fotos etiquetadas se exportan como JSON y entran en Colab (§1 del notebook `entrenamiento/remate.ipynb`) para ajustar la MobileNet con fotos del Abasto.

## 5. Modelo de aptitud por destino

Es una regresión logística multinomial (`src/destino/aptitud.ts`), que se entrena en el teléfono en milisegundos. Necesita al menos 30 cajas con el destino que elegiría una persona con experiencia.

**Prueba con cajas de referencia:** como todavía no hay etiquetas de expertos, se armaron **204 cajas** con fotos públicas de prueba ([`entrenamiento/cajas_codex.json`](../../entrenamiento/cajas_codex.json); celda 9 de [celdas-colab.md](celdas-colab.md)).
- **Rasgos:** lo que predice la red para cada fruta de la caja.
- **Destino:** el contenido real, según las tolerancias Codex ([CXS 293-2008](https://fao.org/input/download/standards/11013/CXS_293f.pdf)): nada podrido ni con moho para consumo, y como mucho 10 % fuera de categoría.

| Método | Acierta el destino (54 cajas de prueba) | Errores graves |
|---|---|---|
| Solo reglas | 31 (57 %) | 0 |
| Modelo + reglas | 31 (57 %) | 0 |

El modelo no mejora a las reglas: una sola falsa alarma de podredumbre por caja ya manda todo a compost, y el modelo no puede saltarse ese candado. **No se publicó**, porque las etiquetas no son de una persona experta. Script: [`entrenamiento/aptitud_codex.ts`](../../entrenamiento/aptitud_codex.ts).

## 6. Pendiente
1. **Fotos de cajas del Abasto**, sanas y con moho o podredumbre, etiquetadas en `#/lab`. Es lo que falló en la v2: entrenar en el dominio real.
2. **Unas 30 cajas con destino** elegido por una casera o un convenio, para el modelo de aptitud.
3. **Calibrar el corte del 5 % de mancha** (`MANCHA_MINIMA`) con esas fotos.
4. **Medir el tiempo por foto** en un teléfono de gama baja.
