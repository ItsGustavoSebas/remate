/**
 * La red propia: clasifica cada fruta en verde, en punto, madura, pasada o con moho.
 * Ver el moho es lo que más importa: una fruta con moho no puede ir a personas ni a animales.
 * Se entrena en el Laboratorio (`#/lab`) con fotos propias: queda en el teléfono (IndexedDB) o se descarga
 * y se publica en `public/modelo/`. Mientras no exista, la app usa la regla de color y lo dice.
 * TensorFlow.js se carga solo si hay modelo, para no pesar en el arranque.
 */
import type { Etapa, Producto } from '@/tipos';
import { ETAPAS } from '@/tipos';

export const TAM = 64;

type TF = typeof import('@tensorflow/tfjs');
let tf: TF | null = null;
let modelo: import('@tensorflow/tfjs').LayersModel | null = null;
let intento: Promise<boolean> | null = null;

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
  intento = null;
}

/** Recorte cuadrado de una fruta, escalado a TAM × TAM. */
export function recorte(canvas: HTMLCanvasElement, cx: number, cy: number, r: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = TAM;
  c.height = TAM;
  const lado = r * 2.1;
  c.getContext('2d')!.drawImage(canvas, cx - lado / 2, cy - lado / 2, lado, lado, 0, 0, TAM, TAM);
  return c;
}

export async function clasificarConRed(
  recortes: HTMLCanvasElement[],
  _producto: Producto,
): Promise<{ etapa: Etapa; confianza: number; dano?: boolean }[] | null> {
  if (!recortes.length || !(await cargarModelo()) || !tf || !modelo) return null;
  const m = modelo;
  const t = tf;
  const salida = t.tidy(() => {
    const lote = t.stack(recortes.map((c) => t.browser.fromPixels(c).toFloat().div(255)));
    return (m.predict(lote) as import('@tensorflow/tfjs').Tensor).arraySync() as number[][];
  });
  // Una red de 4 salidas (anterior al moho) usa las cuatro primeras etapas.
  return salida.map((p) => {
    let k = 0;
    for (let i = 1; i < p.length; i++) if (p[i] > p[k]) k = i;
    return { etapa: ETAPAS[k] as Etapa, confianza: p[k] };
  });
}
