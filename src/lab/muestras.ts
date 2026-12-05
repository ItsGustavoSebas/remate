/** Frutas etiquetadas por una persona, guardadas en el teléfono (IndexedDB). */
import type { Etapa, Producto } from '@/tipos';

export interface Muestra {
  id: string;
  /** Foto de la que sale: las de una misma foto van todas a entrenar o todas a prueba. */
  grupo: string;
  conjunto: 'entrenar' | 'prueba';
  producto: Producto;
  etapa: Etapa;
  etapaRegla: Etapa;
  /** Recorte de 64 × 64 en JPEG. */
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
    r.onsuccess = () => ok(r.result as Muestra[]);
    r.onerror = () => mal(r.error);
  });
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
  const blob = new Blob([JSON.stringify({ version: 1, muestras: ms })], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `muestras-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
  a.click();
}

export async function importar(archivo: File): Promise<number> {
  const datos = JSON.parse(await archivo.text()) as { muestras: Muestra[] };
  await guardarMuestras(datos.muestras);
  return datos.muestras.length;
}
