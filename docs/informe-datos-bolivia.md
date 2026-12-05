# Informe de respaldo con datos: Residuos orgánicos, mercados y desperdicio de alimentos en Bolivia (con foco en Santa Cruz)

**Proyecto:** Remate del Abasto (Final Nacional — National Tech Hackathon Bolivia 2026)  
**Reto:** «De la basura al recurso: gestionar mejor los residuos de Bolivia»  
**Fecha:** 5 de diciembre de 2026  

> **Convenciones de rigor (según `PRD.md` y `CLAUDE.md`):**
> - **Verificada**: dato leído directamente en la fuente primaria o en la nota original (ver `docs/fuentes.md` y `docs/investigacion/notas/contexto_bolivia.md`).
> - **`[SOLO BUSCADOR]`**: dato obtenido del resumen de una búsqueda web sin abrir el documento completo; verificar abriendo la fuente antes de incluirlo en diapositivas finales.
> - **`[SUPUESTO]`**: cálculo propio, estimación o proyección sujeta a validación en campo.

---

## 1. Resumen ejecutivo: cinco tesis respaldadas por datos

Los datos oficiales y sectoriales de Bolivia confirman que **Remate del Abasto** ataca el segmento más grande, menos atendido y económicamente más doloroso del problema de residuos del país:

1. **El mayor problema de residuos en Bolivia es orgánico y prácticamente no se aprovecha:** el **59,5 %** de los residuos sólidos municipales del país son orgánicos (~**4.930 t/día** de un total de 8.285 t/día), pero solo se aprovecha el **0,2 %** (frente al 26,9 % en reciclables secos). *Fuente: Diagnóstico Nacional de la Gestión Integral de Residuos Sólidos, 2.ª ed. (dic-2025, datos 2022) — Verificada.*
2. **Santa Cruz lidera la generación nacional y su infraestructura de compostaje no da abasto:** Santa Cruz de la Sierra genera **1.889,5 t/día** (hasta 2.104 t/día según estudios municipales/gobernación), de las cuales más de la mitad (**50,8 %**, ~**960 t/día**) son orgánicos. Sin embargo, la planta municipal de compostaje inaugurada en abril de 2026 procesa hasta **7 t/día**, mientras que **un solo mercado —el Nuevo Abasto— genera más de 20 t/día de residuos orgánicos**. *Fuentes: Diagnóstico Nacional (Verificada), Swisscontact 14-may-2026 (Verificada), Swisscontact s/f (`[SOLO BUSCADOR]`).*
3. **El desperdicio duele en el bolsillo en plena coyuntura económica adversa:** tras una inflación de **20,40 % en 2025** y **7,20 % acumulada a noviembre de 2026** (INE `[SOLO BUSCADOR]`), contracción del PIB (**−3,27 %** en el primer semestre de 2026 `[SOLO BUSCADOR]`) y el alza del diésel de **Bs 9,80 a Bs 17,95/L** en septiembre de 2026 (`[SOLO BUSCADOR]`), perder fruta por maduración o venderla a pérdida (ej. **Bs 35 de pérdida por caja de tomate** reportados por Asohfrut, Verificada) golpea directamente a productores, caseras y familias.
4. **El problema se repite en todo el país, lo que valida la escalabilidad:** el eje troncal (Santa Cruz, La Paz y Cochabamba) concentra el **76 %** de los residuos nacionales. Mercados como **La Pampa** en Cochabamba (~10 t/día en recolección diferenciada), **Villa Dolores** en El Alto (hasta 60 t/mes en piloto), **Mercado Rodríguez** en La Paz, **El Morro** en Sucre y los mercados de **Tarija** y **Oruro** enfrentan el mismo cuello de botella: altos volúmenes orgánicos y rellenos/botaderos saturados (**300 municipios con botaderos a cielo abierto**).
5. **La tecnología elegida (PWA sin conexión y voz) se ajusta a la infraestructura boliviana:** Bolivia supera los **12,38 millones de líneas móviles** (3,51 millones en Santa Cruz) y **11,25 millones con acceso a internet móvil** (ATT `[SOLO BUSCADOR]`), pero la señal dentro de mercados congestionados es irregular y las caseras tienen las manos ocupadas. Procesar la foto en el dispositivo sin internet y operar por voz elimina barreras reales de adopción.

> **Nota sobre la cifra del enunciado del reto:** el contexto oficial del evento cita «52 % orgánico y 48 % seco» (de prensa). El Diagnóstico Nacional (2.ª ed., dic-2025, datos 2022) reporta **59,5 % orgánico** a nivel nacional y **50,8 % orgánico** en Santa Cruz de la Sierra. En el pitch conviene citar la cifra oficial del Diagnóstico con su año sin contradecir al jurado: bajo cualquiera de las dos fuentes, **más de la mitad de la basura de Bolivia es orgánica**.

