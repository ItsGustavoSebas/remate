/**
 * El ordenador: entre los convenios que las reglas de seguridad permiten, ¿a cuál conviene ofrecer primero?
 *
 *   puntaje = utilidad del destino (jerarquía de rescate) × probabilidad de que acepte × cercanía
 *
 * La probabilidad la aprende una regresión logística por convenio, con cada respuesta: acepta, rechaza o
 * no contesta a tiempo. Sin respuestas, todos valen lo mismo y manda la jerarquía. Es pequeña a propósito:
 * se entrena en el teléfono en milisegundos y se puede explicar («suele rechazar tomate»).
 * Utilidades, prior y umbral son [SUPUESTO].
 */
import type { Destino, EstadoLote, Lote, Rasgos, Respuesta } from '../tipos.ts';
import { CONVENIOS, convenio, type Convenio } from './convenios.ts';
import { impedimento, partes, type Motivo } from './seguridad.ts';

export const UTILIDAD: Record<Destino, number> = { personas: 1, animales: 0.6, compost: 0.25, descarte: 0 };
/** Probabilidad de aceptar antes de ver respuestas. */
export const PRIOR = 0.6;
/** Por debajo de esta probabilidad ya no se le ofrece: se perdería la ventana esperando un «no». */
export const UMBRAL = 0.15;

export const NOMBRES_RASGO = ['base', 'banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla', 'verde', 'punto', 'madura', 'pasada', 'dano', 'afectado', 'kilos', 'hora'] as const;
export type NombreRasgo = (typeof NOMBRES_RASGO)[number];

export function vector(r: Rasgos): number[] {
  const p = partes(r.etapas);
  return [
    1,
    r.producto === 'banana' ? 1 : 0,
    r.producto === 'tomate' ? 1 : 0,
    r.producto === 'mandarina' ? 1 : 0,
    r.producto === 'papaya' ? 1 : 0,
    r.producto === 'papa' ? 1 : 0,
    r.producto === 'cebolla' ? 1 : 0,
    p.verde,
    p.punto,
    p.madura,
    p.pasada,
    r.dano,
    r.afectado ?? 0,
    Math.log1p(r.kilos) / Math.log1p(100),
    (r.hora - 12) / 6,
  ];
}

const logit = (p: number) => Math.log(p / (1 - p));
const sigmoide = (z: number) => 1 / (1 + Math.exp(-z));
const W0 = () => NOMBRES_RASGO.map((_, i) => (i === 0 ? logit(PRIOR) : 0));

export interface Ejemplo {
  convenio: string;
  x: number[];
  acepta: boolean;
}

export interface Modelo {
  w: Record<string, number[]>;
  n: Record<string, number>;
  si: Record<string, number>;
}

/**
 * Ajusta una logística por convenio con descenso de gradiente y una penalización que la ata al prior:
 * con pocas respuestas se mueve poco, con muchas se mueve lo que digan los datos.
 */
export function entrenarOrdenador(ejemplos: Ejemplo[], iteraciones = 250, lambda = 0.5): Modelo {
  const modelo: Modelo = { w: {}, n: {}, si: {} };
  for (const c of CONVENIOS) {
    const ej = ejemplos.filter((e) => e.convenio === c.id);
    const w0 = W0();
    const w = w0.slice();
    modelo.n[c.id] = ej.length;
    modelo.si[c.id] = ej.filter((e) => e.acepta).length;
    if (ej.length) {
      const paso = 0.8;
      for (let it = 0; it < iteraciones; it++) {
        const g = w.map((wi, j) => lambda * (wi - w0[j]));
        for (const e of ej) {
          const err = sigmoide(dot(w, e.x)) - (e.acepta ? 1 : 0);
          for (let j = 0; j < w.length; j++) g[j] += err * e.x[j];
        }
        for (let j = 0; j < w.length; j++) w[j] -= (paso * g[j]) / (ej.length + lambda);
      }
    }
    modelo.w[c.id] = w;
  }
  return modelo;
}

/** Actualiza un solo convenio con un ejemplo nuevo (para la simulación, sin reentrenar todo). */
export function aprenderUno(m: Modelo, e: Ejemplo, todos: Ejemplo[]) {
  const nuevo = entrenarOrdenador(todos.filter((x) => x.convenio === e.convenio), 120);
  m.w[e.convenio] = nuevo.w[e.convenio];
  m.n[e.convenio] = nuevo.n[e.convenio];
  m.si[e.convenio] = nuevo.si[e.convenio];
}

