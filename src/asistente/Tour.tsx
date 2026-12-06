/**
 * Recorrido guiado: va a cada pantalla, ilumina una parte (`data-tour="…"`) y la explica en voz alta.
 * Se avanza con los botones o diciendo «siguiente», «atrás» o «salir».
 */
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { escuchar, hablar, puedeEscuchar } from '@/voz/voz';
import { normalizar } from '@/voz/ordenes';
import { useAsistente } from './Asistente';

export type NombreTour = 'casera' | 'convenio' | 'completo';

interface Paso {
  ruta: string;
  /** El `data-tour` que se ilumina. Si no está en la pantalla, la explicación va sola, al centro. */
  objetivo: string;
  /** Lo que hay que hacer antes de mostrarlo (por ejemplo, analizar la foto de ejemplo). */
  preparar?: (accion: (nombre: string) => Promise<unknown>) => Promise<unknown> | void;
  /** Cuánto esperar a que aparezca, en ms. */
  espera?: number;
  texto: (t: ReturnType<typeof useIdioma>['t']) => string;
}

const hay = (objetivo: string) => Boolean(document.querySelector(`[data-tour="${objetivo}"]`));

const CASERA: Paso[] = [
  { ruta: '#/', objetivo: 'camara', preparar: (accion) => (hay('camara') ? undefined : accion('otra_foto')), texto: (t) => t.tour.casera[0] },
  { ruta: '#/', objetivo: 'foto-ejemplo', texto: (t) => t.tour.casera[1] },
  { ruta: '#/', objetivo: 'foto', espera: 90_000, preparar: (accion) => (hay('foto') ? undefined : accion('foto_ejemplo')), texto: (t) => t.tour.casera[2] },
  { ruta: '#/', objetivo: 'leyenda', texto: (t) => t.tour.casera[3] },
  { ruta: '#/', objetivo: 'cajas', texto: (t) => t.tour.casera[4] },
  { ruta: '#/', objetivo: 'recomendacion', texto: (t) => t.tour.casera[5] },
  { ruta: '#/', objetivo: 'confirmar', texto: (t) => t.tour.casera[6] },
  { ruta: '#/', objetivo: 'nav-lotes', texto: (t) => t.tour.casera[7] },
];

const CONVENIO: Paso[] = [
  { ruta: '#/convenio', objetivo: 'ver-como', texto: (t) => t.tour.convenio[0] },
  { ruta: '#/convenio', objetivo: 'ofertas', texto: (t) => t.tour.convenio[1] },
  { ruta: '#/convenio', objetivo: 'recojo', texto: (t) => t.tour.convenio[2] },
  { ruta: '#/resumen', objetivo: 'resumen', texto: (t) => t.tour.convenio[3] },
];

export const TOURS: Record<NombreTour, Paso[]> = { casera: CASERA, convenio: CONVENIO, completo: [...CASERA, ...CONVENIO] };

function esperarObjetivo(objetivo: string, ms: number) {
  return new Promise<Element | null>((listo) => {
    const fin = Date.now() + ms;
    const mirar = () => {
      const el = document.querySelector(`[data-tour="${objetivo}"]`);
      if (el || Date.now() > fin) return listo(el);
      setTimeout(mirar, 150);
    };
    mirar();
  });
}

type Caja = { x: number; y: number; w: number; h: number } | null;

