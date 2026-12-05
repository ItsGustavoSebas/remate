/**
 * ¿La foto de entrega es del mismo lote? Comparación clásica, sin IA:
 * histograma de tono y saturación (Bhattacharyya) + huella de diferencias (dHash).
 * No es antifraude infalible (PRD §10.4): sirve para que la casera revise si no coincide.
 */
import { aLienzo, hsv } from './imagen';

function histograma(fuente: CanvasImageSource): Float32Array {
  const l = aLienzo(fuente, 160);
  const h = new Float32Array(18 * 4);
  let n = 0;
  for (let p = 0; p < l.datos.length; p += 4) {
    const [hh, s, v] = hsv(l.datos[p], l.datos[p + 1], l.datos[p + 2]);
    if (s < 0.2 || v < 0.15) continue;
    h[Math.min(17, Math.floor(hh / 20)) * 4 + Math.min(3, Math.floor(s * 4))]++;
    n++;
  }
  if (n) for (let i = 0; i < h.length; i++) h[i] /= n;
  return h;
}

function dhash(fuente: CanvasImageSource): Uint8Array {
  const c = document.createElement('canvas');
  c.width = 9;
  c.height = 8;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(fuente, 0, 0, 9, 8);
  const d = ctx.getImageData(0, 0, 9, 8).data;
  const bits = new Uint8Array(64);
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const a = (y * 9 + x) * 4, b = (y * 9 + x + 1) * 4;
      bits[y * 8 + x] = d[a] + d[a + 1] + d[a + 2] > d[b] + d[b + 1] + d[b + 2] ? 1 : 0;
    }
  return bits;
}

export function parecido(a: CanvasImageSource, b: CanvasImageSource): number {
  const ha = histograma(a), hb = histograma(b);
  let bc = 0;
  for (let i = 0; i < ha.length; i++) bc += Math.sqrt(ha[i] * hb[i]);
  const da = dhash(a), db = dhash(b);
  let iguales = 0;
  for (let i = 0; i < 64; i++) if (da[i] === db[i]) iguales++;
  return Math.round((0.7 * bc + 0.3 * (iguales / 64)) * 100) / 100;
}

export const UMBRAL_MISMO_LOTE = 0.72;
