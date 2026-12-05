/**
 * Análisis de una caja de fruta, todo en el teléfono:
 * 1. Control de la foto (clásico): luz y nitidez.
 * 2. Separación (clásico): máscara de la fruta por saturación (Otsu), cierre, relleno de agujeros,
 *    transformada de distancia y círculos que no se pisan → una fruta por círculo.
 * 3. Rasgos por fruta (clásico): color medio, manchas oscuras, moho.
 * 4. Etapa: la red propia si está cargada; si no, la regla de color. La regla siempre se calcula,
 *    porque es la alternativa sin IA del criterio B.
 */
import type { Analisis, ControlFoto, Etapa, Fruta, Producto } from '@/tipos';
import { abrir, aLienzo, cerrar, distancia, gris, hsv, otsu, rellenarAgujeros, type Lienzo } from './imagen';
import { clasificarConRed, recorte } from './modelo';

const LADO = 480;

export function controlarFoto(l: Lienzo): ControlFoto {
  const g = gris(l);
  const w = l.ancho, h = l.alto;
  let suma = 0, quemados = 0;
  for (const v of g) {
    suma += v;
    if (v > 250) quemados++;
  }
  const brillo = suma / g.length;
  // Varianza del laplaciano: baja = foto movida o desenfocada.
  let s = 0, s2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const lap = g[i - 1] + g[i + 1] + g[i - w] + g[i + w] - 4 * g[i];
      s += lap;
      s2 += lap * lap;
      n++;
    }
  const nitidez = s2 / n - (s / n) ** 2;
  const problemas: ControlFoto['problemas'] = [];
  if (brillo < 55) problemas.push('oscura');
  if (quemados / g.length > 0.2) problemas.push('quemada');
  if (nitidez < 25) problemas.push('movida');
  return { nitidez: Math.round(nitidez), brillo: Math.round(brillo), problemas };
}

interface Rasgos {
  h: number; // tono medio (circular), grados
  s: number;
  v: number;
  manchas: number; // fracción de píxeles oscuros o marrones dentro de la fruta
  moho: number; // fracción blanquecina o gris
  verde: number; // fracción de tono verde
}

function rasgosDe(l: Lienzo, cx: number, cy: number, r: number): Rasgos {
  const w = l.ancho, h = l.alto;
  const rr = r * 0.85;
  let sx = 0, sy = 0, ss = 0, sv = 0, n = 0, manchas = 0, moho = 0, verde = 0;
  const x0 = Math.max(0, Math.floor(cx - rr)), x1 = Math.min(w - 1, Math.ceil(cx + rr));
  const y0 = Math.max(0, Math.floor(cy - rr)), y1 = Math.min(h - 1, Math.ceil(cy + rr));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > rr * rr) continue;
      const p = (y * w + x) * 4;
      const [hh, s, v] = hsv(l.datos[p], l.datos[p + 1], l.datos[p + 2]);
      n++;
      if (v < 0.3 || (s > 0.35 && v < 0.5 && hh >= 10 && hh <= 45)) {
        manchas++;
        continue;
      }
      if (s < 0.14 && v > 0.62) {
        moho++;
        continue;
      }
      if (hh >= 70 && hh <= 160 && s > 0.25) verde++;
      const rad = (hh * Math.PI) / 180;
      sx += Math.cos(rad) * s;
      sy += Math.sin(rad) * s;
      ss += s;
      sv += v;
    }
  const sanos = Math.max(1, n - manchas - moho);
  let hMedio = (Math.atan2(sy, sx) * 180) / Math.PI;
  if (hMedio < 0) hMedio += 360;
  return {
    h: hMedio,
    s: ss / sanos,
    v: sv / sanos,
    manchas: manchas / Math.max(1, n),
    moho: moho / Math.max(1, n),
    verde: verde / sanos,
  };
}

/** ¿El color ya es el de la fruta lista para comer? Por producto. */
function colorListo(p: Producto, r: Rasgos): number {
  // Devuelve un margen: >0 listo, <0 todavía verde. Su valor absoluto da la confianza.
  switch (p) {
    case 'banana':
      return (0.45 - r.verde) * 2; // amarilla si queda poco verde
    case 'tomate': {
      const rojo = r.h < 30 || r.h > 330;
      return rojo ? 0.5 - r.verde : r.h < 50 ? 0.1 - r.verde : -0.5 - r.verde;
    }
    case 'mandarina':
      return r.h < 50 || r.h > 340 ? 0.5 - r.verde : (0.35 - r.verde) * 1.5;
    case 'papaya':
      return r.h < 55 ? 0.5 - r.verde : (0.4 - r.verde) * 1.5;
  }
}

