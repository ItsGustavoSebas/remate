import { Ban, Clock } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { useIdioma } from '@/i18n';
import { bs, cn } from '@/lib/utils';
import type { Destino, Producto } from '@/tipos';
import type { Motivo } from '@/destino/seguridad';
import { puedeElegir, type Opcion } from '@/destino/ordenador';

/*
 * A quién le sirve el lote, como un cuaderno del puesto y no como tarjetas: el mismo lenguaje que «A dónde va»
 * de la portada (una raya a mano encima, el título con su ícono a mano y los datos en dos columnas).
 *
 * 1. El primero de la ruta: lo que le deja y de dónde sale, a qué hora recoge, por qué va primero y lo que
 *    le deja si lo bota (nada).
 * 2. La cascada: a quién pasa si no responde, cada uno en su renglón, con «Poner primero» donde se puede
 *    (personas primero: lo de un escalón más bajo no pasa al frente).
 * 3. A quién no se ofrece y por qué; lo de seguridad, en rojo.
 * 4. Por qué este orden y «No sirve ni para compost».
 *
 * Sin porcentajes: la probabilidad de aceptar ordena por dentro, pero a la casera no le sirve
 * (docs/analisis-pago-destinos.md §4.3).
 */

/** Los motivos que no son de seguridad (van en tinta, no en rojo). */
const NO_ES_SEGURIDAD: Motivo[] = ['producto', 'lleno'];

/** El ícono a mano de cada destino. */
const ICONO: Record<Destino, string> = { personas: 'users', animales: 'paw-print', compost: 'leaf', descarte: 'trash' };

