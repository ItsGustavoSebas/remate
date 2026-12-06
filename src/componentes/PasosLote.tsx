import { Check } from 'lucide-react';
import { useIdioma } from '@/i18n';
import type { EstadoLote } from '@/tipos';
import { cn } from '@/lib/utils';

/*
 * En qué va un lote: Avisado → Aceptado → Recogido, sobre una línea. Es la línea del recorrido de la
 * portada, en versión de trabajo: lo hecho va en nogal con su visto, lo que falta queda hueco. Cada paso
 * dice su nombre (ningún estado depende solo del color).
 */

const PASOS = ['ofrecido', 'aceptado', 'entregado'] as const;

export function PasosLote({ estado, className }: { estado: EstadoLote; className?: string }) {
  const { t } = useIdioma();
  const hecho = PASOS.indexOf(estado as (typeof PASOS)[number]);
  if (hecho < 0) return null; // sin destino o al relleno: no hay recorrido que mostrar
  const nombres = [t.pasoAvisado, t.pasoAceptado, t.pasoRecogido];

  return (
    <ol className={cn('grid grid-cols-3', className)} aria-label={t.enQueVa}>
      {PASOS.map((p, i) => {
        const listo = i <= hecho;
        return (
          <li key={p} className="relative flex flex-col items-center gap-1.5 text-center" aria-current={i === hecho ? 'step' : undefined}>
            {/* El tramo hasta el paso anterior: lleno si este paso ya se cumplió. */}
            {i > 0 && (
              <span
                className={cn('absolute top-[17px] right-[calc(50%+18px)] left-[calc(-50%+18px)] h-[3px] rounded-full', listo ? 'bg-tinta' : 'bg-tinta/15')}
                aria-hidden="true"
              />
            )}
            <span
              className={cn(
                'relative grid size-9 place-items-center rounded-full border-[3px]',
                listo ? 'border-tinta bg-tinta text-crema' : 'border-tinta/25 bg-hoja',
              )}
              aria-hidden="true"
            >
              {listo && <Check className="size-5" strokeWidth={3} />}
            </span>
            <span className={cn('text-[17px]', i === hecho ? 'font-semibold text-tinta' : listo ? 'text-tinta/80' : 'text-tinta/70')}>
              {nombres[i]}
              <span className="sr-only">{listo ? ` (${t.hecho})` : ` (${t.falta})`}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
