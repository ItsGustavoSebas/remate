import { useState } from 'react';
import { Check } from 'lucide-react';
import { IDIOMAS, useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { Hoja } from './Hoja';

/**
 * El idioma: un botón con la sigla del idioma actual («QU») que abre una `Hoja` con los cinco,
 * cada uno nombrado en su propia lengua. `className` viste el botón según dónde va (la cabecera de
 * la app, el escenario o la portada).
 */
export function SelectorIdioma({ className }: { className?: string }) {
  const { t, idioma, elegir } = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const actual = IDIOMAS.find((i) => i.id === idioma) ?? IDIOMAS[0];

  return (
    <>
      <button
        type="button"
        onClick={() => setAbierto(true)}
        aria-label={`${t.elegirIdioma}: ${actual.nombre}`}
        aria-haspopup="dialog"
        className={cn('grid min-h-12 min-w-12 place-items-center rounded-full text-sm font-bold text-tinta/80 active:bg-tinta/5', className)}
      >
        {actual.corto}
      </button>
      {abierto && (
        <Hoja titulo={t.elegirIdioma} alCerrar={() => setAbierto(false)}>
          <div role="radiogroup" aria-label={t.elegirIdioma} className="divide-y divide-regla overflow-hidden rounded-2xl border border-regla">
            {IDIOMAS.map((i) => (
              <button
                key={i.id}
                type="button"
                role="radio"
                aria-checked={i.id === idioma}
                lang={i.id}
                onClick={() => {
                  elegir(i.id);
                  setAbierto(false);
                }}
                className={cn('flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left', i.id === idioma ? 'bg-accion-suave' : 'bg-hoja active:bg-tinta/5')}
              >
                <span>
                  <span className="block text-lg font-bold">{i.nombre}</span>
                  {i.nota && i.nota !== i.nombre && <span className="block text-sm text-tinta/80" lang="es">{i.nota}</span>}
                </span>
                {i.id === idioma && <Check className="size-6 shrink-0 text-accion" aria-hidden />}
              </button>
            ))}
          </div>
          <p className="mt-3 text-sm text-tinta/80">{t.porRevisar}</p>
        </Hoja>
      )}
    </>
  );
}
