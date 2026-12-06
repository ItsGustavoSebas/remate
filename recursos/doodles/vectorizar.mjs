// Uso (las dos dependencias no son del proyecto: se instalan sin guardarlas):
//   npm install --no-save sharp@0.34.4 potrace@2.1.8
//   node recursos/doodles/vectorizar.mjs recursos/doodles/casera-puesto.png recursos/doodles/casera-puesto.svg
// Después se copia el SVG a public/doodles/ y se suma a DIBUJOS (src/componentes/AMano.tsx).
// Con un cuarto argumento (corte, por ejemplo 0.55), el acento se parte en dos por esa fracción del ancho:
// la izquierda toma --casera y la derecha --recibe (así va `conversan`). El tercero es el desenfoque (0.8).
//
// Pasa un dibujo de dos colores (negro y rosa sobre blanco) a SVG con dos capas, como los de Open Doodles:
// el trazo en currentColor y el acento en var(--acento). Mantiene el grosor del trazo (umbral al medio) y suaviza poco las curvas, para no perder el temblor.
import sharp from 'sharp';
import potrace from 'potrace';
import fs from 'node:fs';

const [entrada, salida, engrosar = '0.8', corte] = process.argv.slice(2);
const nombre = salida.split(/[\/]/).pop().replace(/.svg$/, '');
const ANCHO = 2048;
// Sin el margen blanco de la imagen, y de vuelta a 4:3 con un aire chico, como los de Open Doodles.
const recortada = await sharp(entrada).flatten({ background: '#ffffff' }).trim({ threshold: 30 }).toBuffer({ resolveWithObject: true });
const { width: rw, height: rh } = recortada.info;
const aire = Math.round(Math.max(rw, rh) * 0.03);
let aw = rw + 2 * aire, ah = rh + 2 * aire;
if (aw / ah > 4 / 3) ah = Math.round((aw * 3) / 4); else aw = Math.round((ah * 4) / 3);
const conAire = await sharp(recortada.data)
  .extend({ top: Math.floor((ah - rh) / 2), bottom: Math.ceil((ah - rh) / 2), left: Math.floor((aw - rw) / 2), right: Math.ceil((aw - rw) / 2), background: '#ffffff' })
  .png().toBuffer();
const img = sharp(conAire).resize(ANCHO).removeAlpha();
const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H } = info;

// Dos máscaras: negro donde va cada capa, blanco el resto.
const trazo = Buffer.alloc(W * H, 255);
const acento = Buffer.alloc(W * H, 255);
for (let i = 0; i < W * H; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  const luz = 0.3 * r + 0.59 * g + 0.11 * b;
  if (luz < 110) trazo[i] = 0;
  else if (r > 150 && r - g > 45 && r - b > 25) acento[i] = 0;
}

const mascara = async (buf, desenfoque, umbral) =>
  sharp(buf, { raw: { width: W, height: H, channels: 1 } }).blur(desenfoque).threshold(umbral).png().toBuffer();

// El trazo, con su grosor de origen (el desenfoque solo alisa el serrucho de los píxeles). El acento, apenas
// agrandado para que no queden rendijas entre el color y la línea (va detrás).
const pngTrazo = await mascara(trazo, Number(engrosar), 128);
const pngAcento = await mascara(acento, 1.2, 230);

const trazar = (buf) =>
  new Promise((ok, mal) => {
    const p = new potrace.Potrace({ turdSize: 12, alphaMax: 0.9, optCurve: true, optTolerance: 0.2, threshold: 128 });
    p.loadImage(buf, (e) => (e ? mal(e) : ok(/ d="([^"]+)"/.exec(p.getPathTag())[1])));
  });

// El acento, entero o partido en dos por una columna.
const mitad = async (izquierda) => {
  const xCorte = Math.round(W * Number(corte));
  const { data: m } = await sharp(pngAcento).greyscale().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if ((x < xCorte) !== izquierda) m[y * W + x] = 255;
  return sharp(m, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
};
const dTrazo = await trazar(pngTrazo);
const acentos = corte
  ? `<path d="${await trazar(await mitad(true))}" fill="var(--casera, var(--acento, #ff5678))"/>
    <path d="${await trazar(await mitad(false))}" fill="var(--recibe, var(--acento, #ff5678))"/>`
  : `<path d="${await trazar(pngAcento)}" fill="var(--acento, #ff5678)"/>`;
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${W}px" height="${H}px" viewBox="0 0 ${W} ${H}" version="1.1" xmlns="http://www.w3.org/2000/svg">
  <title>Character/${nombre}</title>
  <desc>Dibujo del equipo, generado con IA y vectorizado (recursos/doodles/FALTAN.md).</desc>
  <g fill="none" fill-rule="evenodd">
    ${acentos}
    <path d="${dTrazo}" fill="currentColor"/>
  </g>
</svg>
`;
fs.writeFileSync(salida, svg);
console.log(salida, W + 'x' + H, Math.round(svg.length / 1024) + ' KB');
