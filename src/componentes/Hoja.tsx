import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useIdioma } from '@/i18n';

/**
 * Hoja que sube desde abajo, al alcance del pulgar. Va al `body` con un portal: dentro de algo con
 * `backdrop-blur` o `transform` (la cabecera), lo `fixed` quedaría atrapado ahí.
 */
export function Hoja({ titulo, alCerrar, children }: { titulo: string; alCerrar: () => void; children: ReactNode }) {
  const { t } = useIdioma();
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && alCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [alCerrar]);
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={titulo}>
      <button className="absolute inset-0 bg-tinta/40" onClick={alCerrar} aria-label={t.cerrar} />
      <div className="relative w-full max-w-xl rounded-t-[2rem] bg-hoja p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold">{titulo}</h2>
          <button onClick={alCerrar} className="grid size-12 place-items-center rounded-full bg-tinta/5" aria-label={t.cerrar}>
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
