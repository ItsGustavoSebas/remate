import { cn } from '@/lib/utils';

/**
 * El símbolo: un garabato hecho de un solo trazo, de la plantilla Margen. Es el logo en la portada, en
 * la pestaña del navegador (`public/marca/favicon.svg`) y en la cabecera de la app. Toma `currentColor`.
 */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-7 shrink-0', className)} aria-hidden="true">
      <path
        d="M8 26c4-10 9-15 13-13s-3 10 2 11 7-9 9-12"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31" cy="30" r="3" fill="currentColor" />
    </svg>
  );
}
