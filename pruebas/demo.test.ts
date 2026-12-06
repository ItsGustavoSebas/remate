// Datos de demostración: coherentes con las reglas, marcados y reproducibles.
import assert from 'node:assert/strict';
import { generarDemo } from '../src/lab/demo.ts';
import { ejemplosDe, situacion } from '../src/destino/ordenador.ts';
import { convenio } from '../src/destino/convenios.ts';
import { impedimento } from '../src/destino/seguridad.ts';

const ahora = new Date(2026, 11, 10, 18, 30).getTime();
const v = 15 * 60_000;
const lotes = generarDemo(ahora);

assert.ok(lotes.length > 250, `pocos lotes: ${lotes.length}`);
assert.ok(lotes.every((l) => l.demo && l.id.startsWith('demo-')), 'todos marcados como demo');
assert.deepEqual(generarDemo(ahora).map((l) => l.id), lotes.map((l) => l.id), 'reproducible con la misma semilla');

const hoy = lotes.filter((l) => new Date(l.creado).toDateString() === new Date(ahora).toDateString());
assert.equal(hoy.length, 10, 'diez lotes hoy');
assert.ok(hoy.every((l) => l.foto && l.ubicacion), 'los de hoy con foto y ubicación');
assert.ok(lotes.every((l) => l.creado < ahora && l.respuestas.every((r) => r.en <= ahora)), 'nada en el futuro');

// Cada lote termina en un convenio, y ese convenio no tenía impedimento (seguridad y capacidad del día).
const recibido: Record<string, number> = {};
for (const l of [...lotes].sort((a, b) => a.creado - b.creado)) {
  const s = situacion(l, ahora, v);
  assert.ok(s.estado === 'aceptado' || s.estado === 'entregado', `${l.id} quedó ${s.estado}`);
  assert.equal(s.convenio, l.aceptadoPor);
  const c = convenio(l.aceptadoPor)!;
  const clave = `${new Date(l.creado).toDateString()}:${c.id}`;
  assert.equal(impedimento(l, c, recibido[clave] ?? 0), null, `${l.id}: ${c.id} no podía recibirlo`);
  recibido[clave] = (recibido[clave] ?? 0) + l.kilos;
}

// La demo cuenta la jerarquía: hoy hay donación a personas, animales y compost, y el moho va a compost.
const destinos = new Set(hoy.map((l) => convenio(l.aceptadoPor)!.destino));
assert.deepEqual([...destinos].sort(), ['animales', 'compost', 'personas'], `destinos de hoy: ${[...destinos]}`);
assert.ok(hoy.filter((l) => (l.defectos?.moho ?? 0) > 0).every((l) => convenio(l.aceptadoPor)!.destino === 'compost'), 'el moho, a compost');

const ejemplos = ejemplosDe(lotes, ahora, v);
assert.ok(ejemplos.length > 300, `pocas respuestas para aprender: ${ejemplos.length}`);
console.log(`datos de demo: ${lotes.length} lotes, ${ejemplos.length} respuestas, hoy ${hoy.length}: todo bien`);
