# Datos económicos para la calculadora de viabilidad

Nota de investigación del 5-dic-2026. Reúne los insumos de una calculadora que estima cuánto cuesta y cuánto ahorra desviar la fruta sobrante del Nuevo Abasto, que hoy va al relleno sanitario, hacia donación, alimento animal o compost.

Estados que se usan:
- **Verificada**: abrí la fuente y leí el dato.
- **[SOLO BUSCADOR]**: lo vi solo en el resumen del buscador.
- **[SUPUESTO]**: no encontré el dato. El valor propuesto es una estimación y se explica cómo se calculó.

Todas las fuentes se consultaron el 5-dic-2026. Junto a cada una va su fecha de publicación.

---

## 1. Lo que paga la alcaldía por tonelada de basura (Santa Cruz de la Sierra)

### La cifra principal: Diagnóstico Nacional 2026

La fuente más sólida es el **Diagnóstico Nacional de la Gestión Integral de Residuos Sólidos en Bolivia**:
- autores: Ministerio de Desarrollo Productivo, Rural y Agua y Helvetas (proyecto Basura Cero), con información de EMACRUZ;
- el PDF se creó el 15-may-2026, pero la mayoría de sus datos son de la **gestión 2022**;
- fuente: [PDF en helvetas.org](https://www.helvetas.org/Publications-PDFs/Latin-America/Bolivia/basura_cero/Publicaciones%202026/08-07-26/Diagn%C3%B3stico%20Nacional%20de%20Residuos.pdf). Las tablas son imágenes: las leí en las páginas 105 a 115 del PDF. **Verificada.**

**Tabla 24. Recolección y transporte (Bs/t), precio pagado al operador privado:**

| Ciudad | Bs/t |
|---|---|
| Santa Cruz de la Sierra (promedio) | **219,8** |
| El Alto | 225,7 |
| La Paz, carga manual en laderas | 205,9 |
| La Paz, promedio con carga mecanizada | 689,5 |
| Cochabamba (costo propio) | 342,9 |

**Tabla 25. Disposición final en relleno sanitario (Bs/t):**

| Ciudad | Bs/t |
|---|---|
| Santa Cruz de la Sierra (precio al operador) | **109,0** |
| Cochabamba (precio) | 105,0 |
| El Alto (precio) | 121,0 |
| La Paz (costo) | 128,7 |

**Tabla 26. Costo medio de todo el servicio de aseo, por tonelada** (barrido y limpieza, recolección y transporte, disposición final y otros):

| Ciudad | Bs/t |
|---|---|
| Santa Cruz de la Sierra | **513** |
| La Paz | 827 |
| Cochabamba | 608 |
| El Alto | 483 |

Otros datos del mismo documento:
- **Figura 34**, promedio nacional: recolección y transporte 258,2 Bs/t; disposición final 116,5 Bs/t; barrido 122,8 Bs/km.
- **Tabla 22**, presupuesto programado de aseo de Santa Cruz de la Sierra en 2022: **Bs 353.912.623**.
  - Dividido entre 1.889,5 t/día generadas da unos 513 Bs/t, lo que coincide con la Tabla 26.
  - El cálculo es mío.
- Generación de la ciudad: **1.889,5 t/día**. Ingreso al relleno: **1.613,9 t/día**, de las que unas 1.473 t llegan por el servicio de recolección.
- **Relleno sanitario**: complejo de San Miguel de los Junos (Paurito), en operación desde 2019 y con vida útil prevista hasta cerca de 2029.
  - Lo opera la **Asociación Accidental TILUCHI**. No es URBE.
  - EMACRUZ lo fiscaliza.
- **EMACRUZ terceriza todo el servicio.** El contrato reciente de barrido, recolección y transporte es de 84 meses, y el de disposición final de 30 meses.
- **Quién paga**: en las capitales, la alcaldía subvenciona en promedio el **69,8 %** del costo del aseo. La tasa se cobra en la factura de luz.

**Costo evitado para la calculadora.** Cada tonelada que no entra al circuito municipal ahorra al menos la recolección y transporte más la disposición final: 219,8 + 109,0 = **328,8 Bs/t**.
- Si se toma el costo medio completo, que incluye barrido, el ahorro sube a 513 Bs/t.
- Para una calculadora conservadora, mejor usar **≈ 329 Bs/t**.
- Ojo: los precios son de 2022 y los contratos tienen fórmulas de reajuste, así que el costo de 2026 probablemente es mayor. No encontré la cifra de 2026.

### Contratos, operadoras y deudas, 2022–2026

- **Contrato del sector A (oeste), adjudicado el 22-nov-2022** a la Asociación Accidental Piraí: **Bs 1.293.043.070,91 por 8 años** (2.922 días). Son unos **Bs 161,6 millones al año**; el cálculo es mío.
  - La nota no da toneladas ni precio por tonelada.
  - El plazo (8 años) no coincide con los 84 meses que menciona el Diagnóstico.
  - Fuente: [eju.tv / El Deber, 22-nov-2022](https://eju.tv/?p=3171794). **Verificada.**
- **Operadoras actuales**: Piraí en el oeste y El Diez-Ecolimpio en el este.
  - Emacruz dice que el servicio se paga 50 % con la tasa en la factura de luz y 50 % con aportes de la alcaldía.
  - El concejal José Alberti estima la **deuda por el aseo en Bs 200 millones**. Emacruz reconoce la deuda, pero no da una cifra.
  - Fuente: [eju.tv, 30-dic-2025](https://eju.tv/2025/12/santa-cruz-la-basura-se-esparce-por-la-ciudad-empresa-lo-atribuye-al-feriado-falta-de-pago-y-lluvia/). **Verificada.**
- **Paro de Piraí del 21 al 25 de abril de 2026**, por al menos **8 meses de deuda**. Volvió al trabajo tras un pago parcial, cuyo monto no se publicó.
  - Fuente: [eju.tv, 25-abr-2026](https://eju.tv/?p=4960580). **Verificada.**
- **Sin alza de la tasa en 2026**: la alcaldía anunció que no subirá la tasa de aseo, aunque un nuevo decreto permite reajustar el precio a los operadores.
  - La ciudad tiene dos operadoras de recojo y una tercera de disposición final, y recoge «cerca de 2.000 toneladas» por día.
  - Fuente: [eju.tv / Unitel, 27-jul-2026](https://eju.tv/?p=5047828). **Verificada.**
- **Dato antiguo, solo como referencia histórica**: en 2019 se pagaban **Bs 121,13/t** a Vega-Solví, frente a Bs 41,55/t al operador anterior (SUMA).
  - Fuente: [eju.tv / El Deber, 26-feb-2019](https://eju.tv/?p=1296887). **Verificada.**
  - No sirve para 2026.

---

## 2. Maíz amarillo duro, alimento balanceado y equivalencia de la fruta

### Precio del maíz en Santa Cruz

**No encontré un precio publicado en Bs por quintal para 2026.** Lo más cercano:

- **25-nov-2025**: en Santa Cruz, el quintal pasó de Bs 70 a un máximo de **Bs 140**. En otros departamentos cuesta más por el transporte.
  - Bolivia produjo unas 600.000 t y le faltan unas 600.000 t al año.
  - Fuente: [Publiagro](https://publiagro.com.bo/2025/11/el-maiz-no-alcanza-bolivia-produce-solo-la-mitad-de-lo-que-necesita/). **Verificada.**
- **Febrero de 2025**: el maíz subvencionado de EMAPA costaba Bs 75 el quintal en Santa Cruz y Bs 70 en el resto del país. EMAPA lo compraba a Bs 110–115.
  - Fuentes: [Correo del Sur, 5-feb-2025](https://correodelsur.com/economia/20250205/emapa-y-representantes-del-sector-avicultor-fijan-entre-bs-75-y-bs-70-el-precio-del-quintal-de-maiz.html) y [eju.tv](https://eju.tv/?p=4649954). **[SOLO BUSCADOR].**
  - Ese maíz cubre poca demanda: un gremio habla de cerca del 10 % de la avícola.
- **Octubre de 2025**: en el mercado paralelo de Cochabamba, el maíz pasaba de Bs 150 por quintal.
  - Fuente: [ground.news](https://ground.news/article/porcinocultores-denounce-overprice-of-maize-and-demand-urgent-supply). **[SOLO BUSCADOR].**
- **FAO GIEWS, 12-nov-2026**: «In the Plurinational State of Bolivia, wholesale yellow maize prices increased in October, following the removal of the diesel subsidy in September 2026», y estaban «close to their year‑earlier levels».
  - Fuente: [resumen regional de América del Sur](https://www.fao.org/giews/food-prices/regional-roundups/detail/es/c/1760852/). **Verificada.**
  - Es decir, el precio de octubre de 2026 se parece al de octubre de 2025.
- **Unidad**: en Bolivia, el quintal equivale a 100 libras, unos 46 kg. **[SOLO BUSCADOR]** (Tridge usa «quintal de 46 kg»).

**Valor propuesto: Bs 130 por quintal**, unos **Bs 2,83/kg**. **[SUPUESTO]**
- Es el punto medio entre el máximo de Bs 140 de noviembre de 2025 en Santa Cruz y el rango de Bs 105–150 de los reportes de 2025.
- La FAO indica que en octubre de 2026 el nivel era similar al del año anterior.
- Conviene confirmarlo con la CAO, ANAPO o una casa de forrajes del Abasto.

### Alimento balanceado para cerdos

**No encontré un precio en Bolivia para 2026.**
- **[SUPUESTO]**: si se necesita, se puede estimar como maíz más un 30–50 % por la soya y los núcleos.
- Para la calculadora alcanza con comparar contra el maíz, que es el principal ingrediente energético.

### Materia seca y energía (Feedipedia, INRA-CIRAD-AFZ-FAO)

Valores para cerdos en crecimiento, tomados de las tablas de cada ficha en [feedipedia.org](https://www.feedipedia.org). Varios de ellos Feedipedia los calcula con ecuaciones; van marcados con «*». **Verificada** (leí las tablas).

| Alimento (ficha) | MS (% tal cual) | EB (MJ/kg MS) | ED cerdo (MJ/kg MS) | Fuente |
|---|---|---|---|---|
| Maíz en grano, Centro y Sudamérica | 86,7 | 18,7* | 16,5* | [node/11664](https://www.feedipedia.org/node/11664) |
| Banana madura con cáscara, fresca | 21,9 | 17,1* | 14,2* | [node/11811](https://www.feedipedia.org/node/11811) |
| Banana madura sin cáscara, fresca | 30,5 | 16,9* | 15,2* | [node/11812](https://www.feedipedia.org/node/11812) |
| Tomate, fruto fresco | 7,3 | sin dato | **sin dato** | [node/12903](https://www.feedipedia.org/node/12903) |
| Papaya, fruto | 8,2 | 17,1* | 12,2* | [node/11550](https://www.feedipedia.org/node/11550) |
| Cítricos, frutos frescos | 15,8 | 18,1* | 15,5* | [node/12839](https://www.feedipedia.org/node/12839) |
| Naranja, fruto fresco | 13,5 | 17,6* | 13,3* | [node/12414](https://www.feedipedia.org/node/12414) |

Para el tomate fresco, Feedipedia no da energía para cerdos. Para la equivalencia uso el valor de la papaya, **12,2 MJ ED/kg MS** [SUPUESTO], porque ambas son frutas acuosas con fibra moderada.

**Kilos de fruta fresca que equivalen a 1 kg de maíz.** El maíz tiene 0,867 × 16,5 = 14,31 MJ ED/kg tal cual.

| Fruta | Por materia seca | Por energía digestible (cerdo) |
|---|---|---|
| Banana madura con cáscara | 3,96 kg | **4,6 kg** |
| Banana sin cáscara | 2,84 kg | 3,1 kg |
| Tomate | 11,9 kg | 16,1 kg [SUPUESTO por la ED] |
| Papaya | 10,6 kg | **14,3 kg** |
| Cítricos (promedio) | 5,5 kg | **5,8 kg** |
| Naranja | 6,4 kg | 8,0 kg |

**Uso en la calculadora**: valor de la fruta como alimento = precio del maíz ÷ kg equivalentes.
- Ejemplo con maíz a Bs 2,83/kg: la banana con cáscara vale unos **Bs 0,61/kg** y la papaya unos **Bs 0,20/kg** como reemplazo energético.
- Es un techo: la fruta no aporta la proteína del maíz y además tiene costo de flete.

---

## 3. Flete de carga en Santa Cruz (2026)

### Precio del diésel (Verificada)

- **D.S. 5716**: quitó la subvención y fijó el precio final en **Bs 17,95/L**, frente a Bs 9,80 antes, con ajustes cuando la referencia internacional varía ±5 %.
  - Fuente: [Correo del Sur, 19-sep-2026](https://correodelsur.com/economia/20260919/el-nuevo-precio-del-diesel-en-bolivia-es-de-bs-17-95-el-litro.html).
- **El precio ya no es fijo**: el D.S. 5741 pasó a usar promedios de cotizaciones, y la RA 050 de la ANH es la vigente.
  - Se vendió a Bs 17,95 hasta el 23-nov, a **Bs 20,57** el 24-nov y a **Bs 18,86** desde el 30-nov-2026.
  - Fuente: [Correo del Sur, 1-dic-2026](https://correodelsur.com/economia/20261201/diesel-gobierno-emitio-por-lo-menos-7-normas.html).
- Para la calculadora: **Bs 18,86/L**, con un rango de 17,95 a 20,57.

### Fletes

**No encontré tarifas por viaje ni por km para camionetas o camiones chicos dentro de la ciudad.** Referencias de carga pesada:

- **Correo del Sur, 26-oct-2026**:
  - ANAPO dice que los fletes del agro subieron **entre 40 % y 45 %**;
  - el flete de soya a Arica pasó de Bs 1.200 a Bs 1.550 por tonelada;
  - el consumo de diésel solo se informa por viaje: unos 1.500 L a Chile.
  - Fuente: [nota](https://correodelsur.com/economia/20261026/diesel-caro-y-menos-carga-golpea-a-los-transportistas.html). **Verificada.**
- **La Paz, 26-nov-2026**: la Cámara de Transporte anunció un alza de **8 a 10 %** en los costos de transporte departamental y nacional.
  - Fuente: [eju.tv](https://eju.tv/?p=5156984). **Verificada.**
- **Consumo de un camión liviano**: los Hino serie 300 se anuncian con 15,6 a 20 L/100 km, es decir 4,9 a 6,4 km/L.
  - Fuente: [carsguide.com.au](https://www.carsguide.com.au/car-advice/q-and-a/what-is-the-fuel-consumption-of-a-hino-300-71059). **[SOLO BUSCADOR].**

### Estimación para la calculadora [SUPUESTO]

Camión de 3 a 5 t que va del Abasto a un destino a 30 km, ida y vuelta (60 km):

| Concepto | Supuesto | Monto |
|---|---|---|
| Diésel | consumo **0,18 L/km** (mitad del rango anunciado del Hino 300) × 60 km × Bs 18,86 | Bs 204 |
| Chofer y ayudante, medio día | 2 × medio jornal de un salario mínimo con cargas (unos Bs 160/día) | Bs 160 |
| Desgaste, llantas, mantenimiento y margen | **≈ Bs 1,5/km** | Bs 90 |
| **Total** | | **≈ Bs 450 por viaje** |

- Fórmula general: **flete = km ida y vuelta × (0,18 × precio del diésel + 1,5) + Bs 160**.
- Para un destino a 15 km sale cerca de **Bs 310**.
- Hay que reemplazar estos valores por tres cotizaciones de fleteros del Abasto.

---

## 4. Cobros de basura a las comerciantes del Nuevo Abasto y volumen

- **Volumen, Verificada**: el Nuevo Abasto genera «**más de 20 toneladas de residuos orgánicos**» por día.
  - Fuente: [Swisscontact, 28-abr-2026](https://www.swisscontact.org/es/noticias/nace-una-alternativa-sostenible-para-la-gestion-y-aprovechamiento-de-los-residuos-organicos).
  - En `docs/fuentes.md` figura «s/f, solo buscador»: **ya se puede marcar como verificada y fechada**.
  - La misma nota describe el colectivo Semilla Urbana: estibadores, 7 composteras, meta de rescatar 1.500 kg/mes de alimento en buen estado y de compostar 8 t en 2026.
- **Quién recoge, Verificada**: Emacruz hace recolección diferenciada de orgánicos en el Antiguo y el Nuevo Abasto para la planta municipal de compostaje del Jardín Botánico.
  - La planta tiene capacidad de hasta 7 t/día y opera desde abril de 2026.
  - Fuente: [Swisscontact, 14-may-2026](https://www.swisscontact.org/es/noticias/un-nuevo-rumbo-para-los-residuos-organicos-santa-cruz-inaugura-su-planta-de-compostaje).
  - No encontré quién recoge el resto de la basura del mercado ni cuántas toneladas.
- **Cobro a las comerciantes, Verificada pero de 2019**:
  - un dirigente de los mayoristas del nuevo Abasto dijo que pagan «hasta Bs 7» por día por la recolección de basura, y que la limpieza se hace «hasta seis veces al día»;
  - en el antiguo Abasto, los carniceros pagaban hasta Bs 350 de tasa de aseo;
  - fuente: [eju.tv, 11-mar-2019](https://eju.tv/?p=1302695);
  - en febrero de 2019 se propuso una tasa de **Bs 10 por día** para los mercados mayoristas: [eju.tv, 26-feb-2019](https://eju.tv/?p=1296887).
- **No encontré cobros vigentes en 2026** de sentaje ni de limpieza de la administración del Abasto.
  - **[SUPUESTO] Bs 7 por puesto y por día** como referencia, hasta preguntarlo en la visita (PRD §19).

---

## 5. Salario mínimo nacional 2026

- **Bs 3.300 por mes** desde enero de 2026, un 20 % más que los Bs 2.750 de 2025. Lo fija el D.S. 5516, publicado el 13-ene-2026.
  - Fuente: [Bloomberg Línea, 18-dic-2025](https://www.bloomberglinea.com/latinoamerica/bolivia/rodrigo-paz-aumenta-un-20-el-salario-minimo-en-bolivia/). **Verificada** (monto y vigencia).
  - Número y fecha del decreto: **[SOLO BUSCADOR]** ([Los Tiempos, 13-ene-2026](https://www.lostiempos.com/actualidad/pais/20260113/gobierno-afirma-que-decreto-5516-recibio-aceptacion-cob-sera-puesto)).
  - El gobierno anunció que revisaría el monto a fin de 2026. No encontré un anuncio para 2027.
- **Costo para quien contrata [SUPUESTO]**: 3.300 × (1 + 16,71 % de aportes patronales) × 13/12 por el aguinaldo ≈ **Bs 4.170 por mes**.
  - El 16,71 % es la suma habitual de CNS 10 %, riesgo profesional 1,71 %, vivienda 2 % y aporte solidario 3 %. No la verifiqué en esta búsqueda.

---

## 6. Tipo de cambio (fines de 2026)

- **Oficial**: el BCB publica un **TCO de Bs 12,09 por dólar**, vigente del 5 al 7-dic-2026. Ya no es fijo: es la mediana ponderada de las compras de las entidades financieras.
  - Fuente: [BCB](https://www.bcb.gob.bo/bcb_tco_publico_ultima_cotizacion.php). **Verificada.**
- **1-dic-2026**: oficial Bs 11,91; paralelo Bs 11,98 compra y Bs 12,04 venta.
  - Fuente: [Correo del Sur](https://correodelsur.com/economia/20261201/comienza-diciembre-con-un-leve-incremento-del-dolar-oficial.html). **Verificada.**
- La brecha con el paralelo prácticamente desapareció. Para la calculadora: **Bs 12,0 por dólar**.

---

## 7. Vercel y Supabase

- **Vercel Pro**: **USD 20/mes** de cuota de plataforma, que incluye un asiento con permiso de despliegue y USD 20 de crédito de uso. Cada asiento extra cuesta USD 20/mes; los de solo lectura son gratis.
  - Fuente: [docs Pro, actualizadas el 15-sep-2026](https://vercel.com/docs/plans/pro-plan). **Verificada.**
- **Vercel Hobby**: gratis, pero los términos dicen: «You shall only use the Services under a Hobby plan for your personal or non-commercial use».
  - Fuente: [términos, actualizados el 19-oct-2026](https://vercel.com/legal/terms). **Verificada.**
  - **No permite uso comercial.** La demo del hackatón cabe en Hobby; un piloto con convenios pagados necesita Pro.
- **Supabase Pro**: **desde USD 25/mes**, con USD 10/mes de crédito de cómputo, que cubre una instancia Micro. Incluye 8 GB de disco por proyecto, 250 GB de egreso y 100 GB de archivos.
  - El plan Free pausa los proyectos tras una semana sin actividad.
  - Fuente: [supabase.com/pricing](https://supabase.com/pricing). **Verificada.**
- **Total de un piloto comercial**: **≈ USD 45/mes**, unos Bs 540/mes al cambio de 12,0.

---

## 8. Precio del compost

- **No encontré un precio de compost en Santa Cruz.** La planta municipal destina su compost a las áreas verdes de la ciudad y no a la venta (Swisscontact, 14-may-2026, **Verificada**).
- **Planta municipal de Tiquipaya (Cochabamba)**: se vende a **Bs 105/m³** y producirlo cuesta **Bs 212,45/m³**, según un estudio citado en el Diagnóstico Nacional (pág. 212 del PDF). **Verificada.**
- **Humus de lombriz en La Paz**: Bs 6–8/kg en el mercado y hasta Bs 20/kg en bolsa chica, según un boletín de la UMSA de 2022.
  - Fuente: [boletín](https://cia.umsa.bo/wp-content/uploads/2022/10/Intercambio-1.2.pdf). **[SOLO BUSCADOR].**
- **Valor propuesto para compost a granel: Bs 105/m³**, unos **Bs 0,19/kg**. **[SUPUESTO]**
  - Supone una densidad de 0,55 t/m³, que no verifiqué.
  - Muestra que el compost casi no deja ingreso: su valor está en el costo evitado de relleno, no en la venta.

---

## Valores para la calculadora

| Parámetro | Valor | Unidad | Estado | Fuente |
|---|---|---|---|---|
| Recolección y transporte pagado al operador (Santa Cruz) | 219,8 | Bs/t | Verificada (datos 2022) | Diagnóstico Nacional 2026, Tabla 24 |
| Disposición final pagada al operador (Santa Cruz) | 109,0 | Bs/t | Verificada (datos 2022) | Diagnóstico Nacional 2026, Tabla 25 |
| Costo evitado por tonelada desviada (recolección + disposición) | 328,8 | Bs/t | Verificada (suma propia) | Tablas 24 y 25 |
| Costo medio de todo el aseo (incluye barrido) | 513 | Bs/t | Verificada (datos 2022) | Diagnóstico Nacional 2026, Tabla 26 |
| Presupuesto de aseo de Santa Cruz | 353,9 | millones de Bs/año (2022) | Verificada | Diagnóstico Nacional 2026, Tabla 22 |
| Contrato del sector oeste (Piraí) | 161,6 | millones de Bs/año | Verificada (1.293 M / 8 años) | eju.tv, 22-nov-2022 |
| Deuda de la alcaldía con el aseo | 200 | millones de Bs (dic-2025) | Verificada (dicho de un concejal) | eju.tv, 30-dic-2025 |
| Precio del maíz amarillo | 130 (2,83) | Bs/quintal de 46 kg (Bs/kg) | [SUPUESTO] | Publiagro, 25-nov-2025 (máx. Bs 140); FAO GIEWS, 12-nov-2026 |
| Materia seca del maíz | 86,7 | % | Verificada | Feedipedia node/11664 |
| Energía digestible del maíz (cerdo) | 16,5 | MJ/kg MS | Verificada | Feedipedia node/11664 |
| Banana madura con cáscara: MS / ED | 21,9 / 14,2 | % / MJ/kg MS | Verificada | Feedipedia node/11811 |
| Papaya: MS / ED | 8,2 / 12,2 | % / MJ/kg MS | Verificada | Feedipedia node/11550 |
| Cítricos frescos: MS / ED | 15,8 / 15,5 | % / MJ/kg MS | Verificada | Feedipedia node/12839 |
| Tomate: MS | 7,3 | % | Verificada | Feedipedia node/12903 |
| Tomate: ED | 12,2 | MJ/kg MS | [SUPUESTO] (valor de la papaya) | — |
| Kg de banana (con cáscara) que equivalen a 1 kg de maíz | 4,6 (por energía) / 4,0 (por MS) | kg | Verificada (cálculo propio) | Feedipedia |
| Kg de papaya que equivalen a 1 kg de maíz | 14,3 / 10,6 | kg | Verificada (cálculo propio) | Feedipedia |
| Kg de cítricos que equivalen a 1 kg de maíz | 5,8 / 5,5 | kg | Verificada (cálculo propio) | Feedipedia |
| Kg de tomate que equivalen a 1 kg de maíz | 16,1 / 11,9 | kg | [SUPUESTO] por energía; Verificada por MS | Feedipedia |
| Precio del diésel | 18,86 | Bs/L | Verificada (desde 30-nov-2026; rango 17,95–20,57) | Correo del Sur, 1-dic-2026 |
| Consumo de un camión de 3 a 5 t | 0,18 | L/km | [SUPUESTO] (rango anunciado de 0,156 a 0,20) | carsguide [SOLO BUSCADOR] |
| Desgaste, mantenimiento y margen del camión | 1,5 | Bs/km | [SUPUESTO] | — |
| Chofer y ayudante por viaje (medio día) | 160 | Bs/viaje | [SUPUESTO] | Basado en el salario mínimo con cargas |
| Flete de camión de 3 a 5 t, ida y vuelta a 30 km | 450 | Bs/viaje | [SUPUESTO] | Fórmula de la sección 3 |
| Flete de camión de 3 a 5 t, ida y vuelta a 15 km | 310 | Bs/viaje | [SUPUESTO] | Fórmula de la sección 3 |
| Alza reciente de fletes del agro | 40–45 | % | Verificada (dicho de ANAPO) | Correo del Sur, 26-oct-2026 |
| Orgánicos generados en el Nuevo Abasto | > 20 | t/día | Verificada | Swisscontact, 28-abr-2026 |
| Capacidad de la planta municipal de compostaje | 7 | t/día | Verificada | Swisscontact, 14-may-2026 |
| Cobro de basura a un mayorista del Abasto | 7 | Bs/puesto/día | Verificada (2019); [SUPUESTO] para 2026 | eju.tv, 11-mar-2019 |
| Salario mínimo nacional | 3.300 | Bs/mes | Verificada | Bloomberg Línea, 18-dic-2025 (D.S. 5516) |
| Costo de una persona con salario mínimo para quien contrata | 4.170 | Bs/mes | [SUPUESTO] (+16,71 % de aportes, aguinaldo) | — |
| Tipo de cambio oficial (TCO) | 12,09 | Bs/USD | Verificada (5-dic-2026) | BCB |
| Tipo de cambio paralelo | 11,98 / 12,04 | Bs/USD (compra / venta) | Verificada (1-dic-2026) | Correo del Sur |
| Tipo de cambio para la calculadora | 12,0 | Bs/USD | [SUPUESTO] (redondeo) | BCB y Correo del Sur |
| Vercel Pro | 20 | USD/mes (incluye 1 asiento y USD 20 de crédito) | Verificada | vercel.com/docs/plans/pro-plan |
| Vercel Hobby, uso comercial | No permitido | — | Verificada | vercel.com/legal/terms |
| Supabase Pro | 25 | USD/mes (incluye USD 10 de cómputo) | Verificada | supabase.com/pricing |
| Precio del compost a granel | 105 (≈ 0,19) | Bs/m³ (Bs/kg) | Verificada en Tiquipaya; [SUPUESTO] para Santa Cruz y para la densidad | Diagnóstico Nacional 2026, pág. 212 |
