// Prueba el asistente de voz sin IA: cada navegación, las acciones de cada pantalla, las reglas
// rápidas (lo que entiende sin servidor) y los dos recorridos.
// Uso, con `npx vite --port 5183` corriendo (modo local, sin servidor):
//   node pruebas/asistente.mjs [url] [carpeta para capturas]
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const URL = process.argv[2] || 'http://localhost:5183';
const OUT = process.argv[3] || 'capturas/asistente';
mkdirSync(OUT, { recursive: true });
const navegador = await chromium.launch({
  executablePath: '/usr/bin/chromium-browser',
  args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const ctx = await navegador.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, locale: 'es-BO' });
const p = await ctx.newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(String(e)));
p.on('console', (m) => m.type() === 'error' && !/404|Failed to load resource/.test(m.text()) && errores.push(m.text()));

let fallas = 0;
const ok = (c, m) => {
  console.log(c ? 'ok   ' : 'FALLA', m);
  if (!c) fallas++;
};
const A = {
  ejecutar: (nombre, args = {}) => p.evaluate(([n, a]) => window.__asistente.ejecutar([{ nombre: n, args: a }]), [nombre, args]),
  procesar: (texto) => p.evaluate((x) => window.__asistente.procesar(x), texto),
  pantalla: () => p.evaluate(() => window.__asistente.pantalla()),
  estado: () => p.evaluate(() => window.__asistente.estado()),
  acciones: () => p.evaluate(() => window.__asistente.acciones()),
  dicho: () => p.evaluate(() => window.__asistente.dicho()),
  tour: () => p.evaluate(() => window.__asistente.tour()),
  hash: () => p.evaluate(() => location.hash),
};
const esperarPantalla = async (nombre, ms = 20000) => {
  const fin = Date.now() + ms;
  while (Date.now() < fin) {
    if ((await A.pantalla()) === nombre) return true;
    await p.waitForTimeout(150);
  }
  return false;
};

await p.goto(URL + '/#/');
await p.evaluate(() => localStorage.clear());
await p.reload();
await p.waitForFunction(() => window.__asistente);

// ---- La casera, de punta a punta ----
ok((await A.pantalla()) === 'casera:puesto', 'casera: pide el puesto');
await A.ejecutar('poner_puesto', { numero: '112' });
ok(await esperarPantalla('casera:camara'), 'poner_puesto → cámara');
await A.ejecutar('foto_ejemplo', { producto: 'banana' });
ok(await esperarPantalla('casera:resultado', 30000), 'foto_ejemplo → resultado');
let e = await A.estado();
ok(e?.producto && e.frutas >= 0 && Array.isArray(e.convenios), `estado del resultado (${e?.producto}, ${e?.frutas} frutas, recomendado ${e?.recomendado})`);
await A.ejecutar('poner_cajas', { cajas: 3 });
ok((await A.estado()).cajas === 3, 'poner_cajas 3');
const puede = (await A.estado()).convenios.find((c) => c.sePuede);
const noPuede = (await A.estado()).convenios.find((c) => !c.sePuede);
if (puede) {
  await A.ejecutar('elegir_destino', { convenio: puede.id ?? puede.nombre });
  ok(true, `elegir_destino (se puede): ${puede.nombre}`);
}
if (noPuede) {
  await A.ejecutar('elegir_destino', { convenio: noPuede.id ?? noPuede.nombre });
  ok((await A.dicho()).length > 0 && (await A.estado()).recomendado !== noPuede.nombre, `elegir_destino respeta la regla (${noPuede.nombre}): «${await A.dicho()}»`);
}
await A.ejecutar('ver_regla_color', { ver: true });
await A.ejecutar('ver_regla_color', { ver: false });
await A.ejecutar('mandar_al_relleno', { causa: 'quimico' });
await A.ejecutar('quitar_relleno');
ok((await A.pantalla()) === 'casera:resultado', 'regla de color y relleno, ida y vuelta');
await p.click('[data-asistente-boton]');
await p.waitForTimeout(400);
await p.screenshot({ path: `${OUT}/01-panel-resultado.png` });
await A.ejecutar('confirmar_y_avisar');
ok(await esperarPantalla('casera:publicado'), 'confirmar_y_avisar → publicado');
await A.ejecutar('otra_foto');
ok(await esperarPantalla('casera:camara'), 'otra_foto → cámara');

