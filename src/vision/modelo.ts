/**
 * La red propia, con tres salidas por unidad:
 *   1. etapa (verde, en punto, madura, pasada), softmax;
 *   2. defectos (moho, podredumbre, golpe, herida, plaga, verdeo, brote), sigmoide: varios a la vez;
 *   3. producto, softmax.
 * Ver el moho es lo que más importa: una fruta con moho no puede ir a personas ni a animales.
 * Dos orígenes: la red chica que se entrena en el Laboratorio (`#/lab`, queda en IndexedDB) o la MobileNet
 * ajustada en Colab (`entrenamiento/remate.ipynb`) y publicada en `public/modelo/`. Mientras no exista, la app
 * usa la regla de color y lo dice. TensorFlow.js se carga solo si hay modelo, para no pesar en el arranque.
 * Compatibilidad: una red vieja de 5 salidas (la quinta era «moho») sigue sirviendo.
 */
import type { Defecto, Etapa, Producto } from '@/tipos';
import { DEFECTOS, ETAPAS, PELIGROSOS, PRODUCTOS } from '@/tipos';

export const TAM = 64;

type TF = typeof import('@tensorflow/tfjs');
let tf: TF | null = null;
let modelo: import('@tensorflow/tfjs').LayersModel | null = null;
let intento: Promise<boolean> | null = null;
/** Defectos que el modelo publicado aprendió de verdad (meta.json). Los demás los sigue viendo la regla de color. null = todos. */
let entrenados: Defecto[] | null = null;
export const defectosEntrenados = () => entrenados;

export function cargarModelo(): Promise<boolean> {
  intento ??= (async () => {
    try {
      // Primero el que se entrenó en este teléfono (Laboratorio); si no, el publicado con la app.
      const local = indexedDB && (await indexedDB.databases?.())?.some((d) => d.name === 'tensorflowjs');
      const r = local ? null : await fetch('/modelo/model.json', { method: 'HEAD' });
      if (!local && (!r?.ok || !(r.headers.get('content-type') || '').includes('json'))) return false;
      tf = await import('@tensorflow/tfjs');
      try {
        modelo = await tf.loadLayersModel(local ? 'indexeddb://remate-modelo' : '/modelo/model.json');
      } catch {
        modelo = await tf.loadLayersModel('/modelo/model.json');
      }
      if (!local) {
        const meta = await fetch('/modelo/meta.json').catch(() => null);
        if (meta?.ok && (meta.headers.get('content-type') || '').includes('json')) entrenados = (await meta.json()).defectos ?? null;
      }
      // Los umbrales calibrados en Colab vienen con el modelo publicado; los del Laboratorio, si hay, mandan.
      if (!localStorage.getItem('remate:umbrales')) {
        const u = await fetch('/modelo/umbrales.json').catch(() => null);
        if (u?.ok && (u.headers.get('content-type') || '').includes('json')) localStorage.setItem('remate:umbrales', JSON.stringify(await u.json()));
      }
      return true;
    } catch {
      return false;
    }
  })();
  return intento;
}

export function hayModelo() {
  return modelo !== null;
}

/** Tras entrenar en el Laboratorio: usar el modelo nuevo sin recargar la página. */
export function olvidarModelo() {
  modelo = null;
  entrenados = null;
  intento = null;
}

/** Lado del recorte que espera el modelo cargado (64 la red chica, 96 la MobileNet). */
export function ladoModelo() {
  return (modelo?.inputs[0].shape[1] as number | undefined) ?? TAM;
}

/** Recorte cuadrado de una fruta, escalado a lado × lado. */
export function recorte(canvas: HTMLCanvasElement, cx: number, cy: number, r: number, lado = TAM): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = lado;
  c.height = lado;
  const l = r * 2.1;
  c.getContext('2d')!.drawImage(canvas, cx - l / 2, cy - l / 2, l, l, 0, 0, lado, lado);
  return c;
}

/**
 * Umbral por defecto peligroso: desde esta probabilidad cuenta como «en duda» (bloquea personas y animales).
 * Desde 0,5 cuenta como presente. Se calibra en el Laboratorio para no perder más del 5 % del moho. [SUPUESTO] 0,2.
 */
export const UMBRAL_DUDA = 0.2;
export function umbrales(): Partial<Record<Defecto, number>> {
  try {
    return JSON.parse(localStorage.getItem('remate:umbrales') || '{}');
  } catch {
    return {};
  }
}

/** Presentes y en duda, a partir de las probabilidades de la red. */
export function leerDefectos(p: Partial<Record<Defecto, number>>, u = umbrales()): { defectos: Defecto[]; dudas: Defecto[] } {
  const defectos: Defecto[] = [];
  const dudas: Defecto[] = [];
  for (const d of DEFECTOS) {
    const v = p[d] ?? 0;
    if (v >= 0.5) defectos.push(d);
    else if (PELIGROSOS.includes(d) && v >= (u[d] ?? UMBRAL_DUDA)) dudas.push(d);
  }
  return { defectos, dudas };
}

export interface SalidaRed {
  etapa: Etapa;
  confianza: number;
  /** Probabilidad de cada defecto. */
  pDefectos: Partial<Record<Defecto, number>>;
  producto?: { p: Producto; confianza: number };
}

const maximo = (p: number[]) => p.reduce((k, v, i) => (v > p[k] ? i : k), 0);

export async function clasificarConRed(canvas: HTMLCanvasElement, circulos: { x: number; y: number; r: number }[]): Promise<SalidaRed[] | null> {
  if (!circulos.length || !(await cargarModelo()) || !tf || !modelo) return null;
  const m = modelo;
  const t = tf;
  const lado = ladoModelo();
  const recortes = circulos.map((c) => recorte(canvas, c.x, c.y, c.r, lado));
  const salidas = t.tidy(() => {
    const lote = t.stack(recortes.map((c) => t.browser.fromPixels(c).toFloat().div(255)));
    const out = m.predict(lote);
    return (Array.isArray(out) ? out : [out]).map((x) => x.arraySync() as number[][]);
  });
  const [etapas, defectos, productos] = salidas;
  return etapas.map((p, i) => {
    // Red vieja de 5 salidas: la quinta era «moho».
    const pe = p.slice(0, ETAPAS.length);
    const k = maximo(pe);
    const pDefectos: Partial<Record<Defecto, number>> = defectos
      ? Object.fromEntries(DEFECTOS.map((d, j) => [d, defectos[i][j]]))
      : p.length > ETAPAS.length
        ? { moho: p[ETAPAS.length] }
        : {};
    const pp = productos?.[i];
    return {
      etapa: ETAPAS[k],
      confianza: pe[k] / Math.max(1e-6, pe.reduce((a, b) => a + b, 0)),
      pDefectos,
      producto: pp ? { p: PRODUCTOS[maximo(pp)], confianza: Math.max(...pp) } : undefined,
    };
  });
}
