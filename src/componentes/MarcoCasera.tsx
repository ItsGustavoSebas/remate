import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { limpiarPuesto, usePuesto } from '@/datos/puesto';
import { cambiarVoz, vozActiva } from '@/voz/voz';
import { pendientes } from '@/datos/almacen';
import { Simbolo } from './Simbolo';
import { AjustesCasera } from './AjustesCasera';

/*
 * El marco de la casera, en el mundo de la portada (\`.margen\`: kraft, Geist, los botones vivos y los íconos
 * a mano). En la PC, una cabecera con todo a la vista: el logo, «Tomar foto» y «Mis lotes», el puesto (se
 * edita ahí mismo), el idioma, el escenario y la voz. En el celular, la cabecera compacta (el puesto abre la
 * hoja de ajustes) y abajo la cápsula flotante de la landing con las dos secciones.
 * \`conBarra\`: falso en el modo tarea (la pantalla lleva su propia barra de acción).
 */

type Seccion = 'casera' | 'lotes';

export function MarcoCasera({ seccion, conBarra, enLinea, children }: { seccion: Seccion; conBarra: boolean; enLinea: boolean; children: ReactNode }) {
  const { t } = useIdioma();
  const [puesto] = usePuesto();
  const [ajustes, setAjustes] = useState(false);
  const secciones: { id: Seccion; texto: string; icono: string; href: string }[] = [
    { id: 'casera', texto: t.tomarFoto, icono: 'camera', href: '#/' },
    { id: 'lotes', texto: t.misLotes, icono: 'list-checks', href: '#/lotes' },
  ];

  return (
    <div className="margen flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-crema/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:py-4">
          <div className="flex min-w-0 items-center gap-1 lg:gap-8">
            <a href="#/" className="flex min-h-11 min-w-11 items-center gap-2 text-tinta" aria-label={t.app}>
              <Simbolo />
              <span className={cn('text-lg font-semibold tracking-[-0.03em] whitespace-nowrap', puesto ? 'hidden lg:inline' : 'inline')}>{t.app}</span>
            </a>
            {/* En la PC, las dos secciones a la vista (en el celular van en la cápsula de abajo). */}
            <nav className="hidden items-center gap-1 lg:flex" aria-label={t.principal}>
              {secciones.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  aria-current={seccion === s.id ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center rounded-full px-4 text-[15px] transition-colors',
                    seccion === s.id ? 'bg-tinta/[0.07] font-semibold text-tinta' : 'text-tinta/80 hover:bg-tinta/5 hover:text-tinta',
                  )}
                >
                  {s.texto}
                </a>
              ))}
            </nav>
            {/* En el celular, el puesto abre la hoja de ajustes. */}
            {puesto && (
              <button
                onClick={() => setAjustes(true)}
                aria-label={t.abrirAjustes(puesto)}
                aria-haspopup="dialog"
                className="flex min-h-11 items-center gap-1 rounded-full px-3 text-[17px] font-semibold whitespace-nowrap active:bg-tinta/5 lg:hidden"
              >
                {t.puesto} <span className="tabular-nums">{puesto}</span>
                <ChevronDown className="size-4 text-tinta/70" aria-hidden />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 lg:gap-2">
            {/* En la PC, lo que en el celular está en los ajustes, a la vista. */}
            <div className="hidden items-center gap-2 lg:flex">
              {puesto && <PuestoEnLinea />}
              <Idioma />
              <a
                href="#/escenario"
                className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[15px] text-tinta/80 transition-colors hover:bg-tinta/5 hover:text-tinta"
              >
                <DoodleIcon name="monitor" boilId="temblor" size={20} />
                {t.escenario}
              </a>
            </div>
            <BotonVozGlobal />
          </div>
        </div>
      </header>

      {/* Sin señal se sigue trabajando: lo publicado queda en cola y se sube al volver. */}
      {!enLinea && (
        <div role="status" className="mx-auto mb-2 flex w-[calc(100%-2rem)] max-w-[1240px] items-start gap-2 rounded-2xl bg-tinta px-4 py-3 text-[15px] text-crema">
          <DoodleIcon name="clouds" boilId="temblor" size={20} className="mt-0.5 shrink-0" />
          <span>
            {t.sinConexion}
            {pendientes() > 0 && ` (${pendientes()})`}
          </span>
        </div>
      )}

      <main className={cn('flex-1', conBarra ? 'pb-28 lg:pb-16' : 'pb-6')}>{children}</main>

      {/* La cápsula flotante de la landing, con las dos secciones (solo en el celular). */}
      {conBarra && (
        <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden" aria-label={t.principal}>
          <div className="mx-auto flex max-w-md gap-1 rounded-full border border-hoja/70 bg-hoja/75 p-1.5 shadow-[var(--sombra-flotante)] backdrop-blur-xl backdrop-saturate-150">
            {secciones.map((s) => (
              <a
                key={s.id}
                href={s.href}
                aria-current={seccion === s.id ? 'page' : undefined}
                className={cn(
                  'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-full text-[15px] font-semibold',
                  seccion === s.id ? 'bg-tinta text-crema' : 'text-tinta/80 active:bg-tinta/5',
                )}
              >
                <DoodleIcon name={s.icono} boilId="temblor" size={22} />
                {s.texto}
              </a>
            ))}
          </div>
        </nav>
      )}

      {ajustes && <AjustesCasera alCerrar={() => setAjustes(false)} />}
    </div>
  );
}

