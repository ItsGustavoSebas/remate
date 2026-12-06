import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Handshake, Map as IconoMapa, Monitor, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { useIdioma } from './i18n';
import { cn } from './lib/utils';
import { Casera } from './pantallas/Casera';
import { MisLotes } from './pantallas/MisLotes';
import { Convenio } from './pantallas/Convenio';
import { Escenario } from './pantallas/Escenario';
import { Prueba } from './pantallas/Prueba';
import { Laboratorio } from './pantallas/Laboratorio';
import { Economia } from './pantallas/Economia';
import { cambiarVoz, vozActiva } from './voz/voz';
import { conServidor, pendientes } from './datos/almacen';
import { useSesion } from './datos/sesion';
import { esLaPortada } from './portada/secciones';
import { useEnTarea } from './lib/tarea';
import { Simbolo } from './componentes/Simbolo';
import { MarcoCasera } from './componentes/MarcoCasera';

// La portada se carga aparte: la app de trabajo no carga GSAP ni Lenis.
const Portada = lazy(() => import('./portada/Portada').then((m) => ({ default: m.Portada })));
// «Entrar» elige el lado (casera o convenio) y va en el mundo de la portada, también aparte.
const Entrar = lazy(() => import('./portada/Entrar').then((m) => ({ default: m.Entrar })));

type Ruta = 'portada' | 'entrar' | 'casera' | 'lotes' | 'convenio' | 'recojo' | 'escenario' | 'prueba' | 'lab' | 'economia';

function leerRuta(): Ruta {
  // Sin nada en la dirección (o con una sección de la portada): la portada. La app empieza en `#/`.
  if (esLaPortada(location.hash)) return 'portada';
  const h = location.hash.replace(/^#\/?/, '').split('?')[0];
  if (h === 'pizarra') return 'convenio'; // enlaces y QR viejos
  if (h === 'entrar') return 'entrar';
  if (h === 'lotes' || h === 'convenio' || h === 'recojo' || h === 'escenario' || h === 'prueba' || h === 'lab' || h === 'economia') return h;
  return 'casera';
}

export function App() {
  const { t, cambiar } = useIdioma();
  const [ruta, setRuta] = useState<Ruta>(leerRuta);
  const [hash, setHash] = useState(location.hash);
  const [enLinea, setEnLinea] = useState(navigator.onLine);
  const [voz, setVoz] = useState(vozActiva());
  // Quien inició sesión es un convenio: solo ve lo suyo (ofertas y recojo), no la cámara de la casera.
  const { sesion } = useSesion();
  const modoConvenio = conServidor && Boolean(sesion);
  const enTarea = useEnTarea();

  const rutaAnterior = useRef(ruta);

  // De la portada a la app se llega arriba de todo, no a la altura donde quedó la portada.
  useEffect(() => {
    if (rutaAnterior.current === 'portada' && ruta !== 'portada') window.scrollTo(0, 0);
    rutaAnterior.current = ruta;
  }, [ruta]);

  useEffect(() => {
    const alCambiar = () => {
      setRuta(leerRuta());
      setHash(location.hash);
    };
    const on = () => setEnLinea(true), off = () => setEnLinea(false);
    window.addEventListener('hashchange', alCambiar);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('hashchange', alCambiar);
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (ruta === 'portada')
    return (
      <Suspense fallback={<div className="min-h-dvh bg-crema" />}>
        <Portada />
      </Suspense>
    );
  if (ruta === 'entrar')
    return (
      <Suspense fallback={<div className="min-h-dvh bg-crema" />}>
        <Entrar />
      </Suspense>
    );
  if (ruta === 'escenario') return <Escenario />;
  if (ruta === 'prueba') return <Prueba />;
  if (ruta === 'lab') return <Laboratorio />;
  if (ruta === 'economia') return <Economia />;

  // Cada lado tiene su marco. El lado lo da la ruta (o la sesión: quien entró como convenio no ve la cámara).
  // «Convenios» no está en la barra de la casera: se llega por el selector «Entrar» o desde sus ajustes.
  const ladoConvenio = modoConvenio || ruta === 'convenio' || ruta === 'recojo';

  // La casera va en el mundo de la portada, con su propio marco (cabecera completa en la PC). Mientras revisa
  // una caja (modo tarea), su pantalla lleva la barra de acción en lugar de la de abajo.
  if (!ladoConvenio)
    return (
      <MarcoCasera seccion={ruta === 'lotes' ? 'lotes' : 'casera'} conBarra={!enTarea} enLinea={enLinea}>
        {ruta === 'lotes' ? (
          <MisLotes />
        ) : (
          <Casera />
        )}
      </MarcoCasera>
    );

  // El convenio: sus ofertas y el recojo, en el mundo de la app («Cajón de madera»).
  const nav = [
    { ruta: 'convenio' as const, icono: Handshake, texto: t.ofertas, href: '#/convenio' },
    { ruta: 'recojo' as const, icono: IconoMapa, texto: t.recojo, href: '#/recojo' },
  ];
  const vista: Ruta = ruta === 'recojo' ? 'recojo' : 'convenio';

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col pb-28">
      <header className="sticky top-0 z-20 flex items-center justify-between gap-2 bg-papel/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 backdrop-blur">
        <div className="flex min-w-0 items-center gap-1">
          <a href="#/convenio" className="flex min-h-12 min-w-12 items-center gap-2 text-tinta" aria-label={t.app}>
            <Simbolo className="size-8" />
            <span className="font-titular text-base font-extrabold tracking-tight whitespace-nowrap sm:text-lg">{t.app}</span>
          </a>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => {
              cambiarVoz(!voz);
              setVoz(!voz);
            }}
            className="grid size-12 place-items-center rounded-full text-tinta/80 active:bg-tinta/5"
            aria-label={voz ? 'Silenciar la voz' : 'Activar la voz'}
            aria-pressed={voz}
          >
            {voz ? <Volume2 className="size-6" /> : <VolumeX className="size-6" />}
          </button>
          <button onClick={cambiar} aria-label={t.idiomaLargo} className="grid size-12 place-items-center rounded-full text-sm font-bold text-tinta/80 active:bg-tinta/5">
            {t.idioma}
          </button>
          <a href="#/escenario" className="grid size-12 place-items-center rounded-full text-tinta/70 active:bg-tinta/5" aria-label="Pantalla del escenario">
            <Monitor className="size-5" />
          </a>
        </div>
      </header>

      {!enLinea && (
        <div role="status" className="mx-4 mb-2 flex items-start gap-2 rounded-2xl bg-tinta px-4 py-3 text-sm text-white">
          <WifiOff className="mt-0.5 size-4 shrink-0" />
          <span>
            {t.sinConexion}
            {pendientes() > 0 && ` (${pendientes()})`}
          </span>
        </div>
      )}

      <main className="flex-1 px-4">
        {vista === 'convenio' && <Convenio key={hash} seccion="ofertas" />}
        {vista === 'recojo' && <Convenio key={hash} seccion="recojo" />}
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto max-w-xl px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="flex rounded-3xl border border-regla bg-hoja p-1.5 shadow-lg shadow-tinta/10">
            {nav.map((n) => (
              <a
                key={n.ruta}
                href={n.href}
                aria-current={vista === n.ruta ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl text-[13px] font-semibold text-tinta/70',
                  vista === n.ruta && 'bg-accion-suave text-accion',
                )}
              >
                <n.icono className="size-6" aria-hidden />
                {n.texto}
              </a>
            ))}
          </div>
        </nav>
    </div>
  );
}
