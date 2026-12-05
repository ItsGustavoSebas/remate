// Pruebas de las métricas del criterio B. Correr con: node --experimental-strip-types pruebas/metricas.test.ts
import assert from 'node:assert/strict';
import { aciertos, comparar, macroF1, matrizConfusion, mcnemar, wilson } from '../src/lab/metricas.ts';

// Wilson: 90 de 100 → 83 % a 94 % (valor citado en la propuesta)
const [a, b] = wilson(90, 100);
assert.equal(Math.round(a * 100), 83);
assert.equal(Math.round(b * 100), 94);
assert.deepEqual(wilson(0, 0), [0, 0]);

// McNemar exacto: b=10, c=0 → p = 2 / 2^10
assert.ok(Math.abs(mcnemar(10, 0) - 2 / 1024) < 1e-12);
assert.equal(mcnemar(5, 5), 1);
assert.equal(mcnemar(0, 0), 1);

// Matriz y F1
const clases = ['verde', 'punto', 'madura', 'pasada'];
const reales = ['verde', 'punto', 'madura', 'pasada', 'pasada'];
const pred = ['verde', 'punto', 'madura', 'pasada', 'madura'];
const m = matrizConfusion(clases, reales, pred);
assert.equal(m.m[3][2], 1);
assert.equal(aciertos(reales, pred), 4);
const perfecta = matrizConfusion(clases, reales, reales);
assert.equal(macroF1(perfecta), 1);

const c = comparar(clases, reales, pred, ['verde', 'verde', 'madura', 'pasada', 'pasada']);
assert.equal(c.b, 1); // la red acierta "punto", la regla no
assert.equal(c.c, 1); // la regla acierta la última "pasada", la red no
console.log('métricas: todo bien');