/** El puesto en la cabecera de la PC: un toque lo vuelve un campo; Enter guarda y Esc deja como estaba. */
function PuestoEnLinea() {
  const { t } = useIdioma();
  const [puesto, setPuesto] = usePuesto();
  const [editando, setEditando] = useState(false);
  const [valor, setValor] = useState(puesto);
  const campo = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (editando) campo.current?.select();
  }, [editando]);

  if (!editando)
    return (
      <button
        onClick={() => {
          setValor(puesto);
          setEditando(true);
        }}
        aria-label={`${t.editarPuesto} (${t.puesto} ${puesto})`}
        className="flex min-h-11 items-center gap-2 rounded-full bg-hoja/70 px-4 text-[15px] font-semibold ring-1 ring-tinta/10 transition-colors hover:bg-hoja"
      >
        {t.puesto} <span className="tabular-nums">{puesto}</span>
        <DoodleIcon name="pencil" boilId="temblor" size={16} className="text-tinta/70" />
      </button>
    );

  return (
    <form
      className="flex items-center gap-1 rounded-full bg-hoja py-1 pr-1 pl-4 ring-2 ring-tinta/30"
      onSubmit={(e) => {
        e.preventDefault();
        if (valor.trim()) setPuesto(valor);
        setEditando(false);
      }}
    >
      <label htmlFor="puesto-cabecera" className="text-[15px] font-semibold">
        {t.puesto}
      </label>
      <input
        ref={campo}
        id="puesto-cabecera"
        inputMode="numeric"
        value={valor}
        onChange={(e) => setValor(limpiarPuesto(e.target.value))}
        onKeyDown={(e) => e.key === 'Escape' && setEditando(false)}
        onBlur={() => setEditando(false)}
        className="w-16 bg-transparent text-[15px] font-semibold tabular-nums outline-none"
      />
      <button
        type="submit"
        onMouseDown={(e) => e.preventDefault()}
        className="grid size-9 place-items-center rounded-full bg-tinta text-crema"
        aria-label={t.guardar}
      >
        <DoodleIcon name="check" boilId="temblor" size={18} />
      </button>
    </form>
  );
}

/** El idioma, a la vista en la PC: dos botones, el elegido marcado. */
function Idioma() {
  const { idioma, cambiar, t } = useIdioma();
  return (
    <div className="flex items-center rounded-full bg-hoja/70 p-1 ring-1 ring-tinta/10" role="group" aria-label={t.idiomaTitulo}>
      {(['es', 'en'] as const).map((i) => (
        <button
          key={i}
          aria-pressed={idioma === i}
          onClick={() => idioma !== i && cambiar()}
          className={cn(
            'min-h-9 min-w-11 rounded-full px-3 text-sm font-semibold uppercase',
            idioma === i ? 'bg-tinta text-crema' : 'text-tinta/80 hover:text-tinta',
          )}
        >
          {i}
        </button>
      ))}
    </div>
  );
}

/** Activar o silenciar la voz que lee el resumen. */
function BotonVozGlobal() {
  const [voz, setVoz] = useState(vozActiva());
  return (
    <button
      onClick={() => {
        cambiarVoz(!voz);
        setVoz(!voz);
      }}
      className="grid size-11 place-items-center rounded-full text-tinta/80 transition-colors hover:bg-tinta/5 hover:text-tinta active:bg-tinta/5"
      aria-label={voz ? 'Silenciar la voz' : 'Activar la voz'}
      aria-pressed={voz}
    >
      {voz ? <Volume2 className="size-6" /> : <VolumeX className="size-6" />}
    </button>
  );
}
