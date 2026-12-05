/**
 * Reglas escritas (no IA): kilos y vida útil. El destino lo deciden las reglas de seguridad y el ordenador
 * (src/destino). Todos los valores son [SUPUESTO] editables hasta confirmarlos en el Abasto.
 */
import type { Defecto, Etapa, Fruta, Producto, Rasgos, VidaUtil } from './tipos.ts';
import { sinDefectos } from './tipos.ts';
import { partes } from './destino/seguridad.ts';

export const NOMBRE_PRODUCTO: Record<Producto, { uno: string; varios: string; en: string }> = {
  banana: { uno: 'banana', varios: 'bananas', en: 'bananas' },
  tomate: { uno: 'tomate', varios: 'tomates', en: 'tomatoes' },
  mandarina: { uno: 'mandarina', varios: 'mandarinas', en: 'tangerines' },
  papaya: { uno: 'papaya', varios: 'papayas', en: 'papayas' },
  papa: { uno: 'papa', varios: 'papas', en: 'potatoes' },
  cebolla: { uno: 'cebolla', varios: 'cebollas', en: 'onions' },
};

/** Peso promedio de una fruta, en kg. [SUPUESTO] medir con balanza el día del sprint. */
export const PESO_UNITARIO: Record<Producto, number> = {
  banana: 0.15,
  tomate: 0.15,
  mandarina: 0.12,
  papaya: 1.4,
  papa: 0.2,
  cebolla: 0.15,
};

export function contarEtapas(frutas: Fruta[]): Record<Etapa, number> {
  const c: Record<Etapa, number> = { verde: 0, punto: 0, madura: 0, pasada: 0 };
  for (const f of frutas) if (!f.revisar || f.corregida) c[f.etapa]++;
  return c;
}

/** Unidades con cada defecto. Las dudas cuentan como presentes: ante la duda, más seguro. */
export function contarDefectos(frutas: Fruta[]): Record<Defecto, number> {
  const c = sinDefectos();
  for (const f of frutas) for (const d of new Set([...f.defectos, ...f.dudas])) c[d]++;
  return c;
}

/** Los rasgos del lote, a partir de cada unidad (con las correcciones de la casera). */
export function rasgosLote(producto: Producto, frutas: Fruta[], cajas = 1, hora = new Date().getHours() + new Date().getMinutes() / 60): Rasgos {
  const etapas = contarEtapas(frutas);
  const conteo = Object.values(etapas).reduce((a, b) => a + b, 0);
  return {
    producto,
    kilos: estimarKilos(producto, conteo, cajas),
    etapas,
    defectos: contarDefectos(frutas),
    dudas: frutas.filter((f) => f.dudas.length && !f.corregida).length,
    afectado: frutas.length ? frutas.reduce((a, f) => a + f.afectado, 0) / frutas.length : 0,
    dano: fraccionDano(frutas),
    hora,
  };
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
  /** Papa y cebolla se venden por arroba o bolsa, no por caja: 25 kg por «caja». */
  papa: 25,
  cebolla: 25,
};

/** Kilos del lote: el peso de la caja tipo por cada caja; si se ven más frutas de las que caben, por conteo. */
export function estimarKilos(producto: Producto, conteo: number, cajas = 1): number {
  const porConteo = conteo * PESO_UNITARIO[producto];
  const porCaja = PESO_CAJA[producto];
  return Math.round(Math.max(porConteo, porCaja) * cajas * 10) / 10;
}

/** Cuánto aguanta, por la parte madura y pasada y la que tiene moho o podredumbre. [SUPUESTO] calibrar con fruta del Abasto. */
export function vidaUtil(c: Record<Etapa, number>, d?: Record<Defecto, number>): VidaUtil {
  const p = partes(c);
  const podrido = d ? (d.moho + d.podredumbre) / p.total : 0;
  if (p.pasada + podrido >= 0.35) return 'no-personas';
  if (p.madura + p.pasada >= 0.5) return 'hoy';
  return 'dias';
}
