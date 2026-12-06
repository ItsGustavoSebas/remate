import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { ArrowLeft, Calculator, FlaskConical, RotateCcw, Timer } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { SelectorIdioma } from '@/componentes/SelectorIdioma';
import { bs } from '@/lib/utils';
import { borrarTodo, conServidor, hayDemo, useLotes, useOrdenador } from '@/datos/almacen';
import { cambiarModoDemo, modoDemo, useAhora, ventana } from '@/datos/tiempo';
import { CONVENIOS, convenio } from '@/destino/convenios';
import { situacion } from '@/destino/ordenador';
import { pagoDe, TarjetaLote } from '@/componentes/TarjetaLote';
import { MapaRecojo, type Punto } from '@/componentes/MapaRecojo';
import { DESTINOS } from '@/tipos';
import { usePantalla } from '@/asistente/Asistente';

/** La pantalla grande del escenario: los lotes en vivo, el QR para responder como convenio y lo rescatado. */
export function Escenario() {
  const { t } = useIdioma();
  const lotes = useLotes();
  const ahora = useAhora();
  const { modelo } = useOrdenador(lotes, ahora);
  const [qr, setQr] = useState('');
  const [demo, setDemo] = useState(modoDemo());
  const url = `${location.origin}${location.pathname}#/convenio`;

  useEffect(() => {
    void QRCode.toDataURL(url, { margin: 1, width: 480, color: { dark: '#2a1c12', light: '#ffffff' } }).then(setQr);
  }, [url]);

  const v = ventana();
  const hoy = lotes.filter((l) => ahora - l.creado < 24 * 3600_000).map((l) => ({ l, s: situacion(l, ahora, v) }));
  const vivos = hoy.filter(({ s }) => s.estado !== 'sin-destino').slice(0, 6);
  const rescatados = hoy.filter(({ s }) => s.estado === 'aceptado' || s.estado === 'entregado');
  const kilos = rescatados.reduce((a, { l }) => a + l.kilos, 0);
  const plata = rescatados.reduce((a, { l, s }) => a + pagoDe(l, s), 0);
  const porDestino = DESTINOS.map((d) => ({ d, kg: rescatados.filter(({ s }) => convenio(s.convenio)?.destino === d).reduce((a, { l }) => a + l.kilos, 0) }));
  const maxKg = Math.max(1, ...porDestino.map((x) => x.kg));
  const demoHoy = hayDemo(hoy.map(({ l }) => l));
  // El mapa solo se rehace cuando un lote cambia de estado, no con cada tic del reloj.
  const tipos = hoy
    .filter(({ s }) => s.estado !== 'sin-destino')
    .map(({ l, s }) => ({ lote: l, tipo: (s.estado === 'entregado' ? 'entregado' : s.estado === 'aceptado' ? 'recoger' : 'ofrecido') as Punto['tipo'] }));
  const clave = tipos.map((p) => `${p.lote.id}:${p.tipo}`).join(',');
  const puntos = useMemo(() => tipos, [clave]);

  usePantalla({
    nombre: 'escenario',
    sugerencias: () => t.asistente.sugerencias.escenario,
    estado: () => ({
      pantalla: 'Pantalla del escenario: lo de hoy en vivo',
      lotesHoy: hoy.length,
      enCamino: vivos.map(({ l, s }) => ({ puesto: l.puesto, producto: l.producto, kilos: Math.round(l.kilos), estado: s.estado, convenio: convenio(s.convenio)?.nombre })),
      rescatadosKg: Math.round(kilos),
      paraLasCaserasBs: Math.round(plata),
      porDestinoKg: Object.fromEntries(porDestino.map(({ d, kg }) => [d, Math.round(kg)])),
      tiempos: demo ? 'de demo (minutos en lugar de horas)' : 'reales',
      datosDeDemo: demoHoy,
    }),
    acciones: () => ({
      modo_demo: {
        descripcion: 'Usar tiempos cortos de demo o los tiempos reales. args: {"activo": true|false}',
        hacer: (x) => {
          const si = x.activo !== false;
          cambiarModoDemo(si);
          setDemo(si);
          return si ? t.modoDemo : t.modoReal;
        },
      },
    }),
  });

  return (
    <div className="min-h-dvh bg-papel p-6 lg:p-10">
      <header className="mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Vuelve a donde se estaba (si se abrió directo, al inicio de la app). */}
          <a href={sessionStorage.getItem('remate:antes-escenario') ?? '#/'} className="grid size-12 place-items-center rounded-full bg-hoja" aria-label="Volver">
            <ArrowLeft className="size-5" />
          </a>
          <img src="/icono.svg" width={48} height={48} alt="" className="size-12" />
          <div>
            <h1 className="text-3xl font-extrabold lg:text-4xl">{t.tituloEscenario}</h1>
            <p className="text-tinta/70">{t.lema}</p>
          </div>
          {demoHoy && (
            <span className="flex items-center gap-1.5 rounded-full bg-accion-suave px-3 py-1.5 text-sm font-semibold text-accion">
              <FlaskConical className="size-4" aria-hidden />
              {t.datosDemo}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-sm">
          <a href="#/economia" className="boton-claro">
            <Calculator className="size-5" aria-hidden />
            {t.cierranCuentas}
          </a>
          <SelectorIdioma className="boton-claro" />
          <button
            onClick={() => {
              cambiarModoDemo(!demo);
              setDemo(!demo);
            }}
            className="boton-claro"
            aria-pressed={demo}
            title={t.tiemposDemo}
          >
            <Timer className="size-5" aria-hidden />
            {demo ? t.modoDemo : t.modoReal}
          </button>
          <button
            onClick={() => {
              if (confirm(t.confirmarOcultar)) borrarTodo();
            }}
            className="boton-claro"
            aria-label={t.reiniciarDemo}
          >
            <RotateCcw className="size-5" />
          </button>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="space-y-5">
          {puntos.length > 0 && (
            <div className="tarjeta space-y-3 p-4">
              <h2 className="text-lg font-extrabold">{t.mapaEscenario}</h2>
              <MapaRecojo puntos={puntos} alto="h-[22rem] xl:h-[26rem]" />
            </div>
          )}
          {vivos.length === 0 ? (
            <p className="tarjeta grid min-h-80 place-items-center p-10 text-center text-xl text-tinta/70">{t.sinLotesHoy}</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {vivos.map(({ l }) => (
                <TarjetaLote key={l.id} lote={l} ahora={ahora} grande />
              ))}
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <div className="tarjeta p-5 text-center">
            {qr && <img src={qr} alt={url} width={480} height={480} className="mx-auto w-full max-w-64" />}
            <p className="mt-3 text-lg font-extrabold">{t.escaneaConvenio}</p>
            {!conServidor && <p className="mt-1 text-xs text-alerta">{t.sinServidor}</p>}
          </div>
          <div className="tarjeta grid grid-cols-2 divide-x divide-regla">
            <div className="p-5">
              <p className="font-titular text-5xl font-extrabold tabular-nums">{Math.round(kilos)}</p>
              <p className="text-sm font-semibold text-tinta/70">{t.desviados}</p>
            </div>
            <div className="p-5">
              <p className="font-titular text-5xl font-extrabold tabular-nums">{bs(plata).replace('Bs ', '')}</p>
              <p className="text-sm font-semibold text-tinta/70">Bs {t.paraCaseras}</p>
            </div>
          </div>
          <div className="tarjeta p-5">
            <ul className="space-y-3">
              {porDestino.map(({ d, kg }) => (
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
          <div className="tarjeta p-5">
            <h2 className="text-lg font-extrabold">{t.loAprendido}</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {CONVENIOS.filter((c) => !c.autoAcepta).map((c) => (
                <li key={c.id} className="flex justify-between gap-3">
                  <span className="truncate">{c.nombre}</span>
                  <span className="shrink-0 tabular-nums text-tinta/70">{t.aceptaDe(modelo.si[c.id] ?? 0, modelo.n[c.id] ?? 0)}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
