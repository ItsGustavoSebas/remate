/**
 * Fuentes de cada regla: docs/investigacion/notas/destinos-seguros.md.
 * - Moho o podredumbre → solo compost: las micotoxinas pasan más allá de la mancha (Codex CAC/RCP 54-2004).
 * - Fruta pasada → nunca a personas. Tomate verde → nunca a animales. Cítricos → nunca a lombrices (en `acepta`).
 * - Papa verdeada o brotada → ni personas ni animales (solanina). Cebolla → nunca a animales (anemia por disulfuros).
 * - Un defecto peligroso en duda (moho, podredumbre, verdeo) bloquea personas y animales hasta que la casera lo revise.
 * - Plaga (insectos, larvas) → nunca a personas.
 *
 * Reglas duras de seguridad: qué lote puede ir a qué convenio. NO son IA, a propósito:
 * un error aquí enferma a una persona o a un animal, y no hay datos para aprender esto. Se escriben,
 * se citan y se revisan con un veterinario o con SENASAG (ver docs/investigacion/notas/destinos-seguros.md).
 * Los umbrales son [SUPUESTO] hasta esa revisión.
 */
import type { Destino, Etapa, Producto, Rasgos } from '../tipos.ts';
import { CONVENIOS } from './convenios.ts';
import type { Convenio } from './convenios.ts';

export type Motivo = 'moho' | 'podredumbre' | 'revisar' | 'verdeo' | 'plaga' | 'cebolla' | 'pasada' | 'dano' | 'verde' | 'producto' | 'lleno';

export const LIMITES = {
  /** Personas: ninguna fruta pasada (nota §5); daño como mucho esta parte [SUPUESTO]. */
  personasPasada: 0,
  personasDano: 0.2,
  /** Animales: ningún tomate verde, por la tomatina y la solanina (FAO 2013, OSU, NDSU; nota §1). */
  animalesTomateVerde: 0,
};

export function partes(e: Record<Etapa, number>) {
  const total = e.verde + e.punto + e.madura + e.pasada || 1;
  return { verde: e.verde / total, punto: e.punto / total, madura: e.madura / total, pasada: e.pasada / total, total };
}

/** Por qué este lote NO puede ir a este convenio, o null si puede. */
export function impedimento(r: Rasgos, c: Convenio, kilosYaRecibidos = 0): Motivo | null {
  const p = partes(r.etapas);
  const d = r.defectos;
  if (!c.acepta.includes(r.producto)) return 'producto';
  if (c.destino !== 'compost') {
    if (d?.moho) return 'moho';
    if (d?.podredumbre) return 'podredumbre';
    if (r.dudas) return 'revisar';
    if (r.producto === 'papa' && (d?.verdeo || d?.brote)) return 'verdeo';
  }
  if (c.destino === 'animales' && r.producto === 'cebolla') return 'cebolla';
  if (c.destino === 'personas') {
    if (d?.plaga) return 'plaga';
    if (p.pasada > LIMITES.personasPasada) return 'pasada';
    if (r.dano > LIMITES.personasDano) return 'dano';
  }
  if (c.destino === 'animales' && r.producto === 'tomate' && p.verde > LIMITES.animalesTomateVerde) return 'verde';
  if (!c.autoAcepta && kilosYaRecibidos + r.kilos > c.kgDia) return 'lleno';
  return null;
}

export type Advertencia = 'revisar-personas' | 'acta-donacion' | 'bovinos-azucar' | 'bovinos-citricos' | 'cerdos-vegetal' | 'citricos-poco' | 'compost-plastico' | 'cerdos-papa';

/** Advertencias que no impiden, pero que el convenio tiene que leer al aceptar. */
export function advertencias(producto: Producto, c: Convenio): Advertencia[] {
  const a: Advertencia[] = [];
  if (c.destino === 'personas') a.push('revisar-personas', 'acta-donacion');
  if (c.especie === 'bovinos') a.push('bovinos-azucar');
  if (c.especie === 'bovinos' && producto === 'mandarina') a.push('bovinos-citricos');
  if (c.especie === 'cerdos') a.push('cerdos-vegetal');
  // Feedipedia (FAO): la papa cruda sirve a cerdos, pero rinde mejor cocida (inhibidores de proteasas, AHDB).
  if (c.especie === 'cerdos' && producto === 'papa') a.push('cerdos-papa');
  if ((c.especie === 'cerdos' || c.especie === 'aves') && producto === 'mandarina') a.push('citricos-poco');
  if (c.destino === 'compost') a.push('compost-plastico');
  return a;
}

/** Destinos a los que el lote puede ir con algún convenio (sin mirar cupos), en el orden de la jerarquía. */
export function destinosPermitidos(r: Rasgos): Destino[] {
  const out: Destino[] = [];
  for (const c of CONVENIOS) {
    const m = impedimento(r, c);
    if ((m === null || m === 'lleno') && !out.includes(c.destino)) out.push(c.destino);
  }
  const orden: Destino[] = ['personas', 'animales', 'compost'];
  return orden.filter((d) => out.includes(d));
}
