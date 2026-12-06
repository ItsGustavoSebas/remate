import { useState } from 'react';
import { useIdioma } from '@/i18n';
import { CONVENIOS } from '@/destino/convenios';
import { entrarConGoogle, entrarDePrueba, unirme } from '@/datos/sesion';
import { cn } from '@/lib/utils';
import { DibujoAbierto, Subrayado } from './AMano';
import { OPCION } from './Ficha';
import { Trama } from '@/portada/Trama';

/** La trama de la portada detrás, suave y solo en la PC, como en las demás pantallas de la casera y el convenio. */
function Fondo() {
  return (
    <Trama className="top-0 left-1/2 -z-10 hidden h-[560px] w-screen -translate-x-1/2 text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)] lg:block" />
  );
}

/** Logo de Google para el botón de entrar (colores oficiales). */
export function LogoGoogle() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

/**
 * La cuenta de prueba: entra sin Google, como los convenios de ejemplo. `className` viste el botón según dónde va
 * (en «Entrar», un enlace discreto debajo de las tarjetas; en la entrada del convenio, el botón secundario).
 */
export function BotonPrueba({ className, volver }: { className?: string; volver?: string }) {
  const { t } = useIdioma();
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const entrar = async () => {
    setError(null);
    setOcupado(true);
    const r = await entrarDePrueba(volver);
    setOcupado(false);
    if (r) setError(r);
  };
  return (
    <>
      <button type="button" className={cn(className)} disabled={ocupado} aria-busy={ocupado} onClick={() => void entrar()}>
        {ocupado ? t.entrandoPrueba : t.entrarPrueba}
      </button>
      {error && (
        <p role="alert" className="mt-2 text-[15px] font-semibold text-alerta">
          {/anonymous/i.test(error) ? t.pruebaApagada : t.errorCuenta(error)}
        </p>
      )}
    </>
  );
}

/** El titular de la entrada, con su palabra subrayada a mano. */
function Titular({ partes }: { partes: readonly string[] }) {
  return (
    <h1 className="titular text-[clamp(2.4rem,5.5vw,3.8rem)] leading-[1.04] font-semibold tracking-[-0.025em]">
      {partes[0]}
      <Subrayado>{partes[1]}</Subrayado>
      {partes[2]}
    </h1>
  );
}

/**
 * La entrada de quien responde por un convenio, en el mundo de la portada: el dibujo de quien recibe, el titular,
 * por qué hace falta entrar, «Entrar con Google» y, para mirar, la cuenta de prueba.
 */
export function EntrarConvenio() {
  const { t } = useIdioma();
  const [error, setError] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const google = async () => {
    setError(null);
    setOcupado(true);
    const r = await entrarConGoogle();
    if (r) {
      setError(r);
      setOcupado(false);
    }
  };

  return (
    <section className="relative isolate mx-auto flex w-full max-w-[34rem] flex-col items-center px-4 pt-6 text-center sm:pt-12">
      <Fondo />
      <DibujoAbierto entrada={0} nombre="recibe-cajas" acento="var(--recibe)" className="w-[170px] -scale-x-100 sm:w-[210px]" />
      <div className="mt-6">
        <Titular partes={t.titularEntrarConvenio} />
      </div>
      <p className="mt-4 max-w-[40ch] text-lg text-tinta/80">{t.entrarFrase}</p>
      <button className="boton-vivo boton-principal mt-8 w-full sm:w-auto sm:px-10" disabled={ocupado} aria-busy={ocupado} onClick={() => void google()}>
        <span className="grid size-7 place-items-center rounded-full bg-hoja">
          <LogoGoogle />
        </span>
        {t.conGoogle}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-[15px] font-semibold text-alerta">
          {t.errorCuenta(error)}
        </p>
      )}
      <div className="mt-8 w-full border-t border-tinta/10 pt-6">
        <p className="text-[17px] text-tinta/80">{t.pruebaNota}</p>
        <BotonPrueba className="boton-vivo boton-secundario mt-4 w-full sm:w-auto sm:px-8" />
      </div>
      <p className="mt-6 text-[15px] text-tinta/70">({t.ejemplo})</p>
    </section>
  );
}

/**
 * Con la cuenta ya creada: a qué convenio representa. Para la demo elige la persona; en el mercado, quien administra.
 * Como las otras pantallas del convenio: el titular a la izquierda y, en la PC, la lista al lado (todo alineado a la
 * izquierda, sin mezclar con lo centrado).
 */
export function UnirmeConvenio({ alTerminar }: { alTerminar?: () => void }) {
  const { t } = useIdioma();
  const [error, setError] = useState<string | null>(null);
  const elegir = async (id: string) => {
    const r = await unirme(id);
    if (r) setError(r);
    else alTerminar?.();
  };
  return (
    <section className="relative isolate mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-8 px-4 pt-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-16 lg:pt-10">
      <Fondo />
      {/* El bloque mide lo que el titular: así el dibujo queda centrado debajo de él. */}
      <div className="lg:w-fit">
        <Titular partes={t.titularUnirme} />
        <p className="mt-4 max-w-[40ch] text-lg text-tinta/80">{t.unirmeFrase}</p>
        {/* El dibujo de quien recibe, quieto (sin la caída de entrada, que pasaba por encima del texto), mirando a la
            derecha, hacia la lista. Solo en la PC. */}
        <DibujoAbierto nombre="recibe-cajas" acento="var(--recibe)" className="mx-auto mt-10 hidden w-[340px] lg:block" />
      </div>
      <div className="lg:pt-24">
        <div className="grid gap-2">
          {CONVENIOS.map((c) => (
            <button key={c.id} className={cn(OPCION, 'justify-between')} onClick={() => void elegir(c.id)}>
              <span>{c.nombre}</span>
              <span className="text-[15px] font-normal text-tinta/70">{t.destinos[c.destino]}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[15px] text-tinta/70">({t.ejemplo})</p>
        {error && (
          <p role="alert" className="mt-3 text-[15px] font-semibold text-alerta">
            {t.errorCuenta(error)}
          </p>
        )}
        {alTerminar && (
          <button className="boton-vivo boton-secundario mt-6" onClick={alTerminar}>
            {t.volver}
          </button>
        )}
      </div>
    </section>
  );
}
