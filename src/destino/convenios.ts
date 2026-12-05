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
  /** Bs por kilo para la casera, fijo por convenio (no se subasta). */
  precioKg: number;
  /** Distancia desde el Abasto, km. */
  km: number;
  recojo: string;
  /** Kilos mínimos juntados en el acopio para que valga el viaje. */
  minimoKg: number;
  /** El último recurso: recibe todo lo que llega, sin esperar respuesta. */
  autoAcepta?: boolean;
}

const TODOS: Producto[] = ['banana', 'tomate', 'mandarina', 'papaya', 'papa', 'cebolla'];

export const CONVENIOS: Convenio[] = [
  { id: 'banco', nombre: 'Banco de alimentos', destino: 'personas', acepta: TODOS, kgDia: 300, precioKg: 0, km: 8, recojo: '16:00–18:00', minimoKg: 40 },
  { id: 'comedor', nombre: 'Comedor popular', destino: 'personas', acepta: TODOS, kgDia: 60, precioKg: 0, km: 3, recojo: '17:00–18:30', minimoKg: 10 },
  { id: 'cerdos', nombre: 'Criadero de cerdos', destino: 'animales', especie: 'cerdos', acepta: ['banana', 'tomate', 'papaya', 'mandarina', 'papa'], kgDia: 400, precioKg: 0.3, km: 15, recojo: '18:00–20:00', minimoKg: 80 },
  { id: 'lecheria', nombre: 'Lechería', destino: 'animales', especie: 'bovinos', acepta: ['banana', 'papaya', 'mandarina'], kgDia: 250, precioKg: 0.2, km: 25, recojo: '18:30–20:00', minimoKg: 100 },
  { id: 'lombrices', nombre: 'Lombricultura del mercado', destino: 'compost', acepta: ['banana', 'tomate', 'papaya', 'papa'], kgDia: 120, precioKg: 0, km: 0, recojo: 'Al cierre', minimoKg: 0 },
  { id: 'planta', nombre: 'Planta municipal de compost', destino: 'compost', acepta: TODOS, kgDia: 7000, precioKg: 0, km: 12, recojo: '20:00', minimoKg: 0, autoAcepta: true },
];

export const convenio = (id: string | undefined) => CONVENIOS.find((c) => c.id === id);
