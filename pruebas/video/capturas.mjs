// Capturas de la app para el video de la demo (`videos/`, Remotion), al estilo del de GranoScan:
// una pantalla a la vez, el flujo de la casera y el de quien recibe.
//
// Uso, con `npx vite --port 5183` corriendo (modo local, sin servidor):
//   node pruebas/video/capturas.mjs
// Deja en `videos/public/demo/`:
// - `<nombre>.png`: la pantalla tal cual (390 × 844, a 2×);
// - `<nombre>-full.png`: la página entera sin la cabecera ni la barra de abajo, para desplazarla en el video;
// - `posiciones.json`: dónde está cada pieza (en px de la app), para los toques y los recuadros.
//
// Qué es real y qué no:
// - Todo es la app. La cámara del navegador automático es un archivo con la foto de ejemplo de tomates
//   (`public/ejemplos/tomates.jpg`), porque no tiene cámara.
// - El modo avión es real (la red del navegador se corta) mientras se toma y se analiza la foto.
// - Los lotes anteriores y los convenios son los datos de demostración, simulados (`src/lab/demo.ts`).
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const URL = 'http://localhost:5183';
const OUT = resolve('videos/public/demo');
const FOTO = resolve('public/ejemplos/tomates.jpg');
// Fuera del proyecto: Vite y Tailwind no deben vigilar un archivo de 27 MB.
const CAMARA = join(tmpdir(), 'rescate-camara.y4m');
mkdirSync(OUT, { recursive: true });
// La foto sin marcar, para el barrido del video.
copyFileSync(FOTO, `${OUT}/foto.jpg`);
if (!existsSync(CAMARA))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-loop', '1', '-i', FOTO, '-t', '1', '-vf', 'scale=1280:960,format=yuv420p', '-r', '15', CAMARA]);

const navegador = await chromium.launch({
  executablePath: '/usr/bin/chromium-browser',
  args: [
    '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', `--use-file-for-fake-video-capture=${CAMARA}`,
  ],
});
const ctx = await navegador.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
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
    const caja = sel.startsWith('texto=')
      ? await p.evaluate((sel) => {
          const el = [...document.querySelectorAll('h1,h2,h3,p,span,button,a,li,label,section,div')].filter((e) => e.textContent?.trim().startsWith(sel.slice(6))).at(-1);
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height };
        }, sel)
      : await p.locator(sel).first().boundingBox({ timeout: 2000 }).then((b) => b && { x: b.x, y: b.y + sy, w: b.width, h: b.height }).catch(() => null);
    posiciones[nombre][clave] = caja;
  }
}

/** La pantalla tal cual y, si `entera`, la página completa sin lo fijo (cabecera, barra y botón de abajo). */
async function capturar(nombre, entera = false) {
  await p.evaluate(() => scrollTo(0, 0));
  await espera(300);
  await p.screenshot({ path: `${OUT}/${nombre}.png` });
  const fijo = await p.evaluate(() => {
    const caja = (el) => (el ? (({ top, height }) => ({ y: top, h: height }))(el.getBoundingClientRect()) : null);
    const voz = [...document.querySelectorAll('.fixed')].find((e) => e.tagName !== 'NAV' && !e.closest('nav') && e.getBoundingClientRect().width < 120);
    return { cabecera: caja(document.querySelector('header')), barra: caja(document.querySelector('nav')), boton: caja(document.querySelector('.sticky.bottom-24')), voz: voz ? (({ left, top, width, height }) => ({ x: left, y: top, w: width, h: height }))(voz.getBoundingClientRect()) : null };
  });
  posiciones[nombre] = { ...(posiciones[nombre] ?? {}), fijo };
  if (!entera) return;
  await p.addStyleTag({ content: 'header, nav, .fixed, .sticky.bottom-24 { visibility: hidden !important }', }).then((h) => h.evaluate((el) => el.setAttribute('data-captura', '')));
  const alto = await p.evaluate(() => document.documentElement.scrollHeight);
  posiciones[nombre].alto = alto;
  await p.screenshot({ path: `${OUT}/${nombre}-full.png`, fullPage: true });
  await p.evaluate(() => document.querySelector('style[data-captura]')?.remove());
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
}, null, { timeout: 15000 });

// ——— La casera ———
await ctx.setOffline(true);
await espera(800);
await capturar('c-camara');
await medir('c-camara', { tomar: 'section button:has(svg)' });
await p.locator('section button:has-text("Tomar foto")').click();
await p.locator('text=Confirmar y avisar').waitFor({ timeout: 90000 });
await espera(1500);
await medir('c-resultado', {
  foto: 'canvas',
  leyenda: 'texto=Verde',
  comparacion: 'texto=Nuestra red ·',
  producto: '[role=radiogroup]',
  kilos: '.tarjeta.divide-y',
  recomendado: 'texto=Recomendado',
  cascada: 'texto=Si no responde',
});
await capturar('c-resultado', true);

// Una fruta tocada: su etapa, con cuánta seguridad, y cómo corregirla.
const lienzo = posiciones['c-resultado'].foto;
await p.mouse.click(lienzo.x + lienzo.w * 0.55, lienzo.y + lienzo.h * 0.5);
await espera(900);
posiciones['c-fruta'] = { toque: { x: lienzo.x + lienzo.w * 0.55, y: lienzo.y + lienzo.h * 0.5 } };
await capturar('c-fruta');
await p.keyboard.press('Escape');
await p.locator('[role=dialog] button[aria-label]').first().click().catch(() => {});
await espera(600);

// Vuelve la señal y confirma.
await ctx.setOffline(false);
await espera(800);
await p.locator('text=Confirmar y avisar').click();
await p.locator('text=Avisamos a').first().waitFor({ timeout: 10000 });
await espera(800);
await capturar('c-avisado');

// ——— Quien recibe: el banco de alimentos ———
await p.goto(URL + '/#/convenio?id=banco');
await p.reload();
await p.locator('button:has-text("Aceptar")').first().waitFor({ timeout: 15000 });
await espera(2500);
await medir('r-oferta', { tarjeta: 'article, .tarjeta:has(button)', aceptar: 'button:has-text("Aceptar")', mapa: '.maplibregl-map' });
await capturar('r-oferta', true);
await p.locator('button:has-text("Aceptar")').first().click();
await espera(4500);
await medir('r-recojo', { lista: 'texto=Para recoger hoy', mapa: '.maplibregl-map', vale: 'texto=Ya vale el viaje', puestos: 'ul.divide-y' });
await capturar('r-recojo', true);

await p.goto(URL + '/#/resumen?id=banco');
await p.reload();
await espera(2000);
await medir('r-resumen', { cifras: 'section.tarjeta', dias: 'texto=Kilos por día', productos: 'texto=Qué recibiste', puestos: 'texto=Los puestos que más', hora: 'texto=La mayoría' });
await capturar('r-resumen', true);

writeFileSync(`${OUT}/posiciones.json`, JSON.stringify(posiciones, null, 2));
console.log(errores.length ? errores.slice(0, 6) : 'sin errores');
await navegador.close();
