import { useEffect, useState } from 'react';

/**
 * Cuánto espera cada convenio antes de que el lote pase al siguiente de la ruta.
 * En la demo va acelerado para que el jurado vea la cascada en un minuto.
 * Valor real [SUPUESTO]: 15 minutos.
 */
export function modoDemo(): boolean {
  return localStorage.getItem('remate:demo') !== 'no';
}
export function cambiarModoDemo(si: boolean) {
  localStorage.setItem('remate:demo', si ? 'si' : 'no');
}

export function ventana(): number {
  return modoDemo() ? 25_000 : 15 * 60_000;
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

export function hora(ms: number): string {
  return new Date(ms).toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' });
}
