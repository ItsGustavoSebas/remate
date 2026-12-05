import { useEffect, useState } from 'react';
import type { EstadoLote, Lote } from '@/tipos';

/**
 * Tiempos del remate. En la demo van acelerados para que el jurado vea bajar el precio en un minuto.
 * Valores reales [SUPUESTO]: 15 min para que el convenio acepte, −10 % cada 20 min, cierre a las 18:00.
 */
export function modoDemo(): boolean {
  return localStorage.getItem('remate:demo') !== 'no';
}
export function cambiarModoDemo(si: boolean) {
  localStorage.setItem('remate:demo', si ? 'si' : 'no');
}

export function tiempos() {
  return modoDemo()
    ? { ventanaConvenio: 20_000, msPorTramo: 12_000, duracionRemate: 4 * 60_000 }
    : { ventanaConvenio: 15 * 60_000, msPorTramo: 20 * 60_000, duracionRemate: 0 };
}

export function horaCierre(creado: number): number {
  const t = tiempos();
  if (t.duracionRemate) return creado + t.ventanaConvenio + t.duracionRemate;
  const d = new Date(creado);
  d.setHours(18, 0, 0, 0);
  return d.getTime() > creado ? d.getTime() : creado + 2 * 3600_000;
}

/** Desde cuándo el lote está en la pizarra (y empieza a bajar el precio). */
export function enPizarraDesde(l: Lote): number {
  return l.compradorConvenio ? l.creado + tiempos().ventanaConvenio : l.creado;
}

export function estadoEfectivo(l: Lote, ahora: number): EstadoLote {
  let e = l.estado;
  if (e === 'ofrecido' && ahora >= enPizarraDesde(l)) e = 'pizarra';
  if (e === 'pizarra' && ahora >= l.cierre) e = 'compost';
  return e;
}

export function useAhora(cadaMs = 1000): number {
  const [ahora, setAhora] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setAhora(Date.now()), cadaMs);
    return () => clearInterval(id);
  }, [cadaMs]);
  return ahora;
}

export function cuenta(ms: number): string {
  if (ms <= 0) return '0:00';
  const s = Math.ceil(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
}
