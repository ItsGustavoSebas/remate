import { useEffect, useState } from 'react';

/*
 * El número de puesto de la casera. Se pide una sola vez y se guarda en el teléfono; lo leen la
 * cámara, «Mis lotes» y la cabecera, y se cambia desde los ajustes. Un cambio avisa a todos.
 */

const CLAVE = 'remate:puesto';
const oyentes = new Set<() => void>();

export const leerPuesto = () => localStorage.getItem(CLAVE) || '';

export function guardarPuesto(valor: string) {
  const v = valor.trim();
  if (v) localStorage.setItem(CLAVE, v);
  else localStorage.removeItem(CLAVE);
  oyentes.forEach((o) => o());
}

/** Solo números, letras y guion, hasta 6: lo que se escribe en un puesto. */
export const limpiarPuesto = (v: string) => v.replace(/[^0-9A-Za-z-]/g, '').slice(0, 6);

export function usePuesto(): [string, (v: string) => void] {
  const [puesto, setPuesto] = useState(leerPuesto);
  useEffect(() => {
    const o = () => setPuesto(leerPuesto());
    oyentes.add(o);
    return () => {
      oyentes.delete(o);
    };
  }, []);
  return [puesto, guardarPuesto];
}
