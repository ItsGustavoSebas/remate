# Remate del Abasto

Con una foto y la voz, cada caja de fruta que sobra al cierre del Mercado Mayorista Nuevo Abasto (Santa Cruz de la Sierra) sale con destino y precio antes de terminar en el contenedor.

Proyecto para la Final Nacional del National Tech Hackathon Bolivia 2026, reto «De la basura al recurso».

**Estado:** prototipo del sprint. Funciona en el teléfono sin conexión; la red propia se entrena en la misma app.

## Cómo correrla

Hace falta Node 22.12 o más nuevo.

```bash
npm install
npm run dev        # abre http://localhost:5173 y también en la red local, para probar en el teléfono
npm test           # métricas del criterio B y órdenes de voz
npm run build      # tipos y paquete de producción en dist/
npm run recorrido  # recorre la app con Chromium y deja capturas (usa /usr/bin/chromium-browser)
```

La cámara del teléfono solo abre con HTTPS o en `localhost`. En la red local, usa «Elegir una foto».

## Pantallas

| Ruta | Para quién | Qué hace |
|---|---|---|
| `#/` | Casera | Foto de la caja, conteo y etapa por fruta, vida útil, destino y precio. Corrige con un toque o con la voz. |
| `#/lotes` | Casera | Sus lotes del día. Entrega con foto: la app compara con la foto de publicación. |
| `#/pizarra` | Comprador | Lotes en remate, con el precio que baja solo. `?como=<id>` muestra la vista de un comprador con convenio. |
| `#/escenario` | Jurado y público | Pizarra en vivo, QR para reservar, kilos rescatados y modo Demo (tiempos cortos) o Real. |
| `#/lab` | Equipo | Etiquetar frutas, entrenar la red en el navegador y compararla con la regla de color (criterio B). |
| `#/prueba` | Equipo | Banco de prueba del análisis con las fotos de ejemplo y la máscara. |

## Cómo decide

- **Visión, en el teléfono:** separa las frutas por color vivo y valles de sombra, las cuenta con la transformada de distancia y clasifica cada una con la red propia (TensorFlow.js) o, si no hay red, con la regla de color.
- **Reglas escritas, no IA:** vida útil, destino, precio, kilos por caja y baja de precio están en `src/reglas.ts`. Todos los valores son [SUPUESTO] hasta medirlos en el Abasto.
- **Voz:** Web Speech API. Las órdenes se interpretan con reglas (`src/voz/ordenes.ts`), sin modelo de lenguaje.

## Red propia (criterio B)

1. En `#/lab`, sube fotos propias y marca la etapa de cada fruta. Una de cada cuatro fotos queda para prueba y la red no la ve.
2. Entrena. Al terminar, la pantalla compara la red con la regla de color en las fotos de prueba: aciertos con intervalo de Wilson, F1 macro, matriz de confusión, frutas pasadas leídas como buenas y McNemar exacto.
3. «Usar en este teléfono» la guarda en IndexedDB. «Descargar» baja `model.json` y los pesos: copiarlos a `public/modelo/` para publicarla con la app.
4. «Exportar» e «Importar» pasan las etiquetas entre teléfonos del equipo.

## Servidor (opcional)

Sin servidor, todo queda en el equipo (localStorage) y entre pestañas del mismo navegador. Para que la pizarra se vea en varios teléfonos:

1. Crear un proyecto en Supabase y ejecutar `supabase/esquema.sql`.
2. Copiar `.env.example` a `.env.local` y poner la URL y la clave anónima.

Lo publicado sin señal queda en cola y se sube cuando vuelve la conexión. Para la demo no hay cuentas: ver la nota de seguridad en el esquema.

## Documentos

- [PRD](PRD.md)
- [Rúbrica de la final](docs/rubrica.md)
- [Fuentes](docs/fuentes.md)
- [Primera propuesta (PDF)](docs/propuesta-v1.pdf)
- [Idea de respaldo: LoteScan](docs/ficha-lotescan.md)
- [Investigación](docs/investigacion/)