export function Tour({ nombre, alTerminar }: { nombre: NombreTour; alTerminar: (completo: boolean) => void }) {
  const { t, idioma } = useIdioma();
  const { accion } = useAsistente();
  const pasos = TOURS[nombre];
  const [i, setI] = useState(0);
  const [caja, setCaja] = useState<Caja>(null);
  const [listo, setListo] = useState(false);
  const objetivo = useRef<Element | null>(null);
  const paso = pasos[i];
  const ultimo = i === pasos.length - 1;

  // Ir a la pantalla, preparar, esperar la parte, centrarla y decir la explicación.
  useEffect(() => {
    let vigente = true;
    setListo(false);
    objetivo.current = null;
    setCaja(null);
    (async () => {
      if ((location.hash || '#').split('?')[0] !== paso.ruta) {
        location.hash = paso.ruta;
        await new Promise((r) => setTimeout(r, 400));
      }
      await paso.preparar?.((n) => accion(n));
      const el = await esperarObjetivo(paso.objetivo, paso.espera ?? 2500);
      if (!vigente) return;
      objetivo.current = el;
      el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      setListo(true);
      hablar(paso.texto(t), idioma);
    })();
    return () => {
      vigente = false;
    };
    // Solo al cambiar de paso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i]);

  // El foco sigue a la parte mientras se desplaza la página.
  useEffect(() => {
    let id = 0;
    let previa = '';
    const seguir = () => {
      const el = objetivo.current;
      const r = el?.getBoundingClientRect();
      const nueva: Caja = r && r.width > 0 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
      const clave = nueva ? `${Math.round(nueva.x)},${Math.round(nueva.y)},${Math.round(nueva.w)},${Math.round(nueva.h)}` : '';
      if (clave !== previa) {
        previa = clave;
        setCaja(nueva);
      }
      id = requestAnimationFrame(seguir);
    };
    id = requestAnimationFrame(seguir);
    return () => cancelAnimationFrame(id);
  }, []);

  const siguiente = () => (ultimo ? alTerminar(true) : setI((n) => n + 1));
  const anterior = () => setI((n) => Math.max(0, n - 1));
  const salir = () => alTerminar(false);

  // Con la voz: «siguiente», «atrás», «salir».
  const [oyendo, setOyendo] = useState(false);
  const parar = useRef<() => void>(() => {});
  useEffect(() => () => parar.current(), []);
  function oir() {
    if (oyendo) return parar.current();
    setOyendo(true);
    parar.current = escuchar(
      idioma,
      (dicho) => {
        const x = normalizar(dicho);
        if (/\b(siguiente|sigue|continua|next|dale|ok)\b/.test(x)) siguiente();
        else if (/\b(anterior|atras|vuelve|back|previous)\b/.test(x)) anterior();
        else if (/\b(salir|sal|terminar|termina|basta|para|stop|exit)\b/.test(x)) salir();
      },
      () => setOyendo(false),
    );
  }

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') salir();
      else if (e.key === 'ArrowRight') siguiente();
      else if (e.key === 'ArrowLeft') anterior();
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  });

  const abajo = !caja || caja.y + caja.h / 2 < innerHeight * 0.55;
  const margen = 8;

  return (
    <div className="pointer-events-none fixed inset-0 z-[70]" data-tour-paso={`${nombre}:${i + 1}/${pasos.length}:${listo && caja ? paso.objetivo : 'centro'}`}>
      {listo && caja ? (
        <div
          className="absolute rounded-2xl transition-all duration-300"
          style={{
            left: caja.x - margen,
            top: caja.y - margen,
            width: caja.w + margen * 2,
            height: caja.h + margen * 2,
            boxShadow: '0 0 0 9999px color-mix(in srgb, var(--color-tinta) 55%, transparent)',
            outline: '3px solid var(--color-hoja)',
          }}
          aria-hidden
        />
      ) : (
        <div className="absolute inset-0" style={{ background: 'color-mix(in srgb, var(--color-tinta) 55%, transparent)' }} aria-hidden />
      )}

      <section
        role="dialog"
        aria-label={t.tour.paso(i + 1, pasos.length)}
        className={cn(
          'pointer-events-auto absolute inset-x-4 mx-auto max-w-md rounded-3xl border border-regla bg-hoja p-4 shadow-2xl',
          !listo || !caja ? 'top-1/2 -translate-y-1/2' : abajo ? 'bottom-[max(1rem,env(safe-area-inset-bottom))]' : 'top-[max(1rem,env(safe-area-inset-top))]',
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-tinta/80">{t.tour.paso(i + 1, pasos.length)}</p>
          <button type="button" onClick={salir} className="grid size-12 place-items-center rounded-full bg-tinta/5" aria-label={t.tour.salir}>
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-lg leading-snug font-semibold" aria-live="polite">
          {listo ? paso.texto(t) : t.cargando}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={anterior} disabled={i === 0} className="boton-claro disabled:opacity-40" aria-label={t.tour.anterior}>
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          {puedeEscuchar() && (
            <button
              type="button"
              onClick={oir}
              aria-pressed={oyendo}
              aria-label={t.hablar}
              className={cn('boton-claro', oyendo && 'border-alerta text-alerta')}
            >
              {oyendo ? t.escuchando : t.hablar}
            </button>
          )}
          <button type="button" onClick={siguiente} className="boton flex-1">
            {ultimo ? t.tour.terminar : t.tour.siguiente}
            {!ultimo && <ChevronRight className="size-5" aria-hidden />}
          </button>
        </div>
      </section>
    </div>
  );
}
