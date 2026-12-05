/**
 * Cuentas de los convenios (correo y contraseña, o Google), con Supabase Auth.
 * La casera no tiene cuenta. Sin servidor (modo local) no hay sesión y la vista del convenio queda abierta.
 */
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './almacen';

/** A qué pantalla volver después de ir a Google o al correo (la vuelta llega a la raíz, sin #). */
const VOLVER = 'remate:volver';

let sesion: Session | null = null;
let lista = !supabase;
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
  return { lista, sesion, correo: sesion?.user.email ?? '', misConvenios };
}

const vuelta = () => location.origin + location.pathname;

/** Devuelve el código del error (o null). */
type Resultado = string | null;
const codigo = (e: { code?: string; message: string } | null): Resultado => (e ? e.code || e.message : null);

export async function entrarConGoogle(): Promise<Resultado> {
  if (!supabase) return 'sin-servidor';
  localStorage.setItem(VOLVER, location.hash || '#/convenio');
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: vuelta() } });
  return codigo(error);
}

export async function entrarConCorreo(correo: string, clave: string): Promise<Resultado> {
  if (!supabase) return 'sin-servidor';
  const { error } = await supabase.auth.signInWithPassword({ email: correo.trim(), password: clave });
  return codigo(error);
}

/** 'confirmar' si la cuenta queda esperando el enlace del correo. */
export async function registrarse(correo: string, clave: string): Promise<Resultado | 'confirmar'> {
  if (!supabase) return 'sin-servidor';
  localStorage.setItem(VOLVER, location.hash || '#/convenio');
  const { data, error } = await supabase.auth.signUp({ email: correo.trim(), password: clave, options: { emailRedirectTo: vuelta() } });
  if (error) return codigo(error);
  return data.session ? null : 'confirmar';
}

export async function salir() {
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
