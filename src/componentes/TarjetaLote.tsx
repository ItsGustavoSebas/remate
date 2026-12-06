import type { ReactNode } from 'react';
import { useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { EstadoLote, Lote } from '@/tipos';
import { convenio, pagoLote } from '@/destino/convenios';
import { situacion, type Situacion } from '@/destino/ordenador';
import { cuenta, ventana } from '@/datos/tiempo';

const COLOR_ESTADO: Record<EstadoLote, string> = {
  ofrecido: 'bg-accion-suave text-accion',
  aceptado: 'bg-ok-suave text-ok',
  entregado: 'bg-ok text-white',
  'sin-destino': 'bg-alerta-suave text-alerta',
  descartado: 'bg-tinta/10 text-tinta',
};

export function EtiquetaEstado({ estado }: { estado: EstadoLote }) {
  const { t } = useIdioma();
  return <span className={cn('inline-flex min-h-7 items-center rounded-full px-3 text-xs font-bold', COLOR_ESTADO[estado])}>{t.estados[estado]}</span>;
}

export function useSituacion(l: Lote, ahora: number): Situacion {
  return situacion(l, ahora, ventana());
}

/** Bs que le deja el lote a la casera: lo que paga el convenio que aceptó más el bono de la alcaldía. */
export function pagoDe(l: Lote, s: Situacion): number {
  if (l.pago !== undefined) return l.pago;
  const c = convenio(s.convenio);
  return (s.estado === 'aceptado' || s.estado === 'entregado') && c ? pagoLote(c, l.producto, l.kilos).total : 0;
}

export function TarjetaLote({ lote, ahora, grande, children }: { lote: Lote; ahora: number; grande?: boolean; children?: ReactNode }) {
  const { t } = useIdioma();
  const s = useSituacion(lote, ahora);
  const c = convenio(s.convenio);
  const pago = pagoDe(lote, s);
  const rechazos = s.pasos.filter((p) => !p.acepta).length;
  return (
    <article className={cn('tarjeta overflow-hidden', s.estado === 'aceptado' && 'ring-4 ring-ok/30')}>
      <div className="relative">
        <img src={lote.foto} alt={t.producto(lote.producto)} className="aspect-[4/3] w-full object-cover" width={360} height={270} loading="lazy" decoding="async" />
        <div className="absolute left-3 top-3">
          <EtiquetaEstado estado={s.estado} />
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-hoja/95 px-3 py-1 text-xs font-bold">
          {t.puesto} {lote.puesto}
        </span>
      </div>
      <div className={cn('space-y-2 p-4', grande && 'p-5')}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={cn('truncate font-extrabold capitalize', grande ? 'text-2xl' : 'text-lg')}>{t.producto(lote.producto)}</h3>
            <p className="text-sm text-tinta/70">
              {kg(lote.kilos)} · {t.cajas(lote.cajas)}
            </p>
          </div>
          {pago > 0 && (
            <p className={cn('shrink-0 whitespace-nowrap font-titular font-extrabold tabular-nums', grande ? 'text-2xl' : 'text-xl')}>{bs(pago)}</p>
          )}
        </div>
        {c && (
          <p className="text-sm">
            <span className="font-semibold">
              {s.estado === 'ofrecido' ? t.esperando : '→'} {c.nombre}
            </span>{' '}
            <span className="text-tinta/65">· {t.destinos[c.destino]}</span>
          </p>
        )}
        {s.estado === 'ofrecido' && s.hasta && (
          <p className="text-xs font-semibold tabular-nums text-tinta/70">
            {t.respondeEn} {cuenta(s.hasta - ahora)}
          </p>
        )}
        {(s.estado === 'aceptado' || s.estado === 'entregado') && c && (
          <p className="text-xs font-semibold text-tinta/70">
            {t.recogeEn}: {c.recojo}
          </p>
        )}
        {rechazos > 0 && <p className="text-xs text-tinta/60">{t.rechazos(rechazos)}</p>}
        {children}
      </div>
    </article>
  );
}
