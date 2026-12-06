import { useEffect, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { DibujoAbierto, Subrayado, type Dibujo } from '@/componentes/AMano';
import { BotonPrueba, LogoGoogle } from '@/componentes/EntrarConvenio';
import { useIdioma } from '@/i18n';
import { conServidor } from '@/datos/almacen';
import { entrarConGoogle, useSesion } from '@/datos/sesion';
import { cn } from '@/lib/utils';
import { Logo } from './Cabecera';
import { usePortada } from './textos';
import { Trama } from './Trama';

/*
 * «Entrar» (`#/entrar`): la puerta entre la portada y la app. Dos tarjetas, una por lado, y cada una
 * lleva directo al suyo: la casera, a la cámara (sin cuenta, solo su número de puesto); el convenio, a
 * Google y de vuelta a sus ofertas. Va en el mundo de la portada (kraft, `.margen`) porque todavía no
 * se eligió lado: después de tocar una tarjeta, todo es la app. `DESIGN.md`, «La portada».
 */

type Lado = 'casera' | 'recibe';

/**
 * Una tarjeta: el dibujo de ese lado, un título, un renglón y una sola acción, abajo. Toda la tarjeta
 * es el botón (responde como las puertas, `.boton-vivo`); la píldora clara de abajo dice qué pasa al tocar.
 * `pie`: una segunda acción debajo de la píldora (la cuenta de prueba). Como no puede ir un botón dentro de otro,
 * con pie la tarjeta es un bloque y la píldora es el botón, estirado a toda la tarjeta; el pie queda encima.
 */
function Tarjeta({
  lado,
  titulo,
  texto,
  accion,
  nota,
  pie,
  ...destino
}: {
  lado: Lado;
  titulo: string;
  texto: string;
  accion: ReactNode;
  nota?: ReactNode;
  pie?: ReactNode;
} & ({ href: string; onClick?: never; ocupado?: never } | { href?: never; onClick: () => void; ocupado: boolean })) {
  const casera = lado === 'casera';
  const dibujo: Dibujo = casera ? 'casera-puesto' : 'recibe-cajas';
  const clases = cn(
    'boton-vivo group flex w-full flex-1 flex-col items-center rounded-[28px] px-5 pt-6 pb-5 text-center shadow-[inset_0_-4px_0_0_rgb(42_28_18/0.18)] ring-1 ring-tinta/10 sm:px-8 sm:pt-8 sm:pb-7',
    casera ? 'bg-[color-mix(in_oklab,var(--casera)_55%,var(--hoja))]' : 'bg-[color-mix(in_oklab,var(--recibe)_55%,var(--hoja))]',
  );
  const pastilla =
    'inline-flex min-h-12 items-center gap-2.5 rounded-full bg-hoja px-6 text-base font-semibold text-tinta shadow-[inset_0_-2px_0_0_rgb(42_28_18/0.12)] ring-1 ring-tinta/10';
  const contenido = (boton: ReactNode) => (
    <>
      {/* Quien recibe camina a la derecha en el dibujo: se espeja para que los dos miren al centro. */}
      <DibujoAbierto
        entrada={casera ? 0 : 150}
        nombre={dibujo}
        acento={casera ? 'var(--casera)' : 'var(--recibe)'}
        className={cn('w-[170px] sm:w-[230px]', !casera && '-scale-x-100')}
      />
      <span className="titular mt-4 block text-[clamp(1.6rem,3vw,2.1rem)]">{titulo}</span>
      <span className="mt-2 block max-w-[32ch] text-base text-pretty text-tinta/80">{texto}</span>
      {nota}
      <span className="mt-auto flex w-full flex-col items-center pt-6">
        {boton}
        {pie && <span className="relative z-10 mt-3 flex flex-col items-center">{pie}</span>}
      </span>
    </>
  );

  if (pie) {
    // La píldora es el botón, estirado a toda la tarjeta (`after`): tocar la tarjeta sigue llevando a la acción principal.
    const estirado = "after:absolute after:inset-0 after:rounded-[28px] after:content-['']";
    return (
      <div className={cn(clases, 'relative cursor-pointer')}>
        {contenido(
          destino.href ? (
            <a href={destino.href} className={cn(pastilla, estirado)}>
              {accion}
            </a>
          ) : (
            <button type="button" className={cn(pastilla, estirado)} disabled={destino.ocupado} aria-busy={destino.ocupado} onClick={destino.onClick}>
              {accion}
            </button>
          ),
        )}
      </div>
    );
  }

  const boton = <span className={pastilla}>{accion}</span>;
  return destino.href ? (
    <a href={destino.href} className={clases}>
      {contenido(boton)}
    </a>
  ) : (
    <button type="button" className={clases} disabled={destino.ocupado} aria-busy={destino.ocupado} onClick={destino.onClick}>
      {contenido(boton)}
    </button>
  );
}

/** La tarjeta del convenio, según haya servidor y sesión: con sesión, a sus ofertas; sin ella, a Google. */
function TarjetaConvenio() {
  const { dentro, correo, prueba } = useSesion();
  const { t } = useIdioma();
  const [error, setError] = useState(false);
  const [ocupado, setOcupado] = useState(false);
  const tx = usePortada();
  const c = tx.cierre;
  const titulo = tx.entrar.convenio;
  const texto = tx.entrar.convenioTexto;
  const flecha = <ArrowUpRight className="size-5" />;

  if (!conServidor)
    return <Tarjeta lado="recibe" titulo={titulo} texto={texto} href="#/convenio" accion={<>{c.verOfertas} {flecha}</>} />;

  if (dentro)
    return (
      <Tarjeta
        lado="recibe"
        titulo={titulo}
        texto={texto}
        href="#/convenio"
        nota={
          <span className="mt-3 block max-w-full truncate text-[15px] text-tinta/80">
            {prueba ? (
              t.cuentaPrueba
            ) : (
              <>
                {c.entrasteComo} <span className="font-medium text-tinta">{correo}</span>
              </>
            )}
          </span>
        }
        accion={<>{c.verMisOfertas} {flecha}</>}
      />
    );

  const google = async () => {
    setError(false);
    setOcupado(true);
    if (await entrarConGoogle('#/convenio')) {
      setError(true);
      setOcupado(false);
    }
  };

  return (
    <Tarjeta
      lado="recibe"
      titulo={titulo}
      texto={texto}
      onClick={() => void google()}
      ocupado={ocupado}
      nota={
        error ? (
          <span role="alert" className="mt-3 flex items-start gap-2 text-left text-[15px] text-tinta">
            <DoodleIcon name="warning" size={18} className="mt-0.5 shrink-0" />
            {c.errorGoogle}
          </span>
        ) : null
      }
      accion={
        <>
          <LogoGoogle />
          {ocupado ? c.abriendoGoogle : c.entrarGoogle}
        </>
      }
      pie={
        <BotonPrueba className="flex min-h-12 items-center px-2 text-[15px] font-semibold text-tinta underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta disabled:opacity-60" />
      }
    />
  );
}

export function Entrar() {
  const tx = usePortada();
  const { dentro } = useSesion();
  const conPrueba = conServidor && !dentro;
  const e = tx.entrar;
  // Se llega desde la mitad de la portada: la vista empieza arriba.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="margen relative isolate flex min-h-dvh flex-col overflow-x-clip">
      <Trama className="top-0 left-0 h-[70%] w-full text-[var(--trama-papel)] [mask-image:linear-gradient(to_bottom,black_40%,transparent)]" />

      <header className="mx-auto flex w-full max-w-[1240px] items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Logo nombreSiempre />
        <a href="#" className="flex min-h-11 items-center gap-1.5 rounded-full px-3 text-[15px] text-tinta/80 transition-colors hover:bg-tinta/5 hover:text-tinta">
          <ArrowLeft className="size-4" aria-hidden="true" />
          {e.volver}
        </a>
      </header>

      <main className="mx-auto flex w-full max-w-[1000px] flex-1 flex-col px-4 pt-6 pb-10 sm:px-6 sm:pt-12">
        <div className="text-center">
          <h1 className="titular text-[clamp(2.4rem,6vw,4rem)]">
            {e.titular[0]}
            <Subrayado>{e.titular[1]}</Subrayado>
            {e.titular[2]}
          </h1>
          <p className="mx-auto mt-4 max-w-[34ch] text-lg text-tinta/80">{e.bajada}</p>
        </div>

        <div className="mt-10 flex flex-col gap-4 sm:mt-14 sm:flex-row sm:gap-6">
          <Tarjeta
            lado="casera"
            titulo={e.casera}
            texto={e.caseraTexto}
            href="#/"
            accion={
              <>
                {e.sinCuenta} <ArrowUpRight className="size-5" />
              </>
            }
            pie={conPrueba ? <span className="hidden h-12 sm:block" aria-hidden /> : undefined}
          />
          <TarjetaConvenio />
        </div>

        <p className="mt-6 text-center text-[15px] text-tinta/80">{tx.cierre.ejemplo}</p>
      </main>
    </div>
  );
}

