// Entrena el modelo de aptitud con las «cajas de referencia» (entrenamiento/cajas_codex.json, armadas en Colab con
// fotos públicas de prueba) y lo evalúa. Usa el mismo código que la app. NO se publica en la app: las etiquetas no son
// de una persona experta y la app diría lo contrario.
// Correr: node --experimental-strip-types --no-warnings entrenamiento/aptitud_codex.ts
// Las etiquetas NO son de una persona experta: salen de las tolerancias Codex (ver PRD §23).
import { readFileSync, writeFileSync } from 'node:fs';
import { entrenarAptitud, evaluarAptitud, type EjemploAptitud } from '../src/destino/aptitud.ts';

const cajas = JSON.parse(readFileSync('entrenamiento/cajas_codex.json', 'utf8')) as EjemploAptitud[];
const m = entrenarAptitud(cajas);
if (!m) throw new Error('Hacen falta al menos 30 cajas para entrenar.');
const ev = evaluarAptitud(cajas, m);
const pct = (k: number) => `${k}/${ev.n} (${Math.round((k / ev.n) * 100)} %)`;
console.log(`cajas: ${cajas.length} (${m.n} para entrenar, ${ev.n} de prueba)`);
console.log(`solo reglas:     acierta ${pct(ev.reglas)}, grave ${ev.graveReglas}`);
console.log(`modelo + reglas: acierta ${pct(ev.modelo)}, grave ${ev.graveModelo}`);
writeFileSync('entrenamiento/aptitud-codex-evaluacion.json', JSON.stringify({ ...ev, fuente: 'cajas de referencia Codex (sintéticas), no etiqueta experta' }, null, 1));
