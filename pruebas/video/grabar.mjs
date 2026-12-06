// Graba el video de la demo (1 minuto, 1920 × 1080) moviendo la app de verdad dentro de `escena.html`.
//
// Uso, con `npx vite --port 5183` corriendo:
//   node pruebas/video/grabar.mjs <carpeta> [--seco]
// Deja en <carpeta>: los cuadros (`cuadros/`), su lista para ffmpeg y, con --seco, capturas de cada paso sin grabar.
// Luego: ffmpeg -f concat -safe 0 -i <carpeta>/cuadros/lista.txt -vf "fps=30,format=yuv420p" -c:v libsvtav1 -crf 32 demo.mp4
//
// Qué es real y qué no:
// - La foto la toma la cámara de la app; la cámara es un archivo con la foto de ejemplo de tomates (`public/ejemplos/`),
//   porque el navegador sin pantalla no tiene cámara. El análisis, la recomendación, la cascada y la entrega son la app.
// - «Modo avión»: la red del navegador se corta de verdad (setOffline) mientras se analiza la foto.
// - Los lotes anteriores y los convenios son los datos de demostración, simulados (`src/lab/demo.ts`).
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const URL = 'http://localhost:5183';
const OUT = resolve(process.argv[2] || 'video');
const SECO = process.argv.includes('--seco');
const CAMARA = resolve(OUT, '../caja.y4m');
const FOTO = resolve('public/ejemplos/tomates.jpg');
const IDS = { 'Comedor popular': 'comedor', 'Banco de alimentos': 'banco', 'Criadero de cerdos': 'cerdos', Lechería: 'lecheria', 'Lombricultura del mercado': 'lombrices' };
mkdirSync(`${OUT}/cuadros`, { recursive: true });

const navegador = await chromium.launch({
  executablePath: '/usr/bin/chromium-browser',
  args: [
    '--no-sandbox',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--use-fake-ui-for-media-stream',
    '--use-fake-device-for-media-stream',
    `--use-file-for-fake-video-capture=${CAMARA}`,
  ],
});
const ctx = await navegador.newContext({
  viewport: { width: 1920, height: 1080 },
  locale: 'es-BO',
  // Un punto dentro del Nuevo Abasto: el lote lleva la ubicación del puesto, como en el teléfono.
  geolocation: { latitude: -17.8497, longitude: -63.2309, accuracy: 14 },
  permissions: ['geolocation', 'camera'],
});
const errores = [];
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ——— Preparación (no se graba): datos de demostración y el puesto de la casera ———
const prep = await ctx.newPage();
prep.on('pageerror', (e) => errores.push(String(e)));
await prep.goto(URL + '/#/lab');
await prep.evaluate(() => localStorage.clear());
await prep.reload();
await prep.locator('text=Cargar datos de demostración').click();
await espera(2500);
await prep.goto(URL + '/#/');
await prep.fill('input[aria-label="Puesto"]', '112');
await prep.click('text=Guardar');
// Lo último que eligió esta casera: tomate. Cuando la red duda entre tomate y mandarina, la app propone eso.
await prep.evaluate(() => localStorage.setItem('remate:producto', 'tomate'));
await espera(800);
await prep.close();

// ——— La escena ———
const p = await ctx.newPage();
p.on('pageerror', (e) => errores.push(String(e)));
p.on('console', (m) => m.type() === 'error' && !m.text().includes('404') && errores.push(m.text()));
await p.goto(URL + '/pruebas/video/escena.html');
await p.evaluate(() => {
  window.cargar('casera', '/#/');
  window.cargar('convenio', '/#/convenio?id=banco');
  window.cargar('escenario', '/#/escenario');
});
await espera(7000);
const casera = () => p.frameLocator('#casera');
const convenio = () => p.frameLocator('#convenio');
const escenario = () => p.frameLocator('#escenario');
const frameDe = async (id) => (await p.locator(`#${id}`).elementHandle()).contentFrame();

// La red ya cargada antes de cortar la señal (en el teléfono, la app la carga al abrirse).
const fCasera = await frameDe('casera');
await fCasera.evaluate(() => import('/src/vision/modelo.ts').then((m) => m.cargarModelo()));
await fCasera.waitForFunction(() => {
  const v = document.querySelector('video');
  return v && v.readyState >= 2 && v.videoWidth > 0;
}, null, { timeout: 15000 });

