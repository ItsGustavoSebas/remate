// Pruebas de las reglas de seguridad, la cascada y el ordenador. Correr con: node --experimental-strip-types pruebas/ordenador.test.ts
import assert from 'node:assert/strict';
import type { Lote, Rasgos } from '../src/tipos.ts';
import { sinDefectos } from '../src/tipos.ts';
import { convenio } from '../src/destino/convenios.ts';
import { impedimento } from '../src/destino/seguridad.ts';
import { ejemplosDe, entrenarOrdenador, opciones, probabilidad, rutaDe, situacion, vector, type Ejemplo } from '../src/destino/ordenador.ts';

const sano: Rasgos = { producto: 'banana', kilos: 36, etapas: { verde: 2, punto: 10, madura: 4, pasada: 0 }, defectos: sinDefectos(), dano: 0, hora: 17 };
const conMoho: Rasgos = { ...sano, defectos: { ...sinDefectos(), moho: 1 } };
const pasado: Rasgos = { ...sano, etapas: { verde: 0, punto: 2, madura: 6, pasada: 8 } };

// Seguridad
assert.equal(impedimento(sano, convenio('banco')!), null);
assert.equal(impedimento(conMoho, convenio('banco')!), 'moho');
assert.equal(impedimento(conMoho, convenio('cerdos')!), 'moho');
assert.equal(impedimento(conMoho, convenio('planta')!), null, 'el moho sí puede ir a compost');
assert.equal(impedimento(pasado, convenio('banco')!), 'pasada');
assert.equal(impedimento(pasado, convenio('cerdos')!), null, 'la fruta pasada sirve para animales');
assert.equal(impedimento({ ...sano, producto: 'tomate', etapas: { verde: 8, punto: 2, madura: 0, pasada: 0 } }, convenio('cerdos')!), 'verde');
// Defectos nuevos
assert.equal(impedimento({ ...sano, defectos: { ...sinDefectos(), podredumbre: 1 } }, convenio('cerdos')!), 'podredumbre');
assert.equal(impedimento({ ...sano, dudas: 1 }, convenio('banco')!), 'revisar', 'la duda de la IA bloquea personas');
assert.equal(impedimento({ ...sano, dudas: 1 }, convenio('planta')!), null, 'pero no compost');
assert.equal(impedimento({ ...sano, producto: 'papa', defectos: { ...sinDefectos(), verdeo: 2 } }, convenio('cerdos')!), 'verdeo');
assert.equal(impedimento({ ...sano, producto: 'cebolla' }, convenio('cerdos')!), 'producto');
assert.equal(impedimento({ ...sano, producto: 'cebolla' }, convenio('banco')!), null);
assert.equal(impedimento({ ...sano, defectos: { ...sinDefectos(), plaga: 1 } }, convenio('banco')!), 'plaga');
assert.equal(impedimento({ ...sano, defectos: { ...sinDefectos(), plaga: 1 } }, convenio('cerdos')!), null);
// Lote viejo, sin defectos guardados: sigue funcionando.
assert.equal(impedimento({ ...sano, defectos: undefined }, convenio('banco')!), null);
assert.equal(situacion({ ...sano, id: 'd', puesto: '1', cajas: 1, conteo: 1, vida: 'dias', creado: 0, foto: '', ruta: [], respuestas: [], estado: 'ofrecido', causaDescarte: 'quimico' }, 10, 100).estado, 'descartado');
assert.equal(impedimento({ ...sano, producto: 'tomate' }, convenio('lecheria')!), 'producto');
assert.equal(impedimento(sano, convenio('comedor')!, 50), 'lleno');

// Arranque en frío: manda la jerarquía (personas, animales, compost) y la planta siempre al final.
const frio = opciones(sano, null);
assert.equal(frio[0].convenio.destino, 'personas');
assert.equal(rutaDe(frio).at(-1), 'planta');
assert.deepEqual(rutaDe(opciones(conMoho, null)), ['lombrices', 'planta']);

// Aprende: el criadero rechaza siempre la mandarina y acepta banana.
const ej: Ejemplo[] = [];
for (let i = 0; i < 12; i++) {
  ej.push({ convenio: 'cerdos', x: vector({ ...pasado, producto: 'mandarina' }), acepta: false });
  ej.push({ convenio: 'cerdos', x: vector(pasado), acepta: true });
}
const m = entrenarOrdenador(ej);
const pMand = probabilidad(m, convenio('cerdos')!, { ...pasado, producto: 'mandarina' });
const pBan = probabilidad(m, convenio('cerdos')!, pasado);
assert.ok(pMand < 0.2 && pBan > 0.8, `aprende: mandarina ${pMand.toFixed(2)}, banana ${pBan.toFixed(2)}`);
const opsMand = opciones({ ...pasado, producto: 'mandarina' }, m);
assert.ok(opsMand.find((o) => o.convenio.id === 'cerdos')!.descartado, 'ya no le ofrece mandarina');
assert.deepEqual(opsMand.find((o) => o.convenio.id === 'cerdos')!.razones[0], { rasgo: 'mandarina', signo: -1 });

// Cascada
const lote: Lote = { ...sano, id: 'x', puesto: '1', cajas: 2, conteo: 16, vida: 'dias', creado: 0, foto: '', ruta: ['banco', 'cerdos', 'planta'], respuestas: [], estado: 'ofrecido' };
assert.equal(situacion(lote, 10, 100).convenio, 'banco');
assert.equal(situacion(lote, 150, 100).convenio, 'cerdos', 'sin respuesta pasa al siguiente');
assert.equal(situacion(lote, 250, 100).estado, 'aceptado', 'la planta recibe todo');
assert.equal(situacion(lote, 250, 100).convenio, 'planta');
const rechazado = { ...lote, respuestas: [{ convenio: 'banco', acepta: false, en: 5 }] };
assert.equal(situacion(rechazado, 10, 100).convenio, 'cerdos');
assert.equal(situacion(rechazado, 10, 100).hasta, 105);
const aceptado = { ...lote, respuestas: [{ convenio: 'banco', acepta: false, en: 5 }, { convenio: 'cerdos', acepta: true, en: 20 }], estado: 'aceptado' as const, aceptadoPor: 'cerdos' };
assert.equal(situacion(aceptado, 500, 100).convenio, 'cerdos');
const ejs = ejemplosDe([aceptado], 500, 100);
assert.deepEqual(ejs.map((e) => [e.convenio, e.acepta]), [['banco', false], ['cerdos', true]]);
assert.deepEqual(ejemplosDe([lote], 250, 100).map((e) => [e.convenio, e.acepta]), [['banco', false], ['cerdos', false]], 'no contestar cuenta como no; la planta no enseña');

// Simulación: con preferencias escondidas, el orden aprendido acierta más al primer aviso que el fijo.
import { lotesAlAzar, simular } from '../src/lab/simulacion.ts';
const sim = lotesAlAzar(300);
const t0 = Date.now();
const fija = simular(sim, false);
const aprendida = simular(sim, true);
console.log(`simulación (${Date.now() - t0} ms): al primer aviso ${Math.round(fija.primero * 100)} % → ${Math.round(aprendida.primero * 100)} %`);
assert.ok(aprendida.primero > fija.primero + 0.1, 'aprende');
assert.ok(aprendida.esperas < fija.esperas, 'menos esperas');
console.log('ordenador: todo bien');
