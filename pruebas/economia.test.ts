// Pruebas de la calculadora económica. Correr con: node --experimental-strip-types pruebas/economia.test.ts
import assert from 'node:assert/strict';
import { calcular, SUPUESTOS } from '../src/economia.ts';

const r = calcular(SUPUESTOS);
assert.equal(r.toneladas, 3);
assert.ok(Math.abs(r.tPersonas + r.tAnimales + r.tCompost - 3) < 1e-9);
// 1,8 t para el acopio en viajes de 3 t → 1 viaje.
assert.equal(r.viajesAcopio, 1);
assert.equal(r.ingresoDia, 3 * SUPUESTOS.cobroPorTonelada);
// Equilibrio: con esas toneladas el margen es cero.
const eq = r.equilibrio!;
const s = SUPUESTOS;
const fijos = (s.sueldoMes + s.appMes) / s.diasMes;
const margenContinuo = eq * s.cobroPorTonelada - fijos - (eq * (1 - s.parteAnimales) * s.fleteViaje) / s.toneladasViaje;
assert.ok(Math.abs(margenContinuo) < 1e-6);
// Si el cobro no cubre el flete por tonelada, nunca cierra.
assert.equal(calcular({ ...SUPUESTOS, cobroPorTonelada: 10 }).equilibrio, null);
// El criador: más pago por kilo, menos le conviene.
assert.ok(calcular({ ...SUPUESTOS, pagoCaseraKg: 0.1 }).criador.frutaMS < calcular({ ...SUPUESTOS, pagoCaseraKg: 0.4 }).criador.frutaMS);
console.log('economía: todo bien');
