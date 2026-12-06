/**
 * Cuentas de los convenios: con Google (Supabase Auth). Sin contraseñas que guardar ni correos que mandar.
 * Para mirar y probar, la cuenta de prueba: una sesión anónima de Supabase (sin correo), unida a los convenios de
 * ejemplo. Necesita «Allow anonymous sign-ins» prendido en Supabase (Authentication → Sign In / Providers).
 * Si está apagado, el plan B: la cuenta de prueba local (`pruebaLocal`), que ve las ofertas de verdad pero guarda sus
 * respuestas solo en este teléfono (`pruebaLocal.ts`). Cuando se prenda, el mismo botón entra con la anónima.
 * La casera no tiene cuenta. Sin servidor (modo local) no hay sesión y la vista del convenio queda abierta.
 */
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './almacen';
import { CONVENIOS } from '../destino/convenios';
import { limpiarRespuestasPrueba } from './pruebaLocal';

const CLAVE_PRUEBA = 'remate:prueba-local';
/** Los convenios de ejemplo que responden (la planta municipal recibe sola). */
const DE_EJEMPLO = CONVENIOS.filter((c) => !c.autoAcepta).map((c) => c.id);

/** A qué pantalla volver después de ir a Google (la vuelta llega a la raíz, sin #). */
const VOLVER = 'remate:volver';

let sesion: Session | null = null;
let pruebaLocal = localStorage.getItem(CLAVE_PRUEBA) === '1';
let lista = !supabase || pruebaLocal;
let misConvenios: string[] = [];
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

async function cargarMiembros() {
  if (!supabase || !sesion) {
    misConvenios = [];
    return;
  }
  const { data } = await supabase.from('miembros').select('convenio').eq('user_id', sesion.user.id);
  misConvenios = (data ?? []).map((d) => d.convenio as string);
}

function limpiarVuelta() {
  const q = new URLSearchParams(location.search);
  if (q.has('code') || q.has('error')) history.replaceState(null, '', location.pathname + location.hash);
  const volver = localStorage.getItem(VOLVER);
  if (volver && sesion) {
    localStorage.removeItem(VOLVER);
    if (location.hash !== volver) location.hash = volver;
  }
}

let iniciada = false;
function iniciar() {
  if (iniciada || !supabase) return;
  iniciada = true;
  supabase.auth.onAuthStateChange((_evento, s) => {
    sesion = s;
    // Fuera del aviso: llamar a Supabase dentro de él puede trabar la librería.
    setTimeout(async () => {
      await cargarMiembros();
      lista = true;
      limpiarVuelta();
      avisar();
    }, 0);
  });
}

export function useSesion() {
  const [, refrescar] = useState(0);
  useEffect(() => {
    iniciar();
    const o = () => refrescar((n) => n + 1);
    oyentes.add(o);
    return () => {
      oyentes.delete(o);
    };
  }, []);
  return {
    lista,
    sesion,
    correo: sesion?.user.email ?? '',
    misConvenios: pruebaLocal ? DE_EJEMPLO : misConvenios,
    /** Entró con una cuenta de prueba (la anónima de Supabase o la local). */
    prueba: pruebaLocal || Boolean(sesion?.user.is_anonymous),
    /** La cuenta de prueba local: sus respuestas no salen del teléfono. */
    pruebaLocal,
    /** Hay alguien adentro como convenio (con sesión o con la prueba local). */
    dentro: Boolean(sesion) || pruebaLocal,
  };
}

const vuelta = () => location.origin + location.pathname;

/** Devuelve el código del error (o null). */
type Resultado = string | null;
const codigo = (e: { code?: string; message: string } | null): Resultado => (e ? e.code || e.message : null);

/** `volver`: a qué pantalla llegar después de Google (por defecto, la actual). */
export async function entrarConGoogle(volver?: string): Promise<Resultado> {
  if (!supabase) return 'sin-servidor';
  localStorage.setItem(VOLVER, volver ?? (location.hash || '#/convenio'));
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: vuelta() } });
  return codigo(error);
}

export async function salir() {
  if (pruebaLocal) {
    pruebaLocal = false;
    localStorage.removeItem(CLAVE_PRUEBA);
    limpiarRespuestasPrueba();
    avisar();
  }
  await supabase?.auth.signOut();
}

/** Para la demo, cada cuenta elige qué convenio representa. En el mercado lo aprobaría quien administra. */
export async function unirme(convenio: string): Promise<Resultado> {
  if (!supabase || !sesion) return 'sin-sesion';
  const { error } = await supabase.from('miembros').upsert({ user_id: sesion.user.id, convenio }, { onConflict: 'user_id,convenio', ignoreDuplicates: true });
  if (error) return codigo(error);
  await cargarMiembros();
  avisar();
  return null;
}

/**
 * Entrar con la cuenta de prueba: sin Google, como todos los convenios de ejemplo que responden (la planta municipal
 * recibe sola). Responde de verdad en la base compartida, igual que una cuenta de Google.
 */
export async function entrarDePrueba(volver = '#/convenio'): Promise<Resultado> {
  if (!supabase) return 'sin-servidor';
  const { data, error } = await supabase.auth.signInAnonymously();
  // Plan B: el servidor no deja entrar sin cuenta. Se entra igual, en este teléfono.
  if (error && /anonymous/i.test(error.code || error.message)) {
    pruebaLocal = true;
    localStorage.setItem(CLAVE_PRUEBA, '1');
    lista = true;
    avisar();
    if (location.hash !== volver) location.hash = volver;
    return null;
  }
  if (error || !data.user) return codigo(error) ?? 'sin-sesion';
  const filas = CONVENIOS.filter((c) => !c.autoAcepta).map((c) => ({ user_id: data.user!.id, convenio: c.id }));
  const { error: e } = await supabase.from('miembros').upsert(filas, { onConflict: 'user_id,convenio', ignoreDuplicates: true });
  if (e) return codigo(e);
  sesion = data.session;
  await cargarMiembros();
  lista = true;
  avisar();
  if (location.hash !== volver) location.hash = volver;
  return null;
}
