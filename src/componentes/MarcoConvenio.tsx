import { useState, type ReactNode } from 'react';
import { ArrowUpRight, ChevronDown, LogOut } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { IDIOMAS, useIdioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { conServidor, pendientes } from '@/datos/almacen';
import { salir, useSesion } from '@/datos/sesion';
import { elegirConvenio, setUniendo, useConvenioActual } from '@/datos/convenioActual';
import { Simbolo } from './Simbolo';
import { Hoja } from './Hoja';
import { OPCION, OPCION_ELEGIDA } from './Ficha';
import { BotonVozGlobal, Idioma } from './MarcoCasera';

/*
 * El marco de quien recibe, en el mundo de la portada (`.margen`), hermano del de la casera. En la PC, una cabecera
 * con todo a la vista: el logo, las tres secciones (ofertas, recojo y resumen), el convenio que representa (abre
 * «Tu convenio»), el idioma y la voz. En el celular, la cabecera compacta y abajo la cápsula de la landing.
 * Sin sesión (o sin convenio elegido) no hay secciones ni cápsula: solo la entrada.
 * `conBarra`: falso cuando la pantalla lleva su propia barra de acción (el detalle de una oferta en el celular).
 */

export type SeccionConvenio = 'ofertas' | 'recojo' | 'resumen';

export function MarcoConvenio({
  seccion,
  conBarra,
  enLinea,
  children,
}: {
  seccion: SeccionConvenio;
  conBarra: boolean;
  enLinea: boolean;
  children: ReactNode;
}) {
  const { t } = useIdioma();
  const { lista, dentro, pruebaLocal } = useSesion();
  const { actual, uniendo } = useConvenioActual();
  const [ajustes, setAjustes] = useState(false);
  // Las secciones, solo cuando ya hay a quién representar.
  const adentro = (!conServidor || (lista && dentro)) && Boolean(actual) && !uniendo;
  const secciones: { id: SeccionConvenio; texto: string; icono: string; href: string }[] = [
    { id: 'ofertas', texto: t.ofertas, icono: 'inbox', href: '#/convenio' },
    { id: 'recojo', texto: t.recojo, icono: 'map', href: '#/recojo' },
    { id: 'resumen', texto: t.resumen, icono: 'calendar', href: '#/resumen' },
  ];

  return (
    <div className="margen flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 bg-crema/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:py-4">
          <div className="flex min-w-0 items-center gap-1 lg:gap-8">
            <a href="#/convenio" className="flex min-h-11 min-w-11 shrink-0 items-center gap-2 text-tinta" aria-label={t.app}>
              <Simbolo />
              <span className={cn('text-lg font-semibold tracking-[-0.03em] whitespace-nowrap', adentro ? 'hidden lg:inline' : 'inline')}>{t.app}</span>
            </a>
            {adentro && (
              <nav className="hidden items-center gap-1 lg:flex" aria-label={t.principal}>
                {secciones.map((s) => (
                  <a
                    key={s.id}
                    href={s.href}
                    data-tour={`nav-${s.id === 'ofertas' ? 'convenio' : s.id}`}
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
            )}
            {/* En el celular, el convenio al lado del logo: abre «Tu convenio». */}
            {adentro && actual && (
              <button
                onClick={() => setAjustes(true)}
                aria-label={`${t.cambiarConvenio} (${actual.nombre})`}
                aria-haspopup="dialog"
                className="flex min-h-11 min-w-0 items-center gap-1 rounded-full px-3 text-[17px] font-semibold active:bg-tinta/5 lg:hidden"
              >
                <span className="truncate">{actual.nombre}</span>
                <ChevronDown className="size-4 shrink-0 text-tinta/70" aria-hidden />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1 lg:gap-2">
            <div className="hidden items-center gap-2 lg:flex">
              {adentro && actual && (
                <button
                  onClick={() => setAjustes(true)}
                  aria-haspopup="dialog"
                  aria-label={`${t.cambiarConvenio} (${actual.nombre})`}
                  className="flex min-h-11 items-center gap-2 rounded-full bg-hoja/70 px-4 text-[15px] font-semibold ring-1 ring-tinta/10 transition-colors hover:bg-hoja"
                >
                  {actual.nombre}
                  <span className="font-normal text-tinta/70">· {t.destinos[actual.destino]}</span>
                  <ChevronDown className="size-4 text-tinta/70" aria-hidden />
                </button>
              )}
              <Idioma />
              {/* La pantalla grande del escenario (para el jurado y el público): con el convenio, a la vista en la PC. */}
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

      {!enLinea && (
        <div role="status" className="mx-auto mb-2 flex w-[calc(100%-2rem)] max-w-[1240px] items-start gap-2 rounded-2xl bg-tinta px-4 py-3 text-[15px] text-crema">
          <DoodleIcon name="clouds" boilId="temblor" size={20} className="mt-0.5 shrink-0" />
          <span>
            {t.sinConexion}
            {pendientes() > 0 && ` (${pendientes()})`}
          </span>
        </div>
      )}

      {/* La cuenta de prueba local: que quede claro que sus respuestas no salen del teléfono. */}
      {pruebaLocal && adentro && (
        <div role="status" className="mx-auto mt-1 mb-2 flex w-[calc(100%-2rem)] max-w-[1240px] items-start gap-2.5 rounded-2xl bg-hoja/80 px-4 py-3 text-[15px] text-tinta ring-1 ring-tinta/15 sm:w-[calc(100%-3rem)]">
          <DoodleIcon name="flask" size={20} className="mt-0.5 shrink-0" />
          <span>{t.modoPruebaAviso}</span>
        </div>
      )}

      <main className={cn('flex-1', adentro && conBarra ? 'pb-28 lg:pb-16' : 'pb-8')}>{children}</main>

      {adentro && conBarra && (
        <nav className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden" aria-label={t.principal}>
          {/* Tres secciones: el ícono arriba y la palabra abajo, para que entren también en quechua o aymara. */}
          <div className="mx-auto flex max-w-md gap-1 rounded-[28px] border border-hoja/70 bg-hoja/75 p-1.5 shadow-[var(--sombra-flotante)] backdrop-blur-xl backdrop-saturate-150">
            {secciones.map((s) => (
              <a
                key={s.id}
                href={s.href}
                data-tour={`nav-${s.id === 'ofertas' ? 'convenio' : s.id}`}
                aria-current={seccion === s.id ? 'page' : undefined}
                className={cn(
                  'flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] px-1 text-[13px] leading-tight font-semibold',
                  seccion === s.id ? 'bg-tinta text-crema' : 'text-tinta/80 active:bg-tinta/5',
                )}
              >
                <DoodleIcon name={s.icono} boilId="temblor" size={20} className="shrink-0" />
                <span className="max-w-full truncate">{s.texto}</span>
              </a>
            ))}
          </div>
        </nav>
      )}

      {ajustes && <AjustesConvenio alCerrar={() => setAjustes(false)} />}
    </div>
  );
}

/**
 * «Tu convenio»: a quién representa (los de su cuenta, o todos en la demo local), representar otro, el idioma y la
 * cuenta (con quién entró y salir). Los convenios son de ejemplo, y lo dice.
 */
function AjustesConvenio({ alCerrar }: { alCerrar: () => void }) {
  const { t, idioma, elegir } = useIdioma();
  const { correo, prueba, pruebaLocal, dentro } = useSesion();
  const { disponibles, actual } = useConvenioActual();
  return (
    <Hoja titulo={t.tuConvenio} descripcion={t.tuConvenioDesc} alCerrar={alCerrar}>
      <div className="grid gap-2" role="radiogroup" aria-label={t.tuConvenio}>
        {disponibles.map((c) => (
          <button
            key={c.id}
            role="radio"
            aria-checked={actual?.id === c.id}
            onClick={() => {
              elegirConvenio(c.id);
              alCerrar();
            }}
            className={cn(OPCION, 'justify-between', actual?.id === c.id && OPCION_ELEGIDA)}
          >
            <span>{c.nombre}</span>
            <span className="text-[15px] font-normal text-tinta/70">{t.destinos[c.destino]}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-[15px] text-tinta/70">({t.ejemplo})</p>
      {conServidor && !pruebaLocal && (
        <button
          onClick={() => {
            setUniendo(true);
            alCerrar();
          }}
          className="mt-2 flex min-h-12 items-center gap-2 text-[17px] font-semibold underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta"
        >
          {t.otroConvenio}
        </button>
      )}

      <fieldset className="mt-6">
        <legend className="mb-2 text-[15px] font-semibold text-tinta/70">{t.idiomaTitulo}</legend>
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
      </fieldset>

      <div className="mt-6 divide-y divide-tinta/10 border-t border-tinta/10">
        {dentro && (
          <div className="flex min-h-14 items-center gap-3 py-2">
            <DoodleIcon name="user" size={24} className="shrink-0" />
            <span className="min-w-0 flex-1 text-[17px]">
              {prueba ? (
                pruebaLocal ? t.cuentaPruebaLocal : t.cuentaPrueba
              ) : (
                <>
                  {t.entrasteComo} <span className="font-semibold break-all">{correo}</span>
                </>
              )}
            </span>
            <button
              onClick={() => {
                void salir();
                alCerrar();
              }}
              className="flex min-h-12 shrink-0 items-center gap-1.5 rounded-full px-3 text-[17px] font-semibold hover:bg-tinta/5"
            >
              <LogOut className="size-5" aria-hidden />
              {t.salir}
            </button>
          </div>
        )}
        <a href="#/escenario" onClick={alCerrar} className="flex min-h-14 items-center gap-3 text-[17px] text-tinta/80">
          <DoodleIcon name="monitor" size={24} className="shrink-0" />
          <span className="flex-1">{t.pantallaEscenario}</span>
          <ArrowUpRight className="size-5 shrink-0 text-tinta/70" aria-hidden />
        </a>
      </div>
    </Hoja>
  );
}
