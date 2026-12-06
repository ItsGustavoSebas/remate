import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useIdioma } from '@/i18n';

/*
 * La hoja: en el celular sube desde abajo, al alcance del pulgar (con su manija); desde 640 px es un modal
 * centrado (una hoja pegada abajo en una pantalla ancha se ve rara). Un solo componente para las dos.
 *
 * - El foco entra a la hoja (no a un campo: abriría el teclado), no se escapa con Tab y vuelve a lo que la abrió al cerrar. Esc y el fondo la cierran.
 * - La página de atrás no se desplaza mientras está abierta.
 * - Entra una vez (sube en el celular, aparece en la PC); con «Reducir movimiento», sin animación.
 * - Se dibuja con un portal en el marco de su mundo (`.margen` si lo hay, si no `body`): así queda encima de
 *   la cabecera aunque se abra dentro de una sección con su propia capa, y conserva los colores de la casera.
 * - Usa colores que existen en los dos mundos (\`bg-hoja\`, \`tinta\`): la casera (\`.margen\`) y el convenio.
 */

const ENFOCABLES = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

export function Hoja({
  titulo,
  descripcion,
  alCerrar,
  children,
}: {
  titulo: string;
  /** Una línea debajo del título: qué se decide acá. */
  descripcion?: ReactNode;
  alCerrar: () => void;
  children: ReactNode;
}) {
  const { t } = useIdioma();
  const panel = useRef<HTMLDivElement>(null);
  const cerrar = useRef(alCerrar);
  cerrar.current = alCerrar;

  useEffect(() => {
    const antes = document.activeElement as HTMLElement | null;
    const p = panel.current;
    // El foco entra a la hoja misma (no a un campo: en el celular abriría el teclado sin pedirlo); Tab sigue.
    p?.focus({ preventScroll: true });

    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return cerrar.current();
      if (e.key !== 'Tab' || !p) return;
      const lista = [...p.querySelectorAll<HTMLElement>(ENFOCABLES)].filter((el) => el.offsetParent !== null);
      if (!lista.length) return;
      const [primero, ultimo] = [lista[0], lista[lista.length - 1]];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    };
    window.addEventListener('keydown', tecla);
    const desborde = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      document.documentElement.style.overflow = desborde;
      antes?.focus?.({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={titulo}>
      <button
        className="hoja-fondo absolute inset-0 cursor-default bg-tinta/45 backdrop-blur-[2px]"
        onClick={alCerrar}
        aria-label={t.cerrar}
        tabIndex={-1}
      />
      <div
        ref={panel}
        tabIndex={-1}
        className={cn(
          'hoja-panel relative flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-[28px] bg-hoja text-tinta outline-none ring-1 ring-tinta/10 sm:max-h-[85dvh] sm:max-w-lg sm:rounded-[28px]',
          'shadow-[var(--sombra-flotante,0_2px_6px_rgb(42_28_18/0.07),0_18px_40px_-18px_rgb(42_28_18/0.32))]',
        )}
      >
        {/* La manija: en el celular dice «esto sube desde abajo». */}
        <span className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-tinta/15 sm:hidden" aria-hidden />
        <div className="flex items-start justify-between gap-4 border-b border-tinta/10 px-5 pt-3 pb-4 sm:px-7 sm:pt-6">
          <div className="min-w-0">
            <h2 className="text-[1.6rem] leading-tight font-semibold tracking-[-0.02em]">{titulo}</h2>
            {descripcion && <p className="mt-1 text-[17px] text-tinta/80">{descripcion}</p>}
          </div>
          <button
            onClick={alCerrar}
            className="grid size-12 shrink-0 place-items-center rounded-full bg-tinta/[0.06] transition-colors hover:bg-tinta/10"
            aria-label={t.cerrar}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] [scrollbar-color:rgb(42_28_18/0.2)_transparent] [scrollbar-width:thin] sm:px-7 sm:pb-7">
          {children}
        </div>
      </div>
    </div>,
    document.querySelector('.margen:not(.margen-asistente)') ?? document.body,
  );
}
