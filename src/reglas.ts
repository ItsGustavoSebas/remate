/**
 * Reglas escritas (no IA): kilos y vida útil. El destino lo deciden las reglas de seguridad y el ordenador
 * (src/destino). Todos los valores son [SUPUESTO] editables hasta confirmarlos en el Abasto.
 */
import type { Etapa, Fruta, Producto, VidaUtil } from './tipos.ts';
import { partes } from './destino/seguridad.ts';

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

export function contarEtapas(frutas: Fruta[]): Record<Etapa, number> {
  const c: Record<Etapa, number> = { verde: 0, punto: 0, madura: 0, pasada: 0, moho: 0 };
  for (const f of frutas) if (!f.revisar) c[f.etapa]++;
  return c;
}

/** Fracción de frutas con golpes o manchas fuertes, sin contar las que faltan revisar. */
export function fraccionDano(frutas: Fruta[]): number {
  const validas = frutas.filter((f) => !f.revisar || f.corregida);
  return validas.length ? validas.filter((f) => f.dano).length / validas.length : 0;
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

/** Cuánto aguanta, por la parte madura y pasada. [SUPUESTO] calibrar con fruta del Abasto. */
export function vidaUtil(c: Record<Etapa, number>): VidaUtil {
  const p = partes(c);
  if (p.pasada + p.moho >= 0.35) return 'no-personas';
  if (p.madura + p.pasada >= 0.5) return 'hoy';
  return 'dias';
}
