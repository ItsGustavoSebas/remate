/**
 * Dónde viven los lotes.
 * - Siempre en el teléfono (localStorage), para que nada se pierda sin señal.
 * - Si hay credenciales de Supabase, además en el servidor, con tiempo real para la pizarra.
 *   Lo que se guardó sin señal queda en una cola y se publica cuando vuelve la conexión.
 */
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useMemo, useState } from 'react';
import type { Lote, Respuesta } from '@/tipos';
import { convenio, pagoLote } from '@/destino/convenios';
import { ejemplosDe, entrenarOrdenador, kilosAceptadosHoy, type Modelo } from '@/destino/ordenador';
import { ventana } from './tiempo';

const CLAVE = 'remate:lotes';
const COLA = 'remate:cola';
/** Lotes sin foto, para que el ordenador aprenda de semanas sin llenar el teléfono. */
const HISTORIAL = 'remate:historial';
const MAX_HISTORIAL = 1500;
/** Al reiniciar la demo: lo anterior a esta hora no se muestra (sigue en el servidor y en lo aprendido). */
const DESDE = 'remate:desde';
const APRENDE_DESDE = 'remate:aprende-desde';
const canal = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('remate') : null;

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
// PKCE: Google y el enlace del correo vuelven con ?code= a la raíz (sin #), y la librería canjea el código.
export const supabase: SupabaseClient | null = url && anon ? createClient(url, anon, { auth: { flowType: 'pkce' } }) : null;
export const conServidor = Boolean(supabase);

type Oyente = (lotes: Lote[]) => void;
const oyentes = new Set<Oyente>();

function leerLocal(): Lote[] {
  try {
    const desde = Number(localStorage.getItem(DESDE) || 0);
    return (JSON.parse(localStorage.getItem(CLAVE) || '[]') as Lote[]).filter((l) => l.creado >= desde && Array.isArray(l.ruta));
  } catch {
    return [];
  }
}

function escribirLocal(lotes: Lote[]) {
  // En el teléfono quedan solo los lotes de las últimas 24 h (con foto); lo demás vive en el historial.
  const dia = Date.now() - 24 * 3600_000;
  const recientes = lotes.filter((l) => l.creado >= dia);
  localStorage.setItem(CLAVE, JSON.stringify(recientes));
  guardarHistorial(lotes);
  oyentes.forEach((o) => o(recientes.filter((l) => l.creado >= Number(localStorage.getItem(DESDE) || 0))));
}

type SinFoto = Omit<Lote, 'foto'>;
const oyentesHistorial = new Set<(h: SinFoto[]) => void>();

function leerHistorial(): SinFoto[] {
  try {
    const desde = Number(localStorage.getItem(APRENDE_DESDE) || 0);
    return (JSON.parse(localStorage.getItem(HISTORIAL) || '[]') as SinFoto[]).filter((l) => l.creado >= desde && Array.isArray(l.ruta));
  } catch {
    return [];
  }
}