export function dot(a: number[], b: number[]) {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

export function probabilidad(m: Modelo | null, c: Convenio, r: Rasgos): number {
  if (c.autoAcepta) return 1;
  const w = m?.w[c.id] ?? W0();
  return sigmoide(dot(w, vector(r)));
}

export interface Opcion {
  convenio: Convenio;
  /** null = permitido. */
  impedimento: Motivo | null;
  p: number;
  puntaje: number;
  pago: number;
  /** Lo que más empuja la probabilidad hacia arriba o hacia abajo, en rasgos con nombre. */
  razones: { rasgo: NombreRasgo; signo: 1 | -1 }[];
  respuestas: number;
  /** Ya no se le ofrece porque casi nunca acepta un lote así. */
  descartado: boolean;
}

/**
 * `apt`: aptitud de este lote para cada destino, del modelo de aptitud (src/destino/aptitud.ts). Si existe,
 * reemplaza a la utilidad fija de la jerarquía; las reglas de seguridad siguen mandando igual.
 */
export function opciones(r: Rasgos, m: Modelo | null, kilosHoy: Record<string, number> = {}, apt?: Record<Destino, number> | null): Opcion[] {
  const lista = CONVENIOS.map((c): Opcion => {
    const imp = impedimento(r, c, kilosHoy[c.id] ?? 0);
    const p = probabilidad(m, c, r);
    const cercania = 1 - Math.min(c.km, 100) / 250;
    return {
      convenio: c,
      impedimento: imp,
      p,
      puntaje: imp ? 0 : (apt ? 0.1 * UTILIDAD[c.destino] + apt[c.destino] : UTILIDAD[c.destino]) * p * cercania,
      pago: Math.round(r.kilos * c.precioKg),
      razones: razones(m, c, r),
      respuestas: m?.n[c.id] ?? 0,
      descartado: !imp && !c.autoAcepta && p < UMBRAL,
    };
  });
  // Primero los permitidos por puntaje; el que recibe todo (planta) siempre al final, como red de seguridad.
  return lista.sort((a, b) => rango(a) - rango(b) || b.puntaje - a.puntaje);
}

function rango(o: Opcion) {
  if (o.impedimento) return 3;
  if (o.convenio.autoAcepta) return 2;
  if (o.descartado) return 1.5;
  return 1;
}

/** Ruta de la cascada: los permitidos y no descartados, en orden, terminando en el que recibe todo. */
export function rutaDe(ops: Opcion[], primero?: string): string[] {
  const validos = ops.filter((o) => !o.impedimento && !o.descartado).map((o) => o.convenio.id);
  if (primero && validos.includes(primero)) return [primero, ...validos.filter((v) => v !== primero)];
  return validos;
}

function razones(m: Modelo | null, c: Convenio, r: Rasgos): Opcion['razones'] {
  const w = m?.w[c.id];
  if (!w || c.autoAcepta) return [];
  const w0 = W0();
  const x = vector(r);
  return NOMBRES_RASGO.map((rasgo, j) => ({ rasgo, aporte: (w[j] - w0[j]) * x[j] }))
    .filter((a) => a.rasgo !== 'base' && Math.abs(a.aporte) > 0.25)
    .sort((a, b) => Math.abs(b.aporte) - Math.abs(a.aporte))
    .slice(0, 2)
    .map((a) => ({ rasgo: a.rasgo, signo: a.aporte > 0 ? 1 : -1 }));
}

// ——— Cascada: en qué quedó un lote, según la ruta, las respuestas y la hora ———

export interface Paso extends Respuesta {
  sinRespuesta?: boolean;
}

export interface Situacion {
  estado: EstadoLote;
  convenio?: string;
  /** Desde cuándo lo tiene el convenio actual, y hasta cuándo espera su respuesta. */
  desde: number;
  hasta?: number;
  pasos: Paso[];
}

export function situacion(l: Lote, ahora: number, ventana: number): Situacion {
  let t = l.creado;
  if (l.causaDescarte) return { estado: 'descartado', desde: t, pasos: [] };
  const pasos: Paso[] = [];
  for (const id of l.ruta) {
    const c = convenio(id);
    const r = l.respuestas.find((x) => x.convenio === id);
    if (l.aceptadoPor === id || r?.acepta || c?.autoAcepta) {
      if (r) pasos.push(r);
      const estado = l.estado === 'entregado' ? 'entregado' : 'aceptado';
      return { estado, convenio: id, desde: r?.en ?? t, pasos };
    }
    if (r) {
      pasos.push(r);
      t = r.en;
      continue;
    }
    if (ahora < t + ventana) return { estado: 'ofrecido', convenio: id, desde: t, hasta: t + ventana, pasos };
    pasos.push({ convenio: id, acepta: false, en: t + ventana, sinRespuesta: true });
    t += ventana;
  }
  return { estado: 'sin-destino', desde: t, pasos };
}

/** Ejemplos de entrenamiento: cada vez que un convenio tuvo el lote y dijo sí, no o no contestó. */
export function ejemplosDe(lotes: Lote[], ahora: number, ventana: number): Ejemplo[] {
  const out: Ejemplo[] = [];
  for (const l of lotes) {
    const x = vector(l);
    const s = situacion(l, ahora, ventana);
    for (const p of s.pasos) if (!convenio(p.convenio)?.autoAcepta) out.push({ convenio: p.convenio, x, acepta: p.acepta });
    if ((s.estado === 'aceptado' || s.estado === 'entregado') && s.convenio && !convenio(s.convenio)?.autoAcepta && !s.pasos.some((p) => p.convenio === s.convenio))
      out.push({ convenio: s.convenio, x, acepta: true });
  }
  return out;
}

/** Kilos que cada convenio ya aceptó hoy, para no pasarse de su capacidad. */
export function kilosAceptadosHoy(lotes: Lote[], ahora: number, ventana: number): Record<string, number> {
  const hoy = new Date(ahora).toDateString();
  const k: Record<string, number> = {};
  for (const l of lotes) {
    if (new Date(l.creado).toDateString() !== hoy) continue;
    const s = situacion(l, ahora, ventana);
    if ((s.estado === 'aceptado' || s.estado === 'entregado') && s.convenio) k[s.convenio] = (k[s.convenio] ?? 0) + l.kilos;
  }
  return k;
}