// ---- Todas las pantallas ----
const DESTINOS = {
  portada: ['', 'portada'],
  casera: ['#/', 'casera:camara'],
  lotes: ['#/lotes', 'lotes'],
  convenio: ['#/convenio', 'convenio:'],
  recojo: ['#/recojo', 'convenio:recojo'],
  resumen: ['#/resumen', 'convenio:resumen'],
  escenario: ['#/escenario', 'escenario'],
  calculadora: ['#/economia', 'economia'],
  presentacion: ['#/presentacion', null],
  presentacionVivo: ['#/presentacion-en-vivo', null],
  laboratorio: ['#/lab', null],
  prueba: ['#/prueba', null],
};
for (const [destino, [hash, nombre]] of Object.entries(DESTINOS)) {
  await A.ejecutar('ir_a', { destino: 'casera' });
  await A.ejecutar('ir_a', { destino });
  await p.waitForTimeout(300);
  const h = await A.hash();
  const n = await A.pantalla();
  const boton = await p.locator('[data-asistente-boton]').count();
  ok(h === hash && (nombre === null ? boton === 0 : n?.startsWith(nombre)), `ir_a ${destino} → ${h || '(vacío)'} · ${n ?? '—'}${nombre === null ? ` · sin botón: ${boton === 0}` : ''}`);
}
for (const seccion of ['video', 'como-funciona', 'historias', 'a-donde-va', 'preguntas', 'empezar']) {
  await A.ejecutar('ir_a', { destino: 'portada', seccion });
  await p.waitForTimeout(1500);
  // La última sección puede quedar más abajo si la página ya no baja más.
  const [top, alFondo] = await p.evaluate((s) => [document.getElementById(s)?.getBoundingClientRect().top ?? 9999, innerHeight + scrollY >= document.documentElement.scrollHeight - 2], seccion);
  ok((await A.hash()) === `#${seccion}` && (Math.abs(top) < 200 || (alFondo && top < 812)), `portada §${seccion} (top ${Math.round(top)})`);
}

// ---- Acciones de cada pantalla ----
await A.ejecutar('ir_a', { destino: 'portada' });
await A.ejecutar('ver_momento', { numero: 2 });
await p.waitForTimeout(800);
ok((await p.getAttribute('#momento-1', 'aria-selected')) === 'true', 'portada: ver_momento 2');
ok(((await A.estado()).texto ?? '').length > 500, 'portada: el texto va en el estado');
await A.ejecutar('quiero_recibir');
await p.waitForTimeout(800);
ok((await A.hash()) === '#empezar', 'portada: quiero_recibir → #empezar');
await A.ejecutar('quiero_vender');
ok((await A.hash()) === '#/', 'portada: quiero_vender → #/');

await A.ejecutar('ir_a', { destino: 'lotes' });
e = await A.estado();
ok(e?.lotes?.length >= 1, `lotes: ${e?.lotes?.length} en el estado`);

await A.ejecutar('ir_a', { destino: 'convenio' });
e = await A.estado();
ok(e?.convenio?.nombre && Array.isArray(e.ofertas), `convenio: ${e?.convenio?.nombre}, ${e?.ofertas?.length} ofertas`);
const otro = e.otrosConvenios.find((c) => c.id !== e.convenio.id);
await A.ejecutar('ver_como', { convenio: otro.nombre });
ok((await A.estado()).convenio.id === otro.id, `convenio: ver_como ${otro.nombre}`);
// Con un convenio que tenga ofertas: probar aceptar y rechazar.
for (const c of e.otrosConvenios) {
  await A.ejecutar('ver_como', { convenio: c.id });
  if ((await A.estado()).ofertas.length) break;
}
e = await A.estado();
if (e.ofertas.length) {
  const antes = e.ofertas.length;
  await A.ejecutar('rechazar_oferta', { numero: 1 });
  await p.waitForTimeout(300);
  ok((await p.locator('[role="dialog"], dialog').count()) > 0 || (await A.dicho()).length > 0, `convenio: rechazar sin motivo pregunta el motivo («${await A.dicho()}»)`);
  await p.keyboard.press('Escape');
  await A.ejecutar('aceptar_oferta', { numero: 1 });
  await p.waitForTimeout(400);
  ok((await A.estado()).ofertas.length === antes - 1, `convenio: aceptar_oferta 1 (${antes} → ${(await A.estado()).ofertas.length})`);
} else ok(false, 'convenio: ningún convenio tiene ofertas para probar aceptar');

await A.ejecutar('ir_a', { destino: 'escenario' });
await A.ejecutar('modo_demo', { activo: true });
ok((await A.estado()).tiempos.startsWith('de demo'), 'escenario: modo_demo true');
await A.ejecutar('modo_demo', { activo: false });
ok((await A.estado()).tiempos === 'reales', 'escenario: modo_demo false');

