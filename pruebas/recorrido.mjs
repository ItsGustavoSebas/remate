// Recorre la app como lo harían la casera y dos convenios, y guarda capturas a 375 y 1280 px.
// Uso: node pruebas/recorrido.mjs [url] [carpeta]
import { chromium } from 'playwright-core';

const URL = process.argv[2] || 'http://localhost:5181';
const OUT = process.argv[3] || 'capturas';
const navegador = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox'] });
const ctx = await navegador.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, locale: 'es-BO' });
const p = await ctx.newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(String(e)));
p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errores.push(m.text()));

await p.goto(URL + '/#/');
await p.evaluate(() => localStorage.clear());
await p.reload();
await p.screenshot({ path: `${OUT}/01-puesto.png` });
await p.fill('input[aria-label="Puesto"]', '112');
await p.click('text=Guardar');
await p.waitForTimeout(500);
await p.screenshot({ path: `${OUT}/02-camara.png` });

// Lote 1: bananas → recomendado a personas.
await p.evaluate(() => (Math.random = () => 0.4)); // bananas
await p.click('text=Probar con una foto de ejemplo');
await p.waitForSelector('text=Confirmar y avisar', { timeout: 15000 });
await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/03-resultado.png`, fullPage: true });
const recomendado = await p.locator('text=Recomendado').locator('xpath=..').locator('p').nth(1).textContent();
console.log('recomendado:', recomendado);
await p.click('text=Confirmar y avisar');
await p.waitForSelector('text=Avisamos a');
await p.screenshot({ path: `${OUT}/04-avisado.png` });

// El primer convenio dice que no: pasa al siguiente.
const IDS = { 'Comedor popular': 'comedor', 'Banco de alimentos': 'banco', 'Criadero de cerdos': 'cerdos', 'Lechería': 'lecheria', 'Lombricultura del mercado': 'lombrices' };
const conv = await ctx.newPage();
await conv.goto(URL + `/#/convenio?id=${IDS[recomendado.trim()]}`);
await conv.waitForSelector('button:has-text("No me sirve")');
await conv.screenshot({ path: `${OUT}/05-convenio-oferta.png`, fullPage: true });
await conv.click('button:has-text("No me sirve")');
await conv.click('text=Es muy poco');
await conv.waitForTimeout(500);
await p.goto(URL + '/#/lotes');
await p.waitForTimeout(600);
await p.screenshot({ path: `${OUT}/06-lotes-cascada.png`, fullPage: true });
const esperando = (await p.locator('text=Esperando a').first().textContent()).replace('Esperando a', '').trim();
console.log('tras el rechazo, esperando a:', esperando);

// El siguiente acepta (cambiando solo el ?id= del enlace, como al escanear otro QR).
await conv.goto(URL + `/#/convenio?id=${IDS[esperando]}`);
await conv.waitForSelector('button:has-text("Aceptar")');
await conv.click('button:has-text("Aceptar")');
await conv.waitForTimeout(500);
await conv.screenshot({ path: `${OUT}/07-convenio-acepta.png`, fullPage: true });

// Entrega con foto: la misma foto debe coincidir.
await p.goto(URL + '/#/lotes');
await p.waitForTimeout(500);
await p.setInputFiles('input[type=file]', 'public/ejemplos/bananas.jpg');
await p.waitForSelector('text=Es el mismo lote', { timeout: 8000 });
await p.screenshot({ path: `${OUT}/08-entregado.png`, fullPage: true });

const grande = await ctx.newPage();
await grande.setViewportSize({ width: 1280, height: 800 });
await grande.goto(URL + '/#/escenario');
await grande.waitForTimeout(1200);
await grande.screenshot({ path: `${OUT}/09-escenario.png` });

const lab = await ctx.newPage();
await lab.setViewportSize({ width: 1280, height: 900 });
await lab.goto(URL + '/#/lab');
await lab.click('text=Correr la simulación');
await lab.waitForTimeout(800);
await lab.locator('text=El ordenador: ¿aprende?').scrollIntoViewIfNeeded();
await lab.screenshot({ path: `${OUT}/10-lab-simulacion.png`, fullPage: true });

console.log(errores.length ? 'ERRORES:\n' + errores.join('\n') : 'sin errores en la consola');
await navegador.close();
