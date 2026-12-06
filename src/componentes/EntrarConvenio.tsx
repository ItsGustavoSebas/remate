import { useState } from 'react';
import { useIdioma } from '@/i18n';
import { CONVENIOS } from '@/destino/convenios';
import { entrarConGoogle, entrarDePrueba, unirme } from '@/datos/sesion';
import { cn } from '@/lib/utils';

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
 * (en «Entrar», un enlace discreto debajo de las tarjetas; aquí, el botón claro).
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

/** Entrada de quien responde por un convenio: con Google o, para mirar, con la cuenta de prueba. */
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
    <section className="tarjeta space-y-4 p-5">
      <div>
        <h2 className="text-xl font-extrabold">{t.entrarTitulo}</h2>
        <p className="mt-1 text-sm text-tinta/70">{t.entrarFrase}</p>
      </div>
      <button className="boton-claro w-full" disabled={ocupado} onClick={() => void google()}>
        <LogoGoogle />
        {t.conGoogle}
      </button>
      <div className="border-t border-regla pt-4">
        <p className="mb-2 text-sm text-tinta/70">{t.pruebaNota}</p>
        <BotonPrueba className="boton-claro w-full" />
      </div>
      {error && (
        <p role="alert" className="text-sm font-semibold text-alerta">
          {t.errorCuenta(error)}
        </p>
      )}
    </section>
  );
}

/** Con la cuenta ya creada: a qué convenio representa. */
export function UnirmeConvenio({ alTerminar }: { alTerminar?: () => void }) {
  const { t } = useIdioma();
  const [error, setError] = useState<string | null>(null);
  const elegir = async (id: string) => {
    const r = await unirme(id);
    if (r) setError(r);
    else alTerminar?.();
  };
  return (
    <section className="tarjeta space-y-3 p-5">
      <div>
        <h2 className="text-xl font-extrabold">{t.quienRepresentas}</h2>
        <p className="mt-1 text-sm text-tinta/70">{t.unirmeFrase}</p>
      </div>
      <div className="grid gap-2">
        {CONVENIOS.map((c) => (
          <button key={c.id} className="boton-claro justify-between text-left" onClick={() => void elegir(c.id)}>
            <span>{c.nombre}</span>
            <span className="text-sm font-normal text-tinta/65">{t.destinos[c.destino]}</span>
          </button>
        ))}
      </div>
      <p className="text-xs text-tinta/60">({t.ejemplo})</p>
      {error && (
        <p role="alert" className="text-sm font-semibold text-alerta">
          {t.errorCuenta(error)}
        </p>
      )}
      {alTerminar && (
        <button className="boton-claro w-full" onClick={alTerminar}>
          {t.volver}
        </button>
      )}
    </section>
  );
}
