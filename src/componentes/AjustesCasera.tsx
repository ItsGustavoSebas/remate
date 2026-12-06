import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { useIdioma } from '@/i18n';
import { limpiarPuesto, usePuesto } from '@/datos/puesto';
import { cn } from '@/lib/utils';
import { Hoja } from './Hoja';

/*
 * Los ajustes de la casera, en una hoja que sube al tocar «Puesto 112» en la cabecera: el número de
 * puesto, el idioma y los dos caminos que no son suyos (entrar como convenio y la pantalla del
 * escenario, que es del equipo). Así la cabecera queda con el puesto y la voz.
 */
export function AjustesCasera({ alCerrar }: { alCerrar: () => void }) {
  const { t, idioma, cambiar } = useIdioma();
  const [puesto, setPuesto] = usePuesto();
  const [valor, setValor] = useState(puesto);
  const cambio = valor.trim() !== '' && valor.trim() !== puesto;

  return (
    <Hoja titulo={t.ajustes} descripcion={t.ajustesDesc} alCerrar={alCerrar}>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!cambio) return;
          setPuesto(valor);
          alCerrar();
        }}
      >
        <label htmlFor="ajuste-puesto" className="block text-[15px] font-semibold text-tinta/70">
          {t.tuPuesto}
        </label>
        <div className="flex gap-2">
          <input
            id="ajuste-puesto"
            inputMode="numeric"
            value={valor}
            onChange={(e) => setValor(limpiarPuesto(e.target.value))}
            className="h-14 min-w-0 flex-1 rounded-2xl bg-hoja px-4 text-2xl font-semibold tracking-[-0.02em] tabular-nums ring-1 ring-tinta/15 outline-none focus:ring-2 focus:ring-tinta"
          />
          <button className="boton-vivo boton-principal px-6" disabled={!cambio}>
            {t.guardar}
          </button>
        </div>
      </form>

      <fieldset className="mt-6">
        <legend className="mb-2 text-[15px] font-semibold text-tinta/70">{t.idiomaTitulo}</legend>
        <div className="flex rounded-full bg-tinta/[0.05] p-1 ring-1 ring-tinta/10" role="radiogroup">
          {(['es', 'en'] as const).map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={idioma === i}
              onClick={() => idioma !== i && cambiar()}
              className={cn('min-h-12 flex-1 rounded-full px-4 text-[17px] font-semibold', idioma === i ? 'bg-tinta text-crema' : 'text-tinta/80 hover:text-tinta')}
            >
              {i === 'es' ? 'Español' : 'English'}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-6 divide-y divide-tinta/10 border-t border-tinta/10">
        <a href="#/entrar" onClick={alCerrar} className="flex min-h-14 items-center gap-3 text-[17px] font-semibold">
          <DoodleIcon name="users" size={24} className="shrink-0" />
          <span className="flex-1">{t.soyConvenio}</span>
          <ArrowUpRight className="size-5 shrink-0 text-tinta/70" aria-hidden />
        </a>
        <a href="#/escenario" onClick={alCerrar} className="flex min-h-14 items-center gap-3 text-[17px] text-tinta/80">
          <DoodleIcon name="monitor" size={24} className="shrink-0" />
          <span className="flex-1">{t.pantallaEscenario}</span>
          <ArrowUpRight className="size-5 shrink-0 text-tinta/70" aria-hidden />
        </a>
      </div>
    </Hoja>
  );
}
