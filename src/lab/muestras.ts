/** Frutas etiquetadas por una persona, guardadas en el teléfono (IndexedDB). */
import type { Defecto, Etapa, Producto } from '@/tipos';

/** Versión 2: etapa y defectos por separado. Las de la versión 1 se migran al leer (ver `migrar`). */
export interface Muestra {
  id: string;
  /** Foto de la que sale: las de una misma foto van todas a entrenar o todas a prueba. */
  grupo: string;
  conjunto: 'entrenar' | 'prueba';
  producto: Producto;
  etapa: Etapa;
  etapaRegla: Etapa;
  defectos: Defecto[];
  defectosRegla: Defecto[];
  /** Recorte de 96 × 96 en JPEG (los de la versión 1, de 64 × 64: se reescalan al entrenar). */
  recorte: string;
  quien: string;
  creado: number;
}

const BASE = 'remate-lab';
const TABLA = 'muestras';

function abrir(): Promise<IDBDatabase> {
  return new Promise((ok, mal) => {
    const r = indexedDB.open(BASE, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(TABLA, { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => mal(r.error);
  });
}

export async function guardarMuestras(ms: Muestra[]) {
  const db = await abrir();
  await new Promise<void>((ok, mal) => {
    const tx = db.transaction(TABLA, 'readwrite');
    ms.forEach((m) => tx.objectStore(TABLA).put(m));
    tx.oncomplete = () => ok();
    tx.onerror = () => mal(tx.error);
  });
}

export async function leerMuestras(): Promise<Muestra[]> {
  const db = await abrir();
  return new Promise((ok, mal) => {
    const r = db.transaction(TABLA).objectStore(TABLA).getAll();
    r.onsuccess = () => ok((r.result as unknown[]).map(migrar));
    r.onerror = () => mal(r.error);
  });
}

/** Versión 1 → 2: «moho» era una etapa; ahora es un defecto de una fruta pasada. */
export function migrar(x: unknown): Muestra {
  const m = x as Omit<Muestra, 'etapa' | 'etapaRegla' | 'defectos' | 'defectosRegla'> & {
    etapa: Etapa | 'moho';
    etapaRegla: Etapa | 'moho';
    defectos?: Defecto[];
    defectosRegla?: Defecto[];
  };
  const defectos = m.defectos ?? (m.etapa === 'moho' ? ['moho' as const] : []);
  const defectosRegla = m.defectosRegla ?? (m.etapaRegla === 'moho' ? ['moho' as const] : []);
  return {
    ...m,
    etapa: m.etapa === 'moho' ? 'pasada' : m.etapa,
    etapaRegla: m.etapaRegla === 'moho' ? 'pasada' : m.etapaRegla,
    defectos,
    defectosRegla,
  };
}

export async function borrarMuestras() {
  const db = await abrir();
  await new Promise<void>((ok) => {
    const tx = db.transaction(TABLA, 'readwrite');
    tx.objectStore(TABLA).clear();
    tx.oncomplete = () => ok();
  });
}

export function exportar(ms: Muestra[]) {
  const blob = new Blob([JSON.stringify({ version: 2, muestras: ms })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `muestras-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
  a.click();
}

export async function importar(archivo: File): Promise<number> {
  const datos = JSON.parse(await archivo.text()) as { muestras: unknown[] };
  await guardarMuestras(datos.muestras.map(migrar));
  return datos.muestras.length;
}
