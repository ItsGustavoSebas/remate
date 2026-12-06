import { useEffect, useState } from 'react';

/**
 * Cuánto espera cada convenio antes de que el lote pase al siguiente de la ruta.
 * Por defecto, 6 horas (decisión del equipo del 6-dic-2026): así los lotes se juntan durante el día y se pueden
 * mostrar en la defensa. Para el mercado es [SUPUESTO] hasta hablar con los convenios.
 * El modo acelerado (25 s por convenio, para ver la cascada entera en un minuto) solo va si se prende a propósito
 * (el botón «Demo» del escenario). Ojo: cada teléfono calcula la cascada con su propio modo.
 */
export function modoDemo(): boolean {
  return localStorage.getItem('remate:demo') === 'si';
}
export function cambiarModoDemo(si: boolean) {
  localStorage.setItem('remate:demo', si ? 'si' : 'no');
}

export function ventana(): number {
  return modoDemo() ? 25_000 : 6 * 3600_000;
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