---

## 2. Prioridad 1: Situación en Santa Cruz de la Sierra y el departamento de Santa Cruz

### 2.1 Magnitud de los residuos y brecha de aprovechamiento
Santa Cruz es el departamento y la ciudad que más residuos sólidos genera en Bolivia:

| Indicador | Cifra | Alcance | Fuente y estado |
|---|---|---|---|
| Generación diaria en la ciudad | **1.889,5 t/día** (otros estudios: 1.942 a 2.104 t/día) | Santa Cruz de la Sierra | Diagnóstico Nacional 2025 (datos 2022) — **Verificada**; Gobernación / El Deber (12-abr-2026) — **Verificada** |
| Ingreso diario al relleno sanitario | **1.613,9 t/día** (1.473 t de recolección municipal + particulares) | Relleno San Miguel de los Junos (Paurito, ~199–200 ha, a ~18 km) | Diagnóstico Nacional 2025 — **Verificada**; URBE / El Deber — **Verificada** |
| Fracción orgánica (ciudad) | **50,8 %** (~**960 t/día** `[SUPUESTO]` cálculo sobre 1.889,5 t/día) | Santa Cruz de la Sierra | Diagnóstico Nacional 2025 (Tabla 12) — **Verificada** (Swisscontact cita «cerca del 60 %») |
| Fracción orgánica (departamento) | **60,7 %** (20,7 % reciclable, 16,6 % no aprovechable) | Departamento de Santa Cruz | Diagnóstico Nacional 2025 — **Verificada** |
| Planta Municipal de Compostaje | **Hasta 7 t/día** (arrancando con 4 t/día) | Jardín Botánico, inaugurada abr-2026 (Swisscontact + Emacruz) | Swisscontact (14-may-2026) — **Verificada**; eju.tv (20-abr-2026) — `[SOLO BUSCADOR]` |
| Plantas de compostaje en provincias | **~3 t/día cada una** | Vallegrande y Comarapa | Diagnóstico Nacional 2025 — **Verificada** |
| Microbasurales y puntos críticos | **764 microbasurales** reconocidos (1.780 puntos críticos según ambientalistas) | Santa Cruz de la Sierra | El Deber (12-abr-2026) — **Verificada** |

**Lectura clave para el proyecto:** incluso operando al 100 % de su capacidad máxima (7 t/día), la nueva planta municipal de compostaje del Jardín Botánico cubre menos del **0,8 %** de los ~960 t/día de orgánicos de la ciudad y apenas un **tercio** de las >20 t/día que genera un solo mercado (el Nuevo Abasto). Por eso, **antes de compostar, hay que rescatar** la fruta que todavía sirve para mesa, jugo/cocina o alimento animal, dejando para compost solo lo que ya no es aprovechable en niveles superiores de la jerarquía alimentaria.

### 2.2 Foco operativo: Mercado Mayorista Nuevo Abasto
El Nuevo Abasto (entre el 8.º y 9.º anillo de la Doble Vía a La Guardia, Distrito 10) es el punto de entrada ideal para el piloto:

- **Escala e importancia:** ocupa **más de 11 hectáreas** con bloques cerrados, áreas para productores directos y parqueos de camiones de alto tonelaje; es el centro mayorista que fija los precios de frutas y verduras para el resto de los mercados de Santa Cruz (`[SOLO BUSCADOR]` — El Deber / GAMSC).
- **Volumen de orgánicos:** genera **más de 20 toneladas diarias de residuos orgánicos** (frutas, verduras y hortalizas descartadas) (`[SOLO BUSCADOR]` — Swisscontact).
- **Ecosistema activo en el mismo mercado:**
  - **Semilla Urbana:** colectivo de estibadores y carretilleros del Nuevo Abasto que composta con 7 composteras, hace lombricultura y rescata alimentos aún aptos para consumo humano (`[SOLO BUSCADOR]` — Swisscontact / Portal Verde).
  - **CompostArte / Ciudades Circulares (Swisscontact, 2023–2028):** ejecuta un piloto de recolección diferenciada de orgánicos en el **sector frutas del Nuevo Abasto** (**Verificada** — CADECOCRUZ).
- **Por qué encaja con Remate del Abasto:** ya existe conciencia e infraestructura básica para el destino «compost» en el propio mercado, pero **no existe una herramienta digital** que clasifique la fruta madura al cierre y la derive primero a destinos de mayor valor económico (mesa/pizarra, juguerías/pensiones, crianza animal) antes de que termine en el contenedor.

