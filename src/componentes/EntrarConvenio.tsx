import { useState, type FormEvent } from 'react';
import { LogIn, MailCheck } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { CONVENIOS } from '@/destino/convenios';
import { entrarConCorreo, entrarConGoogle, registrarse, unirme } from '@/datos/sesion';

/** Logo de Google para el botón de entrar (colores oficiales). */
function LogoGoogle() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

const campo = 'mt-1 h-12 w-full rounded-2xl border-2 border-regla bg-papel px-3 text-base focus:border-accion focus:outline-none';

/** Entrada de quien responde por un convenio: Google o correo y contraseña. */
export function EntrarConvenio() {
  const { t } = useIdioma();
  const [nueva, setNueva] = useState(false);
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);
  const [ocupado, setOcupado] = useState(false);

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setOcupado(true);
    setError(null);
    const r = nueva ? await registrarse(correo, clave) : await entrarConCorreo(correo, clave);
    setOcupado(false);
    if (r === 'confirmar') setEnviado(true);
    else if (r) setError(r);
  };

  const google = async () => {
    setError(null);
    const r = await entrarConGoogle();
    if (r) setError(r);
  };

  if (enviado)
    return (
      <section className="tarjeta space-y-3 p-5 text-center">
        <MailCheck className="mx-auto size-10 text-accion" aria-hidden />
        <p className="text-lg font-bold">{t.revisaCorreo(correo.trim())}</p>
        <button className="boton-claro w-full" onClick={() => setEnviado(false)}>
          {t.volver}
        </button>
      </section>
    );

  return (
    <section className="tarjeta space-y-4 p-5">
      <div>
        <h2 className="text-xl font-extrabold">{t.entrarTitulo}</h2>
        <p className="mt-1 text-sm text-tinta/70">{t.entrarFrase}</p>
      </div>

      <button className="boton-claro w-full" onClick={() => void google()}>
        <LogoGoogle />
        {t.conGoogle}
      </button>

      <div className="flex items-center gap-3 text-xs text-tinta/60">
        <span className="h-px flex-1 bg-regla" />
        {t.oCorreo}
        <span className="h-px flex-1 bg-regla" />
      </div>

      <form className="space-y-3" onSubmit={(e) => void enviar(e)}>
        <label className="block">
          <span className="text-sm font-semibold text-tinta/75">{t.correo}</span>
          <input className={campo} type="email" autoComplete="email" required value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-tinta/75">{t.clave}</span>
          <input
            className={campo}
            type="password"
            autoComplete={nueva ? 'new-password' : 'current-password'}
            minLength={6}
            required
            value={clave}
            onChange={(e) => setClave(e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-sm font-semibold text-alerta">
            {t.errorCuenta(error)}
          </p>
        )}
        <button className="boton w-full" disabled={ocupado}>
          <LogIn className="size-5" aria-hidden />
          {nueva ? t.crearCuenta : t.entrar}
        </button>
      </form>

      <button className="w-full text-sm font-semibold text-accion underline-offset-4 hover:underline" onClick={() => (setNueva(!nueva), setError(null))}>
        {nueva ? t.yaTengo : t.noTengo}
      </button>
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
