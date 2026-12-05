// Pruebas del modelo de aptitud y su candado. Los lotes etiquetados son SINTÉTICOS, solo para probar el mecanismo.
import assert from 'node:assert/strict';
import type { Destino, Rasgos } from '../src/tipos.ts';
import { sinDefectos } from '../src/tipos.ts';
import { aptitud, destinoConAptitud, destinoPorReglas, entrenarAptitud, evaluarAptitud, MIN_EJEMPLOS, razonesAptitud, type EjemploAptitud } from '../src/destino/aptitud.ts';
import { opciones } from '../src/destino/ordenador.ts';

const base: Rasgos = { producto: 'banana', kilos: 36, etapas: { verde: 2, punto: 10, madura: 4, pasada: 0 }, defectos: sinDefectos(), afectado: 0.02, dano: 0, hora: 17 };
const golpeada: Rasgos = { ...base, etapas: { verde: 0, punto: 2, madura: 10, pasada: 4 }, defectos: { ...sinDefectos(), golpe: 9 }, afectado: 0.3, dano: 0.6 };
const conMoho: Rasgos = { ...base, defectos: { ...sinDefectos(), moho: 3 }, afectado: 0.2 };

// Sin reglas no hay atajo: un lote con moho nunca sale a personas, ni con el modelo.
assert.equal(destinoPorReglas(conMoho), 'compost');

// Arranque en frío: con pocos lotes el modelo no opina.
const pocos: EjemploAptitud[] = Array.from({ length: MIN_EJEMPLOS - 1 }, (_, i) => ({ id: String(i), rasgos: base, destino: 'personas', conjunto: 'entrenar', quien: 'x' }));
assert.equal(entrenarAptitud(pocos), null);
assert.equal(destinoConAptitud(golpeada, null), destinoPorReglas(golpeada));

// La persona experta: lo sano a personas, lo muy golpeado (aunque las reglas lo dejen) a animales, el moho a compost.
const ej: EjemploAptitud[] = [];
const etiquetar = (r: Rasgos, destino: Destino, conjunto: EjemploAptitud['conjunto']) => ej.push({ id: String(ej.length), rasgos: r, destino, conjunto, quien: 'sintético' });
for (let i = 0; i < 15; i++) {
  const k = i / 15;
  etiquetar({ ...base, afectado: 0.02 + 0.03 * k }, 'personas', 'entrenar');
  etiquetar({ ...golpeada, afectado: 0.25 + 0.1 * k }, 'animales', 'entrenar');
  etiquetar({ ...conMoho, afectado: 0.15 + 0.1 * k }, 'compost', 'entrenar');
}
etiquetar({ ...golpeada, dano: 0.15, defectos: { ...sinDefectos(), golpe: 2 } }, 'animales', 'prueba');
etiquetar(base, 'personas', 'prueba');
etiquetar(conMoho, 'compost', 'prueba');

const m = entrenarAptitud(ej);
assert.ok(m, 'con 45 lotes entrena');
const a = aptitud(m!, golpeada);
assert.ok(a.animales > a.personas, `aprende que lo golpeado va a animales (${a.animales.toFixed(2)} contra ${a.personas.toFixed(2)})`);
assert.equal(destinoPorReglas(golpeada), 'animales', 'las reglas ya lo sacan de personas por el daño');
assert.equal(destinoConAptitud(base, m), 'personas');

// Candado: aunque el modelo prefiriera personas, con moho no puede.
const engañado = { ...m!, w: { ...m!.w, personas: m!.w.personas.map((_, j) => (j === 0 ? 50 : 0)) } };
assert.equal(aptitud(engañado, conMoho).personas > 0.99, true);
assert.notEqual(destinoConAptitud(conMoho, engañado), 'personas');
assert.notEqual(destinoConAptitud(conMoho, engañado), 'animales');

// Explica con rasgos con nombre.
assert.ok(razonesAptitud(m!, golpeada, 'animales').length > 0);

// La cascada usa la aptitud como utilidad, sin saltarse el candado.
const ops = opciones(conMoho, null, {}, aptitud(engañado, conMoho));
assert.ok(ops.filter((o) => o.convenio.destino === 'personas').every((o) => o.impedimento === 'moho'));

// Evaluación por caja sobre los lotes de prueba.
const ev = evaluarAptitud(ej, m);
assert.equal(ev.n, 3);
assert.equal(ev.graveModelo, 0);
console.log(`aptitud: reglas ${ev.reglas}/${ev.n}, modelo ${ev.modelo}/${ev.n} (sintético)`);
console.log('aptitud: todo bien');

// Rechazos «por el estado» como etiqueta débil: el banco lo rechaza → merecía animales.
import { ejemplosDeRechazos } from '../src/destino/aptitud.ts';
{
  const lote = { ...golpeada, id: 'r', puesto: '1', cajas: 1, conteo: 16, vida: 'hoy' as const, creado: 0, foto: '', ruta: ['banco', 'cerdos'], estado: 'ofrecido' as const,
    respuestas: [{ convenio: 'banco', acepta: false, en: 1, motivo: 'estado' as const }, { convenio: 'cerdos', acepta: false, en: 2, motivo: 'poco' as const }] };
  const d = ejemplosDeRechazos([lote]);
  assert.equal(d.length, 1, 'solo cuenta el motivo «estado»');
  assert.equal(d[0].destino, 'animales');
  assert.equal(d[0].conjunto, 'entrenar');
  console.log('rechazos como etiqueta: todo bien');
}
