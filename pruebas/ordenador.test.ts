// Pruebas de las reglas de seguridad, la cascada y el ordenador. Correr con: node --experimental-strip-types pruebas/ordenador.test.ts
import assert from 'node:assert/strict';
import type { Lote, Rasgos } from '../src/tipos.ts';
import { sinDefectos } from '../src/tipos.ts';
import { convenio } from '../src/destino/convenios.ts';
import { impedimento } from '../src/destino/seguridad.ts';
import { ejemplosDe, entrenarOrdenador, MINIMO_OFRECER, opciones, probabilidad, rutaDe, situacion, vector, type Ejemplo } from '../src/destino/ordenador.ts';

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
// Aprendió que no le sirve, pero con mandarina pasada quedan pocos convenios: vuelve a la ruta como «no
// recomendado» para que el lote llegue al menos a MINIMO_OFRECER (los que la seguridad impide nunca vuelven).
const cerdosMand = opsMand.find((o) => o.convenio.id === 'cerdos')!;
assert.ok(cerdosMand.descartado || cerdosMand.noRecomendado, 'mandarina: el criadero queda descartado o como no recomendado');
const rutaMand = rutaDe(opsMand);
assert.ok(rutaMand.every((id) => !opsMand.find((o) => o.convenio.id === id)!.impedimento), 'la seguridad no se salta');
const posibles = opsMand.filter((o) => !o.impedimento && !o.convenio.autoAcepta).length;
assert.equal(rutaMand.filter((id) => id !== 'planta').length, Math.min(MINIMO_OFRECER, posibles), 'llega al menos a 3 convenios, si hay');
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

// Pago por destino y personas primero (docs/analisis-pago-destinos.md §4).
import { BONO_KG, pagoLote } from '../src/destino/convenios.ts';
import { puedeElegir } from '../src/destino/ordenador.ts';
{
  // Lo que le deja a la casera: el convenio paga según el producto y la alcaldía suma su bono.
  assert.deepEqual(pagoLote(convenio('cerdos')!, 'banana', 10), { criador: 2.5, bono: 0.3, total: 2.8 });
  assert.deepEqual(pagoLote(convenio('cerdos')!, 'tomate', 20), { criador: 0, bono: 0.6, total: 0.6 }, 'el tomate se recoge gratis');
  assert.deepEqual(pagoLote(convenio('banco')!, 'banana', 10), { criador: 0, bono: 0.8, total: 0.8 }, 'donar nunca da cero');
  assert.ok(BONO_KG.personas > BONO_KG.animales, 'el bono premia la donación');

  // Personas primero: la casera no puede pasar el criadero adelante si el lote sirve para personas.
  const ops = opciones(sano, null);
  assert.equal(ops[0].convenio.destino, 'personas');
  assert.equal(puedeElegir(ops, 'cerdos'), false);
  assert.equal(rutaDe(ops, 'cerdos')[0], ops[0].convenio.id, 'elegir el criadero no lo pasa al frente');
  assert.equal(puedeElegir(ops, 'comedor'), true, 'dentro de personas sí puede elegir');
  assert.equal(rutaDe(ops, 'comedor')[0], 'comedor');

  // Aunque el criadero aprenda a aceptar todo, no se pone delante de personas.
  const ej: Ejemplo[] = Array.from({ length: 30 }, () => ({ convenio: 'cerdos', x: vector(sano), acepta: true }));
  const sinBanco: Ejemplo[] = Array.from({ length: 6 }, () => ({ convenio: 'banco', x: vector(sano), acepta: false }));
  assert.equal(opciones(sano, entrenarOrdenador([...ej, ...sinBanco]))[0].convenio.destino, 'personas');

  // Con fruta pasada (no apta para personas), el primer escalón pasa a animales y ahí sí puede elegir.
  const opsPasado = opciones(pasado, null);
  assert.equal(opsPasado[0].convenio.destino, 'animales');
  assert.equal(puedeElegir(opsPasado, 'lecheria'), true);
  console.log('pago y personas primero: todo bien');
}