// ——— Grabación: los cuadros de la pantalla, con su hora ———
const cuadros = [];
let cdp = null;
if (!SECO) {
  cdp = await ctx.newCDPSession(p);
  cdp.on('Page.screencastFrame', async (f) => {
    cuadros.push({ t: f.metadata.timestamp, data: f.data });
    await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 88, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
}
let captura = 0;
const foto = async (nombre) => SECO && (await p.screenshot({ path: `${OUT}/${String(++captura).padStart(2, '0')}-${nombre}.png` }));
const paso = (n, t) => p.evaluate(([n, t]) => window.paso(n, t), [n, t]);
const resaltar = (id) => p.evaluate((id) => window.resaltar(id), id);
const bajarA = (frame, texto) =>
  frame.evaluate((texto) => {
    const el = [...document.querySelectorAll('h1,h2,h3,p,span,button,a')].find((e) => e.textContent?.includes(texto));
    if (!el) return false;
    const y = el.getBoundingClientRect().top + scrollY - 140;
    scrollTo({ top: y, behavior: 'smooth' });
    return true;
  }, texto);

// Portada del video.
await espera(2600);
await p.evaluate(() => window.tarjeta('inicio', false));
await espera(500);

// 1. Modo avión y la foto.
await paso(1, 'Modo avión. La casera toma la foto de la caja que le sobró.');
await resaltar('marco-casera');
await ctx.setOffline(true);
await espera(2200);
await foto('sin-senal');
await casera().locator('section button:has-text("Tomar foto")').click();
// El análisis tarda ~27 s en este navegador sin GPU: en el video esa espera va ×8, y se dice en pantalla.
const rapido = [Date.now() / 1000 + 0.6];
await p.evaluate(() => window.acelerado(true));

// 2. El análisis, en el teléfono.
await paso(2, 'En el teléfono y sin internet: cada fruta, su estado y los kilos.');
await casera().locator('text=Confirmar y avisar').waitFor({ timeout: 60000 });
rapido.push(Date.now() / 1000);
await p.evaluate(() => window.acelerado(false));
await espera(3200);
await foto('analisis');
await bajarA(fCasera, 'Recomendado');
await espera(2600);

// 3. A quién le sirve: confirma ella. Vuelve la señal.
await paso(3, 'Le decimos a quién le sirve y por qué. Confirma ella.');
await ctx.setOffline(false);
const recomendado = (await casera().locator('text=Recomendado').locator('xpath=..').locator('p').nth(1).textContent()).trim();
await foto('recomendacion');
await espera(1800);
await casera().locator('text=Confirmar y avisar').scrollIntoViewIfNeeded();
await espera(500);
await casera().locator('text=Confirmar y avisar').click();
await espera(1800);

// 4. El primer convenio dice que no.
await paso(4, `${recomendado} recibe la oferta con foto y kilos, y dice que no.`);
await resaltar('marco-convenio');
await p.evaluate((id) => window.cargar('convenio', `/#/convenio?id=${id}`), IDS[recomendado]);
await convenio().locator('button:has-text("No me sirve")').first().waitFor({ timeout: 15000 });
await espera(2600);
await foto('oferta');
await convenio().locator('button:has-text("No me sirve")').first().click();
await espera(900);
await convenio().locator('text=No tengo espacio').first().click();
await espera(1500);

// 5. Pasa solo al siguiente, que acepta.
await casera().locator('nav >> text=Mis lotes').click();
await casera().locator('text=Esperando a').first().waitFor({ timeout: 10000 });
const siguiente = (await casera().locator('text=Esperando a').first().textContent()).replace('Esperando a', '').trim();
await paso(5, `Pasa solo a ${siguiente}, que acepta. El orden aprende.`);
await espera(1600);
await p.evaluate((id) => window.cargar('convenio', `/#/convenio?id=${id}`), IDS[siguiente]);
await convenio().locator('button:has-text("Aceptar")').first().waitFor({ timeout: 15000 });
await espera(2000);
await convenio().locator('button:has-text("Aceptar")').first().click();
await resaltar(null);
await espera(2400);
await foto('acepta');

// 6. El mapa del recojo.
await paso(6, 'Quien recoge ve en el mapa a qué puesto ir, y cómo llegar.');
await resaltar('marco-convenio');
await bajarA(await frameDe('convenio'), 'Para recoger hoy');
await espera(4200);
await foto('mapa');

// 7. La entrega, con foto.
await paso(7, 'Al recoger, una foto confirma que es el mismo lote.');
await resaltar('marco-casera');
await casera().locator('input[type=file]').first().setInputFiles(FOTO);
await casera().locator('text=Es el mismo lote').first().waitFor({ timeout: 10000 });
await espera(3400);
await foto('entrega');

// 8. El escenario, y en inglés.
await paso(8, 'En la pantalla grande, los kilos rescatados. También en inglés.');
await resaltar(null);
await espera(2600);
await escenario().locator('button:has-text("EN")').first().click();
await espera(3400);
await foto('ingles');

// Cierre.
await p.evaluate(() => window.tarjeta('final', true));
await espera(3800);

if (cdp) {
  await cdp.send('Page.stopScreencast');
  let lista = '';
  cuadros.forEach((c, i) => {
    const n = `${OUT}/cuadros/c${String(i).padStart(5, '0')}.jpg`;
    writeFileSync(n, Buffer.from(c.data, 'base64'));
    let dur = i < cuadros.length - 1 ? cuadros[i + 1].t - c.t : 0.5;
    if (c.t >= rapido[0] && c.t < rapido[1]) dur /= 8;
    lista += `file '${n}'\nduration ${dur.toFixed(3)}\n`;
  });
  lista += `file '${OUT}/cuadros/c${String(cuadros.length - 1).padStart(5, '0')}.jpg'\n`;
  writeFileSync(`${OUT}/cuadros/lista.txt`, lista);
  console.log('cuadros:', cuadros.length, 'duración:', (cuadros.at(-1).t - cuadros[0].t).toFixed(1), 's');
}
console.log('recomendado:', recomendado, '· siguiente:', siguiente);
console.log(errores.length ? errores.slice(0, 8) : 'sin errores');
await navegador.close();
