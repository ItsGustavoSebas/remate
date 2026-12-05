/** Utilidades de imagen sin dependencias: canvas, HSV, máscaras y morfología. */

export interface Lienzo {
  ancho: number;
  alto: number;
  datos: Uint8ClampedArray; // RGBA
}

export function aLienzo(fuente: CanvasImageSource, ladoMax: number): Lienzo & { canvas: HTMLCanvasElement } {
  const w0 = (fuente as HTMLImageElement).naturalWidth || (fuente as HTMLVideoElement).videoWidth || (fuente as HTMLCanvasElement).width;
  const h0 = (fuente as HTMLImageElement).naturalHeight || (fuente as HTMLVideoElement).videoHeight || (fuente as HTMLCanvasElement).height;
  const k = Math.min(1, ladoMax / Math.max(w0, h0));
  const ancho = Math.max(1, Math.round(w0 * k));
  const alto = Math.max(1, Math.round(h0 * k));
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(fuente, 0, 0, ancho, alto);
  return { ancho, alto, datos: ctx.getImageData(0, 0, ancho, alto).data, canvas };
}

/** HSV con H en grados [0, 360), S y V en [0, 1]. */
export function hsv(r: number, g: number, b: number): [number, number, number] {
  const rr = r / 255, gg = g / 255, bb = b / 255;
  const max = Math.max(rr, gg, bb), min = Math.min(rr, gg, bb);
  const d = max - min;
  let h = 0;
  if (d > 0) {
    if (max === rr) h = 60 * (((gg - bb) / d) % 6);
    else if (max === gg) h = 60 * ((bb - rr) / d + 2);
    else h = 60 * ((rr - gg) / d + 4);
  }
  if (h < 0) h += 360;
  return [h, max === 0 ? 0 : d / max, max];
}

export function gris(l: Lienzo): Float32Array {
  const g = new Float32Array(l.ancho * l.alto);
  for (let i = 0, p = 0; i < g.length; i++, p += 4) g[i] = 0.299 * l.datos[p] + 0.587 * l.datos[p + 1] + 0.114 * l.datos[p + 2];
  return g;
}

/** Umbral de Otsu sobre valores en [0, 1]. */
export function otsu(valores: Float32Array, bins = 64): number {
  const hist = new Float64Array(bins);
  for (const v of valores) hist[Math.min(bins - 1, Math.max(0, Math.floor(v * bins)))]++;
  const total = valores.length;
  let suma = 0;
  for (let i = 0; i < bins; i++) suma += i * hist[i];
  let sumaB = 0, pesoB = 0, mejor = 0, umbral = 0;
  for (let i = 0; i < bins; i++) {
    pesoB += hist[i];
    if (!pesoB) continue;
    const pesoF = total - pesoB;
    if (!pesoF) break;
    sumaB += i * hist[i];
    const mB = sumaB / pesoB, mF = (suma - sumaB) / pesoF;
    const entre = pesoB * pesoF * (mB - mF) ** 2;
    if (entre > mejor) {
      mejor = entre;
      umbral = i;
    }
  }
  return (umbral + 0.5) / bins;
}

function dilatar(m: Uint8Array, w: number, h: number): Uint8Array {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      o[i] = m[i] || (x > 0 && m[i - 1]) || (x < w - 1 && m[i + 1]) || (y > 0 && m[i - w]) || (y < h - 1 && m[i + w]) ? 1 : 0;
    }
  return o;
}

function erosionar(m: Uint8Array, w: number, h: number): Uint8Array {
  const o = new Uint8Array(m.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      o[i] = m[i] && x > 0 && m[i - 1] && x < w - 1 && m[i + 1] && y > 0 && m[i - w] && y < h - 1 && m[i + w] ? 1 : 0;
    }
  return o;
}

export function cerrar(m: Uint8Array, w: number, h: number, n: number) {
  let r = m;
  for (let i = 0; i < n; i++) r = dilatar(r, w, h);
  for (let i = 0; i < n; i++) r = erosionar(r, w, h);
  return r;
}

export function abrir(m: Uint8Array, w: number, h: number, n: number) {
  let r = m;
  for (let i = 0; i < n; i++) r = erosionar(r, w, h);
  for (let i = 0; i < n; i++) r = dilatar(r, w, h);
  return r;
}

/** Rellena los agujeros: lo que no se alcanza desde el borde por el fondo pasa a ser objeto. */
export function rellenarAgujeros(m: Uint8Array, w: number, h: number): Uint8Array {
  const fuera = new Uint8Array(m.length);
  const pila: number[] = [];
  const empujar = (i: number) => {
    if (!m[i] && !fuera[i]) {
      fuera[i] = 1;
      pila.push(i);
    }
  };
  for (let x = 0; x < w; x++) {
    empujar(x);
    empujar((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    empujar(y * w);
    empujar(y * w + w - 1);
  }
  while (pila.length) {
    const i = pila.pop()!;
    const x = i % w, y = (i / w) | 0;
    if (x > 0) empujar(i - 1);
    if (x < w - 1) empujar(i + 1);
    if (y > 0) empujar(i - w);
    if (y < h - 1) empujar(i + w);
  }
  const o = new Uint8Array(m.length);
  for (let i = 0; i < m.length; i++) o[i] = fuera[i] ? 0 : 1;
  return o;
}

/** Transformada de distancia (chamfer 3-4, en píxeles aproximados). */
export function distancia(m: Uint8Array, w: number, h: number): Float32Array {
  const INF = 1e9;
  const d = new Float32Array(m.length);
  for (let i = 0; i < m.length; i++) d[i] = m[i] ? INF : 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!d[i]) continue;
      let v = d[i];
      if (x > 0) v = Math.min(v, d[i - 1] + 3);
      if (y > 0) {
        v = Math.min(v, d[i - w] + 3);
        if (x > 0) v = Math.min(v, d[i - w - 1] + 4);
        if (x < w - 1) v = Math.min(v, d[i - w + 1] + 4);
      }
      d[i] = v;
    }
  for (let y = h - 1; y >= 0; y--)
    for (let x = w - 1; x >= 0; x--) {
      const i = y * w + x;
      if (!d[i]) continue;
      let v = d[i];
      if (x < w - 1) v = Math.min(v, d[i + 1] + 3);
      if (y < h - 1) {
        v = Math.min(v, d[i + w] + 3);
        if (x < w - 1) v = Math.min(v, d[i + w + 1] + 4);
        if (x > 0) v = Math.min(v, d[i + w - 1] + 4);
      }
      d[i] = v;
    }
  for (let i = 0; i < d.length; i++) d[i] /= 3;
  return d;
}

/** Rellena solo los agujeros chicos (manchas, brillos), no los huecos entre frutas. */
export function rellenarAgujerosChicos(m: Uint8Array, w: number, h: number, areaMax: number): Uint8Array {
  const o = m.slice();
  const visto = new Uint8Array(m.length);
  const pila: number[] = [];
  const comp: number[] = [];
  for (let s = 0; s < m.length; s++) {
    if (m[s] || visto[s]) continue;
    comp.length = 0;
    let borde = false;
    visto[s] = 1;
    pila.push(s);
    while (pila.length) {
      const i = pila.pop()!;
      comp.push(i);
      const x = i % w, y = (i / w) | 0;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) borde = true;
      const vecinos = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
      for (const v of vecinos) if (v >= 0 && !m[v] && !visto[v]) {
        visto[v] = 1;
        pila.push(v);
      }
    }
    if (!borde && comp.length <= areaMax) for (const i of comp) o[i] = 1;
  }
  return o;
}
