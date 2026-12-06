/**
 * Modelo de aptitud: ¿para qué destino sirve este lote? Regresión logística multinomial (softmax) sobre lo
 * que la IA midió en la foto: producto, madurez, cada defecto y la superficie afectada.
 *
 * Aprende de lotes etiquetados por una persona con experiencia (en el Laboratorio). No decide solo:
 * - las reglas de seguridad (seguridad.ts) son un candado: el modelo elige solo entre los destinos permitidos;
 * - con menos de MIN_EJEMPLOS lotes no opina y manda la jerarquía (personas, animales, compost).
 * Es pequeño a propósito: se entrena en el teléfono en milisegundos y cada peso se puede explicar.
 */
import type { Destino, Lote, Rasgos } from '../tipos.ts';
import { convenio } from './convenios.ts';
import { DEFECTOS, DESTINOS_APTITUD, PRODUCTOS } from '../tipos.ts';
import { destinosPermitidos, partes } from './seguridad.ts';
import { dot } from './ordenador.ts';

export const MIN_EJEMPLOS = 30;

export const NOMBRES_APTITUD = ['base', ...PRODUCTOS, 'verde', 'punto', 'madura', 'pasada', ...DEFECTOS, 'afectado', 'dano', 'kilos'] as const;
export type RasgoAptitud = (typeof NOMBRES_APTITUD)[number];

export function vectorAptitud(r: Rasgos): number[] {
  const p = partes(r.etapas);
  const d = r.defectos;
  return [
    1,
    ...PRODUCTOS.map((x) => (r.producto === x ? 1 : 0)),
    p.verde,
    p.punto,
    p.madura,
    p.pasada,
    ...DEFECTOS.map((x) => (d ? d[x] / p.total : 0)),
    r.afectado ?? 0,
    r.dano,
    Math.log1p(r.kilos) / Math.log1p(100),
  ];
}

export interface EjemploAptitud {
  id: string;
  rasgos: Rasgos;
  destino: Destino;
  conjunto: 'entrenar' | 'prueba';
  quien: string;
}

export interface ModeloAptitud {
  /** Un vector de pesos por destino. */
  w: Record<Destino, number[]>;
  n: number;
}

function softmax(z: number[]) {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
}

/** Descenso de gradiente con penalización L2 (lambda): con pocos datos, pesos chicos y prudentes. */
export function entrenarAptitud(ejemplos: EjemploAptitud[], iteraciones = 400, lambda = 0.05): ModeloAptitud | null {
  const ej = ejemplos.filter((e) => e.conjunto === 'entrenar');
  if (ej.length < MIN_EJEMPLOS) return null;
  const k = NOMBRES_APTITUD.length;
  const W = DESTINOS_APTITUD.map(() => new Array(k).fill(0));
  const xs = ej.map((e) => vectorAptitud(e.rasgos));
  const ys = ej.map((e) => DESTINOS_APTITUD.indexOf(e.destino));
  const paso = 0.5;
  for (let it = 0; it < iteraciones; it++) {
    const G = W.map((w) => w.map((wi, j) => (j === 0 ? 0 : lambda * wi)));
    xs.forEach((x, i) => {
      const p = softmax(W.map((w) => dot(w, x)));
      p.forEach((pc, c) => {
        const err = pc - (c === ys[i] ? 1 : 0);
        for (let j = 0; j < k; j++) G[c][j] += (err * x[j]) / xs.length;
      });
    });
    W.forEach((w, c) => w.forEach((_, j) => (w[j] -= paso * G[c][j])));
  }
  const w = Object.fromEntries(DESTINOS_APTITUD.map((d, c) => [d, W[c]])) as Record<Destino, number[]>;
  return { w, n: ej.length };
}

/** Probabilidad de cada destino según el modelo, sin mirar las reglas. */
export function aptitud(m: ModeloAptitud, r: Rasgos): Record<Destino, number> {
  const x = vectorAptitud(r);
  const p = softmax(DESTINOS_APTITUD.map((d) => dot(m.w[d], x)));
  return Object.fromEntries(DESTINOS_APTITUD.map((d, i) => [d, p[i]])) as Record<Destino, number>;
}

/** Solo reglas: el primer destino permitido de la jerarquía. Es la alternativa sin IA del criterio B. */
export function destinoPorReglas(r: Rasgos): Destino {
  return destinosPermitidos(r)[0] ?? 'compost';
}

/**
 * Modelo + candado: el destino más apto entre los que las reglas permiten. Nunca sube a un destino prohibido.
 * El modelo sí puede bajar (de personas a animales, o sugerir descarte); el descarte solo se cumple si la casera
 * declara la causa.
 */
