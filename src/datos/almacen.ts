/**
 * Dónde viven los lotes.
 * - Siempre en el teléfono (localStorage), para que nada se pierda sin señal.
 * - Si hay credenciales de Supabase, además en el servidor, con tiempo real para la pizarra.
 *   Lo que se guardó sin señal queda en una cola y se publica cuando vuelve la conexión.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';
import type { Comprador, Lote } from '@/tipos';

const CLAVE = 'remate:lotes';
const COLA = 'remate:cola';
const canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('remate') : null;

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabase: SupabaseClient | null = url && anon ? createClient(url, anon) : null;
export const conServidor = Boolean(supabase);

/** Compradores con convenio propuestos. Son de ejemplo: ninguno fue contactado todavía. */
export const COMPRADORES: Comprador[] = [
  { id: 'pension', nombre: 'Pensión', destino: 'mesa' },
  { id: 'jugueria', nombre: 'Juguería', destino: 'jugo' },
  { id: 'criadero', nombre: 'Criadero de cerdos', destino: 'animales' },
  { id: 'compost', nombre: 'Planta de compost', destino: 'compost' },
];

type Oyente = (lotes: Lote[]) => void;
const oyentes = new Set<Oyente>();

function leerLocal(): Lote[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) || '[]') as Lote[];
  } catch {
    return [];
  }
}

function escribirLocal(lotes: Lote[]) {
  localStorage.setItem(CLAVE, JSON.stringify(lotes));
  oyentes.forEach((o) => o(lotes));
}

function mezclar(lote: Lote) {
  const lotes = leerLocal();
  const i = lotes.findIndex((l) => l.id === lote.id);
  if (i >= 0) lotes[i] = lote;
  else lotes.unshift(lote);
  escribirLocal(lotes);
}

function encolar(lote: Lote) {
  const cola = JSON.parse(localStorage.getItem(COLA) || '{}') as Record<string, Lote>;
  cola[lote.id] = lote;
  localStorage.setItem(COLA, JSON.stringify(cola));
}

export function pendientes(): number {
  return Object.keys(JSON.parse(localStorage.getItem(COLA) || '{}')).length;
}

async function subir(lote: Lote): Promise<boolean> {
  if (!supabase) return true;
  if (!navigator.onLine) return false;
  const { error } = await supabase.from('lotes').upsert({ id: lote.id, datos: lote, actualizado: new Date().toISOString() });
  return !error;
}

export async function vaciarCola() {
  if (!supabase || !navigator.onLine) return;
  const cola = JSON.parse(localStorage.getItem(COLA) || '{}') as Record<string, Lote>;
  for (const [id, lote] of Object.entries(cola)) {
    if (await subir(lote)) {
      delete cola[id];
      localStorage.setItem(COLA, JSON.stringify(cola));
    }
  }
  oyentes.forEach((o) => o(leerLocal()));
}

export async function guardarLote(lote: Lote) {
  mezclar(lote);
  canal?.postMessage({ tipo: 'lote', lote });
  if (!(await subir(lote))) encolar(lote);
}

export function nuevoId() {
  return Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
}

/** Trae lo del servidor y escucha los cambios en tiempo real. */
let iniciado = false;
function iniciar() {
  if (iniciado) return;
  iniciado = true;
  canal?.addEventListener('message', (e) => {
    if (e.data?.tipo === 'lote') {
      const lotes = leerLocal();
      const i = lotes.findIndex((l) => l.id === e.data.lote.id);
      if (i >= 0) lotes[i] = e.data.lote;
      else lotes.unshift(e.data.lote);
      localStorage.setItem(CLAVE, JSON.stringify(lotes));
      oyentes.forEach((o) => o(lotes));
    }
  });
  window.addEventListener('storage', (e) => {
    if (e.key === CLAVE) oyentes.forEach((o) => o(leerLocal()));
  });
  window.addEventListener('online', () => void vaciarCola());
  if (!supabase) return;
  const desde = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  void supabase
    .from('lotes')
    .select('datos')
    .gte('actualizado', desde)
    .then(({ data }) => {
      if (!data) return;
      const remotos = data.map((d) => d.datos as Lote);
      const locales = leerLocal();
      const porId = new Map(locales.map((l) => [l.id, l]));
      for (const r of remotos) porId.set(r.id, r);
      escribirLocal([...porId.values()].sort((a, b) => b.creado - a.creado));
      void vaciarCola();
    });
  supabase
    .channel('lotes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'lotes' }, (p) => {
      const lote = (p.new as { datos?: Lote })?.datos;
      if (lote) mezclar(lote);
    })
    .subscribe();
}

export function useLotes(): Lote[] {
  const [lotes, setLotes] = useState<Lote[]>(() => leerLocal());
  useEffect(() => {
    iniciar();
    oyentes.add(setLotes);
    return () => {
      oyentes.delete(setLotes);
    };
  }, []);
  return lotes;
}

export function borrarTodo() {
  localStorage.removeItem(CLAVE);
  localStorage.removeItem(COLA);
  escribirLocal([]);
}
