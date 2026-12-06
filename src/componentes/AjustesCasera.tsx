import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { IDIOMAS, useIdioma } from '@/i18n';
import { limpiarPuesto, usePuesto } from '@/datos/puesto';
import { cn } from '@/lib/utils';
import { Hoja } from './Hoja';

/*
 * Los ajustes de la casera, en una hoja que sube al tocar «Puesto 112» en la cabecera: el número de
 * puesto, el idioma y los dos caminos que no son suyos (entrar como convenio y la pantalla del
 * escenario, que es del equipo). Así la cabecera queda con el puesto y la voz.
 */
export function AjustesCasera({ alCerrar }: { alCerrar: () => void }) {
  const { t, idioma, elegir } = useIdioma();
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
        {/* Cada idioma, nombrado en su propia lengua. Quechua, aymara y guaraní están por revisar con hablantes. */}
        <div className="grid grid-cols-2 gap-2" role="radiogroup">
          {IDIOMAS.map((i) => (
            <button
              key={i.id}
              type="button"
              role="radio"
              lang={i.id}
              aria-checked={idioma === i.id}
              onClick={() => elegir(i.id)}
              className={cn(
                'flex min-h-12 items-center rounded-2xl px-4 text-left text-[17px] font-semibold ring-1 transition-[box-shadow,background-color]',
                idioma === i.id ? 'bg-tinta text-crema ring-tinta' : 'bg-hoja ring-tinta/15 hover:ring-tinta/40',
              )}
            >
              {i.nombre}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[15px] text-tinta/70">{t.porRevisar}</p>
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
