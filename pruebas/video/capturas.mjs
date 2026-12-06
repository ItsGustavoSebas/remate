// Capturas de la app para el video de la demo (`videos/`, Remotion): una pantalla a la vez, el flujo de la casera y
// el de quien recibe, con las pantallas del rediseño (mundo de la portada).
//
// Uso, con la app corriendo en modo local (sin servidor), por ejemplo:
//   VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= npx vite --port 5183
//   node pruebas/video/capturas.mjs            (o CAPTURAS_URL=http://localhost:5182 node …)
// Chrome: el del sistema (Windows o Linux) o el que diga CHROME.
//
// Deja en `videos/public/demo/`:
// - `<nombre>.png`: la pantalla tal cual (390 × 844, a 2×);
// - `<nombre>-full.png`: la página entera sin lo fijo (cabecera, barras de abajo y micrófono), para desplazarla;
// - `posiciones.json`: dónde está cada pieza (en px de la app), para los toques, los recuadros y la lupa.
//
// Qué es real y qué no:
// - Todo es la app. La cámara del navegador automático es la foto de ejemplo de tomates (`public/ejemplos/tomates.jpg`).
// - El modo avión es real (la red del navegador se corta) mientras se toma y se revisa la foto.
// - Los lotes anteriores y los convenios son los datos de demostración, simulados (`src/lab/demo.ts`).
// - El convenio que recibe es el primero de la ruta del lote que acaba de mandar la casera (el mismo lote).
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const URL = process.env.CAPTURAS_URL ?? 'http://localhost:5183';
const OUT = resolve('videos/public/demo');
const FOTO = resolve('public/ejemplos/tomates.jpg');
mkdirSync(OUT, { recursive: true });
// La foto sin marcar, para el barrido del video.
copyFileSync(FOTO, `${OUT}/foto.jpg`);

// La cámara falsa: un MJPEG (la misma foto repetida) no necesita ffmpeg; con ffmpeg, un y4m.
// Fuera del proyecto: Vite y Tailwind no deben vigilar un archivo grande.
let CAMARA = join(tmpdir(), 'rescate-camara.mjpeg');
try {
  execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
  CAMARA = join(tmpdir(), 'rescate-camara.y4m');
  if (!existsSync(CAMARA)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', FOTO, '-t', '1', '-vf', 'scale=1280:960,format=yuv420p', '-r', '15', CAMARA]);
} catch {
  const jpg = readFileSync(FOTO);
  writeFileSync(CAMARA, Buffer.concat(Array.from({ length: 30 }, () => jpg)));
}

const CHROME =
  process.env.CHROME ??
  ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/chromium-browser', '/usr/bin/google-chrome'].find((r) => existsSync(r));

const navegador = await chromium.launch({
  executablePath: CHROME,
  args: [
    '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${CAMARA}`,
  ],
});
const ctx = await navegador.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  // Un teléfono táctil: la casera abre directo en la cámara (en la PC abre en «Elegir una foto»).
  isMobile: true,
  hasTouch: true,
  locale: 'es-BO',
  geolocation: { latitude: -17.8497, longitude: -63.2309, accuracy: 14 },
  permissions: ['geolocation', 'camera'],
  reducedMotion: 'reduce',
});
const p = await ctx.newPage();
const errores = [];
p.on('pageerror', (e) => errores.push(String(e)));
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const posiciones = {};

/** Dónde está cada selector, en px de la app y de la página entera. */
async function medir(nombre, selectores) {
  posiciones[nombre] = { ...(posiciones[nombre] ?? {}) };
  for (const [clave, sel] of Object.entries(selectores)) {
    const sy = await p.evaluate(() => scrollY);
    const caja = await p
      .locator(sel)
      .first()
      .boundingBox({ timeout: 3000 })
      .then((b) => b && { x: b.x, y: b.y + sy, w: b.width, h: b.height })
      .catch(() => null);
    if (!caja) console.warn(`sin medida: ${nombre}.${clave} (${sel})`);
    posiciones[nombre][clave] = caja;
  }
}