function guardarHistorial(lotes: Partial<Lote>[]) {
  let previo: SinFoto[] = [];
  try {
    previo = JSON.parse(localStorage.getItem(HISTORIAL) || '[]');
  } catch {
    /* historial dañado: se rehace */
  }
  const porId = new Map(previo.map((l) => [l.id, l]));
  for (const l of lotes) {
    if (!l.id || !Array.isArray(l.ruta)) continue;
    const { foto: _f, ...resto } = l as Lote;
    porId.set(l.id, { ...porId.get(l.id), ...resto } as SinFoto);
  }
  const todo = [...porId.values()].sort((a, b) => b.creado - a.creado).slice(0, MAX_HISTORIAL);
  localStorage.setItem(HISTORIAL, JSON.stringify(todo));
  const h = leerHistorial();
  oyentesHistorial.forEach((o) => o(h));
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

/**
 * Respuestas de los convenios. Con servidor viven en su propia tabla, donde solo escribe quien inició sesión
 * y es miembro de ese convenio; lo que diga el jsonb del lote no cuenta (cualquiera con la clave anónima lo puede editar).
 * Los lotes anteriores al corte las tenían en el jsonb y se respetan para no perder lo aprendido.
 */
const CORTE = Date.UTC(2026, 11, 6);
const respServidor = new Map<string, Respuesta[]>();
let versionResp = 0;
const oyentesResp = new Set<(v: number) => void>();

interface FilaRespuesta {
  lote_id: string;
  convenio: string;
  acepta: boolean;
  motivo: Respuesta['motivo'] | null;
  en: string;
}

function ponerRespuesta(loteId: string, r: Respuesta) {
  const previas = (respServidor.get(loteId) ?? []).filter((x) => x.convenio !== r.convenio);
  respServidor.set(loteId, [...previas, r]);
}

function avisarResp() {
  versionResp++;
  oyentesResp.forEach((o) => o(versionResp));
}

const deFila = (f: FilaRespuesta): Respuesta => ({ convenio: f.convenio, acepta: f.acepta, en: Date.parse(f.en), ...(f.motivo ? { motivo: f.motivo } : {}) });

/** El lote con las respuestas que valen. Sin servidor, el lote tal cual. */
function aplicar<T extends Omit<Lote, 'foto'>>(l: T): T {
  // Los de demostración traen sus respuestas simuladas en el lote (no hay cuentas detrás).
  if (!supabase || l.demo) return l;
  const delServidor = respServidor.get(l.id);
  if (!delServidor && l.creado < CORTE) return l;
  const respuestas = delServidor ?? [];
  const acepto = l.ruta.map((id) => respuestas.find((r) => r.convenio === id && r.acepta)).find(Boolean);
  const base = { ...l, respuestas };
  if (acepto) {
    const c = convenio(acepto.convenio);
    return {
      ...base,
      estado: l.estado === 'entregado' ? 'entregado' : 'aceptado',
      aceptadoPor: acepto.convenio,
      aceptadoEn: acepto.en,
      pago: c ? pagoLote(c, l.producto, l.kilos).total : 0,
    };
  }
  // La planta municipal recibe sin responder: eso lo resuelve situacion(), no hace falta aceptadoPor.
  return { ...base, ...(convenio(l.aceptadoPor)?.autoAcepta ? {} : { aceptadoPor: undefined, aceptadoEn: undefined }) };
}

/** Respuesta de un convenio con sesión. Devuelve el código del error, o null. */
export async function registrarRespuesta(loteId: string, r: Omit<Respuesta, 'en'>): Promise<string | null> {
  if (!supabase) return 'sin-servidor';
  if (!navigator.onLine) return 'sin-conexion';
  const previa = respServidor.get(loteId);
  ponerRespuesta(loteId, { ...r, en: Date.now() });
  avisarResp();
  const { data, error } = await supabase
    .from('respuestas')
    .insert({ lote_id: loteId, convenio: r.convenio, acepta: r.acepta, motivo: r.motivo ?? null })
    .select('lote_id, convenio, acepta, motivo, en')
    .single();
  if (error && error.code !== '23505') {
    if (previa) respServidor.set(loteId, previa);
    else respServidor.delete(loteId);
    avisarResp();
    return error.code || error.message;
  }
  // Con la hora del servidor, para que todos los teléfonos cuenten igual la ventana.
  if (data) ponerRespuesta(loteId, deFila(data as FilaRespuesta));
  avisarResp();
  return null;
}

function cargarRespuestas() {
  if (!supabase) return;
  const mes = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  void supabase
    .from('respuestas')
    .select('lote_id, convenio, acepta, motivo, en')
    .gte('en', mes)
    .order('en')
    .limit(10000)
    .then(({ data }) => {
      for (const f of (data ?? []) as FilaRespuesta[]) ponerRespuesta(f.lote_id, deFila(f));
      avisarResp();
    });
  supabase
    .channel('respuestas')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'respuestas' }, (p) => {
      const f = p.new as FilaRespuesta;
      if (f?.lote_id) {
        ponerRespuesta(f.lote_id, deFila(f));
        avisarResp();
      }
    })
    .subscribe();
}

function useVersionResp() {
  const [v, setV] = useState(versionResp);
  useEffect(() => {
    oyentesResp.add(setV);
    return () => {
      oyentesResp.delete(setV);
    };
  }, []);
  return v;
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
  cargarRespuestas();
  // Para aprender: 30 días, sin la foto (solo los campos que usa el ordenador).
  const mes = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  void supabase
    .from('lotes')
    .select(
      'id, creado:datos->creado, producto:datos->producto, kilos:datos->kilos, etapas:datos->etapas, defectos:datos->defectos, afectado:datos->afectado, dano:datos->dano, hora:datos->hora, causaDescarte:datos->causaDescarte, ruta:datos->ruta, respuestas:datos->respuestas, estado:datos->estado, aceptadoPor:datos->aceptadoPor',
    )
    .gte('actualizado', mes)
    .limit(MAX_HISTORIAL)
    .then(({ data }) => {
      if (data) guardarHistorial(data as unknown as Partial<Lote>[]);
    });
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
      if (p.eventType === 'DELETE') {
        const id = (p.old as { id?: string })?.id;
        if (id) quitarLocal((l) => l.id === id);
        return;
      }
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
  const v = useVersionResp();
  return useMemo(() => lotes.map(aplicar), [lotes, v]);
}

