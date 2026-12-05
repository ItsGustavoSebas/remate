import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, RotateCcw, Timer } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { bs } from '@/lib/utils';
import { borrarTodo, conServidor, useLotes } from '@/datos/almacen';
import { cambiarModoDemo, estadoEfectivo, modoDemo, useAhora } from '@/datos/tiempo';
import { TarjetaLote } from '@/componentes/TarjetaLote';
import type { Destino } from '@/tipos';
import { DESTINOS } from '@/tipos';

/** La pantalla grande del escenario: la pizarra en vivo, el QR para reservar y lo rescatado. */
export function Escenario() {
  const { t, cambiar } = useIdioma();
  const lotes = useLotes();
  const ahora = useAhora();
  const [qr, setQr] = useState('');
  const [demo, setDemo] = useState(modoDemo());
  const url = `${location.origin}${location.pathname}#/pizarra`;

  useEffect(() => {
    void QRCode.toDataURL(url, { margin: 1, width: 480, color: { dark: '#1f1a14', light: '#ffffff' } }).then(setQr);
  }, [url]);

  const hoy = lotes.filter((l) => ahora - l.creado < 24 * 3600_000);
  const vivos = hoy.filter((l) => ['ofrecido', 'pizarra', 'reservado'].includes(estadoEfectivo(l, ahora))).slice(0, 6);
  const rescatados = hoy.filter((l) => ['reservado', 'entregado'].includes(estadoEfectivo(l, ahora)));
  const kilos = rescatados.reduce((a, l) => a + l.kilos, 0);
  const plata = rescatados.reduce((a, l) => a + (l.precioFinal ?? 0), 0);
  const porDestino = DESTINOS.map((d) => ({ d, kg: rescatados.filter((l) => l.destino === d).reduce((a, l) => a + l.kilos, 0) }));
  const maxKg = Math.max(1, ...porDestino.map((x) => x.kg));

  return (
    <div className="min-h-dvh bg-papel p-6 lg:p-10">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <a href="#/pizarra" className="grid size-12 place-items-center rounded-full bg-hoja" aria-label="Volver">
            <ArrowLeft className="size-5" />
          </a>
          <img src="/icono.svg" width={48} height={48} alt="" className="size-12" />
          <div>
            <h1 className="text-3xl font-extrabold lg:text-4xl">{t.tituloPizarra}</h1>
            <p className="text-tinta/70">{t.lema}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <button onClick={cambiar} className="boton-claro">
            {t.idioma}
          </button>
          <button
            onClick={() => {
              cambiarModoDemo(!demo);
              setDemo(!demo);
            }}
            className="boton-claro"
            aria-pressed={demo}
            title="Tiempos acelerados para la demo"
          >
            <Timer className="size-5" aria-hidden />
            {demo ? 'Demo' : 'Real'}
          </button>
          <button
            onClick={() => {
              if (confirm('¿Borrar todos los lotes de este equipo?')) borrarTodo();
            }}
            className="boton-claro"
            aria-label="Reiniciar la demo"
          >
            <RotateCcw className="size-5" />
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <section>
          {vivos.length === 0 ? (
            <p className="tarjeta grid min-h-80 place-items-center p-10 text-center text-xl text-tinta/70">{t.sinPizarra}</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {vivos.map((l) => (
                <TarjetaLote key={l.id} lote={l} ahora={ahora} grande>
                  {l.reservadoPor && estadoEfectivo(l, ahora) === 'reservado' && (
                    <p className="text-sm font-semibold text-ok">
                      {t.reservado}: {l.reservadoPor}
                    </p>
                  )}
                </TarjetaLote>
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <div className="tarjeta p-5 text-center">
            {qr && <img src={qr} alt={url} width={480} height={480} className="mx-auto w-full max-w-72" />}
            <p className="mt-3 text-lg font-extrabold">{t.escaneaReserva}</p>
            {!conServidor && <p className="mt-1 text-xs text-alerta">Sin servidor: la reserva solo se ve en este equipo.</p>}
          </div>
          <div className="tarjeta grid grid-cols-2 divide-x divide-regla">
            <div className="p-5">
              <p className="font-titular text-5xl font-extrabold tabular-nums">{Math.round(kilos)}</p>
              <p className="text-sm font-semibold text-tinta/70">{t.rescatados}</p>
            </div>
            <div className="p-5">
              <p className="font-titular text-5xl font-extrabold tabular-nums">{bs(plata).replace('Bs ', '')}</p>
              <p className="text-sm font-semibold text-tinta/70">Bs {t.paraCaseras}</p>
            </div>
          </div>
          <div className="tarjeta p-5">
            <ul className="space-y-3">
              {porDestino
                .slice()
                .sort((a, b) => b.kg - a.kg)
                .map(({ d, kg }: { d: Destino; kg: number }) => (
                  <li key={d}>
                    <div className="flex justify-between text-sm font-semibold">
                      <span>{t.destinos[d]}</span>
                      <span className="tabular-nums">{Math.round(kg)} kg</span>
                    </div>
                    <div className="mt-1 h-3 rounded-full bg-tinta/10">
                      <div className="h-3 rounded-full bg-tinta" style={{ width: `${(kg / maxKg) * 100}%` }} />
                    </div>
                  </li>
                ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
