import { useEffect, useState } from 'react';

/*
 * El modo tarea: mientras la casera revisa una caja (analizando y resultado), la barra de abajo de la
 * app se esconde y su lugar lo toma la barra de acción de esa pantalla. Así no se apilan tres capas
 * (la barra, el botón de confirmar y el micrófono) sobre lo que se lee.
 */

let enTarea = false;
const oyentes = new Set<() => void>();

/** La pantalla que tiene su propia barra de acción la prende mientras se ve. */
export function useModoTarea(activa: boolean) {
  useEffect(() => {
    if (!activa) return;
    enTarea = true;
    oyentes.forEach((o) => o());
    return () => {
      enTarea = false;
      oyentes.forEach((o) => o());
    };
  }, [activa]);
}

export function useEnTarea() {
  const [, refrescar] = useState(0);
  useEffect(() => {
    const o = () => refrescar((n) => n + 1);
    oyentes.add(o);
    return () => {
      oyentes.delete(o);
    };
  }, []);
  return enTarea;
}
