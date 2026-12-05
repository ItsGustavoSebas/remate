/**
 * Entrena la red propia en el mismo navegador, con TensorFlow.js.
 * Red pequeña (3 bloques convolucionales) sobre recortes de 64 × 64. Aumenta los datos con giros y brillo.
 * El conjunto de prueba son fotos enteras que no se usan para entrenar.
 */
import type * as TFT from '@tensorflow/tfjs';
import type { Etapa } from '@/tipos';
import { ETAPAS } from '@/tipos';
import { TAM } from '@/vision/modelo';
import { comparar, type Comparacion } from './metricas';
import type { Muestra } from './muestras';

export interface Progreso {
  epoca: number;
  epocas: number;
  perdida: number;
  exactitud: number;
}

export interface Resultado {
  comparacion: Comparacion;
  graveRed: number;
  graveRegla: number;
  entrenadas: number;
  fecha: number;
  ms: number;
}

async function aTensor(tf: typeof TFT, ms: Muestra[]) {
  const imgs = await Promise.all(
    ms.map(
      (m) =>
        new Promise<HTMLImageElement>((ok, mal) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = mal;
          i.src = m.recorte;
        }),
    ),
  );
  return tf.tidy(() =>
    tf.stack(imgs.map((i) => tf.image.resizeBilinear(tf.browser.fromPixels(i).toFloat(), [TAM, TAM]).div(255))),
  ) as TFT.Tensor4D;
}

function crearRed(tf: typeof TFT) {
  const m = tf.sequential();
  m.add(tf.layers.conv2d({ inputShape: [TAM, TAM, 3], filters: 16, kernelSize: 3, padding: 'same', activation: 'relu' }));
  m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
  m.add(tf.layers.conv2d({ filters: 32, kernelSize: 3, padding: 'same', activation: 'relu' }));
  m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
  m.add(tf.layers.conv2d({ filters: 64, kernelSize: 3, padding: 'same', activation: 'relu' }));
  m.add(tf.layers.maxPooling2d({ poolSize: 2 }));
  m.add(tf.layers.conv2d({ filters: 64, kernelSize: 3, padding: 'same', activation: 'relu' }));
  m.add(tf.layers.globalAveragePooling2d({}));
  m.add(tf.layers.dropout({ rate: 0.3 }));
  m.add(tf.layers.dense({ units: ETAPAS.length, activation: 'softmax' }));
  m.compile({ optimizer: tf.train.adam(0.002), loss: 'categoricalCrossentropy', metrics: ['accuracy'] });
  return m;
}

/** Giros y cambios de brillo al azar: la misma fruta, vista distinto. */
function aumentar(tf: typeof TFT, x: TFT.Tensor4D): TFT.Tensor4D {
  return tf.tidy(() => {
    let y = x;
    if (Math.random() < 0.5) y = tf.reverse(y, 2);
    if (Math.random() < 0.5) y = tf.reverse(y, 1);
    const brillo = tf.randomUniform([y.shape[0], 1, 1, 1], 0.85, 1.15);
    return y.mul(brillo).clipByValue(0, 1) as TFT.Tensor4D;
  });
}

export async function entrenar(muestras: Muestra[], epocas: number, alAvanzar: (p: Progreso) => void) {
  const tf = await import('@tensorflow/tfjs');
  await tf.ready();
  const t0 = performance.now();
  const ent = muestras.filter((m) => m.conjunto === 'entrenar');
  const pru = muestras.filter((m) => m.conjunto === 'prueba');
  if (ent.length < 8) throw new Error('Hacen falta al menos 8 frutas etiquetadas para entrenar.');

  const xEnt = await aTensor(tf, ent);
  const yEnt = tf.oneHot(tf.tensor1d(ent.map((m) => ETAPAS.indexOf(m.etapa)), 'int32'), ETAPAS.length).toFloat();
  // Pesos por clase: que la etapa con pocas fotos también cuente.
  const cuenta = ETAPAS.map((e) => ent.filter((m) => m.etapa === e).length);
  const pesos: Record<number, number> = {};
  cuenta.forEach((c, i) => (pesos[i] = c ? ent.length / (ETAPAS.length * c) : 1));

  const red = crearRed(tf);
  const lote = 32;
  for (let e = 0; e < epocas; e++) {
    const xa = aumentar(tf, xEnt);
    const h = await red.fit(xa, yEnt, { batchSize: lote, epochs: 1, shuffle: true, classWeight: pesos, verbose: 0 });
    xa.dispose();
    alAvanzar({
      epoca: e + 1,
      epocas,
      perdida: Number(h.history.loss[0]),
      exactitud: Number((h.history.acc ?? h.history.accuracy)[0]),
    });
    await tf.nextFrame();
  }
  xEnt.dispose();
  yEnt.dispose();

  let resultado: Resultado | null = null;
  if (pru.length) {
    const xPru = await aTensor(tf, pru);
    const p = red.predict(xPru) as TFT.Tensor;
    const idx = (await p.argMax(1).array()) as number[];
    p.dispose();
    xPru.dispose();
    const reales = pru.map((m) => m.etapa);
    const deRed = idx.map((i) => ETAPAS[i]) as Etapa[];
    const deRegla = pru.map((m) => m.etapaRegla);
    // Error grave: una fruta con moho que no se ve (iría a personas o animales) o una pasada leída como sana.
    const grave = (pred: Etapa[]) =>
      reales.filter((r, i) => (r === 'moho' && pred[i] !== 'moho') || (r === 'pasada' && (pred[i] === 'punto' || pred[i] === 'verde'))).length;
    resultado = {
      comparacion: comparar(ETAPAS, reales, deRed, deRegla),
      graveRed: grave(deRed),
      graveRegla: grave(deRegla),
      entrenadas: ent.length,
      fecha: Date.now(),
      ms: Math.round(performance.now() - t0),
    };
    localStorage.setItem('remate:resultado', JSON.stringify(resultado));
  }
  return { red, resultado };
}

export async function usarEnTelefono(red: TFT.LayersModel) {
  await red.save('indexeddb://remate-modelo');
}

export async function descargar(red: TFT.LayersModel) {
  await red.save('downloads://model');
}

export function ultimoResultado(): Resultado | null {
  try {
    return JSON.parse(localStorage.getItem('remate:resultado') || 'null');
  } catch {
    return null;
  }
}
