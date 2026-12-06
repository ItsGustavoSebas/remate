// Pruebas del intérprete de órdenes de voz. Correr con: node --experimental-strip-types pruebas/ordenes.test.ts
import assert from 'node:assert/strict';
import { interpretar, numeroEn } from '../src/voz/ordenes.ts';

assert.equal(numeroEn('treinta y cinco'), 35);
assert.equal(numeroEn('ponle veinticinco'), 25);
assert.equal(numeroEn('a 40 bolivianos'), 40);
assert.equal(numeroEn('ciento veinte'), 120);
assert.deepEqual(interpretar('Foto'), { tipo: 'foto' });
assert.deepEqual(interpretar('confirmar'), { tipo: 'confirmar' });
assert.deepEqual(interpretar('Publícalo'), { tipo: 'confirmar' });
assert.deepEqual(interpretar('tres cajas'), { tipo: 'cajas', valor: 3 });
assert.deepEqual(interpretar('para donar'), { tipo: 'destino', valor: 'personas' });
assert.deepEqual(interpretar('al banco de alimentos'), { tipo: 'destino', valor: 'personas' });
assert.deepEqual(interpretar('para las vacas'), { tipo: 'destino', valor: 'animales' });
assert.deepEqual(interpretar('a las lombrices'), { tipo: 'destino', valor: 'compost' });
assert.deepEqual(interpretar('para los chanchos'), { tipo: 'destino', valor: 'animales' });
assert.deepEqual(interpretar('son plátanos'), { tipo: 'producto', valor: 'banana' });
assert.deepEqual(interpretar('léelo de nuevo'), { tipo: 'leer' });
assert.equal(interpretar('hola qué tal').tipo, 'nada');
console.log('órdenes de voz: todo bien');
assert.deepEqual(interpretar('son papas'), { tipo: 'producto', valor: 'papa' });
assert.deepEqual(interpretar('cebollas'), { tipo: 'producto', valor: 'cebolla' });
assert.deepEqual(interpretar('papaya'), { tipo: 'producto', valor: 'papaya' });
