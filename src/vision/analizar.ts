/**
 * Análisis de una caja de fruta, todo en el teléfono:
 * 1. Control de la foto (clásico): luz y nitidez.
 * 2. Separación (clásico): máscara de la fruta por saturación (Otsu), cierre, relleno de agujeros,
 *    transformada de distancia y círculos que no se pisan → una fruta por círculo.
 * 3. Rasgos por fruta (clásico): color medio, manchas oscuras, moho blanquecino, y la superficie afectada.
 * 4. Estado y defectos: la red propia si está cargada (qué defecto es); si no, la regla de color. La regla siempre
 *    se calcula, porque es la alternativa sin IA del criterio B. Los píxeles dicen cuánto ocupa (afectado).
 */
import type { Analisis, ControlFoto, Defecto, Etapa, Fruta, Producto } from '@/tipos';
import { PELIGROSOS, VERDURAS } from '@/tipos';
import { abrir, aLienzo, cerrar, distancia, gris, hsv, otsu, rellenarAgujerosChicos, type Lienzo } from './imagen';
import { clasificarConRed, defectosEntrenados, leerDefectos } from './modelo';

const LADO = 480;
/** Fracción blanquecina o gris dentro de la fruta a partir de la cual la regla dice «moho». [SUPUESTO] */
export const UMBRAL_MOHO = 0.12;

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

function rasgosDe(l: Lienzo, cx: number, cy: number, r: number, factor = 0.85): Rasgos {
  const w = l.ancho, h = l.alto;
  const rr = r * factor;
  const amplio = factor > 1;
  let sx = 0, sy = 0, ss = 0, sv = 0, n = 0, manchas = 0, moho = 0, verde = 0;
  const x0 = Math.max(0, Math.floor(cx - rr)), x1 = Math.min(w - 1, Math.ceil(cx + rr));
  const y0 = Math.max(0, Math.floor(cy - rr)), y1 = Math.min(h - 1, Math.ceil(cy + rr));
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if ((x - cx) ** 2 + (y - cy) ** 2 > rr * rr) continue;
      const p = (y * w + x) * 4;
      const [hh, s, v] = hsv(l.datos[p], l.datos[p + 1], l.datos[p + 2]);
      // Con muestreo amplio (banana) contamos solo cáscara amarilla o verde y manchas; el fondo, no.
      if (amplio) {
        const cascara = hh >= 34 && hh <= 80 && s * v > 0.35;
        const mancha = v > 0.06 && (v < 0.35 || (hh < 37 && s > 0.4 && v < 0.6));
        if (!cascara && !mancha) continue;
      }
      n++;
      if (v < 0.3 || (amplio ? hh < 37 && s > 0.4 && v < 0.6 : s > 0.35 && v < 0.5 && hh >= 10 && hh <= 45)) {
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
    // Las verduras no maduran como la fruta: el verde de la papa es un defecto (verdeo), no una etapa.
    case 'papa':
    case 'cebolla':
      return 1;
  }
}

/** Fracción verde a partir de la cual la regla dice que la papa está verdeada. [SUPUESTO] */
export const UMBRAL_VERDEO = 0.15;

/** Defectos que se ven como mancha: sin mancha en los píxeles, la red sola no alcanza para marcarlos. */
const SE_VEN: Defecto[] = ['moho', 'podredumbre', 'golpe'];
/** Fracción mínima de superficie manchada para creerle a la red. [SUPUESTO] calibrar con fotos del Abasto. */
export const MANCHA_MINIMA = 0.05;
/** Con la red así de segura, aunque los píxeles no vean mancha, queda en duda (la casera mira). */
export const RED_SEGURA = 0.85;

/**
 * La red dice qué defecto es; los píxeles, si hay algo. La red se entrenó con fruta suelta y en una caja
 * confunde sombras, tallos y etiquetas con podredumbre: si no hay mancha visible, no se marca.
 */
export function confirmarConPixeles(
  l: { defectos: Defecto[]; dudas: Defecto[] },
  p: Partial<Record<Defecto, number>>,
  afectado: number,
): { defectos: Defecto[]; dudas: Defecto[] } {
  if (afectado >= MANCHA_MINIMA) return l;
  const sinMancha = (d: Defecto) => SE_VEN.includes(d);
  const dudas = [...l.dudas, ...l.defectos].filter((d) => !sinMancha(d) || ((p[d] ?? 0) >= RED_SEGURA && PELIGROSOS.includes(d)));
  return { defectos: l.defectos.filter((d) => !sinMancha(d)), dudas: [...new Set(dudas.filter((d) => PELIGROSOS.includes(d)))] };
}

