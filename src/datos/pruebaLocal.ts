/**
 * Las respuestas de la cuenta de prueba local (plan B, cuando Supabase no deja entrar sin cuenta): lo que acepta o
 * rechaza queda solo en este teléfono. Se suman a los lotes que ve el convenio, así la pantalla se comporta igual
 * (la oferta pasa a «Para recoger» o al siguiente), pero no se escribe nada en la base compartida: a la casera no
 * le llega y la cascada de verdad no cambia. La pantalla lo dice.
 */
import { useEffect, useMemo, useState } from 'react';
import type { Lote, Respuesta } from '@/tipos';

const CLAVE = 'remate:prueba-respuestas';

function leer(): Record<string, Respuesta[]> {
  try {
    return JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
  } catch {
    return {};
  }
}

let respuestas = leer();
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export function responderPrueba(loteId: string, r: Respuesta) {
  respuestas = { ...respuestas, [loteId]: [...(respuestas[loteId] ?? []).filter((x) => x.convenio !== r.convenio), r] };
  localStorage.setItem(CLAVE, JSON.stringify(respuestas));
  avisar();
}

export function limpiarRespuestasPrueba() {
  respuestas = {};
  localStorage.removeItem(CLAVE);
  avisar();
}

/** Los lotes con las respuestas de prueba encima (si la cuenta de prueba local está activa). */
export function useLotesConPrueba(lotes: Lote[], activa: boolean): Lote[] {
  const [, refrescar] = useState(0);
  useEffect(() => {
    const o = () => refrescar((n) => n + 1);
    oyentes.add(o);
    return () => {
      oyentes.delete(o);
    };
  }, []);
  const actuales = respuestas;
  return useMemo(() => {
    if (!activa) return lotes;
    return lotes.map((l) => {
      const mias = actuales[l.id];
      if (!mias) return l;
      return { ...l, respuestas: [...l.respuestas.filter((r) => !mias.some((m) => m.convenio === r.convenio)), ...mias] };
    });
  }, [lotes, activa, actuales]);
}
