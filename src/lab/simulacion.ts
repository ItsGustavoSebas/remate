/**
 * Simulación del ordenador (criterio B). Las preferencias de cada convenio las INVENTÓ el equipo y el
 * ordenador no las conoce: sirve para probar que el mecanismo aprende, no para prometer un resultado en el mercado.
 * Compara, sobre los mismos lotes y las mismas respuestas al azar:
 *   - orden fijo: jerarquía y cercanía, sin aprender;
 *   - orden aprendido: el mismo, más la probabilidad que aprende de cada respuesta.
 */
import type { Destino, Producto, Rasgos } from '../tipos.ts';
import { sinDefectos } from '../tipos.ts';
import { CONVENIOS, convenio } from '../destino/convenios.ts';
import { entrenarOrdenador, opciones, rutaDe, vector, type Ejemplo, type Modelo } from '../destino/ordenador.ts';

/** Probabilidad escondida de que cada convenio acepte un lote así. [INVENTADO para la simulación] */
export const GUSTOS: Record<string, (r: Rasgos) => number> = {
  banco: (r) => (r.kilos >= 20 ? 0.85 : 0.15),
  comedor: (r) => (r.kilos <= 40 && (r.producto === 'banana' || r.producto === 'tomate') ? 0.85 : 0.1),
  cerdos: (r) => (r.producto === 'mandarina' ? 0.05 : r.kilos >= 30 ? 0.9 : 0.35),
  lecheria: (r) => (r.producto === 'banana' || r.producto === 'papaya' ? 0.8 : 0.1),
  lombrices: (r) => (r.kilos <= 40 ? 0.85 : 0.15),
};

function azar(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PRODS: Producto[] = ['banana', 'tomate', 'mandarina', 'papaya'];

export function lotesAlAzar(n: number, semilla = 7): { r: Rasgos; u: Record<string, number> }[] {
  const rnd = azar(semilla);
  return Array.from({ length: n }, () => {
    const producto = PRODS[Math.floor(rnd() * 4)];
    const tipo = rnd();
    // 45 % sana, 35 % madura con algo pasado, 12 % muy pasada, 8 % con moho.
    const etapas =
      tipo < 0.45
        ? { verde: 3, punto: 10, madura: 3, pasada: 0 }
        : tipo < 0.8
          ? { verde: 0, punto: 4, madura: 8, pasada: 3 }
          : tipo < 0.92
            ? { verde: 0, punto: 0, madura: 4, pasada: 12 }
            : { verde: 0, punto: 2, madura: 8, pasada: 4 };
    const defectos = { ...sinDefectos(), moho: tipo >= 0.92 ? 2 : 0 };
    const r: Rasgos = { producto, kilos: 18 * (1 + Math.floor(rnd() * 5)), etapas, defectos, dano: rnd() * 0.3, hora: 15 + rnd() * 4 };
    const u: Record<string, number> = {};
    for (const c of CONVENIOS) u[c.id] = rnd();
    return { r, u };
  });
}

export interface ResultadoPolitica {
  primero: number;
  esperas: number;
  kg: Record<Destino, number>;
  /** Aceptados al primer aviso, por tramos de 50 lotes. */
  curva: number[];
}

export function simular(lotes: { r: Rasgos; u: Record<string, number> }[], aprende: boolean, cadaCuanto = 10): ResultadoPolitica {
  const ejemplos: Ejemplo[] = [];
  let modelo: Modelo | null = null;
  let primero = 0, esperas = 0;
  const kg: Record<Destino, number> = { personas: 0, animales: 0, compost: 0, descarte: 0 };
  const tramos: number[] = [];
  let enTramo = 0;
  lotes.forEach(({ r, u }, i) => {
    // Sin el mínimo de convenios (regla de producto): aquí se mide solo lo que aprende el ordenador.
    const ruta = rutaDe(opciones(r, modelo, {}, undefined, 0));
    let intentos = 0;
    for (const id of ruta) {
      const c = convenio(id)!;
      const acepta = c.autoAcepta || u[id] < (GUSTOS[id]?.(r) ?? 0);
      if (!c.autoAcepta) ejemplos.push({ convenio: id, x: vector(r), acepta });
      if (acepta) {
        kg[c.destino] += r.kilos;
        if (intentos === 0) {
          primero++;
          enTramo++;
        }
        break;
      }
      intentos++;
    }
    esperas += intentos;
    if (aprende && (i + 1) % cadaCuanto === 0) modelo = entrenarOrdenador(ejemplos, 80);
    if ((i + 1) % 50 === 0) {
      tramos.push(enTramo / 50);
      enTramo = 0;
    }
  });
  return { primero: primero / lotes.length, esperas: esperas / lotes.length, kg, curva: tramos };
}
