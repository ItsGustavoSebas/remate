import type { ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import type { Defecto, Etapa } from '@/tipos';
import { DEFECTOS, ETAPAS } from '@/tipos';
import { COLOR_ETAPA } from './FotoMarcada';

/*
 * Las piezas de la ficha, compartidas por la casera y el convenio (las dos en el mundo de la portada): los
 * paneles tintados con el tono de cada lado, el bloque con su título, el estado de la caja, el aviso y las
 * opciones de una hoja.
 */

/** Una opción de una hoja (etapa, producto, motivo): clara, con borde fino; la elegida, en paja con borde en tinta. */
export const OPCION =
  'flex min-h-14 w-full items-center gap-3 rounded-2xl bg-hoja px-4 text-left text-[17px] font-semibold ring-1 ring-tinta/15 transition-[box-shadow,background-color] hover:ring-tinta/40';
export const OPCION_ELEGIDA = 'bg-[color-mix(in_oklab,var(--casera)_55%,var(--hoja))] ring-2 ring-tinta hover:ring-tinta';

export function Aviso({ texto }: { texto: string }) {
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-2xl bg-alerta-suave px-4 py-3 text-[17px] font-semibold text-alerta ring-1 ring-alerta/15">
      <AlertTriangle className="mt-1 size-5 shrink-0" aria-hidden />
      {texto}
    </p>
  );
}

/**
 * Los paneles de la ficha, como los bloques de «Las dos historias» de la portada: tintados con el tono de cada
 * lado, un borde fino y la sombra flotante de la cápsula: hojas sobre el kraft, no tarjetas blancas. Lo que vimos en la caja, en el de la casera
 * (paja); a quién le sirve, en el de quien recibe (madera tostada).
 */
export const PANEL_CASERA = 'rounded-[28px] bg-[color-mix(in_oklab,var(--casera)_50%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7';
export const PANEL_RECIBE = 'rounded-[28px] bg-[color-mix(in_oklab,var(--recibe)_42%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7';

/** Un bloque de la ficha: el título con un dato al costado y una raya fina, precisa, debajo. */
export function Bloque({
  id,
  titulo,
  meta,
  tono = 'casera',
  children,
}: {
  id: string;
  titulo: string;
  meta?: ReactNode;
  /** El tono del lado: lo que se vio en la caja, en paja (`casera`); lo de quien recibe, en madera tostada. */
  tono?: 'casera' | 'recibe';
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={tono === 'casera' ? PANEL_CASERA : PANEL_RECIBE}>
      <div className="mb-2 flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <h2 id={id} className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em]">
          {titulo}
        </h2>
        {meta && <span className="shrink-0 text-[15px] text-tinta/70 tabular-nums">{meta}</span>}
      </div>
      {children}
    </section>
  );
}

/**
 * El estado de la caja como una tabla de distribución: cada etapa con su barra, cuántas frutas y qué parte
 * del total; debajo, los defectos. Las que están en cero también (más claras): «0 pasadas» es un dato. Los
 * colores de las etapas solo viven acá, en el análisis.
 */
export function EstadoCaja({ etapas, defectos, id = 'titulo-estado' }: { etapas: Record<Etapa, number>; defectos: Record<Defecto, number>; id?: string }) {
  const { t } = useIdioma();
  const total = etapas.verde + etapas.punto + etapas.madura + etapas.pasada;
  const conDefecto = DEFECTOS.filter((d) => defectos[d] > 0);
  const fila = 'grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem_3.25rem] items-center gap-x-3 sm:grid-cols-[9rem_minmax(0,1fr)_3rem_3.5rem]';
  return (
    <Bloque id={id} titulo={t.estadoCaja} meta={t.frutas(total)}>
      <div role="table" aria-label={t.estadoCaja} className="text-[17px] tabular-nums">
        <div role="row" className={cn(fila, 'py-2 text-[15px] text-tinta/70')}>
          <span role="columnheader">{t.etapaCol}</span>
          <span role="columnheader" aria-hidden />
          <span role="columnheader" className="text-right">
            {t.frutasCol}
          </span>
          <span role="columnheader" className="text-right">
            %
          </span>
        </div>
        {ETAPAS.map((e) => {
          const parte = total ? Math.round((etapas[e] / total) * 100) : 0;
          return (
            <div key={e} role="row" className={cn(fila, 'border-t border-tinta/10 py-2.5', !etapas[e] && 'text-tinta/70')}>
              <span role="cell" className="flex items-center gap-2">
                <span className={cn('size-4 shrink-0 rounded-full border-[3px]', !etapas[e] && 'opacity-50')} style={{ borderColor: COLOR_ETAPA[e] }} aria-hidden />
                {t.etapa[e]}
              </span>
              <span role="cell" className="h-2 overflow-hidden rounded-full bg-tinta/[0.07]" aria-hidden>
                <span className="block h-full rounded-full" style={{ width: `${parte}%`, background: COLOR_ETAPA[e] }} />
              </span>
              <span role="cell" className={cn('text-right', etapas[e] && 'font-semibold')}>
                {etapas[e]}
              </span>
              <span role="cell" className="text-right">
                {parte} %
              </span>
            </div>
          );
        })}
        <div className="flex items-baseline gap-x-5 border-t border-tinta/25 pt-3">
          <span className="w-[7.5rem] shrink-0 font-semibold sm:w-[9rem]">{t.defectos}</span>
          {conDefecto.length ? (
            <span className="flex flex-wrap gap-x-4 gap-y-1 font-semibold text-alerta">
              {conDefecto.map((d) => (
                <span key={d}>
                  {t.defecto[d]} · {defectos[d]}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-tinta/80">{t.ningunDefecto}</span>
          )}
        </div>
      </div>
    </Bloque>
  );
}