export function useHistorial(): SinFoto[] {
  const [h, setH] = useState<SinFoto[]>(() => leerHistorial());
  useEffect(() => {
    iniciar();
    oyentesHistorial.add(setH);
    return () => {
      oyentesHistorial.delete(setH);
    };
  }, []);
  const v = useVersionResp();
  return useMemo(() => h.map(aplicar), [h, v]);
}

/**
 * El ordenador entrenado con todo lo que se sabe: se reentrena cuando cambia un lote o cada 5 s
 * (para contar los «no contestó a tiempo»). Tarda milisegundos.
 */
export function useOrdenador(lotes: Lote[], ahora: number): { modelo: Modelo; kilosHoy: Record<string, number>; respuestas: number } {
  const historial = useHistorial();
  const tick = Math.floor(ahora / 5000);
  return useMemo(() => {
    const porId = new Map<string, SinFoto>(historial.map((l) => [l.id, l]));
    for (const l of lotes) porId.set(l.id, l);
    const todos = [...porId.values()] as Lote[];
    const v = ventana();
    const ejemplos = ejemplosDe(todos, tick * 5000, v);
    return { modelo: entrenarOrdenador(ejemplos), kilosHoy: kilosAceptadosHoy(todos, tick * 5000, v), respuestas: ejemplos.length };
  }, [historial, lotes, tick]);
}

/** Reinicia la demo en este equipo: oculta los lotes anteriores. Lo aprendido se conserva. */
export function borrarTodo() {
  localStorage.setItem(DESDE, String(Date.now()));
  localStorage.removeItem(COLA);
  escribirLocal(leerLocal());
}

/** Empieza a aprender de cero (para mostrar el arranque en frío). */
export function olvidarLoAprendido() {
  localStorage.setItem(APRENDE_DESDE, String(Date.now()));
  const h = leerHistorial();
  oyentesHistorial.forEach((o) => o(h));
}

/** Saca lotes del teléfono (de los recientes y del historial) y avisa a las pantallas. */
function quitarLocal(cual: (l: { id: string; demo?: boolean }) => boolean) {
  try {
    const recientes = (JSON.parse(localStorage.getItem(CLAVE) || '[]') as Lote[]).filter((l) => !cual(l));
    localStorage.setItem(CLAVE, JSON.stringify(recientes));
    const historial = (JSON.parse(localStorage.getItem(HISTORIAL) || '[]') as SinFoto[]).filter((l) => !cual(l));
    localStorage.setItem(HISTORIAL, JSON.stringify(historial));
  } catch {
    /* dañado: se rehace con lo del servidor */
  }
  oyentes.forEach((o) => o(leerLocal()));
  const h = leerHistorial();
  oyentesHistorial.forEach((o) => o(h));
}

/**
 * Carga los datos de demostración (src/lab/demo.ts): en el teléfono y, si hay servidor, para todos.
 * Devuelve cuántos lotes cargó, o el error.
 */
export async function cargarDemo(): Promise<{ lotes: number; error?: string }> {
  const { generarDemo } = await import('@/lab/demo');
  const lotes = generarDemo();
  // Que se vean aunque se haya reiniciado la demo o borrado lo aprendido hace un rato.
  const primero = Math.min(...lotes.map((l) => l.creado));
  if (Number(localStorage.getItem(DESDE) || 0) > primero) localStorage.removeItem(DESDE);
  if (Number(localStorage.getItem(APRENDE_DESDE) || 0) > primero) localStorage.removeItem(APRENDE_DESDE);
  const porId = new Map(leerLocal().map((l) => [l.id, l]));
  for (const l of lotes) porId.set(l.id, l);
  escribirLocal([...porId.values()].sort((a, b) => b.creado - a.creado));
  if (!supabase) return { lotes: lotes.length };
  // «actualizado» con la fecha del lote: así entra en las consultas de 24 h y de 30 días como uno de verdad.
  for (let i = 0; i < lotes.length; i += 100) {
    const filas = lotes.slice(i, i + 100).map((l) => ({ id: l.id, datos: l, actualizado: new Date(l.creado).toISOString() }));
    const { error } = await supabase.from('lotes').upsert(filas);
    if (error) return { lotes: i, error: error.message };
  }
  return { lotes: lotes.length };
}

/** Borra los datos de demostración del teléfono y del servidor. Los lotes de verdad no se tocan. */
export async function quitarDemo(): Promise<{ error?: string }> {
  quitarLocal((l) => Boolean(l.demo) || l.id.startsWith('demo-'));
  if (!supabase) return {};
  const { error } = await supabase.from('lotes').delete().like('id', 'demo-%');
  return error ? { error: error.message } : {};
}

/** Cuántos lotes de demostración hay (para decirlo en pantalla). */
export function hayDemo(lotes: { demo?: boolean }[]) {
  return lotes.some((l) => l.demo);
}
