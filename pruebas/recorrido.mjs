// Recorre la app como lo haría la casera y un comprador, y guarda capturas a 375 y 1280 px.
// Uso: node pruebas/recorrido.mjs [url] [carpeta]
import { chromium } from 'playwright-core';

const URL = process.argv[2] || 'http://localhost:5181';
const OUT = process.argv[3] || 'capturas';
const navegador = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox'] });
const ctx = await navegador.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, locale: 'es-BO' });
const p = await ctx.newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(String(e)));
p.on('console', (m) => m.type() === 'error' && errores.push(m.text()));

await p.goto(URL + '/#/');
await p.screenshot({ path: `${OUT}/01-puesto.png` });
await p.fill('input[aria-label="Puesto"]', '112');
await p.click('text=Guardar');
await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/02-camara.png` });
await p.evaluate(() => (Math.random = () => 0.4)); // bananas
await p.click('text=Probar con una foto de ejemplo');
await p.waitForSelector('text=Confirmar y publicar', { timeout: 15000 });
await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/03-resultado.png`, fullPage: true });
await p.click('text=Confirmar y publicar');
await p.waitForSelector('text=Publicado');
await p.screenshot({ path: `${OUT}/04-publicado.png` });
await p.goto(URL + '/#/lotes');
await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/05-lotes.png`, fullPage: true });
await p.goto(URL + '/#/pizarra?como=jugueria');
await p.waitForTimeout(800);
await p.screenshot({ path: `${OUT}/06-pizarra-convenio.png`, fullPage: true });
await p.goto(URL + '/#/pizarra');
await p.waitForTimeout(800);
await p.screenshot({ path: `${OUT}/07-pizarra-publica.png`, fullPage: true });

// El convenio no aceptó: a los 20 s (modo demo) el lote pasa a la pizarra pública.
await p.waitForTimeout(21000);
await p.reload();
await p.waitForSelector('text=Reservar', { timeout: 5000 });
await p.screenshot({ path: `${OUT}/09-pizarra-remate.png` });
await p.click('article >> text=Reservar');
await p.fill('input', 'Juguería de prueba');
await p.click('form >> text=Reservar');
await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/10-reservado.png`, fullPage: true });
// Entrega con foto: la misma foto debe coincidir.
await p.goto(URL + '/#/lotes');
await p.waitForTimeout(500);
await p.setInputFiles('input[type=file]', 'public/ejemplos/bananas.jpg');
await p.waitForSelector('text=Es el mismo lote', { timeout: 8000 });
await p.screenshot({ path: `${OUT}/11-entregado.png`, fullPage: true });

const grande = await ctx.newPage();
await grande.setViewportSize({ width: 1280, height: 800 });
await grande.goto(URL + '/#/escenario');
await grande.waitForTimeout(1200);
await grande.screenshot({ path: `${OUT}/08-escenario.png` });

console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores en la consola');
await navegador.close();
