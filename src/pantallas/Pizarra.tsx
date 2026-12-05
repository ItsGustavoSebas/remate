import { useState } from 'react';
import { Handshake } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import type { Lote } from '@/tipos';
import { COMPRADORES, guardarLote, useLotes } from '@/datos/almacen';
import { estadoEfectivo, useAhora } from '@/datos/tiempo';
import { precioDe, TarjetaLote } from '@/componentes/TarjetaLote';
import { Hoja } from '@/componentes/Hoja';

export function Pizarra() {
  const { t } = useIdioma();
  const lotes = useLotes();
  const ahora = useAhora();
  const [como, setComo] = useState<string>(() => new URLSearchParams(location.hash.split('?')[1]).get('como') || 'publico');
  const [reservando, setReservando] = useState<Lote | null>(null);
  const [negocio, setNegocio] = useState(() => localStorage.getItem('remate:negocio') || '');

  const convenio = COMPRADORES.find((c) => c.id === como);
  const visibles = convenio
    ? lotes.filter((l) => l.compradorConvenio === convenio.id && estadoEfectivo(l, ahora) === 'ofrecido')
    : lotes.filter((l) => estadoEfectivo(l, ahora) === 'pizarra');
  const reservados = lotes.filter((l) => ['reservado', 'entregado'].includes(estadoEfectivo(l, ahora))).slice(0, 6);

  const reservar = async (l: Lote, quien: string) => {
    await guardarLote({ ...l, estado: 'reservado', reservadoPor: quien, reservadoEn: Date.now(), precioFinal: precioDe(l, Date.now()) });
    setReservando(null);
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-3xl font-extrabold">{t.tituloPizarra}</h1>
        <p className="mt-1 text-tinta/70">{t.frasePizarra}</p>
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-tinta/70">{t.verComo}</span>
        <select
          value={como}
          onChange={(e) => setComo(e.target.value)}
          className="mt-1 h-12 w-full rounded-2xl border-2 border-regla bg-hoja px-3 font-semibold"
        >
          <option value="publico">{t.publico}</option>
          {COMPRADORES.map((c) => (
            <option key={c.id} value={c.id}>
              {t.convenio}: {c.nombre} · {t.destinos[c.destino]} ({t.ejemplo})
            </option>
          ))}
        </select>
      </label>

      {visibles.length === 0 ? (
        <p className="tarjeta p-6 text-center text-tinta/70">{t.sinPizarra}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {visibles.map((l) => (
            <TarjetaLote key={l.id} lote={l} ahora={ahora}>
              {convenio ? (
                <button className="boton w-full" onClick={() => void reservar(l, `${convenio.nombre} (${t.convenio})`)}>
                  <Handshake className="size-5" aria-hidden />
                  {t.aceptar}
                </button>
              ) : (
                <button className="boton w-full" onClick={() => setReservando(l)}>
                  {t.reservar}
                </button>
              )}
            </TarjetaLote>
          ))}
        </div>
      )}

      {!convenio && reservados.length > 0 && (
        <section>
          <h2 className="mb-2 text-lg font-extrabold">{t.reservado}</h2>
          <ul className="grid grid-cols-3 gap-2">
            {reservados.map((l) => (
              <li key={l.id} className="overflow-hidden rounded-2xl border border-regla bg-hoja opacity-80">
                <img src={l.foto} alt="" className="aspect-square w-full object-cover" width={160} height={160} loading="lazy" decoding="async" />
                <p className="truncate px-2 py-1 text-xs font-semibold capitalize">{t.producto(l.producto)}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {reservando && (
        <Hoja titulo={t.reservar} alCerrar={() => setReservando(null)}>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!negocio.trim()) return;
              localStorage.setItem('remate:negocio', negocio.trim());
              void reservar(reservando, negocio.trim());
            }}
          >
            <label className="block">
              <span className="font-semibold">{t.nombreNegocio}</span>
              <input
                value={negocio}
                autoFocus
                onChange={(e) => setNegocio(e.target.value.slice(0, 40))}
                className="mt-1 h-14 w-full rounded-2xl border-2 border-regla px-4 text-lg outline-none focus:border-accion"
              />
              <span className="mt-1 block text-sm text-tinta/65">{t.nombreNegocioFrase}</span>
            </label>
            <button className={cn('boton w-full text-lg')} disabled={!negocio.trim()}>
              {t.reservar}
            </button>
          </form>
        </Hoja>
      )}
    </div>
  );
}