export function Recomendacion({
  ops,
  ruta,
  alElegir,
  alNoSirve,
}: {
  ops: Opcion[];
  ruta: string[];
  alElegir: (id: string) => void;
  alNoSirve: () => void;
}) {
  const { t } = useIdioma();
  const porId = new Map(ops.map((o) => [o.convenio.id, o]));
  const [primero, ...resto] = ruta.map((id) => porId.get(id)!).filter(Boolean);
  const descartados = ops.filter((o) => o.descartado);
  const impedidos = ops.filter((o) => o.impedimento);
  const prod = (p: Producto) => t.producto(p);

  return (
    <section
      aria-labelledby="titulo-destino"
      // El tono de quien recibe (madera tostada), como en la portada; borde fino y la sombra flotante de la cápsula.
      className="rounded-[28px] bg-[color-mix(in_oklab,var(--recibe)_42%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7"
    >
      <div className="flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <h2 id="titulo-destino" className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em]">
          {t.destino}
        </h2>
        <span className="hidden shrink-0 text-[15px] text-tinta/70 sm:inline">{t.jerarquia}</span>
      </div>

      {primero ? (
        <div className="mt-6">
          <h3 className="flex items-center gap-2.5 text-[1.7rem] leading-tight font-semibold tracking-[-0.02em]">
            <DoodleIcon name={ICONO[primero.convenio.destino]} size={30} className="shrink-0" />
            {primero.convenio.nombre}
          </h3>
          <p className="mt-1 text-lg text-tinta/80">
            {t.destinos[primero.convenio.destino]} · ({t.ejemplo})
          </p>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-tinta/10 pt-4 text-[17px] leading-snug">
            <dt className="font-semibold">{t.teDejaDato}</dt>
            <dd>
              <span className="text-xl font-semibold text-ok tabular-nums">{bs(primero.pago.total)}</span>
              <span className="block text-tinta/80">{t.desglose(primero.pago.criador, primero.pago.bono)}</span>
            </dd>
            <dt className="font-semibold">{t.recogeDato}</dt>
            <dd className="flex items-center gap-2 text-tinta/80">
              <Clock className="size-5 shrink-0" aria-hidden />
              {primero.convenio.recojo}
            </dd>
            {primero.razones.length > 0 && (
              <>
                <dt className="font-semibold">{t.criterio}</dt>
                <dd className="text-tinta/80">{primero.razones.map((r) => t.razon(r.rasgo, r.signo, prod)).join(' · ')}</dd>
              </>
            )}
            <dt className="font-semibold">{t.siLoBotasDato}</dt>
            <dd className="text-tinta/80 tabular-nums">{bs(0)}</dd>
          </dl>
        </div>
      ) : (
        <p className="mt-4 text-lg text-tinta/80">{t.sinDestino}</p>
      )}

      {resto.length > 0 && (
        <div className="mt-12">
          <p className="text-[15px] text-tinta/70">{t.siNoRespondeCaption}</p>
          <div role="table" aria-label={t.otras} className="mt-2 text-[17px] tabular-nums">
            {/* La cabecera de la tabla, solo donde entran las columnas. */}
            <div role="row" className="hidden grid-cols-[2rem_minmax(0,1fr)_5rem_7rem] gap-x-4 border-b border-tinta/25 pb-2 text-[15px] text-tinta/70 sm:grid">
              <span role="columnheader">#</span>
              <span role="columnheader">{t.convenioCol}</span>
              <span role="columnheader">{t.teDejaCol}</span>
              <span role="columnheader">{t.recogeCol}</span>
            </div>
            {resto.map((o, i) => {
              const elegible = puedeElegir(ops, o.convenio.id);
              return (
                <div
                  key={o.convenio.id}
                  role="row"
                  className="grid grid-cols-[2rem_minmax(0,1fr)] items-start gap-x-4 border-b border-tinta/10 py-3 sm:grid-cols-[2rem_minmax(0,1fr)_5rem_7rem]"
                >
                  <span role="cell" className="text-tinta/70">
                    {i + 2}
                  </span>
                  <span role="cell" className="min-w-0">
                    <span className="block font-semibold">{o.convenio.nombre}</span>
                    <span className="block text-[15px] text-tinta/70">
                      {t.destinos[o.convenio.destino]}
                      {!elegible && ` · ${t.soloSiNo.toLowerCase()}`}
                      {o.noRecomendado && ` · ${t.noRecomendado}`}
                    </span>
                    {/* En el celular, lo que deja y la hora van debajo del nombre. */}
                    <span className="mt-0.5 flex flex-wrap gap-x-3 text-tinta/80 sm:hidden">
                      <span className="whitespace-nowrap">{t.teDeja(o.pago.total)}</span>
                      <span className="whitespace-nowrap">{t.recoge(o.convenio.recojo)}</span>
                    </span>
                    {elegible && (
                      <button
                        onClick={() => alElegir(o.convenio.id)}
                        className="mt-0.5 flex min-h-11 items-center text-[15px] font-semibold underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta"
                      >
                        {t.ponerPrimero}
                      </button>
                    )}
                  </span>
                  <span role="cell" className="hidden font-semibold sm:block">
                    {bs(o.pago.total)}
                  </span>
                  <span role="cell" className="hidden whitespace-nowrap text-tinta/80 sm:block">
                    {o.convenio.recojo}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(descartados.length > 0 || impedidos.length > 0) && (
        <div className="mt-12">
          <h3 className="border-b border-tinta/25 pb-2 text-lg font-semibold">{t.reglasSeguridad}</h3>
          <ul className="mt-3 space-y-2 text-[17px] leading-snug">
            {impedidos.map((o) => {
              const seguridad = !NO_ES_SEGURIDAD.includes(o.impedimento!);
              return (
                <li key={o.convenio.id} className={cn('flex items-start gap-2.5', seguridad ? 'text-alerta' : 'text-tinta/80')}>
                  <Ban className="mt-0.5 size-5 shrink-0" aria-hidden />
                  <span>
                    <span className="font-semibold">{o.convenio.nombre}</span>: {t.motivos[o.impedimento!]}
                  </span>
                </li>
              );
            })}
            {descartados.map((o) => (
              <li key={o.convenio.id} className="flex items-start gap-2.5 text-tinta/80">
                <Ban className="mt-0.5 size-5 shrink-0" aria-hidden />
                <span>
                  <span className="font-semibold text-tinta">{o.convenio.nombre}</span>: {t.descartado}
                  {o.razones[0] && ` (${t.razon(o.razones[0].rasgo, o.razones[0].signo, prod)})`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 flex items-start gap-2.5 text-[15px] text-tinta/80">
        <DoodleIcon name="shield-check" size={22} className="mt-0.5 shrink-0 text-tinta" />
        {t.reglasEscritas}
      </p>

      <div className="mt-4 flex flex-wrap items-start gap-x-6">
        <details className="group text-[17px]">
          <summary className="flex min-h-12 w-fit cursor-pointer list-none items-center font-semibold underline decoration-tinta/30 underline-offset-4 [&::-webkit-details-marker]:hidden">
            {t.porQue}
          </summary>
          <p className="max-w-[46ch] pb-2 text-tinta/80">{t.explicacion}</p>
        </details>
        <button
          onClick={alNoSirve}
          className="flex min-h-12 items-center gap-2 text-[17px] font-semibold text-tinta/80 underline decoration-tinta/30 underline-offset-4 hover:text-tinta"
        >
          <Ban className="size-5" aria-hidden />
          {t.noSirve}
        </button>
      </div>
    </section>
  );
}
