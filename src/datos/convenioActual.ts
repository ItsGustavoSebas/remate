/**
 * A qué convenio representa quien recibe, en este teléfono. Lo comparten la cabecera del convenio (el selector) y
 * sus pantallas. Con servidor, solo los convenios de su cuenta (`miembros`); sin servidor (demo local), todos.
 * `?id=` en la dirección lo elige (los enlaces y el QR del escenario).
 */
import { useEffect, useState } from 'react';
import { CONVENIOS, convenio, type Convenio } from '@/destino/convenios';
import { conServidor } from './almacen';
import { useSesion } from './sesion';

const CLAVE = 'remate:convenio';

function delHash(): string | null {
  const q = new URLSearchParams(location.hash.split('?')[1]).get('id');
  return q && convenio(q) ? q : null;
}

let elegido = delHash() ?? localStorage.getItem(CLAVE) ?? 'banco';
// Un enlace con `?id=` también es una elección: queda guardada.
if (delHash()) localStorage.setItem(CLAVE, elegido);
/** Quiere representar otro convenio: se muestra la lista para unirse. */
let uniendo = false;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export function elegirConvenio(id: string) {
  elegido = id;
  localStorage.setItem(CLAVE, id);
  avisar();
}

export function setUniendo(si: boolean) {
  uniendo = si;
  avisar();
}

export function useConvenioActual(): { disponibles: Convenio[]; actual: Convenio | null; uniendo: boolean } {
  const { misConvenios } = useSesion();
  const [, refrescar] = useState(0);
  useEffect(() => {
    const o = () => refrescar((n) => n + 1);
    oyentes.add(o);
    const alCambiar = () => {
      const q = delHash();
      if (q && q !== elegido) elegirConvenio(q);
    };
    addEventListener('hashchange', alCambiar);
    return () => {
      oyentes.delete(o);
      removeEventListener('hashchange', alCambiar);
    };
  }, []);
  const disponibles = conServidor ? CONVENIOS.filter((c) => misConvenios.includes(c.id)) : CONVENIOS;
  const actual = disponibles.find((c) => c.id === elegido) ?? disponibles[0] ?? null;
  return { disponibles, actual, uniendo };
}