export function reglaDeColor(p: Producto, r: Rasgos): { etapa: Etapa; defectos: Defecto[]; dano: boolean; confianza: number } {
  // La banana con pintas sigue sirviendo: tolera más manchas antes de pasar a «pasada».
  const [enPunto, pasada] = p === 'banana' ? [0.06, 0.4] : [0.08, 0.3];
  const defectos: Defecto[] = [];
  // Moho: pelusa blanca o gris. La regla no ve el moho azul verdoso de los cítricos: lo confunde con verde.
  if (r.moho > UMBRAL_MOHO) defectos.push('moho');
  const dano = r.manchas > pasada + 0.15;
  if (dano) defectos.push('golpe');
  if (p === 'papa' && r.verde > UMBRAL_VERDEO) defectos.push('verdeo');
  const verdura = VERDURAS.includes(p);
  if (r.manchas >= pasada) return { etapa: 'pasada', defectos, dano, confianza: Math.min(1, (r.manchas - pasada) * 4 + 0.3) };
  const listo = colorListo(p, r);
  if (listo < 0) return { etapa: 'verde', defectos, dano, confianza: Math.min(1, -listo * 2) };
  if (r.manchas < enPunto || verdura) return { etapa: 'punto', defectos, dano, confianza: Math.min(1, Math.min(listo * 2, Math.max(0.15, (enPunto - r.manchas) * 12))) };
  return { etapa: 'madura', defectos, dano, confianza: Math.min(1, Math.min(r.manchas - enPunto, pasada - r.manchas) * 8) };
}

/** Producto más probable por el color dominante de la fruta. La casera lo corrige con un toque. */
export function adivinarProducto(rasgos: Rasgos[], circulos: { r: number }[], ancho: number): Producto {
  if (!rasgos.length) return 'tomate';
  const medio = (k: keyof Rasgos) => rasgos.reduce((a, r) => a + r[k], 0) / rasgos.length;
  const rojos = rasgos.filter((r) => r.h < 19 || r.h > 335).length / rasgos.length;
  const amarillos = rasgos.filter((r) => r.h >= 36 && r.h < 70).length / rasgos.length;
  const radioRel = circulos.reduce((a, c) => a + c.r, 0) / circulos.length / ancho;
  if (radioRel > 0.16) return 'papaya';
  if (amarillos > 0.4 || medio('verde') > 0.5) return 'banana';
  // Tomate y mandarina pueden tener el mismo tono: si duda, propone lo último que eligió la casera.
  const ultimo = localStorage.getItem('remate:producto');
  if (ultimo === 'tomate' || ultimo === 'mandarina') return ultimo;
  return rojos > 0.6 ? 'tomate' : 'mandarina';
}

/**
 * Máscara de la fruta: color vivo (saturación × brillo) por encima del umbral de Otsu.
 * El cartón y la madera tienen color, pero apagado; la fruta, vivo. Las manchas oscuras de la
 * fruta pasada quedan como agujeros chicos y se rellenan; los huecos entre frutas, no.
 */
/** Media en una caja de lado 2r+1 (imagen integral). */
function desenfocar(v: Float32Array, w: number, h: number, r: number): Float32Array {
  const ii = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let fila = 0;
    for (let x = 0; x < w; x++) {
      fila += v[y * w + x];
      ii[(y + 1) * (w + 1) + x + 1] = ii[y * (w + 1) + x + 1] + fila;
    }
  }
  const o = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w, x + r + 1), y0 = Math.max(0, y - r), y1 = Math.min(h, y + r + 1);
      const suma = ii[y1 * (w + 1) + x1] - ii[y0 * (w + 1) + x1] - ii[y1 * (w + 1) + x0] + ii[y0 * (w + 1) + x0];
      o[y * w + x] = suma / ((x1 - x0) * (y1 - y0));
    }
  return o;
}

export function separar(l: Lienzo) {
  const w = l.ancho, h = l.alto;
  const viveza = new Float32Array(w * h);
  const val = new Float32Array(w * h);
  for (let i = 0, p = 0; i < viveza.length; i++, p += 4) {
    const [, s, v] = hsv(l.datos[p], l.datos[p + 1], l.datos[p + 2]);
    viveza[i] = s * v;
    val[i] = v;
  }
  const t = Math.min(0.6, Math.max(0.33, otsu(viveza)));
  let m: Uint8Array = new Uint8Array(w * h);
  for (let i = 0; i < m.length; i++) m[i] = viveza[i] > t && val[i] > 0.3 ? 1 : 0;
  m = cerrar(m, w, h, 1);
  m = rellenarAgujerosChicos(m, w, h, Math.round(w * h * 0.004));
  // Entre dos frutas que se tocan queda un valle de sombra: más oscuro que su entorno. Lo cortamos.
  const medio = desenfocar(val, w, h, Math.max(4, Math.round(Math.min(w, h) / 40)));
  for (let i = 0; i < m.length; i++) if (m[i] && val[i] < medio[i] * 0.8) m[i] = 0;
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
    if (out.every((c) => Math.hypot(c.x - x, c.y - y) > Math.max(Math.max(c.r, r) * 1.05, (c.r + r) * 0.78))) out.push({ x, y, r });
    if (out.length > 160) break;
  }
  // Tamaño típico de fruta: la mediana del tercio más grande. Lo muy chico es un brillo, un tallo o un borde.
  const radios = out.map((c) => c.r).sort((a, b) => b - a);
  const tipico = radios.length ? radios[Math.floor(radios.length / 6)] : 0;
  return out.filter((c) => c.r >= tipico * 0.6);
}

