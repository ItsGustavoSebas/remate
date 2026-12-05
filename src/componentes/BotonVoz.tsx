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
export function BotonVoz({ alOrdenar, alto }: { alOrdenar: (o: Orden) => boolean; alto?: boolean }) {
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

  return (
    <div className={cn('fixed right-4 z-40 flex flex-col items-end gap-2 sm:right-[max(1rem,calc(50%-17rem))]', alto ? 'bottom-48' : 'bottom-28')}>
      {(oyendo || dicho) && (
        <p className="max-w-64 rounded-2xl bg-tinta px-4 py-2 text-sm font-semibold text-white shadow-lg" aria-live="polite">
          {oyendo ? t.escuchando : dicho}
        </p>
      )}
      <button
        onClick={tocar}
        aria-label={t.hablar}
        aria-pressed={oyendo}
        className={cn(
          'grid size-16 place-items-center rounded-full shadow-lg shadow-tinta/25 transition',
          oyendo ? 'scale-110 bg-alerta text-white' : 'bg-tinta text-white',
        )}
      >
        {oyendo ? <MicOff className="size-7" /> : <Mic className="size-7" />}
        {oyendo && <span className="absolute inset-0 animate-ping rounded-full bg-alerta/40" aria-hidden />}
      </button>
    </div>
  );
}