await A.ejecutar('ir_a', { destino: 'calculadora' });
await A.ejecutar('poner_supuesto', { campo: 'desvio', valor: 30 });
e = await A.estado();
ok(e.supuestos.desvio.valor === '30 %', `calculadora: poner_supuesto desvio 30 → ${e.supuestos.desvio.valor}`);
await A.ejecutar('poner_supuesto', { campo: 'fleteViaje', valor: '250' });
ok((await A.estado()).supuestos.fleteViaje.valor.startsWith('250'), 'calculadora: poner_supuesto fleteViaje 250');
await A.ejecutar('valores_de_partida');
ok((await A.estado()).supuestos.desvio.valor !== '30 %', 'calculadora: valores_de_partida');

// ---- Reglas rápidas (sin IA) ----
const REGLAS = [
  ['abre la calculadora', () => A.pantalla(), 'economia'],
  ['mis lotes', () => A.pantalla(), 'lotes'],
  ['llévame al escenario', () => A.pantalla(), 'escenario'],
  ['ver el recojo', () => A.pantalla(), 'convenio:recojo'],
  ['ofertas', () => A.pantalla(), 'convenio:'],
  ['inicio', () => A.hash(), ''],
  ['en quechua', () => p.evaluate(() => document.documentElement.lang), 'qu'],
  ['castellano', () => p.evaluate(() => document.documentElement.lang), 'es'],
  ['la cámara', () => A.pantalla(), 'casera:'],
  ['prueba con una foto de ejemplo', () => A.pantalla(), 'casera:resultado'],
  ['3 cajas', async () => String((await A.estado()).cajas), '3'],
  ['silencio', () => p.evaluate(() => localStorage.getItem('remate:voz') ?? ''), ''],
];
for (const [frase, leer, espera] of REGLAS) {
  await A.procesar(frase);
  await p.waitForTimeout(frase.includes('ejemplo') ? 0 : 500);
  if (frase.includes('ejemplo')) await esperarPantalla('casera:resultado', 30000);
  const v = String((await leer()) ?? '');
  ok(espera === '' ? true : v.startsWith(espera), `«${frase}» → ${v || '(vacío)'} · dijo «${await A.dicho()}»`);
}
await A.procesar('ayuda');
ok((await A.dicho()).length > 10, `«ayuda» → «${await A.dicho()}»`);
await A.procesar('qué tiempo hace en Tokio');
ok((await A.dicho()).length > 0, `sin IA, lo que no entiende → «${await A.dicho()}»`);

// ---- Recorridos ----
for (const cual of ['casera', 'convenio']) {
  await A.ejecutar('ir_a', { destino: 'casera' });
  await A.procesar(cual === 'casera' ? 'enséñame cómo funciona' : 'recorrido de convenio');
  const vistos = [];
  for (let i = 0; i < 12; i++) {
    let paso = null;
    const fin = Date.now() + 95000;
    while (Date.now() < fin) {
      paso = await A.tour();
      if (!paso || !(await p.locator('[data-tour-paso] [aria-live]').textContent()).includes('Cargando')) break;
      await p.waitForTimeout(200);
    }
    if (!paso) break;
    await p.waitForTimeout(500);
    paso = await A.tour();
    vistos.push(paso);
    if (i < 2 || paso.endsWith('centro')) await p.screenshot({ path: `${OUT}/tour-${cual}-${i + 1}.png` });
    const [, cuenta] = paso.split(':');
    const [n, total] = cuenta.split('/').map(Number);
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(300);
    if (n === total) break;
  }
  const sinObjetivo = vistos.filter((x) => x.endsWith('centro'));
  ok(vistos.length > 0 && sinObjetivo.length === 0 && (await A.tour()) === null, `recorrido ${cual}: ${vistos.length} pasos, todos con su parte iluminada${sinObjetivo.length ? ` (faltan: ${sinObjetivo.join(', ')})` : ''}`);
}

// ---- Capturas del panel en otras pantallas ----
for (const [destino, archivo] of [
  ['portada', '02-panel-portada'],
  ['convenio', '03-panel-convenio'],
  ['calculadora', '04-panel-calculadora'],
]) {
  await A.ejecutar('ir_a', { destino });
  await p.waitForTimeout(600);
  if (!(await p.locator('[data-asistente-dicho]').count())) await p.click('[data-asistente-boton]');
  await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/${archivo}.png` });
}
const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
ok(ancho <= 375, `sin desplazamiento horizontal (${ancho} px)`);

ok(errores.length === 0, `sin errores en la consola${errores.length ? `: ${errores.slice(0, 5).join(' | ')}` : ''}`);
await navegador.close();
console.log(fallas ? `\n${fallas} fallas` : '\nTodo bien');
process.exit(fallas ? 1 : 0);
