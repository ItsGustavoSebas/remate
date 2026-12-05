/**
 * Reglas escritas (no IA): kilos, vida útil, destino y precio.
 * Todos los valores son [SUPUESTO] editables hasta confirmarlos en el Abasto (PRD §7, RF7–RF9).
 */
import type { Destino, Etapa, Fruta, Producto, VidaUtil } from './tipos';

export const NOMBRE_PRODUCTO: Record<Producto, { uno: string; varios: string; en: string }> = {
  banana: { uno: 'banana', varios: 'bananas', en: 'bananas' },
  tomate: { uno: 'tomate', varios: 'tomates', en: 'tomatoes' },
  mandarina: { uno: 'mandarina', varios: 'mandarinas', en: 'tangerines' },
  papaya: { uno: 'papaya', varios: 'papayas', en: 'papayas' },
};

/** Peso promedio de una fruta, en kg. [SUPUESTO] medir con balanza el día del sprint. */
export const PESO_UNITARIO: Record<Producto, number> = {
  banana: 0.15,
  tomate: 0.15,
  mandarina: 0.12,
  papaya: 1.4,
};

/** Precio de referencia por kg en el puesto, fruta para mesa. [SUPUESTO] */
export const PRECIO_KG: Record<Producto, number> = {
  banana: 3,
  tomate: 4,
  mandarina: 3,
  papaya: 2.5,
};

/** Parte del precio de referencia según el destino. [SUPUESTO] */
export const FACTOR_DESTINO: Record<Destino, number> = {
  mesa: 0.7,
  jugo: 0.45,
  animales: 0.15,
  compost: 0,
};

export function contarEtapas(frutas: Fruta[]): Record<Etapa, number> {
  const c: Record<Etapa, number> = { verde: 0, punto: 0, madura: 0, pasada: 0 };
  for (const f of frutas) if (!f.revisar) c[f.etapa]++;
  return c;
}

export function proporciones(c: Record<Etapa, number>) {
  const total = c.verde + c.punto + c.madura + c.pasada || 1;
  return {
    verde: c.verde / total,
    punto: c.punto / total,
    madura: c.madura / total,
    pasada: c.pasada / total,
    total,
  };
}

/**
 * Peso de una caja llena, en kg. La foto solo ve la capa de arriba, así que los kilos salen de las
 * cajas, no del conteo. [SUPUESTO] pesar una caja de cada producto el día del sprint.
 */
export const PESO_CAJA: Record<Producto, number> = {
  banana: 18,
  tomate: 20,
  mandarina: 18,
  papaya: 15,
};

/** Kilos del lote: el peso de la caja tipo por cada caja; si se ven más frutas de las que caben, por conteo. */
export function estimarKilos(producto: Producto, conteo: number, cajas = 1): number {
  const porConteo = conteo * PESO_UNITARIO[producto];
  const porCaja = PESO_CAJA[producto];
  return Math.round(Math.max(porConteo, porCaja) * cajas * 10) / 10;
}

export function vidaUtil(c: Record<Etapa, number>): VidaUtil {
  const p = proporciones(c);
  if (p.pasada >= 0.35) return 'no-mesa';
  if (p.madura + p.pasada >= 0.5) return 'hoy';
  return 'manana';
}

export function destinoSugerido(c: Record<Etapa, number>, frutas: Fruta[]): Destino {
  const p = proporciones(c);
  const validas = frutas.filter((f) => !f.revisar);
  const conDano = validas.length ? validas.filter((f) => f.dano).length / validas.length : 0;
  if (p.pasada >= 0.85) return 'compost';
  if (p.pasada >= 0.35 || conDano >= 0.5) return 'animales';
  if (p.madura + p.pasada >= 0.5 || conDano >= 0.25) return 'jugo';
  return 'mesa';
}

export function precioSugerido(producto: Producto, destino: Destino, kilos: number): number {
  const bruto = PRECIO_KG[producto] * FACTOR_DESTINO[destino] * kilos;
  return Math.max(0, Math.round(bruto));
}

/** Baja del precio en la pizarra: −10 % cada tramo, hasta la mitad. [SUPUESTO] */
export const BAJA = { porTramo: 0.1, minimo: 0.5 };

export function precioActual(inicial: number, publicadoEn: number, ahora: number, msPorTramo: number): number {
  const tramos = Math.max(0, Math.floor((ahora - publicadoEn) / msPorTramo));
  const factor = Math.max(BAJA.minimo, 1 - tramos * BAJA.porTramo);
  return Math.round(inicial * factor);
}

export function proximaBaja(publicadoEn: number, ahora: number, msPorTramo: number, inicial: number): number | null {
  const tramos = Math.floor((ahora - publicadoEn) / msPorTramo);
  if (1 - tramos * BAJA.porTramo <= BAJA.minimo || inicial === 0) return null;
  return publicadoEn + (tramos + 1) * msPorTramo;
}