export function reglaDeColor(p: Producto, r: Rasgos): { etapa: Etapa; dano: boolean; confianza: number } {
  const dano = r.moho > 0.12 || r.manchas > 0.45;
  if (r.manchas >= 0.3) return { etapa: 'pasada', dano, confianza: Math.min(1, (r.manchas - 0.3) * 4 + 0.3) };
  const listo = colorListo(p, r);
  if (listo < 0) return { etapa: 'verde', dano, confianza: Math.min(1, -listo * 2) };
  if (r.manchas < 0.08) return { etapa: 'punto', dano, confianza: Math.min(1, Math.min(listo * 2, (0.08 - r.manchas) * 12)) };
  return { etapa: 'madura', dano, confianza: Math.min(1, Math.min(r.manchas - 0.08, 0.3 - r.manchas) * 8) };
}

/** Producto más probable por el color dominante de la fruta. La casera lo corrige con un toque. */
export function adivinarProducto(rasgos: Rasgos[], circulos: { r: number }[], ancho: number): Producto {
  if (!rasgos.length) return 'tomate';
  const medio = (k: keyof Rasgos) => rasgos.reduce((a, r) => a + r[k], 0) / rasgos.length;
  const rojos = rasgos.filter((r) => r.h < 20 || r.h > 330).length / rasgos.length;
  const amarillos = rasgos.filter((r) => r.h >= 38 && r.h < 70).length / rasgos.length;
  const radioRel = circulos.reduce((a, c) => a + c.r, 0) / circulos.length / ancho;
  if (radioRel > 0.16) return 'papaya';
  if (rojos > 0.45) return 'tomate';
  if (amarillos > 0.4 || medio('verde') > 0.5) return 'banana';
  return 'mandarina';
}

function separar(l: Lienzo) {
  const w = l.ancho, h = l.alto;
  const sat = new Float32Array(w * h);
  const val = new Float32Array(w * h);
  for (let i = 0, p = 0; i < sat.length; i++, p += 4) {
    const [, s, v] = hsv(l.datos[p], l.datos[p + 1], l.datos[p + 2]);
    sat[i] = s;
    val[i] = v;
  }
  const t = Math.min(0.55, Math.max(0.3, otsu(sat)));
  let m: Uint8Array = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = sat[i] > t && val[i] > 0.18 ? 1 : 0;
  m = cerrar(m, w, h, 3);
  m = rellenarAgujeros(m, w, h);
  m = abrir(m, w, h, 2);
  return m;
}

function circulosDe(m: Uint8Array, w: number, h: number) {
  const d = distancia(m, w, h);
  const rMin = Math.max(6, Math.min(w, h) * 0.035);
  const cand: number[] = [];
  for (let y = 1; y < h - 1; y++)
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const v = d[i];
      if (v < rMin) continue;
      if (v >= d[i - 1] && v >= d[i + 1] && v >= d[i - w] && v >= d[i + w]) cand.push(i);
    }
  cand.sort((a, b) => d[b] - d[a]);
  const out: { x: number; y: number; r: number }[] = [];
  for (const i of cand) {
    const x = i % w, y = (i / w) | 0, r = d[i];
    if (out.every((c) => Math.hypot(c.x - x, c.y - y) > Math.max(c.r, r) * 1.05)) out.push({ x, y, r });
    if (out.length > 120) break;
  }
  return out;
}

export async function analizar(fuente: CanvasImageSource, productoFijo?: Producto): Promise<Analisis & { canvas: HTMLCanvasElement }> {
  const t0 = performance.now();
  const l = aLienzo(fuente, LADO);
  const control = controlarFoto(l);
  const mascara = separar(l);
  const circulos = circulosDe(mascara, l.ancho, l.alto);
  const rasgos = circulos.map((c) => rasgosDe(l, c.x, c.y, c.r));
  const producto = productoFijo ?? adivinarProducto(rasgos, circulos, l.ancho);

  const regla = rasgos.map((r) => reglaDeColor(producto, r));
  const red = await clasificarConRed(circulos.map((c) => recorte(l.canvas, c.x, c.y, c.r)), producto);

  const frutas: Fruta[] = circulos.map((c, i) => {
    const deRed = red?.[i];
    const etapa = deRed?.etapa ?? regla[i].etapa;
    const confianza = deRed?.confianza ?? regla[i].confianza;
    return {
      x: c.x,
      y: c.y,
      r: c.r,
      etapa,
      etapaRegla: regla[i].etapa,
      dano: deRed?.dano ?? regla[i].dano,
      confianza,
      revisar: confianza < (deRed ? 0.55 : 0.12),
    };
  });

  return {
    producto,
    frutas,
    ancho: l.ancho,
    alto: l.alto,
    control,
    metodo: red ? 'red' : 'regla',
    ms: Math.round(performance.now() - t0),
    canvas: l.canvas,
  };
}

export function cargarImagen(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, mal) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = mal;
    img.src = src;
  });
}

/** Foto pequeña para guardar en el lote (JPEG, lado mayor 480 px). */
export function miniatura(canvas: HTMLCanvasElement, calidad = 0.72): string {
  return canvas.toDataURL('image/jpeg', calidad);
}
