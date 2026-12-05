import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useSesion } from '@/datos/sesion';

/** El símbolo: un garabato hecho de un solo trazo. Viene de la plantilla Margen. */
export function Simbolo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn('size-7 shrink-0', className)} aria-hidden="true">
      <path
        d="M8 26c4-10 9-15 13-13s-3 10 2 11 7-9 9-12"
        fill="none"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31" cy="30" r="3" fill="currentColor" />
    </svg>
  );
}

/** El símbolo y el nombre, en texto vivo. */
export function Logo({ conNombre = true, nombreSiempre = false }: { conNombre?: boolean; nombreSiempre?: boolean }) {
  return (
    <a href="#" className="flex min-h-11 items-center gap-2 text-tinta" aria-label="Rescate del Abasto, inicio">
      <Simbolo />
      <span
        className={cn(
          'overflow-hidden text-lg font-semibold tracking-[-0.03em] whitespace-nowrap transition-[max-width,opacity] duration-300',
          // En un celular angosto, solo el símbolo: si no, los botones no entran.
          nombreSiempre ? 'max-w-48' : conNombre ? 'max-w-0 opacity-0 min-[480px]:max-w-48 min-[480px]:opacity-100' : 'max-w-0 opacity-0',
        )}
      >
        Rescate del Abasto
      </span>
    </a>
  );
}

/** Los enlaces llevan a las secciones de la portada; se cambian junto con ella (y con `secciones.ts`). */
const ENLACES: [string, string][] = [
  ['Video', '#video'],
  ['Cómo funciona', '#como-funciona'],
  ['A dónde va', '#a-donde-va'],
  ['Preguntas', '#preguntas'],
];

/**
 * El encabezado. Arriba ocupa todo el ancho y no tiene fondo; al bajar se
 * despega de los bordes y queda flotando como una píldora blanca con sombra,
 * y el logo se queda solo con el símbolo.
 *
 * «Entrar» lleva a la entrada de los convenios (con Google); con la sesión iniciada dice «Mis ofertas».
 */
export function Cabecera() {
  const { sesion } = useSesion();
  const entrar = sesion ? 'Mis ofertas' : 'Entrar';
  const [flota, setFlota] = useState(false);
  const [abierto, setAbierto] = useState(false);

  useEffect(() => {
    const mirar = () => setFlota(scrollY > 24);
    mirar();
    addEventListener('scroll', mirar, { passive: true });
    return () => removeEventListener('scroll', mirar);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 flex justify-center px-3">
      <div
        className={cn(
          'flex w-full items-center justify-between gap-4 transition-[max-width,margin,padding,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          flota
            ? 'mt-3 max-w-3xl rounded-full border border-hoja/70 bg-hoja/55 py-1.5 pr-1.5 pl-4 shadow-[var(--sombra-flotante)] backdrop-blur-xl backdrop-saturate-150'
            : 'mt-0 max-w-[1240px] rounded-none border border-transparent bg-transparent px-4 py-4 sm:px-6',
        )}
      >
        <Logo conNombre={!flota} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Principal">
          {ENLACES.map(([e, destino]) => (
            <a key={e} href={destino} className="flex min-h-11 items-center rounded-full px-3 text-[15px] text-tinta/80 transition-colors hover:bg-tinta/5 hover:text-tinta">
              {e}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href="#/convenio" className="hidden min-h-11 items-center rounded-full bg-boton-suave px-4 text-[15px] font-medium whitespace-nowrap sm:flex">
            {entrar}
          </a>
          <a href="#/" className="flex min-h-11 items-center rounded-full bg-tinta px-4 text-[15px] font-medium whitespace-nowrap text-crema">
            Probar la app
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-tinta/5 lg:hidden"
            aria-expanded={abierto}
            aria-label={abierto ? 'Cerrar el menú' : 'Abrir el menú'}
            onClick={() => setAbierto((a) => !a)}
          >
            {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {abierto ? (
        <nav className="absolute top-full right-3 left-3 mt-2 rounded-3xl bg-hoja p-2 shadow-[var(--sombra-flotante)] lg:hidden" aria-label="Principal">
          {ENLACES.map(([e, destino]) => (
            <a key={e} href={destino} className="flex min-h-12 items-center rounded-2xl px-4 text-base hover:bg-tinta/5" onClick={() => setAbierto(false)}>
              {e}
            </a>
          ))}
          {/* «Entrar» no entra en la barra del celular: va acá, separado de las secciones. */}
          <a
            href="#/convenio"
            className="mt-1 flex min-h-12 w-full items-center rounded-2xl border-t border-tinta/10 px-4 text-left text-base font-medium hover:bg-tinta/5"
            onClick={() => setAbierto(false)}
          >
            {entrar}
          </a>
        </nav>
      ) : null}
    </header>
  );
}
