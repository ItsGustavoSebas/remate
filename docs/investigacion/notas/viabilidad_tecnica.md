# Viabilidad técnica: apps web de residuos con IA en el navegador, en un sprint de 12 horas

Fecha de la investigación: 5-dic-2026. Convención: lo que se pudo abrir y leer hoy va en «Cited Findings» con su enlace; lo que no se pudo comprobar en esta sesión va en «Gaps» o marcado «NO VERIFICADO». Las cuentas propias (intervalos, costos de ejemplo) van en «Inferences».

## 1. Datasets abiertos que se pueden bajar hoy (licencia, tamaño, clases, enlace) y cuáles sirven en Bolivia

### Takeaway
Hay datos de sobra para reciclables (TACO, TrashNet, RealWaste, Garbage Classification 12 clases, Drinking Waste) y para fruta fresca/podrida; casi no hay nada público para aceite usado, y lo de botaderos es aéreo o satelital, no fotos a nivel de calle. Ningún dataset es boliviano: sirven para preentrenar y como plan B, pero la cifra de exactitud que pide la rúbrica tiene que salir de fotos tomadas por el equipo.

### Cited Findings

**Reciclables y basura en general**

| Dataset | Imágenes | Clases | Anotación | Licencia | Contexto | Enlace |
|---|---|---|---|---|---|---|
| TACO | 1.500 (9.823 objetos, según el artículo) | 60 en 28 supercategorías | Segmentación COCO | MIT según la revisión de AgaMiko; un espejo de Roboflow dice CC BY 4.0: **conflicto, revisar en tacodataset.org** | Basura en la calle y al aire libre | http://tacodataset.org/ |
| TrashNet | 2.527 | 6 (vidrio, papel, cartón, plástico, metal, basura) | Clasificación | MIT | Fondo blanco, un objeto por foto | https://github.com/garythung/trashnet |
| TrashBox | 17.785 | 7 (25 subcategorías) | Clasificación | No declarada | Raspado de la web | https://github.com/nikhilvenkatkumsetty/TrashBox |
| RealWaste | 4.752–4.753 | 9 tipos de material | Clasificación | CC BY 4.0 | Tomado en un relleno sanitario real (Australia) | https://archive.ics.uci.edu/dataset/908/realwaste |
| Garbage Classification (12 clases) | 15.150 | 12: papel, cartón, orgánico, metal, plástico, vidrio verde/marrón/blanco, ropa, zapatos, pilas, basura | Clasificación | **NO VERIFICADO** (ninguna fuente la declara) | Raspado de la web; ropa y zapatos no parecen basura real | https://www.kaggle.com/datasets/mostafaabla/garbage-classification |
| Garbage Dataset V2 | 19.762 | 10 | Clasificación | CC BY 4.0 según el artículo de arXiv | Mezcla web | https://arxiv.org/abs/2602.10500 |
| Drinking Waste | ~9.640 | 4 (latas, vidrio, PET, HDPE) | Detección | CC0 | Fondo limpio, fotos de celular | https://www.kaggle.com/arkadiyhacks/drinking-waste-classification |
| WaDaBa | 4.000 | 8 (tipo de plástico, color, daño) | Clasificación | No declarada; hay que firmar una licencia | Fondo limpio | http://wadaba.pcz.pl/ |
| waste_pictures | ~24.000 | 34 | Clasificación | Desconocida | Raspado de Google | https://www.kaggle.com/wangziang/waste-pictures |
| ZeroWaste-f | 4.503 etiquetadas (+6.212 sin etiqueta, +1.410 con etiqueta débil) | 4 (plástico blando, plástico rígido, cartón, metal) | Segmentación de instancias | **CC BY-NC 4.0 (no comercial)** | Cinta de una planta de reciclaje de papel en EE. UU. | https://github.com/dbash/zerowaste |
| WaRP | No encontrado | 28 categorías reciclables; partes WaRP-D (detección), WaRP-C (clasificación), WaRP-S (segmentación débil) | Detección/clasificación | Oficial NO VERIFICADA; un espejo de Roboflow dice CC BY 4.0 | Cinta de planta industrial | https://github.com/AIRI-Institute/WaRP |
| Open Litter Map | >100.000 | 11 (187 subcategorías) | Multietiqueta | No declarada | En la calle; se baja con un scraper | https://openlittermap.com/ |