### 2.3 Escalabilidad dentro de Santa Cruz de la Sierra
- La ciudad cuenta con **más de 40 mercados municipales** formalizados bajo tuición de la Alcaldía (incluidos **La Ramada**, **Mutualista**, **Los Pozos**, **Antiguo Abasto** y **Siete Calles**) (`[SOLO BUSCADOR]` — GAMSC / El Día).
- **Crisis recurrentes de basura en mercados:** cuando el recojo de basura se interrumpe por bloqueos al relleno sanitario de San Miguel de los Junos, falta de diésel o deudas con las operadoras, se acumulan entre **6.000 y 8.000 toneladas de basura** en la ciudad (`[SOLO BUSCADOR]` — El Deber / Público.bo / Red Uno). En abril de 2026, comerciantes del **Antiguo Abasto** y **La Ramada** denunciaron pérdidas y caídas drásticas de ventas por el mal olor acumulado (**Verificada** — Red Uno, 26-abr-2026).

### 2.4 Dolor económico en la cadena agroalimentaria cruceña
- **Sobreoferta y venta a pérdida:** en mayo de 2026, por bloqueos de carreteras que impidieron enviar el 80 % de las hortalizas hacia Cochabamba, los productores de los Valles Cruceños saturaron el Abasto «a bajo precio». **Asohfrut** (con unos **5.000 afiliados**) reportó pérdidas de **Bs 35 por caja de tomate** (**Verificada** — El Día, 25-may-2026). Notas de junio de 2026 reportaron costos de producción/traslado de Bs 51 por caja frente a ventas de Bs 25–30 y pérdidas de hasta Bs 500.000 diarios (`[SOLO BUSCADOR]` — El Diario, 6-jun-2026).
- **Mermas logísticas por clima y combustible:** riadas y deslizamientos en la antigua ruta a Cochabamba (tramos como Achira y Venadillo) obligan a desvíos largos, provocando maduración acelerada de productos perecederos (tomate, frutilla, durazno) antes de llegar al puesto (`[SOLO BUSCADOR]` — eju.tv). Cuando esa mercadería llega ya madura al Abasto, la ventana de venta es mínima: exactamente el escenario donde la clasificación rápida de vida útil de **Remate del Abasto** evita que se pierda el 100 % del valor.

---

## 3. Prioridad 2: Situación en otros departamentos de Bolivia

El **Diagnóstico Nacional (2.ª ed., dic-2025, datos 2022)** confirma que el problema no es exclusivo de Santa Cruz:
- Bolivia genera **8.285 t/día** de residuos sólidos municipales (proyección a 2030: **10.351 t/día**).
- El **76,0 %** se concentra en los departamentos del eje troncal (**Santa Cruz, La Paz y Cochabamba**), y el **63 %** (5.206,6 t/día) en las nueve capitales más El Alto (**Verificada**).
- En disposición final, **300 de 343 municipios** (301 botaderos inventariados, 539,33 ha degradadas) disponen en botaderos a cielo abierto; de 42–43 rellenos sanitarios registrados, solo **23 operaban en 2022** (**Verificada** — Inventario Nacional de Botaderos nov-2025 y Diagnóstico Nacional dic-2025).
- La capacidad nacional instalada de compostaje es de apenas **151,9 t/día** (el **3,2 %** de las 4.930 t/día de orgánicos generados), y la mayoría de las plantas no opera al 100 % (**Verificada** — Diagnóstico Nacional).

### 3.1 Tabla comparativa nacional por departamento / ciudad

