/** Métricas del criterio B: siempre con conteos, intervalos y la comparación pareada. */

export interface Matriz {
  clases: string[];
  /** m[real][predicha] */
  m: number[][];
}

export function matrizConfusion(clases: string[], reales: string[], predichas: string[]): Matriz {
  const idx = new Map(clases.map((c, i) => [c, i]));
  const m = clases.map(() => clases.map(() => 0));
  reales.forEach((r, i) => {
    const a = idx.get(r), b = idx.get(predichas[i]);
    if (a !== undefined && b !== undefined) m[a][b]++;
  });
  return { clases, m };
}

export function aciertos(reales: string[], predichas: string[]): number {
  return reales.reduce((n, r, i) => n + (r === predichas[i] ? 1 : 0), 0);
}

/** F1 promedio por clase (macro), sobre las clases que aparecen en lo real. */
export function macroF1({ m }: Matriz): number {
  const f1s: number[] = [];
  for (let k = 0; k < m.length; k++) {
    const vp = m[k][k];
    const real = m[k].reduce((a, b) => a + b, 0);
    if (!real) continue;
    const pred = m.reduce((a, fila) => a + fila[k], 0);
    const p = pred ? vp / pred : 0;
    const r = vp / real;
    f1s.push(p + r ? (2 * p * r) / (p + r) : 0);
  }
  return f1s.length ? f1s.reduce((a, b) => a + b, 0) / f1s.length : 0;
}

/** Intervalo de Wilson al 95 % para k aciertos de n. */
export function wilson(k: number, n: number, z = 1.96): [number, number] {
  if (!n) return [0, 0];
  const p = k / n;
  const d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n);
  const r = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, (c - r) / d), Math.min(1, (c + r) / d)];
}

/**
 * McNemar exacto (binomial, dos colas) sobre los casos discordantes.
 * b = acierta A y falla B; c = falla A y acierta B.
 */
export function mcnemar(b: number, c: number): number {
  const n = b + c;
  if (!n) return 1;
  const k = Math.min(b, c);
  let cola = 0;
  let comb = 1; // C(n, 0)
  for (let i = 0; i <= k; i++) {
    if (i > 0) comb = (comb * (n - i + 1)) / i;
    cola += comb;
  }
  return Math.min(1, (2 * cola) / 2 ** n);
}

export function errorGrave(reales: string[], predichas: string[], grave: [string, string]): number {
  return reales.filter((r, i) => r === grave[0] && predichas[i] === grave[1]).length;
}

export interface Comparacion {
  n: number;
  red: { aciertos: number; f1: number; ic: [number, number]; matriz: Matriz };
  regla: { aciertos: number; f1: number; ic: [number, number]; matriz: Matriz };
  /** acierta la red y falla la regla / falla la red y acierta la regla */
  b: number;
  c: number;
  p: number;
}

export function comparar(clases: string[], reales: string[], red: string[], regla: string[]): Comparacion {
  const n = reales.length;
  const mRed = matrizConfusion(clases, reales, red);
  const mRegla = matrizConfusion(clases, reales, regla);
  const aRed = aciertos(reales, red), aRegla = aciertos(reales, regla);
  let b = 0, c = 0;
  reales.forEach((r, i) => {
    const okRed = red[i] === r, okRegla = regla[i] === r;
    if (okRed && !okRegla) b++;
    if (!okRed && okRegla) c++;
  });
  return {
    n,
    red: { aciertos: aRed, f1: macroF1(mRed), ic: wilson(aRed, n), matriz: mRed },
    regla: { aciertos: aRegla, f1: macroF1(mRegla), ic: wilson(aRegla, n), matriz: mRegla },
    b,
    c,
    p: mcnemar(b, c),
  };
}

export interface MetricaDefecto {
  /** Unidades que de verdad lo tienen. */
  reales: number;
  vp: number;
  fp: number;
  fn: number;
  recall: number;
  precision: number;
  f1: number;
  /** IC 95 % (Wilson) del recall: cuánto del defecto real se ve. */
  icRecall: [number, number];
}

/** Métricas de un defecto (sí o no) por unidad. */
export function metricaDefecto(reales: boolean[], predichas: boolean[]): MetricaDefecto {
  let vp = 0, fp = 0, fn = 0;
  reales.forEach((r, i) => {
    if (r && predichas[i]) vp++;
    else if (!r && predichas[i]) fp++;
    else if (r && !predichas[i]) fn++;
  });
  const recall = vp + fn ? vp / (vp + fn) : 0;
  const precision = vp + fp ? vp / (vp + fp) : 0;
  return { reales: vp + fn, vp, fp, fn, recall, precision, f1: recall + precision ? (2 * recall * precision) / (recall + precision) : 0, icRecall: wilson(vp, vp + fn) };
}

/**
 * El umbral más alto que todavía ve al menos `recallMin` del defecto (moho: 95 %). Más alto = menos falsas alarmas.
 * Ojo: si se calibra y se mide sobre las mismas fotos, el recall sale optimista; se dice en la pantalla.
 * Sin casos positivos devuelve null (no hay con qué calibrar).
 */
export function calibrarUmbral(probs: number[], reales: boolean[], recallMin = 0.95, candidatos = [0.5, 0.45, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15, 0.1, 0.05]): number | null {
  const pos = reales.filter(Boolean).length;
  if (!pos) return null;
  for (const u of candidatos) {
    const vistos = probs.filter((p, i) => reales[i] && p >= u).length;
    if (vistos / pos >= recallMin) return u;
  }
  return candidatos.at(-1)!;
}
