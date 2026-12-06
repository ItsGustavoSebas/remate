import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...clases: ClassValue[]) {
  return twMerge(clsx(clases));
}

// Montos chicos con un decimal: el bono de un lote puede ser Bs 0,8.
export const bs = (n: number) => `Bs ${n.toLocaleString('es-BO', { maximumFractionDigits: n < 10 ? 1 : 0 })}`;
export const kg = (n: number) => `${n.toLocaleString('es-BO', { maximumFractionDigits: n < 10 ? 1 : 0 })} kg`;
