/**
 * Convenios propuestos. Son DE EJEMPLO: ninguno fue contactado todavía (CLAUDE.md).
 * Capacidades, precios por kilo y distancias son [SUPUESTO] hasta hablar con cada uno.
 * Papa a cerdos y lombrices, cebolla a ninguno de los dos: [SUPUESTO] hasta consultar con el veterinario.
 */
import type { Destino, Especie, Producto } from '../tipos.ts';

export interface Convenio {
  id: string;
  nombre: string;
  destino: Destino;
  especie?: Especie;
  /** Productos que declara recibir. Lo que rechaza sin decirlo lo aprende el ordenador. */
  acepta: Producto[];
  /** Kilos por día que puede recibir. */
  kgDia: number;
  /**
   * Bs por kilo que paga el convenio a la casera, por producto (no se subasta). Lo que no figura, Bs 0.
   * Para animales sale de lo que la fruta le ahorra al criador en maíz (docs/analisis-pago-destinos.md §3.1).
   */
  precioKg: Partial<Record<Producto, number>>;
  /** Distancia desde el Abasto, km. */
  km: number;
  recojo: string;
  /** Kilos mínimos juntados en el acopio para que valga el viaje. */
  minimoKg: number;
  /** El último recurso: recibe todo lo que llega, sin esperar respuesta. */
  autoAcepta?: boolean;
}

const TODOS: Producto[] = ['banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla'];

/**
 * Lo que vale cada fruta para un criador: la mitad de lo que le ahorra en maíz por materia seca, menos su flete.
 * El tomate y la papaya son casi agua: se recogen gratis. [SUPUESTO] cerrar el precio en cada convenio.
 */
const PRECIO_ANIMALES: Partial<Record<Producto, number>> = { banana: 0.25, papa: 0.2, mandarina: 0.15, tomate: 0, papaya: 0 };

/**
 * Bono de la alcaldía por kilo que no va al relleno, como descuento en la tasa de aseo del puesto. Sale de lo que
 * se ahorra en recoger y enterrar (Bs 0,33/kg) y es más alto si va a personas, para que donar nunca dé cero.
 * [SUPUESTO] para negociar con la alcaldía (docs/analisis-pago-destinos.md §4.2).
 */
export const BONO_KG: Record<Destino, number> = { personas: 0.08, animales: 0.03, compost: 0.03, descarte: 0 };

/** Lo que le deja un lote a la casera, en Bs con un decimal: lo que paga el convenio más el bono. */
export function pagoLote(c: Convenio, producto: Producto, kilos: number) {
  const r = (n: number) => Math.round(n * 10) / 10;
  const criador = r(kilos * (c.precioKg[producto] ?? 0));
  const bono = r(kilos * BONO_KG[c.destino]);
  return { criador, bono, total: r(criador + bono) };
}

export const CONVENIOS: Convenio[] = [
  { id: 'banco', nombre: 'Banco de alimentos', destino: 'personas', acepta: TODOS, kgDia: 300, precioKg: {}, km: 8, recojo: '16:00–18:00', minimoKg: 40 },
  { id: 'comedor', nombre: 'Comedor popular', destino: 'personas', acepta: TODOS, kgDia: 60, precioKg: {}, km: 3, recojo: '17:00–18:30', minimoKg: 10 },
  { id: 'cerdos', nombre: 'Criadero de cerdos', destino: 'animales', especie: 'cerdos', acepta: ['banana', 'tomate', 'papaya', 'mandarina', 'papa'], kgDia: 400, precioKg: PRECIO_ANIMALES, km: 15, recojo: '18:00–20:00', minimoKg: 80 },
  { id: 'lecheria', nombre: 'Lechería', destino: 'animales', especie: 'bovinos', acepta: ['banana', 'papaya', 'mandarina'], kgDia: 250, precioKg: PRECIO_ANIMALES, km: 25, recojo: '18:30–20:00', minimoKg: 100 },
  { id: 'lombrices', nombre: 'Lombricultura del mercado', destino: 'compost', acepta: ['banana', 'tomate', 'papaya', 'papa'], kgDia: 120, precioKg: {}, km: 0, recojo: 'Al cierre', minimoKg: 0 },
  { id: 'planta', nombre: 'Planta municipal de compost', destino: 'compost', acepta: TODOS, kgDia: 7000, precioKg: {}, km: 12, recojo: '20:00', minimoKg: 0, autoAcepta: true },
];

export const convenio = (id: string | undefined) => CONVENIOS.find((c) => c.id === id);
