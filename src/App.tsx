import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Casera } from './pantallas/Casera';
import { MisLotes } from './pantallas/MisLotes';
import { Convenio } from './pantallas/Convenio';
import { Escenario } from './pantallas/Escenario';
import { Prueba } from './pantallas/Prueba';
import { Laboratorio } from './pantallas/Laboratorio';
import { Economia } from './pantallas/Economia';
import { conServidor } from './datos/almacen';
import { useSesion } from './datos/sesion';
import { esLaPortada } from './portada/secciones';
import { useEnTarea } from './lib/tarea';
import { MarcoCasera } from './componentes/MarcoCasera';
import { MarcoConvenio } from './componentes/MarcoConvenio';

// La portada se carga aparte: la app de trabajo no carga GSAP ni Lenis.
const Portada = lazy(() => import('./portada/Portada').then((m) => ({ default: m.Portada })));
// «Entrar» elige el lado (casera o convenio) y va en el mundo de la portada, también aparte.
const Entrar = lazy(() => import('./portada/Entrar').then((m) => ({ default: m.Entrar })));

// La presentación de la final también va aparte (`#/presentacion/3`), en dos versiones: con el video
// como demo (`#/presentacion`) y con el video antes de la demo en vivo (`#/presentacion-en-vivo`).
const Presentacion = lazy(() => import('./presentacion/Presentacion').then((m) => ({ default: m.Presentacion })));

type Ruta =
  | 'portada'
  | 'entrar'
  | 'presentacion'
  | 'presentacion-en-vivo'
  | 'casera'
  | 'lotes'
  | 'convenio'
  | 'recojo'
  | 'resumen'
  | 'escenario'
  | 'prueba'
  | 'lab'
  | 'economia';

function leerRuta(): Ruta {
  // Sin nada en la dirección (o con una sección de la portada): la portada. La app empieza en `#/`.
  if (esLaPortada(location.hash)) return 'portada';
  const h = location.hash.replace(/^#\/?/, '').split('?')[0];
  if (h === 'pizarra') return 'convenio'; // enlaces y QR viejos
  if (h === 'entrar') return 'entrar';
  if (h === 'presentacion' || h.startsWith('presentacion/')) return 'presentacion';
  if (h === 'presentacion-en-vivo' || h.startsWith('presentacion-en-vivo/')) return 'presentacion-en-vivo';
  if (h === 'lotes' || h === 'convenio' || h === 'recojo' || h === 'resumen' || h === 'escenario' || h === 'prueba' || h === 'lab' || h === 'economia') return h;
  return 'casera';
}

export function App() {
  const [ruta, setRuta] = useState<Ruta>(leerRuta);
  const [enLinea, setEnLinea] = useState(navigator.onLine);
  // Quien inició sesión es un convenio: solo ve lo suyo (ofertas y recojo), no la cámara de la casera.
  const { dentro } = useSesion();
  const modoConvenio = conServidor && dentro;
  const enTarea = useEnTarea();

  const rutaAnterior = useRef(ruta);

  // De la portada a la app se llega arriba de todo, no a la altura donde quedó la portada.
  useEffect(() => {
    if (rutaAnterior.current === 'portada' && ruta !== 'portada') window.scrollTo(0, 0);
    rutaAnterior.current = ruta;
  }, [ruta]);

  useEffect(() => {
    const alCambiar = (e?: HashChangeEvent) => {
      setRuta(leerRuta());
      // Al abrir el escenario se recuerda de dónde se vino, para que «Volver» lleve ahí (no a otra pantalla).
      if (e && leerRuta() === 'escenario') {
        const antes = new URL(e.oldURL).hash;
        if (!antes.startsWith('#/escenario')) sessionStorage.setItem('remate:antes-escenario', antes || '#');
      }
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
  if (ruta === 'presentacion' || ruta === 'presentacion-en-vivo')
    return (
      <Suspense fallback={<div className="min-h-dvh bg-tinta" />}>
        <Presentacion key={ruta} version={ruta === 'presentacion' ? 'video' : 'vivo'} />
      </Suspense>
    );
  if (ruta === 'escenario') return <Escenario />;
  if (ruta === 'prueba') return <Prueba />;
  if (ruta === 'lab') return <Laboratorio />;
  if (ruta === 'economia') return <Economia />;

  // Cada lado tiene su marco. El lado lo da la ruta (o la sesión: quien entró como convenio no ve la cámara).
  // «Convenios» no está en la barra de la casera: se llega por el selector «Entrar» o desde sus ajustes.
  const ladoConvenio = modoConvenio || ruta === 'convenio' || ruta === 'recojo' || ruta === 'resumen';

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

  // El convenio, también en el mundo de la portada, con su marco: ofertas, recojo y el resumen de la semana.
  const seccion = ruta === 'recojo' || ruta === 'resumen' ? ruta : 'ofertas';
  return (
    <MarcoConvenio seccion={seccion} conBarra={!enTarea} enLinea={enLinea}>
      <Convenio key={seccion} seccion={seccion} />
    </MarcoConvenio>
  );
}
