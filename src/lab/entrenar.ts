/**
 * Entrena la red chica en el mismo navegador, con TensorFlow.js. Es la segunda fila de la comparación: la
 * primera es la MobileNet ajustada en Colab (`entrenamiento/remate.ipynb`).
 * Un tronco de 4 bloques convolucionales sobre recortes de 64 × 64 y tres cabezas: etapa (softmax),
 * defectos (sigmoide, varios a la vez) y producto (softmax). Aumenta los datos con giros y brillo.
 * El conjunto de prueba son fotos enteras que no se usan para entrenar.
 */
import type * as TFT from '@tensorflow/tfjs';
import type { Defecto, Etapa } from '@/tipos';
import { DEFECTOS, ETAPAS, PELIGROSOS, PRODUCTOS } from '@/tipos';
import { leerDefectos, TAM, UMBRAL_DUDA } from '@/vision/modelo';
import { calibrarUmbral, comparar, metricaDefecto, type Comparacion, type MetricaDefecto } from './metricas';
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
  /** Por defecto: red contra regla. La regla solo ve moho blanco, golpes (manchas) y verdeo. */
  defectos: Partial<Record<Defecto, { red: MetricaDefecto; regla: MetricaDefecto }>>;
  /** Umbral de duda calibrado por defecto peligroso (recall ≥ 95 % en la prueba). */
  umbrales: Partial<Record<Defecto, number>>;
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
  const entrada = tf.input({ shape: [TAM, TAM, 3] });
  let x = entrada as TFT.SymbolicTensor;
  for (const filtros of [16, 32, 64]) {
    x = tf.layers.conv2d({ filters: filtros, kernelSize: 3, padding: 'same', activation: 'relu' }).apply(x) as TFT.SymbolicTensor;
    x = tf.layers.maxPooling2d({ poolSize: 2 }).apply(x) as TFT.SymbolicTensor;
  }
  x = tf.layers.conv2d({ filters: 64, kernelSize: 3, padding: 'same', activation: 'relu' }).apply(x) as TFT.SymbolicTensor;
  x = tf.layers.globalAveragePooling2d({}).apply(x) as TFT.SymbolicTensor;
  x = tf.layers.dropout({ rate: 0.3 }).apply(x) as TFT.SymbolicTensor;
  const etapa = tf.layers.dense({ units: ETAPAS.length, activation: 'softmax', name: 'etapa' }).apply(x) as TFT.SymbolicTensor;
  const defectos = tf.layers.dense({ units: DEFECTOS.length, activation: 'sigmoid', name: 'defectos' }).apply(x) as TFT.SymbolicTensor;
  const producto = tf.layers.dense({ units: PRODUCTOS.length, activation: 'softmax', name: 'producto' }).apply(x) as TFT.SymbolicTensor;
  const m = tf.model({ inputs: entrada, outputs: [etapa, defectos, producto] });
  m.compile({
    optimizer: tf.train.adam(0.002),
    loss: {
      etapa: (yt: TFT.Tensor, yp: TFT.Tensor) => tf.metrics.categoricalCrossentropy(yt, yp),
      // El defecto pesa el doble: perderse el moho es el error grave.
      defectos: (yt: TFT.Tensor, yp: TFT.Tensor) => tf.metrics.binaryCrossentropy(yt, yp).mul(2),
      producto: (yt: TFT.Tensor, yp: TFT.Tensor) => tf.metrics.categoricalCrossentropy(yt, yp).mul(0.5),
    },
    metrics: { etapa: tf.metrics.categoricalAccuracy },
  });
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
  const yEtapa = tf.oneHot(tf.tensor1d(ent.map((m) => ETAPAS.indexOf(m.etapa)), 'int32'), ETAPAS.length).toFloat();
  const yDef = tf.tensor2d(ent.map((m) => DEFECTOS.map((d) => (m.defectos.includes(d) ? 1 : 0))));
  const yProd = tf.oneHot(tf.tensor1d(ent.map((m) => PRODUCTOS.indexOf(m.producto)), 'int32'), PRODUCTOS.length).toFloat();
  // Pesos por clase de la etapa: que la etapa con pocas fotos también cuente.
  const cuenta = ETAPAS.map((e) => ent.filter((m) => m.etapa === e).length);
  const pesos: Record<number, number> = {};
  cuenta.forEach((c, i) => (pesos[i] = c ? ent.length / (ETAPAS.length * c) : 1));

  const red = crearRed(tf);
  const lote = 32;
  for (let e = 0; e < epocas; e++) {
    const xa = aumentar(tf, xEnt);
    const h = await red.fit(xa, { etapa: yEtapa, defectos: yDef, producto: yProd }, {
      batchSize: lote,
      epochs: 1,
      shuffle: true,
      classWeight: { etapa: pesos },
      verbose: 0,
    });
    xa.dispose();
    const clave = Object.keys(h.history).find((k) => k.startsWith('etapa_') && !k.endsWith('loss'));
    const acc = clave ? h.history[clave] : [0];
    alAvanzar({ epoca: e + 1, epocas, perdida: Number(h.history.loss[0]), exactitud: Number(acc[0]) });
    await tf.nextFrame();
  }
  xEnt.dispose();
  yEtapa.dispose();
  yDef.dispose();
  yProd.dispose();

  let resultado: Resultado | null = null;
  if (pru.length) {
    const xPru = await aTensor(tf, pru);
    const [pe, pd] = red.predict(xPru) as TFT.Tensor[];
    const idx = (await pe.argMax(1).array()) as number[];
    const probs = (await pd.array()) as number[][];
    tf.dispose([pe, pd, xPru]);
    const reales = pru.map((m) => m.etapa);
    const deRed = idx.map((i) => ETAPAS[i]) as Etapa[];
    const deRegla = pru.map((m) => m.etapaRegla);

    // Umbral de duda de cada defecto peligroso: el más alto que todavía ve el 95 % del defecto real.
    const umbrales: Partial<Record<Defecto, number>> = {};
    for (const d of PELIGROSOS) {
      const j = DEFECTOS.indexOf(d);
      umbrales[d] = calibrarUmbral(probs.map((p) => p[j]), pru.map((m) => m.defectos.includes(d))) ?? UMBRAL_DUDA;
    }
    const pDef = probs.map((p) => Object.fromEntries(DEFECTOS.map((d, j) => [d, p[j]])) as Record<Defecto, number>);
    const vistos = pDef.map((p) => {
      const { defectos, dudas } = leerDefectos(p, umbrales);
      return [...defectos, ...dudas];
    });
    const defectos: Resultado['defectos'] = {};
    for (const d of DEFECTOS) {
      const real = pru.map((m) => m.defectos.includes(d));
      if (!real.some(Boolean)) continue;
      defectos[d] = { red: metricaDefecto(real, vistos.map((v) => v.includes(d))), regla: metricaDefecto(real, pru.map((m) => m.defectosRegla.includes(d))) };
    }

    // Error grave: un defecto peligroso que no se ve (iría a personas o animales) o una pasada leída como sana.
    const grave = (pred: Etapa[], vistosPor: Defecto[][]) =>
      pru.filter(
        (m, i) => m.defectos.some((d) => PELIGROSOS.includes(d) && !vistosPor[i].includes(d)) || (m.etapa === 'pasada' && (pred[i] === 'punto' || pred[i] === 'verde')),
      ).length;
    resultado = {
      comparacion: comparar(ETAPAS, reales, deRed, deRegla),
      graveRed: grave(deRed, vistos),
      graveRegla: grave(deRegla, pru.map((m) => m.defectosRegla)),
      defectos,
      umbrales,
      entrenadas: ent.length,
      fecha: Date.now(),
      ms: Math.round(performance.now() - t0),
    };
    localStorage.setItem('remate:resultado', JSON.stringify(resultado));
  }
  return { red, resultado };
}

export async function usarEnTelefono(red: TFT.LayersModel, umbrales?: Partial<Record<Defecto, number>>) {
  await red.save('indexeddb://remate-modelo');
  if (umbrales) localStorage.setItem('remate:umbrales', JSON.stringify(umbrales));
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
