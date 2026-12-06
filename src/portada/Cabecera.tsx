import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Simbolo } from '@/componentes/Simbolo';
import { SelectorIdioma } from '@/componentes/SelectorIdioma';
import { useIdioma } from '@/i18n';
import { usePortada } from './textos';

export { Simbolo };

/**
 * El símbolo y el nombre, en texto vivo. `enCapsula`: la cabecera flota; el nombre se queda solo donde
 * entra (desde 1024 px) y en lo angosto queda el símbolo solo, para que entren el botón y el menú.
 */
export function Logo({ enCapsula = false, nombreSiempre = false }: { enCapsula?: boolean; nombreSiempre?: boolean }) {
  const tx = usePortada().cabecera;
  return (
    <a href="#" className="flex min-h-11 min-w-11 items-center gap-2 text-tinta" aria-label={tx.inicio}>
      <Simbolo />
      <span
        className={cn(
          'overflow-hidden text-lg font-semibold tracking-[-0.03em] whitespace-nowrap transition-[max-width,opacity] duration-300',
          // En un celular angosto, arriba, solo el símbolo: si no, el botón y el menú no entran.
          nombreSiempre
            ? 'max-w-48'
            : enCapsula
              ? 'max-w-0 opacity-0 lg:max-w-48 lg:opacity-100'
              : 'max-w-0 opacity-0 min-[480px]:max-w-48 min-[480px]:opacity-100',
        )}
      >
        Rescate del Abasto
      </span>
    </a>
  );
}

/**
 * Los enlaces llevan a las secciones de la portada; se cambian junto con ella (y con `secciones.ts`).
 * Sus nombres, en `textos`, `cabecera.enlaces`.
 */
const ENLACES = [
  ['demo', '#video'],
  ['recorrido', '#como-funciona'],
  ['aDondeVa', '#a-donde-va'],
  ['preguntas', '#preguntas'],
] as const;

/**
 * El encabezado. Arriba ocupa todo el ancho y no tiene fondo; al bajar se
 * despega de los bordes y queda flotando como una cápsula clara con sombra, **del ancho de su
 * contenido**: el logo, los enlaces y el botón, uno al lado del otro y sin huecos. En lo angosto, el
 * logo queda solo con el símbolo.
 *
 * Un solo «Entrar», en el gris cálido: lleva a `#/entrar`, donde se elige el lado (casera o convenio) y
 * de ahí directo al que corresponde. No compite con las dos puertas de la entrada.
 */
export function Cabecera() {
  const tx = usePortada().cabecera;
  const idiomaRotulo = useIdioma().t.elegirIdioma;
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
          'flex items-center transition-[margin,padding,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          flota
            ? 'mt-3 w-auto gap-2 rounded-full border border-hoja/70 bg-hoja/55 py-1.5 pr-1.5 pl-4 shadow-[var(--sombra-flotante)] backdrop-blur-xl backdrop-saturate-150'
            : 'mt-0 w-full max-w-[1240px] justify-between gap-4 rounded-none border border-transparent bg-transparent px-4 py-4 sm:px-6',
        )}
      >
        <Logo enCapsula={flota} />

        <nav className="hidden items-center gap-1 lg:flex" aria-label={tx.principal}>
          {ENLACES.map(([e, destino]) => (
            <a key={e} href={destino} className="flex min-h-11 items-center rounded-full px-3 text-[15px] text-tinta/80 transition-colors hover:bg-tinta/5 hover:text-tinta">
              {tx.enlaces[e]}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* El idioma, en lo ancho: en lo angosto va en el menú, para que entren el botón y el menú. */}
          <SelectorIdioma className="hidden text-[15px] font-medium text-tinta/80 hover:bg-tinta/5 hover:text-tinta sm:grid" />
          <a href="#/entrar" className="boton-vivo flex min-h-11 items-center rounded-full bg-boton-suave px-5 text-[15px] font-medium whitespace-nowrap text-tinta">
            {tx.entrar}
          </a>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full hover:bg-tinta/5 lg:hidden"
            aria-expanded={abierto}
            aria-label={abierto ? tx.cerrarMenu : tx.abrirMenu}
            onClick={() => setAbierto((a) => !a)}
          >
            {abierto ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {abierto ? (
        <nav className="absolute top-full right-3 left-3 mt-2 rounded-3xl bg-hoja p-2 shadow-[var(--sombra-flotante)] lg:hidden" aria-label={tx.principal}>
          {ENLACES.map(([e, destino]) => (
            <a key={e} href={destino} className="flex min-h-12 items-center rounded-2xl px-4 text-base hover:bg-tinta/5" onClick={() => setAbierto(false)}>
              {tx.enlaces[e]}
            </a>
          ))}
          {/* El idioma, en lo angosto: aquí, al final del menú. */}
          <div className="mt-1 flex min-h-12 items-center justify-between gap-3 rounded-2xl border-t border-tinta/10 pr-1 pl-4">
            <span className="text-base text-tinta/80">{idiomaRotulo}</span>
            <SelectorIdioma className="text-base text-tinta hover:bg-tinta/5" />
          </div>
        </nav>
      ) : null}
    </header>
  );
}