/**
 * La pantalla tal cual y, si `entera`, la página completa sin lo fijo. Lo fijo: la cabecera, la cápsula de abajo,
 * la barra de acción (confirmar, aceptar) y el micrófono del asistente.
 */
async function capturar(nombre, entera = false) {
  await p.evaluate(() => scrollTo(0, 0));
  await espera(400);
  await p.screenshot({ path: `${OUT}/${nombre}.png` });
  const fijo = await p.evaluate(() => {
    const franja = (el) => (el ? (({ top, height }) => ({ y: top, h: height }))(el.getBoundingClientRect()) : null);
    const caja = (el) => (el ? (({ left, top, width, height }) => ({ x: left, y: top, w: width, h: height }))(el.getBoundingClientRect()) : null);
    const voz = document.querySelector('[data-asistente-boton]')?.parentElement ?? null;
    const barra = document.querySelector('nav.fixed');
    const boton = [...document.querySelectorAll('div.fixed')].find((e) => e !== voz && e.getBoundingClientRect().width > 300 && e.getBoundingClientRect().top > innerHeight / 2) ?? null;
    return { cabecera: franja(document.querySelector('header')), barra: franja(barra), boton: franja(boton), voz: caja(voz) };
  });
  posiciones[nombre] = { ...(posiciones[nombre] ?? {}), fijo };
  if (!entera) return;
  const estilo = await p.addStyleTag({ content: 'header, nav.fixed, .fixed { visibility: hidden !important }' });
  posiciones[nombre].alto = await p.evaluate(() => document.documentElement.scrollHeight);
  await p.screenshot({ path: `${OUT}/${nombre}-full.png`, fullPage: true });
  await estilo.evaluate((el) => el.remove());
}

// ——— Preparación: datos de demostración, el puesto 112 y lo último que eligió la casera ———
await p.goto(URL + '/#/lab');
await p.evaluate(() => localStorage.clear());
await p.reload();
await p.locator('text=Cargar datos de demostración').click();
await espera(2500);
await p.goto(URL + '/#/');
await p.fill('input[aria-label="Puesto"]', '112');
await p.click('text=Guardar');
// Cuando la red duda entre tomate y mandarina, la app propone lo último que eligió la casera.
await p.evaluate(() => localStorage.setItem('remate:producto', 'tomate'));
await p.reload();
await p.evaluate(() => import('/src/vision/modelo.ts').then((m) => m.cargarModelo()));
await p.waitForFunction(() => {
  const v = document.querySelector('video');
  return v && v.readyState >= 2 && v.videoWidth > 0;
}, null, { timeout: 20000 });

// ——— La casera ———
await ctx.setOffline(true);
await espera(800);
await capturar('c-camara');
await medir('c-camara', { tomar: 'button.boton-principal:has-text("Tomar foto")', zona: 'video' });
await p.locator('button.boton-principal:has-text("Tomar foto")').click();
// A mitad de la revisión: los pasos y los aros que aparecen sobre la foto (con el modelo cargado, va rápido).
await espera(250);
await p.screenshot({ path: `${OUT}/c-revisando.png` });
await espera(400);
await p.screenshot({ path: `${OUT}/c-revisando2.png` });
await p.locator('[data-tour="confirmar"]').waitFor({ timeout: 120000 });
await espera(1500);
await medir('c-resultado', {
  foto: '[data-tour="foto"]',
  titulo: 'h1',
  estado: '[data-tour="leyenda"]',
  ficha: '[data-tour="cajas"]',
  destino: '[data-tour="recomendacion"]',
  confirmar: '[data-tour="confirmar"]',
});
await capturar('c-resultado', true);

