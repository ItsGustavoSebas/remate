import { Ban, ChevronRight, Clock, Sparkles } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import type { Producto } from '@/tipos';
import { puedeElegir, type Opcion } from '@/destino/ordenador';

/**
 * A quién le sirve el lote: el primero de la ruta en grande, con lo que le deja a la casera en bolivianos y la hora
 * del recojo; después la cascada; al final lo que las reglas de seguridad no dejan, con el motivo.
 * Sin porcentajes: la probabilidad de aceptar ordena por dentro, pero a la casera no le sirve
 * (docs/analisis-pago-destinos.md §4.3).
 */
export function Recomendacion({ ops, ruta, alElegir }: { ops: Opcion[]; ruta: string[]; alElegir: (id: string) => void }) {
  const { t } = useIdioma();
  const porId = new Map(ops.map((o) => [o.convenio.id, o]));
  const [primero, ...resto] = ruta.map((id) => porId.get(id)!).filter(Boolean);
  const descartados = ops.filter((o) => o.descartado);
  const impedidos = ops.filter((o) => o.impedimento);
  const prod = (p: Producto) => t.producto(p);
  const detalle = (o: Opcion) => [t.teDeja(o.pago.total), t.recoge(o.convenio.recojo)].join(' · ');

  return (
    <section className="tarjeta overflow-hidden" aria-label={t.destino}>
      <p className="px-4 pt-4 text-sm font-semibold text-tinta/70">{t.destino}</p>
      {primero && (
        <div className="m-3 rounded-2xl border-2 border-accion bg-accion-suave p-4">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-accion">
            <Sparkles className="size-4" aria-hidden />
            {t.recomendado} · {t.destinos[primero.convenio.destino]}
          </p>
          <p className="mt-1 font-titular text-2xl font-extrabold">{primero.convenio.nombre}</p>
          <p className="mt-2 font-titular text-xl font-extrabold text-ok">{t.teDeja(primero.pago.total)}</p>
          <p className="text-sm text-tinta/80">{t.desglose(primero.pago.criador, primero.pago.bono)}</p>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-tinta/80">
            <Clock className="size-4 shrink-0" aria-hidden />
            {t.recoge(primero.convenio.recojo)}
          </p>
          {primero.razones.length > 0 && <p className="mt-1 text-xs text-tinta/70">{primero.razones.map((r) => t.razon(r.rasgo, r.signo, prod)).join(' · ')}</p>}
          <p className="mt-2 text-xs text-tinta/60">
            {t.siLoBotas} · ({t.ejemplo})
          </p>
        </div>
      )}

      {resto.length > 0 && (
        <div className="px-4 pb-2">
          <p className="text-xs font-semibold text-tinta/65">{t.otras}</p>
          <ol className="mt-1 divide-y divide-regla">
            {resto.map((o) => {
              const texto = (
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">
                    {o.convenio.nombre} <span className="font-normal text-tinta/60">· {t.destinos[o.convenio.destino]}</span>
                  </span>
                  <span className="block text-xs text-tinta/65">{detalle(o)}</span>
                  {!puedeElegir(ops, o.convenio.id) && <span className="block text-xs text-tinta/55">{t.soloSiNo}</span>}
                </span>
              );
              // Lo de un escalón más bajo no se puede pasar al frente: personas primero.
              return (
                <li key={o.convenio.id}>
                  {puedeElegir(ops, o.convenio.id) ? (
                    <button onClick={() => alElegir(o.convenio.id)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left">
                      {texto}
                      <ChevronRight className="size-5 shrink-0 text-tinta/40" aria-hidden />
                    </button>
                  ) : (
                    <div className="flex min-h-14 items-center gap-3 py-2">{texto}</div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {(descartados.length > 0 || impedidos.length > 0) && (
        <ul className="space-y-1 border-t border-regla bg-papel/60 px-4 py-3 text-xs text-tinta/65">
          {descartados.map((o) => (
            <li key={o.convenio.id}>
              <span className="font-semibold">{o.convenio.nombre}</span>: {t.descartado}
              {o.razones[0] && ` (${t.razon(o.razones[0].rasgo, o.razones[0].signo, prod)})`}
            </li>
          ))}
          {impedidos.map((o) => (
            <li key={o.convenio.id} className={cn('flex items-start gap-1.5', o.impedimento === 'moho' && 'text-alerta')}>
              <Ban className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>
                <span className="font-semibold">{o.convenio.nombre}</span>: {t.motivos[o.impedimento!]}
              </span>
            </li>
          ))}
        </ul>
      )}

      <details className="border-t border-regla px-4 py-3 text-sm">
        <summary className="min-h-8 cursor-pointer font-semibold text-tinta/75">{t.porQue}</summary>
        <p className="mt-1 text-tinta/70">{t.explicacion}</p>
      </details>
    </section>
  );
}
