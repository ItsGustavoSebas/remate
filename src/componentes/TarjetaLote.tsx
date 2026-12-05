import type { ReactNode } from 'react';
import { useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { EstadoLote, Lote } from '@/tipos';
import { precioActual, proximaBaja } from '@/reglas';
import { cuenta, enPizarraDesde, estadoEfectivo, tiempos } from '@/datos/tiempo';

export function precioDe(l: Lote, ahora: number): number {
  if (l.precioFinal !== undefined) return l.precioFinal;
  const e = estadoEfectivo(l, ahora);
  if (e === 'pizarra') return precioActual(l.precioInicial, enPizarraDesde(l), ahora, tiempos().msPorTramo);
  return l.precioInicial;
}

const COLOR_ESTADO: Record<EstadoLote, string> = {
  ofrecido: 'bg-accion-suave text-accion',
  pizarra: 'bg-tinta text-white',
  reservado: 'bg-ok-suave text-ok',
  entregado: 'bg-ok text-white',
  compost: 'bg-tinta/10 text-tinta',
};

export function EtiquetaEstado({ estado }: { estado: EstadoLote }) {
  const { t } = useIdioma();
  const texto = { ofrecido: t.ofrecido, pizarra: t.enPizarra, reservado: t.reservado, entregado: t.entregado, compost: t.aCompost }[estado];
  return <span className={cn('inline-flex min-h-7 items-center rounded-full px-3 text-xs font-bold', COLOR_ESTADO[estado])}>{texto}</span>;
}

export function TarjetaLote({ lote, ahora, grande, children }: { lote: Lote; ahora: number; grande?: boolean; children?: ReactNode }) {
  const { t } = useIdioma();
  const estado = estadoEfectivo(lote, ahora);
  const precio = precioDe(lote, ahora);
  const baja = estado === 'pizarra' ? proximaBaja(enPizarraDesde(lote), ahora, tiempos().msPorTramo, lote.precioInicial) : null;
  const bajo = precio < lote.precioInicial && estado === 'pizarra';
  return (
    <article className={cn('tarjeta overflow-hidden', estado === 'reservado' && 'ring-4 ring-ok/40')}>
      <div className="relative">
        <img src={lote.foto} alt={`${t.producto(lote.producto)}, ${t.destinos[lote.destino]}`} className="aspect-[4/3] w-full object-cover" width={480} height={360} loading="lazy" decoding="async" />
        <div className="absolute left-3 top-3">
          <EtiquetaEstado estado={estado} />
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-hoja/95 px-3 py-1 text-xs font-bold">
          {t.puesto} {lote.puesto}
        </span>
      </div>
      <div className={cn('space-y-2 p-4', grande && 'p-5')}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className={cn('font-extrabold capitalize', grande ? 'text-2xl' : 'text-lg')}>{t.producto(lote.producto)}</h3>
            <p className="text-sm text-tinta/70">
              {t.destinos[lote.destino]} · {kg(lote.kilos)} · {t.cajas(lote.cajas)}
            </p>
          </div>
          <div className="shrink-0 text-right">
            <p className={cn('whitespace-nowrap font-titular font-extrabold tabular-nums', grande ? 'text-4xl' : 'text-2xl', bajo && 'text-accion')}>{bs(precio)}</p>
            {bajo && <p className="text-xs text-tinta/60 line-through">{bs(lote.precioInicial)}</p>}
          </div>
        </div>
        {estado === 'pizarra' && (
          <p className="flex justify-between text-xs font-semibold tabular-nums text-tinta/70">
            <span>
              {t.cierreEn} {cuenta(lote.cierre - ahora)}
            </span>
            <span>{baja ? `${t.bajaEn} ${cuenta(baja - ahora)}` : t.precioMinimo}</span>
          </p>
        )}
        {children}
      </div>
    </article>
  );
}