| Ciudad / Departamento | Generación o ingreso a relleno | % Orgánico | Situación de disposición final / crisis | Mercados clave e iniciativas de orgánicos | Estado de fuentes |
|---|---|---|---|---|---|
| **Santa Cruz de la Sierra** (Dpto. Santa Cruz) | **1.889,5 t/día** (1.613,9 t/día a relleno; hasta 2.104 t/día est. local) | **50,8 %** ciudad / **60,7 %** dpto. | Relleno San Miguel de los Junos (~18 km). 764 microbasurales. Crisis periódicas por deuda/bloqueos | **Nuevo Abasto (>20 t/día orgánicos)**, La Ramada, Mutualista, Antiguo Abasto (+40 mercados). Planta municipal 7 t/día; Semilla Urbana; CompostArte; BAB Santa Cruz | Verificada (DIAG, Swisscontact, El Deber) + `[SOLO BUSCADOR]` (20 t/día, +40 mercados) |
| **La Paz** (Dpto. La Paz) | **654 t/día** (ingreso a relleno, 2022; 550–580 t/día en reportes recientes) | **65,3 %** (el más alto del eje troncal) | Celda de Saka Churu (tras deslizamiento de Alpacoma). Alto costo de transporte | **Mercado Rodríguez**, Garita de Lima. Proyectos piloto de agricultura urbana y separación orgánica (Basura Cero / Swisscontact); huertos urbanos (Colémbola, Lak'a Uta, Sewenka) | Verificada (DIAG) + `[SOLO BUSCADOR]` (Erbol, Swisscontact) |
| **El Alto** (Dpto. La Paz) | **730 t/día** (ingreso a relleno, 2022; ~850 t/día en reportes recientes) | **50,7 %** | Relleno Villa Ingenio; complejos proyectados (Milluni Bajo) | **Feria / Mercado Villa Dolores** (programa «El Alto Recicla» / «Mercado Verde» con UPEA acopió hasta **60 t/mes** de frutas y verduras en descomposición para compostaje) | Verificada (DIAG) + `[SOLO BUSCADOR]` (GAMEA, Erbol) |
| **Cochabamba** (Dpto. Cochabamba) | **630 t/día** (ingreso a K'ara K'ara, 2022; 600–700 t/día EMSA; >1.000 t/día eje metropolitano Kanata) | **60,6 %** | **Crisis grave de K'ara K'ara:** cierre ordenado por Tribunal Agroambiental el 30-abr-2026; bloqueos en Albarrancho y Cotapachi; >10.000 t acumuladas en bloqueos previos | **Mercado La Pampa** (~10 t/día en recolección diferenciada), **Mercado Calatayud**. Sede fundadora del **Banco de Alimentos de Bolivia (BAB)**; HUK Kallpalla | Verificada (DIAG, Los Tiempos 3-may-2026) + `[SOLO BUSCADOR]` (La Pampa, EMSA, BAB) |
| **Sucre** (Dpto. Chuquisaca) | **~248 t/día** (EMAS) | **>50 %** | Relleno sanitario de Lechuguillas | **Mercado El Morro** (piloto Basura Cero con EMAS y Aguatuya; proyección a mercado San Antonio). Planta de compostaje en Lechuguillas hasta **8 t/día**. Emprendimiento privado *Compostame* | `[SOLO BUSCADOR]` (Correo del Sur, UASB, USFX) |
| **Tarija** (Dpto. Tarija) | **>200 t/día** (EMAT) | Predominio orgánico (>50 %) | Referente nacional en economía circular y recolección diferenciada (EMAT + Aguatuya + Embajada de Suecia) | Separación en origen y compostaje (método Takakura) articulado con mercados locales y asociación MARMAT | `[SOLO BUSCADOR]` (ONU-Hábitat, Aguatuya) |
| **Oruro** (Dpto. Oruro) | **180–250 t/día** (EMAO) | **~37 %–60 %** según estudio | Relleno sanitario de Huajara | Recolección diferenciada de orgánicos en mercados **Max Fernández, Tagarete y Las Américas**; retos por contaminación/mezcla en origen | `[SOLO BUSCADOR]` (La Patria, CEPA, UTO) |
| **Potosí** (Dpto. Potosí) | Gestionado por EMAP (dato exacto no verificado) | Predominio orgánico | Saturación de disposición final; proyecto de complejo/compostaje en Paranturí | Mercados locales como foco principal de orgánicos; proyectos orientados a recuperación de suelos agrícolas y mineros | `[SOLO BUSCADOR]` (INE, Potosí.bo) |
| **Trinidad (Beni) y Cobija (Pando)** | **Cobija: 57,1 t/día** (la menor capital, DIAG). Trinidad: volumen intermedio amazónico | Predominio orgánico | Retos estructurales de botaderos a cielo abierto y humedad climática | Mercados locales concentran gran parte del flujo orgánico; planes de preinversión del MMAyA para compostaje | Verificada (Cobija 57,1 t/día, DIAG) + `[SOLO BUSCADOR]` (INE) |

### 3.2 Conclusiones regionales para la escalabilidad del proyecto
1. **Cochabamba es el segundo mercado más urgente tras Santa Cruz:** la crisis judicial y vecinal de **K'ara K'ara** (abril–junio de 2026) demuestra el costo sanitario y político de enterrar **60,6 % de basura orgánica**. Además, allí opera la sede matriz del **Banco de Alimentos de Bolivia**, un aliado natural para convenios de rescate.
2. **La Paz y El Alto tienen la mayor densidad de orgánicos del eje troncal (La Paz 65,3 %):** la experiencia de **Villa Dolores** (60 t/mes de frutas y verduras recolectadas para compost) prueba que los gremiales y universidades (UPEA) ya colaboran en separación, pero la fruta llega cuando ya está en descomposición. **Remate del Abasto** interviene *horas antes*, rescatando valor económico.
3. **Sucre, Tarija y Oruro muestran que los municipios intermedios ya tienen plantas de compostaje (ej. 8 t/día en Sucre),** pero sufren por la mezcla de residuos en origen. Una herramienta simple que separa por estado (mesa/jugo/animales/compost) antes del contenedor encaja directamente con esos programas municipales.

---

## 4. Contexto nacional que refuerza la propuesta

### 4.1 Pérdida y desperdicio de alimentos (PDA): Bolivia y América Latina
- **PNUMA — Food Waste Index Report 2024 (`[SOLO BUSCADOR]`):** estima que en **Bolivia** se desperdician **90 kg por habitante al año** solo en hogares (~**1.101.625 toneladas/año**), por encima del promedio mundial de **79 kg/hab/año**.
  - **Dato clave para el pitch:** el informe asigna a Bolivia un nivel de confianza **«bajo» (*low confidence*)** porque el país carece de mediciones locales sistemáticas. Remate del Abasto no solo rescata fruta: genera el primer registro trazable por lote (kilos, producto, destino y hora) en mercados mayoristas bolivianos.
- **FAO — Pérdidas en frutas y verduras (`[SOLO BUSCADOR]`):** en América Latina y el Caribe se pierden o desperdician alrededor de **220 millones de toneladas/año** (~**11,6 %** en la cadena postcosecha hasta venta). Las **frutas y hortalizas** son el grupo más vulnerable: sufren **entre el 40 % y el 50 %** de pérdida y desperdicio a lo largo de toda la cadena de suministro (y ~24 % en la fase de pérdida postcosecha mundial, FAO 2019), debido a su alta perecibilidad, falta de cadena de frío y problemas de transporte.

### 4.2 Coyuntura económica 2025–2026: por qué el rescate es también alivio económico
- **Inflación persistente en alimentos (`[SOLO BUSCADOR]` — INE):** Bolivia cerró 2025 con una inflación acumulada de **20,40 %**, y entre enero y noviembre de 2026 acumuló otro **7,20 %** (7,83 % interanual). Los alimentos (tomate, plátano/guineo, cebolla, zanahoria, frutas) muestran fuerte volatilidad por bloqueos, clima y costos de transporte.
- **Contracción del PIB (`[SOLO BUSCADOR]` — Correo del Sur / BCB / Bloomberg Línea):** la economía se contrajo **−1,58 % en 2025** y registró **−3,27 %** entre enero y junio de 2026 (proyección BCB de −3,6 % para 2026).
- **Encarecimiento del transporte (`[SOLO BUSCADOR]` — Correo del Sur / AP, sep-2026):** la eliminación del subsidio al diésel (D.S. 5716, 19-sep-2026) llevó el litro de **Bs 9,80 a Bs 17,95** (+83 %).
- **Implicación directa para Remate del Abasto (`[SUPUESTO]` inferencia):**
  1. Llevar toneladas de fruta húmeda en camión compactador hasta San Miguel de los Junos (~18 km) o K'ara K'ara cuesta hoy mucho más en combustible. Desviar esa fruta **en el mismo mercado** reduce viajes y volumen enterrado.
  2. Con menor poder adquisitivo, juguerías, pensiones y familias buscan fruta madura más barata; y la casera necesita recuperar aunque sea Bs 20–30 por caja en lugar de perder el 100 %.

### 4.3 Conectividad móvil y justificación del diseño *offline-first*
- Según datos de la **ATT (2024–2025)** (`[SOLO BUSCADOR]`):
  - Bolivia cerró 2024 con **12,16 millones** de líneas móviles y 2025 con **~12,38 millones** (penetración >100 % respecto a la población).
  - **Santa Cruz** concentra **~3,51 millones de líneas móviles** (**28,9 %** del total nacional) y lidera el acceso a internet fijo.
  - Alrededor de **11,25 millones** de líneas (>90 %) tienen acceso a internet móvil (3G/4G LTE).
- **Por qué esto respalda la arquitectura del PRD:** casi todas las caseras ya tienen un teléfono Android en el bolsillo (no hace falta hardware nuevo ni costoso), pero en horas pico de mercados cubiertos o sin megas prepago la conexión falla. Al correr la visión por computadora **en el navegador (PWA) sin internet**, la casera nunca se traba al clasificar ni paga consumo de datos por foto.

### 4.4 Ecosistema de aliados potenciales en Bolivia (sin contacto todavía)
- **Banco de Alimentos de Bolivia (BAB):** fundado en Cochabamba (2017–2018) con filial activa en **Santa Cruz** y distribución en **La Paz y El Alto**. Rescata excedentes de empresas, mercados y agricultores; en reportes consolidados superó los **377.000 kg** entregados en Cochabamba y Santa Cruz, con donantes como PIL Bolivia (>172 t desde 2021) (`[SOLO BUSCADOR]` — BAB / Los Tiempos / Visión 360). *Potencial rol:* comprador/receptor con convenio para lotes de fruta madura apta para consumo.
- **Swisscontact (Ciudades Circulares, 2023–2028) y Emacruz:** operan el piloto de orgánicos en el sector frutas del Nuevo Abasto y la planta de compostaje del Jardín Botánico (**Verificada**). *Potencial rol:* aliado institucional para el destino compost y cofinanciamiento basado en kilos rescatados.
- **Semilla Urbana:** ya composta dentro del Nuevo Abasto (`[SOLO BUSCADOR]`). *Potencial rol:* destino compost inmediato a metros de los puestos.
- **Vacío de mercado confirmado:** en el inventario de 18+ iniciativas digitales de residuos en Bolivia (`docs/investigacion/notas/contexto_bolivia.md`), existen apps de reciclables secos (Green Way, Yo Reciclo —caída—) y proyectos estudiantiles para restaurantes (Cubierto, Cooltiva), pero **no se encontró ningún producto digital enfocado en excedentes de mercados mayoristas ni en clasificación de madurez/vida útil por foto**.

---

## 5. Modelo de impacto con supuestos explícitos (respaldo para Criterio C)

La rúbrica oficial exige un **impacto calculado con supuestos a la vista** (Criterio C, 10 puntos). A continuación se presentan tres escenarios construidos sobre los datos de Santa Cruz y el Nuevo Abasto. **Todos los porcentajes de rescate y kilos por puesto son `[SUPUESTO]` hasta validarlos en la visita de campo:**

| Escenario | Alcance | Base orgánica estimada | Tasa de rescate `[SUPUESTO]` | Kilos rescatados / día | Toneladas / mes (26 días) | Ingreso recuperado para caseras (a Bs 2/kg promedio `[SUPUESTO]`) |
|---|---|---|---|---|---|---|
| **1. Piloto inicial (conservador)** | 20 puestos del sector frutas (Nuevo Abasto) | 15 kg/puesto/día = **300 kg/día** `[SUPUESTO]` | **40 %** | **120 kg/día** | **3,12 t/mes** | **Bs 240/día** (~Bs 6.240/mes) |
| **2. Mercado Nuevo Abasto (maduro)** | Sector frutas y verduras del Nuevo Abasto | **20.000 kg/día** (>20 t/día, Swisscontact `[SOLO BUSCADOR]`) | **15 %** (solo lo aún aprovechable en mesa, jugo o animales) | **3.000 kg/día** (3 t/día) | **78 t/mes** | **Bs 6.000/día** (~Bs 156.000/mes) |
| **3. Escalado municipal (Santa Cruz)** | 5 grandes mercados (Nuevo Abasto, La Ramada, Mutualista, Los Pozos, Antiguo Abasto) | ~**50 t/día** `[SUPUESTO]` | **15 %** | **7.500 kg/día** (7,5 t/día — equivalente a otra planta municipal entera) | **195 t/mes** | **Bs 15.000/día** (~Bs 390.000/mes) |

> **Sensibilidad transparente:** si en la práctica solo se rescata la mitad de la tasa asumida (ej. 20 % en el piloto de 20 puestos), el impacto se reduce exactamente a la mitad (60 kg/día y 1,56 t/mes). Si en campo se descubre que la casera ya remata casi todo lo comestible y solo bota lo pasado, el peso del impacto se desplaza a **animales y compost** (desvío del relleno sanitario), manteniendo el valor de la clasificación y la logística de recojo.

---

## 6. Vacíos de información y tareas previas al sprint

Para cerrar cualquier flanco ante las preguntas del jurado (2 minutos de Q&A), antes del sprint conviene:

1. **Validación en campo (Nuevo Abasto, al cierre):**
   - Confirmar cuántos kilos promedio sobran por puesto de fruta y en qué estado llegan al cierre (¿comestible/jugo o ya podrido?).
   - Preguntar a 3 caseras si ya rebajan al cierre, a quién venden hoy y cuánto pierden en un día normal.
2. **Abrir y verificar las fuentes marcadas `[SOLO BUSCADOR]`** que vayan a entrar en las diapositivas del pitch:
   - Swisscontact sobre las **>20 t/día del Nuevo Abasto** y **Semilla Urbana**.
   - PNUMA *Food Waste Index 2024* (90 kg/hab/año en Bolivia).
   - INE (inflación 2025: 20,40 %; nov-2026: 7,20 %) y D.S. 5716 (diésel Bs 17,95/L).
   - ATT (12,38 M líneas móviles / 3,51 M en Santa Cruz).
   - Banco de Alimentos de Bolivia (cifras de memoria anual en `bab.org.bo`).

---

## 7. Referencias y fuentes

### 7.1 Fuentes primarias y verificadas (ya leídas en `docs/fuentes.md` y `docs/investigacion/notas/contexto_bolivia.md`)
| Fuente | Dato principal respaldado | Enlace | Estado |
|---|---|---|---|
| **Diagnóstico Nacional de la Gestión Integral de Residuos Sólidos**, 2.ª ed. (MMAyA / Helvetas, dic-2025; datos 2022) | 8.285 t/día nacional; 59,5 % orgánico (4.930 t/día); 0,2 % aprovechamiento orgánico; 151,9 t/día capacidad compostaje; Santa Cruz 1.889,5 t/día (50,8 % orgánico; 60,7 % dpto.); La Paz 65,3 %; El Alto 50,7 %; Cochabamba 60,6 %; Cobija 57,1 t/día; 76 % en eje troncal | [PDF Helvetas](https://www.helvetas.org/Publications-PDFs/Latin-America/Bolivia/basura_cero/Publicaciones%202026/08-07-26/Diagn%C3%B3stico%20Nacional%20de%20Residuos.pdf) | **Verificada** |
| **Inventario Nacional de Botaderos en Bolivia** (Helvetas / MMAyA, nov-2025) | 300 municipios con botadero a cielo abierto (301 botaderos, 539,33 ha degradadas), 43 rellenos sanitarios | [PDF Helvetas](https://www.helvetas.org/Publications-PDFs/Latin-America/Bolivia/basura_cero/Publicaciones%202026/0312inventario%20de%20Botaderos_web.pdf) | **Verificada** |
| **Swisscontact** (14-may-2026) | Planta municipal de compostaje de Santa Cruz (Jardín Botánico, abr-2026), hasta 7 t/día; ~60 % orgánico en la ciudad | [swisscontact.org](https://www.swisscontact.org/es/noticias/un-nuevo-rumbo-para-los-residuos-organicos-santa-cruz-inaugura-su-planta-de-compostaje) | **Verificada** |
| **CADECOCRUZ** (2025) | Piloto de recolección de orgánicos de CompostArte / Ciudades Circulares en el sector frutas del Nuevo Abasto | [cadecocruz.org.bo](https://cadecocruz.org.bo/index.php?op=51&nw=12667) | **Verificada** |
| **El Día** (25-may-2026) | Productores de hortalizas saturan el Abasto por bloqueos; Asohfrut (~5.000 afiliados) reporta pérdida de Bs 35/caja de tomate | [eldia.com.bo](https://www.eldia.com.bo/2026-05-25/economia/ganaderos-temen-perdida-de-contratos-de-exportacion-productores-de-verduras-saturan-el-abasto.html) | **Verificada** |
| **Red Uno** (26-abr-2026) | Crisis de basura en Santa Cruz: comerciantes del Antiguo Abasto y La Ramada denuncian pérdidas y caída de ventas por olor | [reduno.com.bo](https://www.reduno.com.bo/noticias/santa-cruz-sale-de-la-crisis-de-basura-pero-el-olor-y-las-perdidas-siguen-golpeando-2026426143137) | **Verificada** |
| **El Deber** (12-abr-2026) | 2.104 t/día en Santa Cruz («Santa Cruz Metrópolis»), relleno San Miguel de los Junos, 764 microbasurales (1.780 puntos críticos) | [eldeber.com.bo](https://eldeber.com.bo/santa-cruz/ciudad-convive-700-basurales-contaminan-amenazan-salud_1775952528) | **Verificada** |
| **Los Tiempos** (3-may-2026) | Cierre de K'ara K'ara (30-abr-2026) por orden del Tribunal Agroambiental; 400–600 t/día; >10.000 t acumuladas en bloqueos anteriores | [lostiempos.com](https://www.lostiempos.com/actualidad/cochabamba/20260503/cierran-botadero-kara-kara-basura-se-acumula-calles) | **Verificada** |
| **Correo del Sur** (26-jul-2026) | 300 de 343 municipios en botaderos ilegales; 43 con rellenos sanitarios | [correodelsur.com](https://correodelsur.com/ecos/20260726/300-municipios-arrojan-sus-residuos-en-botaderos-ilegales.html) | **Verificada** |

### 7.2 Fuentes complementarias obtenidas en investigación web (`[SOLO BUSCADOR]` — abrir antes de citar en diapositivas)
| Fuente / Institución | Dato principal respaldado | Enlace o sitio | Estado |
|---|---|---|---|
| **Swisscontact** (s/f) | Nuevo Abasto genera >20 t/día de orgánicos; colectivo Semilla Urbana (estibadores y carretilleros) composta y rescata alimentos | [swisscontact.org](https://www.swisscontact.org/es/noticias/nace-una-alternativa-sostenible-para-la-gestion-y-aprovechamiento-de-los-residuos-organicos) | `[SOLO BUSCADOR]` |
| **PNUMA / UNEP** (*Food Waste Index Report 2024*) | Bolivia: 90 kg/hab/año y 1.101.625 t/año en hogares (media mundial: 79 kg/hab/año); nivel de confianza «bajo» por falta de datos locales | [unep.org](https://www.unep.org/resources/publication/food-waste-index-report-2024) | `[SOLO BUSCADOR]` |
| **FAO** (*El estado mundial de la agricultura y la alimentación*) | América Latina y el Caribe: ~220 millones t/año (~11,6 % de pérdida en cadena); frutas y hortalizas: 40–50 % de pérdida/desperdicio total (24 % pérdida mundial, 2019) | [fao.org](https://www.fao.org/state-of-food-agriculture/2019/es) | `[SOLO BUSCADOR]` |
| **INE Bolivia** (2025–2026) | Inflación acumulada 2025: 20,40 %; acumulada ene–nov 2026: 7,20 % (interanual 7,83 %); alta volatilidad en frutas y verduras | [ine.gob.bo](https://www.ine.gob.bo/) | `[SOLO BUSCADOR]` |
| **Correo del Sur / AP** (ago–oct 2026) | Eliminación de subsidio al diésel (D.S. 5716, 19-sep-2026: Bs 9,80 → Bs 17,95/L); PIB −3,27 % (ene–jun 2026); proyección BCB −3,6 % | [correodelsur.com (diésel)](https://correodelsur.com/economia/20260919/el-nuevo-precio-del-diesel-en-bolivia-es-de-bs-17-95-el-litro.html) · [correodelsur.com (PIB)](https://correodelsur.com/economia/20261031/bolivia-registra-una-contraccion-economica-del-3-27-entre-enero-y-junio.html) | `[SOLO BUSCADOR]` |
| **ATT Bolivia / La Razón** (2024–2025) | 12,16 M (2024) a 12,38 M (2025) líneas móviles; Santa Cruz ~3,51 M (28,9 %); ~11,25 M con internet móvil | [att.gob.bo](https://www.att.gob.bo/) | `[SOLO BUSCADOR]` |
| **Banco de Alimentos de Bolivia (BAB) / Los Tiempos / Visión 360** | Operación en Cochabamba, Santa Cruz y La Paz/El Alto; >377.000 kg distribuidos en reportes consolidados; PIL Bolivia >172 t donadas desde 2021 | [bab.org.bo](https://www.bab.org.bo/) | `[SOLO BUSCADOR]` |
| **GAMSC / El Deber / El Día** | Nuevo Abasto (>11 ha, 8.º–9.º anillo Doble Vía a La Guardia); red de >40 mercados municipales en Santa Cruz; crisis con 6.000–8.000 t acumuladas | [gmsantacruz.gob.bo](https://www.gmsantacruz.gob.bo/) · [eldeber.com.bo](https://eldeber.com.bo/) | `[SOLO BUSCADOR]` |
| **GAMEA (El Alto) / Erbol** | La Paz + El Alto ~1.400 t/día; programa «El Alto Recicla» / «Mercado Verde» en Villa Dolores acopió hasta 60 t/mes de frutas y verduras | [elalto.gob.bo](https://www.elalto.gob.bo/) · [erbol.com.bo](https://erbol.com.bo/) | `[SOLO BUSCADOR]` |
| **EMSA / Opinión / Los Tiempos** | Cochabamba: 600–700 t/día; Mercado La Pampa (~10 t/día en piloto diferenciado); crisis K'ara K'ara y Cotapachi | [lostiempos.com](https://www.lostiempos.com/) · [opinion.com.bo](https://www.opinion.com.bo/) | `[SOLO BUSCADOR]` |
| **Correo del Sur / La Patria / ONU-Hábitat** | Sucre (EMAS 248 t/día, mercado El Morro, planta Lechuguillas 8 t/día); Tarija (EMAT >200 t/día, Takakura); Oruro (EMAO 180–250 t/día, mercados Max Fernández/Tagarete) | [correodelsur.com](https://correodelsur.com/) · [lapatria.bo](https://lapatria.bo/) | `[SOLO BUSCADOR]` |
