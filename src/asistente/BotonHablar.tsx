import { Mic } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { useAsistente } from './Asistente';

/**
 * «Hablar», con su palabra (un ícono solo no se entiende, sobre todo para una casera mayor). Va dentro de la
 * barra de acción de la casera y abre el asistente de voz de toda la app, que ya empieza a escuchar.
 * Si el teléfono no tiene dictado, el asistente deja escribir.
 */
export function BotonHablar({ className }: { className?: string }) {
  const { t } = useIdioma();
  const { abrir } = useAsistente();
  return (
    <button type="button" onClick={abrir} className={cn('boton-vivo boton-secundario w-full px-4 text-[17px] lg:px-5 lg:text-base', className)}>
      <Mic className="size-6" aria-hidden />
      {t.hablar}
    </button>
  );
}