- Fuente de la tabla (conteos, clases, licencias y contexto de TACO, TrashNet, TrashBox, UAVVaste, Drinking Waste, WaDaBa, waste_pictures, ZeroWaste, Open Litter Map) — [waste-datasets-review, AgaMiko](https://github.com/AgaMiko/waste-datasets-review)
- TACO: 1.500 imágenes, 9.823 objetos, 60 clases en 28 supercategorías; todas las imágenes con licencias libres — [arXiv 2003.06975](https://arxiv.org/abs/2003.06975v2)
- TACO aparece como CC BY 4.0 en un espejo de terceros — [Roboflow Universe](https://universe.roboflow.com/narwhal/taco-trash-annotations-in-context-vpdro); la revisión de AgaMiko lo da como MIT — [waste-datasets-review](https://github.com/AgaMiko/waste-datasets-review)
- RealWaste: CC BY 4.0, 9 tipos de material, tomado en un relleno sanitario — [UCI ML Repository](https://archive.ics.uci.edu/dataset/908/realwaste)
- Garbage Classification 12 clases: 15.150 imágenes, lista de clases — [proyecto en GitHub](https://github.com/mustafa-ashraf/Garbage-Classification-using-Deep-Learning); raspado de la web y con clases poco realistas (ropa, zapatos) — [model card en Hugging Face](https://huggingface.co/kendrickfff/my_resnet50_garbage_classificationv1.2)
- WaRP: 28 categorías, tres partes, datos y código en Kaggle — [AIRI-Institute/WaRP](https://github.com/AIRI-Institute/WaRP); espejo con CC BY 4.0 — [Roboflow WaRP-D](https://universe.roboflow.com/trash-recycling-data/warp-d-jsdws)
- ZeroWaste-f: 4.503 imágenes anotadas, 4 clases, línea de papel de una planta en EE. UU. — [arXiv 2106.02740](https://arxiv.org/abs/2106.02740v1)

**Botaderos, vista aérea y ríos**

- AerialWaste: licencia CC BY (el uso de imágenes de Google debe respetar los términos de Google Earth); la versión 3 de Zenodo (julio de 2024) habla de más de 11.700 imágenes de tres fuentes — [Zenodo 12607190](https://zenodo.org/records/12607190)
- AerialWaste (artículo de 2023): 10.434 imágenes (3.478 positivas, 6.956 negativas) de ortofotos AGEA, WorldView-3 y Google Earth; solo 169 con máscaras de segmentación, 9 clases de basura; es de Lombardía, Italia — [Scientific Data, PMC9889343](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9889343/)
- UAVVaste: 772 imágenes de dron, 1 clase, detección y segmentación, licencia Apache — [PUTvision/UAVVaste](https://github.com/PUTvision/UAVVaste) vía [waste-datasets-review](https://github.com/AgaMiko/waste-datasets-review)
- DroneWaste: 4.993 imágenes de dron de 17 botaderos, publicado en Zenodo en 2025 — [Zenodo 17288038](https://zenodo.org/records/17288038)
- RiSID (plástico flotante): 7.356 imágenes, 7 clases, segmentación COCO, CC BY 4.0, siete ríos de Japón — [Zenodo 16927238](https://zenodo.org/records/16927238)
- FloatWaste: 7.906 imágenes, 25 clases, detección COCO, CC BY 4.0, cámaras trampa en Australia e Indonesia — [Hugging Face](https://huggingface.co/datasets/OliviaWuYJ/sc-floatwaste)
- WasteInsight: dataset brasileño para detección **y estimación de volumen** de residuos urbanos (WCAMA 2024) — [SBC OpenLib](https://sol.sbc.org.br/index.php/wcama/article/view/29433)

**Orgánicos, fruta y merma**

- «Fruits fresh and rotten for classification» (Kaggle): manzana, banana y naranja, frescas y podridas, 6 clases en total — [Mendeley/consulta de fuentes secundarias](https://data.mendeley.com/datasets/bdd69gyhv8)
- «Fruits Dataset for Classification» (Mendeley): 3.200 imágenes, 16 clases (fresca y podrida de manzana, banana, naranja, uva, guayaba, azufaifo, granada y frutilla) — [Mendeley rg254yr63x](https://data.mendeley.com/datasets/rg254yr63x/1)
- FruitVision: fresca, podrida y con formol — [Mendeley xkbjx8959c](https://data.mendeley.com/datasets/xkbjx8959c)
- Proyecto de Roboflow con clases fresca, semipodrida y podrida — [Roboflow fresh_rotten](https://universe.roboflow.com/tafafr/fresh_rotten/dataset/1)

**Aceite de cocina usado**

- No apareció ningún dataset público que empareje fotos de celular de aceite usado con compuestos polares totales (TPC). Lo que hay es literatura: un estudio (Udomkun, Innawong y Sopa) que evalúa la calidad del aceite de fritura con procesamiento de imagen — [MDPI Foods 13(11):1700](https://mdpi.com/2304-8158/13/11/1700)
- Existe una patente que describe medir la calidad del aceite desde una foto que incluye píxeles de aceite y píxeles de una carta de color de calibración, calculando tono y saturación, con referencia a ISO 8420 — [US9599553](https://patents.google.com/patent/US9599553)
- Colorimetría con celular de aceites vegetales **frescos** (no usados) contra patrones de yodo — [AGRIS/FAO](https://agris.fao.org/search/en/records/65df46850f3e94b9e5d6ed47)

**Residuos electrónicos y llantas**

- «Electronic waste object detection system» (Roboflow): 19.613 imágenes anotadas y 77 clases según un listado (la misma página habla de 54 categorías UNU-KEY y de 22 clases: inconsistente); armado clonando otros datasets, así que la licencia varía por imagen — [Roboflow Universe](https://universe.roboflow.com/vision-experiments-fprmb/electronic-waste-object-detection-system)
- «Electronic waste detection 85+»: CC BY 4.0 — [Roboflow Universe](https://universe.roboflow.com/electronic-waste/electronic-waste-detection-85)
- Llantas: «Digital images of defective and good condition tyres», 1.854 imágenes, 2 clases (defectuosa / buena), CC BY 4.0 — [Mendeley bn7ch8tvyp](https://data.mendeley.com/datasets/bn7ch8tvyp)
- TyreNet: 1.698 imágenes, 866 defectuosas (grietas y desgaste) — [Mendeley 32b5vfj6tc](https://data.mendeley.com/datasets/32b5vfj6tc)
- TYRE_DEFECT (Roboflow): 5 clases, CC BY 4.0 — [Roboflow Universe](https://universe.roboflow.com/nikita-rajendra-jangid/tyre_defect)

### Inferences
- **Realistas para preentrenar y de plan B:** RealWaste (CC BY, basura sucia de verdad), Garbage Classification 12 clases (grande, pero licencia sin verificar: usarla solo para preentrenar y decirlo), Drinking Waste (CC0, PET/HDPE/latas/vidrio: es lo más cercano a lo que compra un acopiador), TACO (basura en contexto) y los dos de fruta fresca/podrida.
- **Lejos de Bolivia:** TrashNet (fondo blanco de estudio), ZeroWaste y WaRP (cintas industriales que Bolivia casi no tiene, y ZeroWaste es no comercial), AerialWaste (ortofotos italianas a 20–30 cm/px, no sirven para una foto desde la vereda), UAVVaste/DroneWaste (dron; sin dron no hay demo), RiSID/FloatWaste (ríos de Japón, Australia e Indonesia).
- Para la familia 1 (reciclables → precio) lo que importa en Bolivia es separar PET cristal, PET color, PEAD soplado, film, cartón, lata de aluminio y chatarra; ningún dataset trae exactamente esas clases. Hay que sacar fotos propias de 5 a 7 clases.
- La familia 3 (aceite usado) no tiene datos: habría que construir el dataset en el sprint y no hay forma de tener la verdad de laboratorio (TPC) sin un medidor. Es la familia con peor base de datos.
- La familia 4 (botadero) no tiene dataset a nivel de calle con volumen medido, salvo WasteInsight (sin revisar su licencia ni su tamaño).

### Gaps
- Licencia oficial de TACO (MIT vs CC BY 4.0), de WaRP, de Garbage Classification 12 clases y de los datasets de fruta de Kaggle: no confirmadas; hay que mirar la página de cada uno antes de citarla en el pitch.
- «WasteNet» no aparece como dataset descargable en ninguna fuente consultada; lo más parecido es waste_pictures. «NO VERIFICADO» que exista como dataset público.
- No se buscaron datasets de textiles, de compost/contaminación de orgánicos, de madurez de banana ni Food-101/FoodSeg103; quedan sin cubrir. (Food-101 y FoodSeg103 son de platos de comida, no de merma: poco útiles para la familia 2; afirmación sin fuente en esta sesión.)
- Tamaño, clases y licencia de WasteInsight y DroneWaste: no leídos en detalle.

## 2. Modelos preentrenados que corren sin conexión en navegador o teléfono (tamaños, licencias, trampas)

### Takeaway
Lo más seguro para 12 horas es lo que el equipo ya sabe hacer: una CNN propia chica (cientos de KB) o un clasificador MobileNet/EfficientNet-Lite, sobre WASM, guardado en caché por el service worker. CLIP zero-shot (~150 MB cuantizado) y Depth Anything V2 small (19–27 MB cuantizado) corren en el navegador, pero el peso de la primera descarga y WebGPU en Android de gama media son los riesgos; YOLO sirve si se acepta la AGPL-3.0.

### Cited Findings
- YOLO11n: 640 px, 39,5 mAP50-95 en COCO, 2,6 M de parámetros, 6,5 B FLOPs; exporta a ONNX con `model.export(format="onnx")` — [Ultralytics docs](https://docs.ultralytics.com/models/yolo11/)
- Los pesos de YOLO11 heredan la licencia AGPL-3.0; el uso comercial pide licencia Enterprise de Ultralytics (dato de una ficha de terceros; confirmar en ultralytics.com/license) — [Hugging Face, Ultralytics/YOLO11](https://huggingface.co/Ultralytics/YOLO11/blob/main/README.md)
- El formato de exportación `tfjs` de Ultralytics figura como obsoleto desde la versión 8.4.83, reemplazado por LiteRT — [Ultralytics, integración TF.js](https://docs.ultralytics.com/integrations/tfjs)
- YOLOv8n en TensorFlow.js con WebGL: el modelo pesa 13 MB; el repo no da tiempos — [Hyuto/yolov8-tfjs](https://github.com/Hyuto/yolov8-tfjs)
- LiteRT.js (el runtime web nuevo de Google): ~38 FPS y ~23 ms por inferencia en CPU/Wasm, medido en una MacBook Pro M4, no en un teléfono — [Google Developers Blog](https://developers.googleblog.com/en/litertjs-googles-high-performance-web-ai-inference/)
- Transformers.js v3 salió el 22-oct-2024 con soporte WebGPU; el paquete es `@huggingface/transformers` — [Hugging Face blog](https://huggingface.co/blog/transformersjs-v3)
- WebGPU: Chrome en Android desde la versión 121, en equipos con Android 12 o superior y GPU Qualcomm/ARM; Safari en iOS 26 — [web.dev](https://web.dev/blog/webgpu-supported-major-browsers)
- ONNX Runtime Web: WebGPU se usa importando `onnxruntime-web/webgpu` y poniendo `executionProviders: ['webgpu', 'wasm']` (prueba en orden y cae a WASM) — [ONNX Runtime, WebGPU EP](https://onnxruntime.ai/docs/tutorials/web/ep-webgpu.html)
- ONNX Runtime Web con hilos necesita `ort-wasm-simd-threaded.wasm`; los hilos se fijan con `ort.env.wasm.numThreads` — [ONNX Runtime, env flags](https://onnxruntime.ai/docs/tutorials/web/env-flags-and-session-options.html)
- CLIP ViT-B/32 para Transformers.js: completo cuantizado 154 MB (`model_quantized.onnx`); por separado, visión 89,1 MB y texto 64,5 MB cuantizados; visión q4f16 53,3 MB; sin cuantizar 606 MB — [Xenova/clip-vit-base-patch32](https://huggingface.co/Xenova/clip-vit-base-patch32/tree/main/onnx)
- Depth Anything V2 Small en ONNX: 99,1 MB fp32, 49,6 MB fp16, 27,3 MB int8, 19,1 MB q4f16; licencia Apache-2.0 — [onnx-community/depth-anything-v2-small](https://huggingface.co/onnx-community/depth-anything-v2-small/tree/main/onnx)
- Solo la variante Small de Depth Anything V2 es Apache-2.0; Base, Large y Giant son CC BY-NC 4.0 (dato de una ficha de terceros) — [inference4j/depth-anything-v2-small](https://huggingface.co/inference4j/depth-anything-v2-small)
- multilingual-e5-small en ONNX: 470 MB fp32, 235 MB fp16, **118 MB cuantizado** (int8) — [Xenova/multilingual-e5-small](https://huggingface.co/Xenova/multilingual-e5-small/tree/main/onnx)
- MediaPipe Model Maker, clasificador de imágenes: admite EfficientNet-Lite0, Lite2, Lite4 y MobileNet-V2; exporta a TFLite — [Google AI Edge, image classifier customization](https://developers.google.com/edge/mediapipe/solutions/customization/image_classifier)
- MediaPipe Model Maker, detector de objetos: admite MobileNet-MultiHW-AVG a 256×256 y 384×384 — [Google AI Edge, object detector customization](https://developers.google.com/edge/mediapipe/solutions/customization/object_detector)
- Un desarrollador reporta YOLOv8n a 192×192 a ~25–28 FPS en un iPhone moderno con ONNX Runtime Web sobre WASM (dato suelto, no es un benchmark) — [isidrok.github.io](https://isidrok.github.io/blog/computer-vision-web)

### Inferences
- Peso de YOLO11n en ONNX fp32: unos 10 MB (2,6 M de parámetros × 4 bytes). Es una cuenta propia, no una cifra publicada.
- **Orden de preferencia para el sprint:** (a) CNN propia en PyTorch → JSON/ONNX, como en GranoScan (168 KB, corre en cualquier teléfono, sin licencias raras); (b) MobileNetV2/EfficientNet-Lite0 con transferencia, exportado a TFLite u ONNX, unos pocos MB; (c) YOLO11n ONNX si hace falta detectar varios objetos en una foto, declarando la AGPL-3.0 (para un hackathon con código abierto no es problema; para vender después, sí); (d) CLIP zero-shot solo como comparación o como plan B sin entrenamiento.
- CLIP zero-shot es un buen «segundo baseline con IA sin entrenar»: muestra por qué valió la pena entrenar. Pero 150 MB de primera descarga en el wifi de un evento es un riesgo real; hay que precargarlo antes de subir al escenario.
- e5-small multilingüe (118 MB) es pesado para un teléfono; para la familia 7 conviene calcular los embeddings del catálogo una sola vez en la laptop y dejar en el navegador solo el embedding de la consulta, o usar un modelo más chico.
- WebGPU no debe ser requisito: en Android de gama media puede no estar; siempre `['webgpu','wasm']` y medir en el teléfono real de la demo.
- Sin conexión de verdad = modelo y `.wasm` servidos desde el propio dominio (no desde un CDN) y precacheados por el service worker; el equipo ya lo hace con `public/modelo-granos.json`.

### Gaps
- No se encontró ningún benchmark publicado de YOLOv8n/YOLO11n en un Android de gama media en el navegador (FPS o ms). Hay que medirlo en el teléfono propio; no citar cifras ajenas.
- Peso exacto del ONNX de YOLO11n y de un TFLite de EfficientNet-Lite0 de MediaPipe: no publicados en las fuentes leídas.
- Tamaños de MobileCLIP, SigLIP y all-MiniLM-L6-v2 en ONNX: no consultados. (all-MiniLM-L6-v2 es solo inglés: no sirve para español; afirmación sin fuente en esta sesión.)
- Límites de memoria de iOS Safari para modelos grandes y si Transformers.js cachea en Cache API: solo fuentes secundarias (un post de DEV); no confirmado en la documentación oficial.
- Requisito de `crossOriginIsolated` (cabeceras COOP/COEP) para WASM con hilos: aparece solo en un espejo de terceros; confirmarlo, porque en Vercel exige configurar cabeceras.
- TensorFlow.js con MobileNet y transferencia en el navegador, y OpenCV.js: no investigados en esta sesión.

## 3. Qué tan rápido se entrena un clasificador o detector propio en 12 horas, y plan B

### Takeaway
No se encontraron tiempos publicados y fiables de entrenamiento para este caso; lo único medido es la experiencia del propio equipo (CNN de 168 KB, 4 clases, 89% contra 38% de reglas). El plan seguro es clasificación (una etiqueta por foto o por recorte), no detección con cajas, porque etiquetar cajas es lo que se come las horas.

### Cited Findings
- MediaPipe Model Maker entrena un clasificador por transferencia sobre EfficientNet-Lite o MobileNet-V2 desde carpetas por clase y exporta a TFLite, con cuaderno de Colab listo — [Google AI Edge](https://developers.google.com/edge/mediapipe/solutions/customization/image_classifier)
- El detector de MediaPipe Model Maker pide datos en formato COCO o PASCAL VOC (cajas), con Colab listo — [Google AI Edge](https://developers.google.com/edge/mediapipe/solutions/customization/object_detector)
- Ultralytics entrena y exporta con una sola llamada (`model.export(format="onnx")`) — [Ultralytics docs](https://docs.ultralytics.com/models/yolo11/)

### Inferences
- Reparto razonable del sprint (estimación propia, no medida): 0:00–2:00 fotos (200–400 por clase si se fotografía en ráfaga con fondo y luz variados; el equipo ya tiene el flujo de `pruebas/entrenar_cnn.py`); 2:00–3:00 primer entrenamiento y primer número; 3:00–8:00 app y baseline sin IA; 8:00–10:00 conjunto de prueba **aparte** (otros objetos, otra luz, otra persona sacando la foto) y tabla comparativa; 10:00–12:00 ensayo de la demo. Congelar el modelo a las 9:00.
- Clasificación por carpetas no necesita herramienta de etiquetado: la carpeta es la etiqueta. Detección con cajas en Roboflow o Label Studio para 500 fotos con varios objetos es trabajo de horas para una persona; evitarla salvo que la idea la exija.
- Atajo para «composición de un lote»: en lugar de detectar con cajas, repetir lo de GranoScan: fondo controlado (lona o bandeja de color), segmentación clásica de cada pieza y clasificación de cada recorte con la CNN. Reusa `src/vision/` casi tal cual.
- **Plan B por capas:** (1) modelo propio entrenado con fotos del lugar; (2) si no llega al número, afinar un MobileNet preentrenado con RealWaste/Drinking Waste más las fotos propias; (3) si no hay GPU ni Colab, CLIP zero-shot en el navegador con las clases escritas en texto; (4) en todos los casos, la app funciona con corrección manual, así que la demo nunca depende del modelo.
- Separar el conjunto de prueba antes de entrenar y no tocarlo es lo que hace creíble el número; con fotos casi iguales en entrenamiento y prueba el jurado técnico lo nota.

### Gaps
- Tiempos reales de entrenamiento en Colab (T4) o GPU local para 200–1.000 fotos: sin fuente fiable; cualquier cifra sería inventada. Medirlo el día anterior con un simulacro.
- Tiempo de etiquetado por imagen en Roboflow o Label Studio: sin fuente.
- Disponibilidad y límites actuales de la GPU gratuita de Colab: no verificados.

## 4. Voz sin conexión en el navegador, español e inglés

### Takeaway
Lo realista en 12 horas es `speechSynthesis` para hablar y Web Speech API para escuchar, con `processLocally` (reconocimiento en el dispositivo, Chrome 139 en adelante) cuando el equipo de demo lo soporte, y un botón o texto como respaldo. Vosk (modelo chico de español de 39 MB) y Whisper tiny (~41 MB cuantizado) son posibles pero suman integración y descarga; Piper es lo menos necesario.

### Cited Findings
- Chrome incorporó reconocimiento de voz en el dispositivo en la versión 139 (agosto de 2025); la propiedad `processLocally` figura como soportada de Chrome 139 a 154 — [caniuse](https://caniuse.com/mdn-api_speechrecognition_processlocally)
- `processLocally` se pone en `true` antes de empezar; por defecto es `false` — [MDN](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/processLocally)
- El objetivo declarado es que ni el audio ni la transcripción salgan a un servicio de terceros; usa paquetes de idioma (modelos SODA) que se instalan con `SpeechRecognition.install()` — [Intent to Ship, blink-dev](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM/m/TQpe9shjCgAJ)
- En derivados de Chromium puede no funcionar: en Brave `available()` responde «downloading» y nunca baja nada — [brave-browser #55414](https://github.com/brave/brave-browser/issues/55414)
- Vosk: `vosk-model-small-es-0.42` pesa 39 MB, Apache 2.0, pensado para Android y Raspberry Pi; el modelo grande de español pesa 1,4 GB — [alphacephei.com/vosk/models](https://alphacephei.com/vosk/models)
- vosk-browser: build WebAssembly de Vosk para el navegador, última versión encontrada 0.0.8; carga el modelo como `model.tar.gz` — [ccoreilly/vosk-browser](https://github.com/ccoreilly/vosk-browser)
- Whisper tiny multilingüe para Transformers.js: codificador cuantizado 10,1 MB + decodificador cuantizado 30,7 MB (≈41 MB); en fp16, 16,5 MB + 59,6 MB — [Xenova/whisper-tiny](https://huggingface.co/Xenova/whisper-tiny/tree/main/onnx)
- Piper en el navegador: existe un paquete WASM — [Mintplex-Labs/piper-tts-web](https://github.com/Mintplex-Labs/piper-tts-web)

### Inferences
- El equipo ya tiene `src/voz.ts` y `src/asistente.tsx`: lo barato es agregar inglés (`lang = 'en-US'`) y probar `processLocally` en el teléfono de la demo. Si el paquete de idioma español no está disponible en el dispositivo, cae al reconocimiento normal (con red) y se dice en voz alta en el pitch.
- Para el bono «edge/offline» lo que puntúa es la IA de visión sin conexión; la voz sin conexión es un extra. No arriesgar horas en Vosk o Whisper salvo que la voz sea el corazón de la idea.
- Si hiciera falta voz 100% sin red y `processLocally` falla: Vosk chico de español (39 MB) con una gramática cerrada de comandos es más liviano y rápido que Whisper para órdenes cortas.
- El bono de español + inglés se cubre con textos (el proyecto ya tiene i18n con inglés) y `speechSynthesis` con la voz del sistema; no hace falta TTS neuronal.

### Gaps
- No se confirmó en una fuente primaria que el reconocimiento por defecto de Chrome (sin `processLocally`) mande el audio a un servidor; es lo que se asume en general, «NO VERIFICADO» en esta sesión.
- Qué idiomas tienen paquete en el dispositivo en Chrome para Android (¿es-US, es-ES?): no encontrado. Probarlo en el equipo real.
- Tamaño del modelo chico de inglés de Vosk y de las voces de Piper en español: no confirmados (una fuente secundaria habla de 15–75 MB por voz).
- Calidad de Whisper tiny en español boliviano y su velocidad en un teléfono: sin datos.

## 5. Para cada familia: el baseline sin IA más fuerte, la métrica, cuántos casos y cómo mostrarlo en 15 segundos

### Takeaway
Las familias 1, 2 y 5 admiten la comparación más limpia (exactitud y macro-F1 de un clasificador contra reglas de color/forma sobre las mismas fotos), igual que GranoScan. La 6 es la más débil para el criterio de IA porque el optimizador de rutas es algoritmo clásico; la 3 y la 4 no tienen verdad de referencia medible en el evento sin instrumentos.

### Cited Findings
- La estimación de volumen de residuos desde una sola vista con segmentación + profundidad monocular + nube de puntos reporta MAPE de 8,60% (un residuo), 9,23% (varios), 8,91% promedio, con reescalado manual de distancias como limitación — [disertación UFPA 2024](https://www.repositorio.ufpa.br/bitstream/2011/16755/1/Dissertacao_EstimativaVolumetricaResiduos.pdf)
- Un estudio de 2020 sobre una app de celular para contenedores concluye que el enfoque de una sola imagen no funciona porque la superficie de la basura es tridimensional, y usa fotogrametría de varias imágenes — [ISPRS Annals V-2-2020](https://isprs-annals.copernicus.org/articles/V-2-2020/329/2020/)
- Una patente describe medir calidad de aceite por tono y saturación contra una carta de color de calibración en la misma foto (es decir: el método «sin IA» ya es el estado del arte ahí) — [US9599553](https://patents.google.com/patent/US9599553)
- VROOM/ORS Optimization existe como endpoint público con cuota gratuita — [openrouteservice, restricciones](https://openrouteservice.org/restrictions/)

### Inferences

| Familia | Baseline sin IA más creíble | Métrica | Casos de prueba honestos | Demo en 15 s |
|---|---|---|---|---|
| 1. Lote de reciclables → composición → precio | Reglas HSV + forma por pieza (transparente/azulado = PET, marrón mate = cartón, brillo especular = lata), las mismas que escribiría un programador; segundo baseline: «todo vale lo del material mayoritario» | Exactitud y macro-F1 por pieza; error absoluto en % de composición por lote; error en Bs por lote | 100–150 piezas de objetos no vistos + 10–15 lotes | Una foto, dos columnas: «Reglas» y «Red propia», con las piezas mal clasificadas marcadas en teja y el precio que da cada una |
| 2. Merma de frutas/verduras → destino | Umbral de color: % de píxeles marrones/negros sobre la pieza → fresca / descuento / animal / compost | Exactitud y macro-F1 en 3–4 destinos; matriz de confusión (lo grave: mandar podrido a venta) | 80–120 piezas de 3–4 productos | La misma banana: la regla dice «compost» por las manchas de la cáscara, el modelo dice «venta con descuento» |
| 3. Aceite usado | Carta de color impresa en la foto + umbral de luminosidad/tono (método de la patente). Es difícil que la IA le gane | MAE contra una escala de referencia; exactitud en 3 niveles | Imposible sin medidor de TPC; solo niveles hechos a mano (aceite nuevo, mezclas) | Poco convincente: la «IA» no agrega sobre el umbral |
| 4. Botadero → volumen → viajes | Geometría con objeto de referencia: la persona marca ancho y alto y se asume un semielipsoide o un cono; contra máscara + profundidad monocular | MAE y MAPE en m³; error en número de viajes | 10–15 pilas con volumen conocido (cajas, bolsas contadas, un montón armado y medido) | Dos números junto al real: «Geometría 3,1 m³ · Modelo 2,4 m³ · Medido 2,2 m³» |
| 5. Triaje de RAEE o llantas | Lista de chequeo manual o árbol de reglas; para RAEE, búsqueda por texto del modelo impreso; para llantas, profundidad del dibujo con una moneda | Exactitud y macro-F1 por categoría; para llantas, sensibilidad en «no reutilizable» | 60–100 objetos | Foto → categoría y destino, al lado del resultado del árbol de reglas |
| 6. Rutas de recolección | Vecino más cercano (o la ruta fija actual) contra VROOM/OR-Tools. **Ojo: el optimizador es investigación operativa clásica, no IA.** La IA tendría que estar en otra parte (predecir llenado, leer reportes en texto libre) | % de km y de minutos ahorrados sobre las mismas paradas; si hay predicción, MAE del llenado | 20–30 instancias (conjuntos de paradas) con calles reales de OSM | Mapa con dos trazos y dos cifras de km |
| 7. Emparejar subproductos | Coincidencia de palabras clave / BM25 con sinónimos a mano, contra embeddings multilingües | Precisión en el top 3 y MRR; casos donde la palabra no coincide («afrecho» ↔ «salvado», «viruta» ↔ «aserrín») | 40–60 consultas con respuesta correcta anotada por otra persona | Escribir «cascarilla de arroz»: palabras clave devuelve 0, embeddings devuelve la ladrillera que pide «biomasa para horno» |

- **Cuántos casos y cómo decirlo con n chico** (cuentas propias, intervalo de Wilson al 95%): 27 de 30 aciertos (90%) → entre 74% y 97%; 45 de 50 → entre 79% y 96%; 90 de 100 → entre 83% y 94%. Con 30 casos la frase honesta es «27 de 30, en fotos que el modelo nunca vio», no «90% de exactitud». Con 100 casos ya se puede decir el porcentaje con su rango.
- La comparación es **pareada** (los dos métodos sobre las mismas fotos): conviene mostrar la tabla 2×2 «acierta IA / acierta regla» y cuántos casos gana cada uno; es más convincente que dos porcentajes sueltos y admite la prueba de McNemar si alguien pregunta.
- Dar al baseline su mejor versión (afinar los umbrales con el mismo conjunto de entrenamiento que la red) y decirlo: un baseline flojo a propósito le resta puntos al criterio de «IA pertinente».
- Si el baseline gana o empata (probable en 3, posible en 4), decirlo y dejar la regla: también es un resultado honesto, pero la idea pierde el criterio de 25 puntos.
- Para los 15 segundos: la comparación corre en vivo sobre **una** foto elegida de antemano donde difieren, y debajo la tabla con el total del conjunto de prueba (ya calculada). El número grande es el del conjunto, no el de la foto.

### Gaps
- No se buscó literatura específica de exactitud de reglas HSV contra CNN en clasificación de reciclables; la tabla es criterio propio.
- No hay fuente sobre precios de reciclables en Santa Cruz en estas notas (le toca a otro investigador); sin tabla de precios verificada, el «precio» de la familia 1 es un supuesto.
- No se verificó si el jurado acepta «predicción de llenado» como IA suficiente para la familia 6.

## 6. Volumen o peso desde una sola foto de celular: métodos realistas y errores publicados

### Takeaway
Lo publicado más cercano (segmentación + profundidad monocular + nube de puntos, con reescalado manual) da un error porcentual medio de alrededor del 9% en volumen de residuos; con LiDAR de iPhone o varias fotos se baja a menos del 5%. Con una sola foto de un Android común, sin referencia de escala, no hay forma de dar metros cúbicos: hace falta un objeto de tamaño conocido en la escena.

### Cited Findings
- Una sola vista, residuos urbanos, pipeline segmentación → profundidad → nube de puntos: MAPE 8,60% (un residuo), 9,23% (varios), 8,91% promedio; R² 95,11% y 87,64%; limitaciones: reescalado manual de distancias y pocos datos — [disertación UFPA 2024](https://www.repositorio.ufpa.br/bitstream/2011/16755/1/Dissertacao_EstimativaVolumetricaResiduos.pdf); versión de congreso — [WCAMA 2024](https://sol.sbc.org.br/index.php/wcama/article/view/29423)
- LiDAR de iPhone en pilas de acopio: MAPE de 0,56% a 1,88% en formas regulares y 4,45% en una pila irregular de arena — [ISPRS Archives XLVIII-M-10-2025](https://isprs-archives.copernicus.org/articles/XLVIII-M-10-2025/91/2026/)
- Fotogrametría con varias fotos de celular en pilas: error de menos de ~3% según un proyecto de maestría de Graz — [TU Graz SPSC](https://www.spsc.tugraz.at/student-projects/stockpile-columne-estimation-using-photogrammetry.html)
- Una sola imagen «no funciona» para la superficie tridimensional de la basura en contenedores; usan varias imágenes — [ISPRS Annals V-2-2020](https://isprs-annals.copernicus.org/articles/V-2-2020/329/2020/)
- Structure from Motion para volumen de residuos de construcción y demolición (parámetros a optimizar, varias imágenes) — [ISARC/IAARC](https://www.iaarc.org/./publications/fulltext/127_Optimizing_Structure_from_Motion_Parameters_for_Volume_Estimation_of_Construction_and_Demolition_Waste.pdf)
- Depth Anything V2 Small corre en ONNX con 19–27 MB cuantizado y licencia Apache-2.0 — [onnx-community](https://huggingface.co/onnx-community/depth-anything-v2-small/tree/main/onnx)

### Inferences
- Depth Anything V2 da profundidad **relativa**, no métrica: para pasar a metros hay que escalar con algo conocido en la foto (una persona, una pala, una hoja A4, una llanta, una bolsa de tamaño estándar). Ese «reescalado manual» es justo la limitación que declara el trabajo de la UFPA.
- El 9% publicado es en condiciones de laboratorio con escala puesta a mano. En un botadero real, con una cara oculta de la pila, esperar bastante más; lo honesto es entregar un rango («entre 2 y 3 volquetas») y no un número con decimales.
- Peso = volumen × densidad aparente, y la densidad de residuos mezclados varía mucho según la composición: el error de peso es mayor que el de volumen. Sin tabla de densidades con fuente, no prometer kilos.
- En la demo de 1 minuto no se puede validar un botadero: habría que mostrar una pila chica medida (cajas o bolsas contadas) sobre el escenario. Es la familia más difícil de demostrar con «casos reales medidos en el hackathon».
- Alternativa más robusta que una foto: un video corto caminando alrededor (varias vistas) es lo que la literatura sí respalda, pero no entra en 12 horas en el navegador.

### Gaps
- No se encontró ningún estudio que reporte error de volumen de **pilas de basura en la calle** con una sola foto de celular sin escala manual.
- Densidades aparentes de residuos sólidos urbanos para Bolivia: sin fuente en estas notas.
- Errores por etapa (segmentación vs. profundidad) del trabajo de la UFPA: no leídos.

## 7. El uso más barato y sensato de un LLM

### Takeaway
Claude Haiku 5.5 cuesta 0,10 USD por millón de tokens de entrada y 0,50 USD por millón de salida (precios leídos hoy), así que el costo no es el problema: el criterio «pocos tokens» se gana dejando el LLM fuera del camino principal y usándolo solo donde hay texto libre o explicación bilingüe, con el conteo de tokens a la vista.

### Cited Findings
- Claude Haiku 5.5 (prompts de hasta 100.000 tokens): 0,10 USD/MTok de entrada, 0,50 USD/MTok de salida; lectura de caché 0,01 USD/MTok; por encima de 100.000 tokens, 0,50 y 2,50 — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- Claude Haiku 4.5: 1 USD/MTok de entrada y 5 USD/MTok de salida — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- La Batch API descuenta 50% (Haiku 5.5: 0,05 / 0,25 USD/MTok) — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- No hay capa gratuita ni créditos de prueba en la API; la compra mínima de créditos es de 5 USD — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- Los modelos Claude 4.7 y posteriores usan un tokenizador que produce alrededor de 30% más tokens para el mismo texto; para saber cuántos tokens usa una solicitud en un modelo, contarla con el endpoint de conteo de tokens y ese modelo — [Anthropic, Pricing](https://platform.claude.com/docs/en/about-claude/pricing)
- Cada respuesta trae un objeto `usage` con `input_tokens`, `output_tokens`, `cache_read_input_tokens` y `cache_creation_input_tokens` — [Anthropic, Pricing (ejemplos de `usage`)](https://platform.claude.com/docs/en/about-claude/pricing)
- El conteo previo se hace con el endpoint de token counting (`POST /v1/messages/count_tokens`) — [Anthropic, Token counting](https://platform.claude.com/docs/en/build-with-claude/token-counting)

### Inferences
- Cuenta de ejemplo (propia): una llamada de 400 tokens de entrada y 150 de salida en Haiku 5.5 cuesta 0,000115 USD; mil llamadas, unos 0,12 USD. Se puede decir en el pitch «cada consulta al modelo de lenguaje cuesta alrededor de una centésima de centavo de dólar», aclarando que es un cálculo con precios de lista.
- **Dónde suma de verdad:** entender texto libre o voz («tengo como media volqueta de cascarilla, ¿quién la quiere?») y pasarlo a campos; explicar el resultado en español e inglés para quien no lee la tabla; normalizar descripciones de subproductos antes de calcular embeddings (familia 7); resumir reportes ciudadanos (familia 6).
- **Dónde sería gratuito (y resta puntos):** clasificar la foto (lo hace el modelo local, sin red y sin costo), calcular el precio o el descuento (tabla y aritmética), elegir el destino cuando es una regla fija, optimizar la ruta.
- **Cómo reportar tokens:** guardar el `usage` de cada llamada en una tabla de Supabase y mostrar en el panel «llamadas, tokens de entrada, tokens de salida, costo estimado» y, sobre todo, «% de operaciones resueltas sin LLM». Ese último número es el argumento de «bajo uso de tokens».
- Proyecto actual: el LLM pasa por la función `asistente` de Supabase con una clave de OpenAI en sus secretos. Nada obliga a cambiar de proveedor; el patrón de medición (campo `usage` de la respuesta) es el mismo. Si se cambia a Haiku, la clave va igual en los secretos de la función, nunca en la app.
- Técnicas baratas: prompt de sistema corto y fijo, salida estructurada corta (JSON con pocos campos), `max_tokens` bajo, y resolver primero con reglas locales (el asistente ya entiende comandos sin LLM) dejando el LLM solo para lo que no encaja.

### Gaps
- No se compararon precios con otros proveedores (OpenAI, Gemini) en esta sesión.
- No se verificó la calidad de Haiku 5.5 en español boliviano ni en quechua/aymara/guaraní.
- No se investigaron LLM chicos dentro del navegador (WebLLM, Gemini Nano en Chrome) como alternativa sin tokens; quedaría como opción a explorar para reforzar el bono de edge.

## 8. Stack abierto de rutas y geodatos que funcione en Santa Cruz de la Sierra

### Takeaway
Para un prototipo alcanza con la API pública de openrouteservice (direcciones, matriz y optimización con VROOM detrás, con cuota diaria gratuita) o el servidor de demostración de OSRM, pero ninguno da garantías: para la demo hay que precalcular y guardar las respuestas. La cobertura de OpenStreetMap en Santa Cruz y los datos de GeoBolivia no se verificaron en esta sesión.

### Cited Findings
- openrouteservice, plan estándar gratuito (por día / por minuto): Direcciones 2.000 / 40; Optimización 2.500 / 60 (según una fuente secundaria que cita la página oficial; para Matriz aparecen dos cifras, 500 / 40 y 2.500 / 60: **inconsistente, confirmar**) — [openrouteservice, API Restrictions](https://openrouteservice.org/restrictions/); [openrouteservice, Plans](https://openrouteservice.org/plans/)
- openrouteservice tiene un plan colaborativo con límites más altos para uso humanitario, académico, gubernamental o sin fines de lucro (Direcciones 10.000 / 60) — [openrouteservice, Plans](https://openrouteservice.org/plans/)
- Usuarios reportan errores 429 ocasionales aun con pausas entre solicitudes — [foro de openrouteservice](https://ask.openrouteservice.org/t/rate-limiter-help/6109)
- OSRM: el servidor de demostración actual lo aloja el grupo alemán de OSM (FOSSGIS) con sus propios términos; sin garantías, sin uso excesivo, y bloquean a quien afecte la estabilidad — [OSRM, API Usage Policy](https://github.com/Project-OSRM/osrm-backend/wiki/API%20Usage%20Policy)
- Para uso comercial del servidor de demostración de OSRM se exige que el producto sea de acceso público y con atribución; vender el acceso está prohibido — [OSRM, API Usage Policy](https://github.com/Project-OSRM/osrm-backend/wiki/API%20Usage%20Policy)
- Para trabajo en lote, los mantenedores de OSRM recomiendan levantar un servidor propio — [lista osrm-talk, 2019](https://lists.openstreetmap.org/pipermail/osrm-talk/2019-November/001809.html)
- Geofabrik publica extractos de OSM y datos listos para ruteo con OSRM y GraphHopper — [Geofabrik](https://www.geofabrik.de/en/data/routing.html)

### Inferences
- Camino más corto para la familia 6: pedir la matriz de tiempos a ORS u OSRM una vez por instancia, guardarla en Supabase, y resolver el orden de paradas **en el navegador** con una heurística propia en TypeScript (vecino más cercano + 2-opt). Para 20–40 paradas eso es instantáneo, funciona sin conexión una vez guardada la matriz y evita depender de OR-Tools en WASM.
- El endpoint de optimización de ORS (VROOM) sirve como «referencia buena» contra la cual comparar la heurística propia y el vecino más cercano.
- Riesgo de demo: wifi del evento + API pública con límite por minuto. Todas las respuestas de ruteo de los casos de la demo se guardan antes; la app las lee de caché.
- Como el ruteo es clásico, esta familia solo compite en el criterio de IA si agrega una predicción aprendida (llenado de contenedores, generación por zona) y ahí no hay datos históricos de Santa Cruz a la vista: sería con datos simulados, lo que choca con «casos reales».
- Levantar OSRM propio con el extracto de Bolivia es posible en una laptop, pero es un trabajo pesado más en una máquina donde la regla del proyecto es uno a la vez; no vale la pena para la final.

### Gaps
- Cobertura y calidad de OSM en Santa Cruz de la Sierra (calles de los anillos exteriores, sentidos, barrios nuevos): **no verificada**. Revisar a ojo en openstreetmap.org antes de elegir esta familia.
- GeoBolivia (https://geo.gob.bo): no se comprobó qué capas de residuos, distritos o botaderos ofrece ni si el servicio responde hoy. «NO VERIFICADO».
- Sentinel-2 por Copernicus Browser (https://browser.dataspace.copernicus.eu) y Google Earth Engine: no investigados; a 10 m por píxel solo servirían para botaderos grandes, no para microbasurales (afirmación sin fuente en esta sesión).
- VROOM (https://github.com/VROOM-Project/vroom) y OR-Tools (https://developers.google.com/optimization): no se verificó si hay build WASM mantenido de alguno. Valhalla: no investigado.
- Los límites por minuto del servidor de demostración de OSRM que circulan (5.000 solicitudes por minuto) son de 2019; no hay cifra actual.

## 9. Humano en el circuito e IA responsable: patrones que un jurado reconoce

### Takeaway
El equipo ya tiene casi todo el patrón en GranoScan (resultado editable, foto como evidencia, IA opcional, todo en el teléfono); para residuos hay que sumar un estado «revisar» por umbral de confianza, el difuminado de caras y placas en el dispositivo y la atribución de licencias de datos y modelos.

### Cited Findings
- Reconocimiento de voz en el dispositivo: el objetivo declarado por Chrome es que ni el audio ni la transcripción salgan a un tercero (argumento de privacidad citables si se usa `processLocally`) — [Intent to Ship, blink-dev](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM/m/TQpe9shjCgAJ)
- Licencias que obligan a atribuir o limitan el uso: RealWaste CC BY 4.0 — [UCI](https://archive.ics.uci.edu/dataset/908/realwaste); ZeroWaste CC BY-NC 4.0 (no comercial) — [waste-datasets-review](https://github.com/AgaMiko/waste-datasets-review); AerialWaste CC BY más los términos de Google Earth — [Zenodo](https://zenodo.org/records/12607190); YOLO11 AGPL-3.0 — [Hugging Face, Ultralytics/YOLO11](https://huggingface.co/Ultralytics/YOLO11/blob/main/README.md); Depth Anything V2 Small Apache-2.0 — [onnx-community](https://huggingface.co/onnx-community/depth-anything-v2-small)
- Datasets raspados de la web traen sesgos declarados por quienes los usan (clases que no parecen basura real) — [model card en Hugging Face](https://huggingface.co/kendrickfff/my_resnet50_garbage_classificationv1.2)

### Inferences
Patrones concretos, en orden de costo de implementación:
- **Umbral de confianza con estado «Revisar».** Si la probabilidad máxima de una pieza es menor que un umbral (elegido en el conjunto de validación, no a ojo), la pieza va marcada en teja y no entra en el cálculo hasta que alguien la confirme. Mostrar en el panel cuántas se mandaron a revisar y la exactitud en las que sí se decidieron (cobertura contra exactitud).
- **Resultado editable antes de confirmar.** Nada se guarda ni se paga hasta que la persona toca «Confirmar»; cada corrección se guarda como dato (qué dijo el modelo, qué puso la persona).
- **Las correcciones mejoran el modelo, con consentimiento.** Las fotos corregidas quedan como candidatas para reentrenar; decir quién las revisa antes.
- **Rastro de auditoría con foto.** Foto, resultado del modelo, versión del modelo, corrección, quién confirmó, fecha y hora. Es exactamente la boleta de GranoScan.
- **Privacidad en el dispositivo.** La foto se analiza en el teléfono y solo sube si la persona confirma; para fotos en vía pública (botaderos), difuminar caras y placas antes de subir. Opción barata: herramienta de recorte/tapado manual obligatoria antes de enviar; opción automática: detector de caras de MediaPipe en el navegador (no verificado en esta sesión). No publicar ubicación exacta de viviendas.
- **Decir lo que el modelo no sabe.** Clase «otro / no reconozco»; ficha del modelo de una pantalla: con qué fotos se entrenó, cuántas, dónde falla (la matriz de confusión real), fecha.
- **No decidir sobre personas.** El modelo sugiere precio o destino; no sanciona ni denuncia. En la familia 4, el reporte lo valida una persona antes de llegar a una autoridad.
- **Atribución.** Pantalla «Datos y licencias» con cada dataset y modelo, su licencia y enlace; evitar los de licencia no comercial o desconocida en lo que se despliega (usarlos, como mucho, para preentrenar y declararlo).
- **Recicladores de base.** Si la app fija precios o clasifica el material que entrega una persona, el criterio tiene que ser visible para ella (qué se contó y por qué), igual que la boleta con QR.
- En el minuto de demo: hacer fallar al modelo a propósito con un objeto raro, ver el estado «Revisar», corregir con un toque. Eso demuestra el criterio de 10 puntos en cinco segundos.

### Gaps
- No se buscaron marcos formales (UNESCO, OCDE, normativa boliviana de datos personales) para citar en el pitch; si el jurado valora referencias, falta ese respaldo.
- Detector de caras y de placas en el navegador (MediaPipe Face Detector, tamaño y licencia): no verificado en esta sesión.
- No se encontró la rúbrica detallada de «uso responsable» del hackathon en estas notas; los patrones se eligieron por criterio propio.