export function destinoConAptitud(r: Rasgos, m: ModeloAptitud | null): Destino {
  if (!m) return destinoPorReglas(r);
  const a = aptitud(m, r);
  const permitidos: Destino[] = [...destinosPermitidos(r), 'descarte'];
  return permitidos.reduce((mejor, d) => (a[d] > a[mejor] ? d : mejor), permitidos[0]);
}

/** Los dos rasgos que más empujan hacia el destino elegido, frente a los otros. */
export function razonesAptitud(m: ModeloAptitud, r: Rasgos, destino: Destino): { rasgo: RasgoAptitud; valor: number; signo: 1 | -1 }[] {
  const x = vectorAptitud(r);
  const otros = DESTINOS_APTITUD.filter((d) => d !== destino);
  return NOMBRES_APTITUD.map((rasgo, j) => {
    const media = otros.reduce((a, d) => a + m.w[d][j], 0) / otros.length;
    return { rasgo, valor: x[j], aporte: (m.w[destino][j] - media) * x[j] };
  })
    .filter((a) => a.rasgo !== 'base' && Math.abs(a.aporte) > 0.05)
    .sort((a, b) => Math.abs(b.aporte) - Math.abs(a.aporte))
    .slice(0, 2)
    .map((a) => ({ rasgo: a.rasgo, valor: a.valor, signo: a.aporte > 0 ? 1 : -1 }));
}

export interface EvaluacionAptitud {
  n: number;
  reglas: number;
  modelo: number;
  /** Se mandó a personas o animales algo que la persona experta mandó a compost o descarte. */
  graveReglas: number;
  graveModelo: number;
}

const grave = (real: Destino, pred: Destino) => (real === 'compost' || real === 'descarte') && (pred === 'personas' || pred === 'animales');

/** Acierto del destino por caja, sobre los lotes de prueba: solo reglas contra modelo + reglas. */
export function evaluarAptitud(ejemplos: EjemploAptitud[], m: ModeloAptitud | null): EvaluacionAptitud {
  const pru = ejemplos.filter((e) => e.conjunto === 'prueba');
  const ev: EvaluacionAptitud = { n: pru.length, reglas: 0, modelo: 0, graveReglas: 0, graveModelo: 0 };
  for (const e of pru) {
    const pr = destinoPorReglas(e.rasgos);
    const pm = destinoConAptitud(e.rasgos, m);
    if (pr === e.destino) ev.reglas++;
    if (pm === e.destino) ev.modelo++;
    if (grave(e.destino, pr)) ev.graveReglas++;
    if (grave(e.destino, pm)) ev.graveModelo++;
  }
  return ev;
}

const ABAJO: Partial<Record<Destino, Destino>> = { personas: 'animales', animales: 'compost' };

/**
 * Etiquetas débiles a partir del trabajo real: si un convenio rechaza un lote «por el estado», ese lote merecía
 * como mucho el destino siguiente de la jerarquía (personas → animales, animales → compost). Van solo a entrenar.
 */
export function ejemplosDeRechazos(lotes: Lote[]): EjemploAptitud[] {
  const out: EjemploAptitud[] = [];
  for (const l of lotes) {
    if (!l.etapas) continue;
    for (const r of l.respuestas ?? []) {
      const destino = ABAJO[convenio(r.convenio)?.destino ?? 'compost'];
      if (!r.acepta && r.motivo === 'estado' && destino) out.push({ id: `${l.id}-${r.convenio}`, rasgos: l, destino, conjunto: 'entrenar', quien: `rechazo:${r.convenio}` });
    }
  }
  return out;
}

// ——— Guardado en el teléfono (son pocos números, van en localStorage) ———

const CLAVE_EJ = 'remate:aptitud-ejemplos';
const CLAVE_MODELO = 'remate:aptitud';

export function leerEjemplosAptitud(): EjemploAptitud[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_EJ) || '[]');
  } catch {
    return [];
  }
}

export function guardarEjemploAptitud(e: EjemploAptitud) {
  localStorage.setItem(CLAVE_EJ, JSON.stringify([...leerEjemplosAptitud(), e]));
}

export function borrarEjemplosAptitud() {
  localStorage.removeItem(CLAVE_EJ);
  localStorage.removeItem(CLAVE_MODELO);
}

export function leerModeloAptitud(): ModeloAptitud | null {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_MODELO) || 'null');
  } catch {
    return null;
  }
}

export function guardarModeloAptitud(m: ModeloAptitud | null) {
  if (m) localStorage.setItem(CLAVE_MODELO, JSON.stringify(m));
  else localStorage.removeItem(CLAVE_MODELO);
}
