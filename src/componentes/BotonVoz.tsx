import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { escuchar, puedeEscuchar } from '@/voz/voz';
import { interpretar, type Orden } from '@/voz/ordenes';

/**
 * Micrófono flotante. Muestra lo que entendió, para que la persona vea que la escuchamos bien.
 * `alOrdenar` devuelve true si la pantalla hizo algo con la orden.
 */
export function BotonVoz({
  alOrdenar,
  alto,
  enLinea,
  conTexto,
  className,
}: {
  alOrdenar: (o: Orden) => boolean;
  alto?: boolean;
  enLinea?: boolean;
  /** Dice «Hablar» al lado del ícono: un ícono solo no se entiende (la casera, sobre todo si es mayor). */
  conTexto?: boolean;
  className?: string;
}) {
  const { t, idioma } = useIdioma();
  const [oyendo, setOyendo] = useState(false);
  const [dicho, setDicho] = useState<string | null>(null);
  const parar = useRef<() => void>(() => {});
  const soporte = puedeEscuchar();

  useEffect(() => {
    if (!dicho) return;
    const id = setTimeout(() => setDicho(null), 3500);
    return () => clearTimeout(id);
  }, [dicho]);

  if (!soporte) return null;

  const tocar = () => {
    if (oyendo) return parar.current();
    setOyendo(true);
    setDicho(null);
    parar.current = escuchar(
      idioma,
      (texto) => {
        const orden = interpretar(texto);
        const hecho = alOrdenar(orden);
        setDicho(hecho ? `«${texto}»` : `«${texto}» ?`);
      },
      (error) => {
        setOyendo(false);
        if (error && error !== 'no-speech' && error !== 'aborted')
          setDicho(idioma === 'es' ? 'No pudimos escucharte. Usa los botones.' : 'We could not hear you. Use the buttons.');
      },
    );
  };

  // `enLinea`: va dentro de la barra de acción de la pantalla (al lado del botón principal), no flotando
  // encima de lo que se lee. Lo que entendió aparece arriba del botón.
  return (
    <div
      className={cn(
        'flex flex-col items-end gap-2',
        enLinea ? 'relative shrink-0' : cn('fixed right-4 z-40 sm:right-[max(1rem,calc(50%-17rem))]', alto ? 'bottom-48' : 'bottom-28'),
        className,
      )}
    >
      {(oyendo || dicho) && (
        <p
          className={cn(
            'max-w-64 rounded-2xl bg-tinta px-4 py-2 text-sm font-semibold text-white shadow-lg',
            enLinea && 'absolute right-0 bottom-full mb-2 w-max',
          )}
          aria-live="polite"
        >
          {oyendo ? t.escuchando : dicho}
        </p>
      )}
      {conTexto ? (
        <button
          onClick={tocar}
          aria-pressed={oyendo}
          className={cn('boton-vivo boton-secundario w-full px-4 text-[17px] lg:px-5 lg:text-base', oyendo && 'bg-alerta text-white ring-alerta')}
        >
          {oyendo ? <MicOff className="size-6" aria-hidden /> : <Mic className="size-6" aria-hidden />}
          {oyendo ? t.parar : t.hablar}
        </button>
      ) : (
      <button
        onClick={tocar}
        aria-label={t.hablar}
        aria-pressed={oyendo}
        className={cn(
          'relative grid place-items-center rounded-full transition',
          enLinea ? 'size-14 rounded-2xl ring-1 shadow-[inset_0_-3px_0_0_rgb(42_28_18/0.14)]' : 'size-16 shadow-lg shadow-tinta/25',
          oyendo
            ? cn('bg-alerta text-white', enLinea ? 'ring-alerta' : 'scale-110')
            : enLinea
              ? 'boton-vivo bg-hoja text-tinta ring-tinta/10'
              : 'bg-tinta text-white',
        )}
      >
        {oyendo ? <MicOff className={enLinea ? 'size-5' : 'size-7'} /> : <Mic className={enLinea ? 'size-5' : 'size-7'} />}
        {oyendo && <span className="absolute inset-0 animate-ping rounded-full bg-alerta/40" aria-hidden />}
      </button>
      )}
    </div>
  );
}
