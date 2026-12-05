/**
 * La red propia: clasifica cada fruta en verde, en punto, madura o pasada.
 * Se entrena durante el sprint con fotos propias (`entrenamiento/entrenar.py`) y se exporta a
 * `public/modelo/model.json`. Mientras no exista, la app usa la regla de color y lo dice.
 * TensorFlow.js se carga solo si hay modelo, para no pesar en el arranque.
 */
import type { Etapa, Producto } from '@/tipos';

export const TAM = 64;
const ETAPAS_RED: Etapa[] = ['verde', 'punto', 'madura', 'pasada'];

type TF = typeof import('@tensorflow/tfjs');
let tf: TF | null = null;
let modelo: import('@tensorflow/tfjs').LayersModel | null = null;
let intento: Promise<boolean> | null = null;

export function cargarModelo(): Promise<boolean> {
  intento ??= (async () => {
    try {
      const r = await fetch('/modelo/model.json', { method: 'HEAD' });
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) return false;
      tf = await import('@tensorflow/tfjs');
      modelo = await tf.loadLayersModel('/modelo/model.json');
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
  return salida.map((p) => {
    let k = 0;
    for (let i = 1; i < p.length; i++) if (p[i] > p[k]) k = i;
    return { etapa: ETAPAS_RED[k], confianza: p[k] };
  });
}