// «Si duda, decide ella»: la red marcó podredumbre en un tomate (el de la cruz, abajo a la derecha). La casera lo
// toca, ve qué vio la red y lo corrige; sin eso, el lote solo podría ir a compost.
const foto = posiciones['c-resultado'].foto;
const toque = { x: foto.x + foto.w * 0.704, y: foto.y + foto.w * 0.654 };
await p.mouse.click(toque.x, toque.y);
await espera(900);
posiciones['c-fruta'] = { toque };
await capturar('c-fruta');
const marcado = p.locator('[role=dialog] button[aria-pressed="true"]:has-text("Podredumbre")');
if (await marcado.count()) {
  await medir('c-fruta', { defecto: '[role=dialog] button[aria-pressed="true"]:has-text("Podredumbre")', listo: '[role=dialog] button:has-text("Listo")' });
  await marcado.first().click();
  await espera(700);
  await capturar('c-fruta-corregida');
} else console.warn('el tomate tocado no tenía podredumbre: no se corrige');
await p.locator('[role=dialog] button:has-text("Listo")').click().catch(() => p.keyboard.press('Escape'));
await espera(1500);
// El resultado después de corregir: a quién le sirve ahora.
await medir('c-final', {
  estado: '[data-tour="leyenda"]',
  ficha: '[data-tour="cajas"]',
  destino: '[data-tour="recomendacion"]',
  confirmar: '[data-tour="confirmar"]',
});
await capturar('c-final', true);

// Vuelve la señal y confirma.
await ctx.setOffline(false);
await espera(800);
await p.locator('[data-tour="confirmar"]').click();
await p.locator('text=Avisamos').first().waitFor({ timeout: 10000 });
await espera(1500);
await capturar('c-avisado', true);
await medir('c-avisado', { enQueVa: 'section[aria-labelledby="titulo-en-que-va"]' });

// ——— Quien recibe: el primer convenio de la ruta del lote que acaba de mandar ———
const ruta = await p.evaluate(() => JSON.parse(localStorage.getItem('remate:lotes') || '[]').find((l) => l.puesto === '112')?.ruta ?? []);
const yo = ruta.find((id) => id !== 'planta') ?? 'banco';
posiciones.convenio = { id: yo };
await p.goto(URL + `/#/convenio?id=${yo}`);
await p.reload();
await p.locator('[data-tour="ofertas"] li button').first().waitFor({ timeout: 15000 });
await espera(1200);
const fila = '[data-tour="ofertas"] li button:has-text("Puesto 112")';
await medir('r-ofertas', { fila, lista: '[data-tour="ofertas"]' });
await capturar('r-ofertas');
await p.locator(fila).first().click();
await espera(1200);
await medir('r-oferta', {
  estado: 'section[aria-labelledby^="estado-"]',
  paraTi: 'section[aria-labelledby^="para-ti-"]',
  aceptar: 'div.fixed button:has-text("Aceptar")',
});
await capturar('r-oferta', true);
await p.locator('div.fixed button:has-text("Aceptar")').click();
await espera(1500);
await capturar('r-aceptado');

// El recojo: el puesto 112 en el mapa del Abasto; al tocarlo, se despliega en «El viaje».
await p.goto(URL + '/#/recojo');
await p.locator('.maplibregl-canvas').waitFor({ timeout: 20000 });
await espera(6000);
await medir('r-recojo', { mapa: '.maplibregl-map', viaje: 'section[aria-labelledby="titulo-viaje"]', pin: '.pin-recojo[aria-label="112"]' });
await capturar('r-recojo', true);
const pin = p.locator('.pin-recojo[aria-label="112"]').first();
if (await pin.count()) {
  await pin.click({ force: true });
  await espera(2500);
  await medir('r-recojo-puesto', { viaje: 'section[aria-labelledby="titulo-viaje"]', puesto: 'li[id="puesto-112"]' });
  await capturar('r-recojo-puesto', true);
}

// El resumen técnico.
await p.goto(URL + '/#/resumen');
await p.reload();
await espera(2500);
await medir('r-resumen', {
  tasa: 'section[aria-labelledby="titulo-aceptacion"]',
  dias: 'section[aria-labelledby="titulo-kilos-dia"]',
  respuestas: 'section[aria-labelledby="titulo-respuestas"]',
  aprendido: 'section[aria-labelledby="titulo-aprendido"]',
});
await capturar('r-resumen', true);

writeFileSync(`${OUT}/posiciones.json`, JSON.stringify(posiciones, null, 2));
console.log(errores.length ? errores.slice(0, 6) : 'sin errores');
await navegador.close();