/**
 * En qué va el análisis, para que la pantalla de carga muestre lo que de verdad pasa (no una animación de
 * relleno): `mirando` cuando ya encontró las frutas (cuántas y dónde, en coordenadas de `ancho` × `alto`)
 * y empieza a revisar cada una con la red; `decidiendo` cuando terminó y quedan las reglas y el orden.
 */
export type Avance =
  | { etapa: 'mirando'; circulos: { x: number; y: number; r: number }[]; ancho: number; alto: number }
  | { etapa: 'decidiendo' };

/** Deja que el navegador pinte el aviso antes de seguir con el trabajo pesado. */
const pintar = () => new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));

export async function analizar(
  fuente: CanvasImageSource,
  productoFijo?: Producto,
  alAvanzar?: (a: Avance) => void,
): Promise<Analisis & { canvas: HTMLCanvasElement }> {
  const t0 = performance.now();
  const l = aLienzo(fuente, LADO);
  const control = controlarFoto(l);
  const mascara = separar(l);
  const circulos = circulosDe(mascara, l.ancho, l.alto);
  if (alAvanzar) {
    alAvanzar({ etapa: 'mirando', circulos: circulos.map(({ x, y, r }) => ({ x, y, r })), ancho: l.ancho, alto: l.alto });
    await pintar();
  }
  let rasgos = circulos.map((c) => rasgosDe(l, c.x, c.y, c.r));
  const producto = productoFijo ?? adivinarProducto(rasgos, circulos, l.ancho);
  if (producto === 'banana') rasgos = circulos.map((c) => rasgosDe(l, c.x, c.y, c.r, 1.6));

  const red = await clasificarConRed(l.canvas, circulos);
  // Producto: si la red está segura en la mayoría de las unidades, manda ella (el color no distingue la papa).
  let productoFinal = producto;
  if (!productoFijo && red?.[0]?.producto) {
    const votos = new Map<Producto, number>();
    for (const s of red) if (s.producto && s.producto.confianza > 0.6) votos.set(s.producto.p, (votos.get(s.producto.p) ?? 0) + 1);
    const [mejor, n] = [...votos].sort((a, b) => b[1] - a[1])[0] ?? [];
    if (mejor && n > red.length / 2) productoFinal = mejor;
  }
  if (productoFinal !== producto) rasgos = circulos.map((c) => rasgosDe(l, c.x, c.y, c.r, productoFinal === 'banana' ? 1.6 : 0.85));
  const regla = rasgos.map((r) => reglaDeColor(productoFinal, r));
  alAvanzar?.({ etapa: 'decidiendo' });

  const frutas: Fruta[] = circulos.map((c, i) => {
    const deRed = red?.[i];
    const verdura = VERDURAS.includes(productoFinal);
    // En las verduras la «madurez» de la red solo distingue fresca de vieja.
    const etapaRed = deRed && verdura && deRed.etapa !== 'pasada' ? 'punto' : deRed?.etapa;
    const etapa = etapaRed ?? regla[i].etapa;
    const confianza = deRed?.confianza ?? regla[i].confianza;
    // De la red, solo los defectos que aprendió; el resto (p. ej. el moho, sin fotos públicas) sigue con la regla.
    const aprendidos = defectosEntrenados();
    const afectado = rasgos[i].manchas + rasgos[i].moho;
    const deLaRed = deRed ? confirmarConPixeles(leerDefectos(deRed.pDefectos), deRed.pDefectos, afectado) : null;
    const defectos = deLaRed
      ? [...deLaRed.defectos.filter((d) => !aprendidos || aprendidos.includes(d)), ...(aprendidos ? regla[i].defectos.filter((d) => !aprendidos.includes(d)) : [])]
      : regla[i].defectos;
    const dudas = deLaRed ? deLaRed.dudas.filter((d) => !aprendidos || aprendidos.includes(d)) : [];
    return {
      x: c.x,
      y: c.y,
      r: c.r,
      etapa,
      etapaRegla: regla[i].etapa,
      defectos,
      dudas,
      defectosRegla: regla[i].defectos,
      afectado: Math.round(afectado * 100) / 100,
      dano: deRed ? defectos.some((d) => d === 'golpe' || d === 'herida' || d === 'podredumbre') : regla[i].dano,
      confianza,
      revisar: confianza < (deRed ? 0.55 : 0.12) || dudas.length > 0,
    };
  });

  return {
    producto: productoFinal,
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

/** Foto pequeña para guardar en el lote (JPEG, lado mayor 360 px, unos 15 KB). */
export function miniatura(canvas: HTMLCanvasElement, calidad = 0.68): string {
  const lado = 360;
  const k = Math.min(1, lado / Math.max(canvas.width, canvas.height));
  const c = document.createElement('canvas');
  c.width = Math.round(canvas.width * k);
  c.height = Math.round(canvas.height * k);
  c.getContext('2d')!.drawImage(canvas, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', calidad);
}
