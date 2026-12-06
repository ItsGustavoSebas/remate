/**
 * El asistente de voz de toda la app (como el de GranoScan).
 *
 * Cada pantalla le cuenta qué se puede hacer en ella con `usePantalla`: su estado, sus acciones y sus
 * frases cortas. Cuando la persona habla o escribe, se intenta en este orden:
 *   1. lo de siempre (ayuda, repetir, idioma, voz, recorridos): sin internet y al instante;
 *   2. las frases cortas de la pantalla («toma la foto», «tres cajas») y abrir otra pantalla;
 *   3. la IA (función `asistente` de Supabase, con OpenAI), que entiende frases libres y elige acciones;
 *   4. sin IA (sin servidor, sin señal o sin clave), la pantalla hace lo que puede con lo dicho.
 *
 * La IA solo elige entre las acciones que la pantalla ofrece. Qué fruta puede ir a quién lo siguen
 * decidiendo las reglas escritas (`src/destino/seguridad.ts`): no hay acción para saltarlas.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Mic, SendHorizontal, Square, X } from 'lucide-react';
import { IDIOMAS, textosDe, useIdioma, type Idioma } from '@/i18n';
import { cn } from '@/lib/utils';
import { supabase } from '@/datos/almacen';
import { cambiarVoz, escuchar, hablar, puedeEscuchar } from '@/voz/voz';
import { normalizar } from '@/voz/ordenes';
import { Tour, type NombreTour } from './Tour';

export type Args = Record<string, unknown>;
/** Lo que devuelve una acción: un texto para decir, `false` si la pantalla ya habla por su cuenta, o nada. */
export type Salida = void | string | false;

export interface Accion {
  /** Para la IA: qué hace y qué args recibe. */
  descripcion: string;
  hacer: (args: Args) => Salida | Promise<Salida>;
}

export interface Pantalla {
  nombre: string;
  estado?: () => Record<string, unknown>;
  acciones?: () => Record<string, Accion>;
  /** Frases cortas, sin IA (la pantalla decide hasta qué largo). Devuelve true si ya atendió lo dicho. */
  reglas?: (normalizado: string, crudo: string) => boolean;
  /** Cuando no hay IA: lo que la pantalla puede hacer con una frase larga. */
  sinIA?: (crudo: string) => boolean;
  sugerencias?: () => string[];
  /** El botón del asistente sube (hay una barra fija abajo, como la de confirmar). */
  botonAlto?: () => boolean;
}

/** Todas las pantallas a las que se puede ir. `seccion` solo vale para la portada. */
export const DESTINOS = {
  portada: '#',
  casera: '#/',
  lotes: '#/lotes',
  convenio: '#/convenio',
  recojo: '#/recojo',
  resumen: '#/resumen',
  escenario: '#/escenario',
  calculadora: '#/economia',
  presentacion: '#/presentacion',
  presentacionVivo: '#/presentacion-en-vivo',
  laboratorio: '#/lab',
  prueba: '#/prueba',
} as const;
export type Destino = keyof typeof DESTINOS;
export const SECCIONES = ['video', 'como-funciona', 'historias', 'a-donde-va', 'preguntas', 'empezar'] as const;

interface ValorAsistente {
  registrar: (p: Pantalla) => () => void;
  decir: (texto: string) => void;
  /** Ejecuta una acción de la pantalla actual (la usan los recorridos). */
  accion: (nombre: string, args?: Args) => Promise<Salida>;
}

const Contexto = createContext<ValorAsistente>({ registrar: () => () => {}, decir: () => {}, accion: async () => undefined });
export const useAsistente = () => useContext(Contexto);

/** Registra la pantalla. Las funciones ven siempre lo último del componente. */
export function usePantalla(p: Pantalla) {
  const { registrar } = useAsistente();
  const ref = useRef(p);
  ref.current = p;
  useEffect(
    () =>
      registrar({
        get nombre() {
          return ref.current.nombre;
        },
        estado: () => ref.current.estado?.() ?? {},
        acciones: () => ref.current.acciones?.() ?? {},
        reglas: (a, b) => ref.current.reglas?.(a, b) ?? false,
        sinIA: (c) => ref.current.sinIA?.(c) ?? false,
        sugerencias: () => ref.current.sugerencias?.() ?? [],
        botonAlto: () => ref.current.botonAlto?.() ?? false,
      }),
    [registrar],
  );
}

/**
 * Dónde va el asistente. El micrófono aparece solo dentro de un rol: la casera (la cámara y sus lotes) o el
 * convenio (ofertas, recojo y resumen). En la portada, «Entrar», el escenario y la calculadora no: ahí todavía
 * no se eligió lado, o es una pantalla para mirar. En la presentación y los laboratorios no hay asistente.
 */
function lugarDelBoton(hash: string): 'rol' | 'sin-boton' | 'oculto' {
  const h = hash.replace(/^#\/?/, '').split('?')[0];
  if (h.startsWith('presentacion') || h === 'lab' || h === 'prueba') return 'oculto';
  if (hash.startsWith('#/') && ['', 'lotes', 'convenio', 'recojo', 'resumen', 'pizarra'].includes(h)) return 'rol';
  return 'sin-boton';
}

const PALABRAS_IDIOMA: [RegExp, Idioma][] = [
  [/\b(quechua|runasimi|qhichwa)\b/, 'qu'],
  [/\b(aymara|aimara|aymar)\b/, 'ay'],
  [/\b(guarani)\b/, 'gn'],
  [/\b(ingles|english)\b/, 'en'],
  [/\b(castellano|espanol|spanish)\b/, 'es'],
];

const PALABRAS_DESTINO: [RegExp, Destino][] = [
  [/\bpresentacion en vivo|live (demo )?presentation\b/, 'presentacionVivo'],
  [/\b(presentacion|diapositivas|slides|presentation)\b/, 'presentacion'],
  [/\b(mis lotes|lotes|my lots|lots)\b/, 'lotes'],
  [/\b(recojo|recoger|mapa|pickup|pick up|map)\b/, 'recojo'],
  [/\b(resumen|semana|summary|week)\b/, 'resumen'],
  [/\b(convenios?|ofertas?|partners?|offers?)\b/, 'convenio'],
  [/\b(escenario|stage)\b/, 'escenario'],
  [/\b(calculadora|cuentas|economia|calculator)\b/, 'calculadora'],
  [/\b(portada|inicio|pagina principal|home)\b/, 'portada'],
  [/\b(camara|camera)\b/, 'casera'],
  [/\b(laboratorio|lab)\b/, 'laboratorio'],
];

const VERBO_IR = /\b(abre|abrir|ir|ve|vamos|llevame|lleva|muestra|muestrame|mostrar|volver|vuelve|regresa|open|go|show|take me|back)\b/;

export function ProveedorAsistente({ children }: { children: ReactNode }) {
  const { t, idioma, elegir } = useIdioma();
  const a = t.asistente;
  const [hash, setHash] = useState(location.hash);
  const [activo, setActivo] = useState(false);
  const [pensando, setPensando] = useState(false);
  const [escuchando, setEscuchando] = useState(false);
  const [dicho, setDicho] = useState('');
  const [oido, setOido] = useState('');
  const [escrito, setEscrito] = useState('');
  const [tour, setTour] = useState<NombreTour | null>(null);
  const [, repintar] = useState(0);
  const pantalla = useRef<Pantalla | null>(null);
  const esperando = useRef<(() => void)[]>([]);
  const parar = useRef<() => void>(() => {});
  const iaCaidaHasta = useRef(0);
  const historial = useRef<{ quien: 'persona' | 'asistente'; texto: string }[]>([]);
  const idiomaRef = useRef(idioma);
  idiomaRef.current = idioma;
  const procesar = useRef<(texto: string) => Promise<void>>(async () => {});

  useEffect(() => {
    const alCambiar = () => setHash(location.hash);
    addEventListener('hashchange', alCambiar);
    return () => removeEventListener('hashchange', alCambiar);
  }, []);

  const registrar = useCallback((p: Pantalla) => {
    pantalla.current = p;
    repintar((n) => n + 1);
    esperando.current.splice(0).forEach((f) => f());
    return () => {
      if (pantalla.current === p) pantalla.current = null;
    };
  }, []);

  const decir = useCallback((texto: string, enIdioma?: Idioma) => {
    if (!texto) return;
    setDicho(texto);
    historial.current = [...historial.current, { quien: 'asistente' as const, texto }].slice(-6);
    hablar(texto, enIdioma ?? idiomaRef.current);
  }, []);

  /** Espera a que otra pantalla se registre (después de cambiar la dirección), como mucho `ms`. */
  const esperarPantalla = (ms = 1800) =>
    new Promise<void>((listo) => {
      const id = setTimeout(listo, ms);
      esperando.current.push(() => {
        clearTimeout(id);
        setTimeout(listo, 60);
      });
    });

  async function irA(destino: string, seccion?: string): Promise<Salida> {
    const d = DESTINOS[destino as Destino];
    if (!d) return a.noConozco;
    const lugar = a.lugares[destino as Destino];
    if (destino === 'portada') {
      const s = SECCIONES.find((x) => x === seccion);
      const yaEnPortada = !location.hash.startsWith('#/') && lugarDelBoton(location.hash) !== 'oculto';
      location.hash = s ? `#${s}` : '#';
      if (!yaEnPortada) await esperarPantalla();
      if (s) setTimeout(() => document.getElementById(s)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 120);
      else if (!yaEnPortada) scrollTo(0, 0);
      return a.abro(lugar);
    }
    if (location.hash.split('?')[0] === d) return a.abro(lugar);
    location.hash = d;
    await esperarPantalla();
    return a.abro(lugar);
  }

  function cambiarIdioma(nuevo: string): Salida {
    if (!IDIOMAS.some((i) => i.id === nuevo)) return a.noEntendi;
    elegir(nuevo as Idioma);
    decir(textosDe(nuevo as Idioma).asistente.idiomaListo, nuevo as Idioma);
    return false;
  }

  function voz(activa: boolean): Salida {
    if (!activa) {
      setDicho(a.vozApagada);
      cambiarVoz(false);
      return false;
    }
    cambiarVoz(true);
    return a.vozActiva;
  }

  function empezarTour(cual: string): Salida {
    const nombre: NombreTour = cual === 'convenio' || cual === 'completo' ? cual : 'casera';
    parar.current();
    setActivo(false);
    setTour(nombre);
    return false;
  }

  /** Las acciones de siempre, para la IA. */
  const globales = (): Record<string, Accion> => ({
    ir_a: {
      descripcion: `Abrir otra pantalla. args: {"destino": ${Object.keys(DESTINOS).map((d) => `"${d}"`).join(' | ')}, "seccion"?: ${SECCIONES.map((s) => `"${s}"`).join(' | ')} (solo con "portada")}. casera = la cámara de la casera (tomar la foto); lotes = los lotes de hoy de la casera; convenio = las ofertas para quien recibe; recojo = el mapa y la lista de recojo; resumen = la semana de un convenio; escenario = la pantalla grande con el mapa del mercado; calculadora = si cierran las cuentas del acopio; presentacion y presentacionVivo = las diapositivas; laboratorio y prueba = herramientas del equipo para entrenar la red.`,
      hacer: (x) => irA(String(x.destino ?? ''), x.seccion ? String(x.seccion) : undefined),
    },
    cambiar_idioma: {
      descripcion: 'Cambiar el idioma de toda la app. args: {"idioma": "es" (castellano) | "qu" (quechua) | "ay" (aymara) | "gn" (guaraní) | "en" (inglés)}',
      hacer: (x) => cambiarIdioma(String(x.idioma ?? '')),
    },
    voz: { descripcion: 'Apagar o prender la voz que lee en alto. args: {"activa": true | false}', hacer: (x) => voz(x.activa !== false) },
    empezar_recorrido: {
      descripcion:
        'Empezar un recorrido guiado que muestra la app paso a paso. args: {"cual": "casera" (tomar la foto, la visión, el destino) | "convenio" (ofertas, recojo y resumen de quien recibe) | "completo" (los dos)}',
      hacer: (x) => empezarTour(String(x.cual ?? 'casera')),
    },
    apagar_asistente: { descripcion: 'Cerrar el asistente. Sin args.', hacer: () => (setActivo(false), false) },
  });

  async function ejecutar(nombre: string, args: Args = {}): Promise<Salida> {
    const g = globales()[nombre];
    if (g) return g.hacer(args);
    const propia = pantalla.current?.acciones?.()[nombre];
    if (!propia) return a.noAqui;
    return propia.hacer(args);
  }

  async function ejecutarTodas(acciones: { nombre: string; args?: Args }[]) {
    let hablado: string | false | undefined;
    for (const [i, x] of acciones.entries()) {
      // Entre una acción y la siguiente, la pantalla se actualiza (por ejemplo, después de guardar el puesto).
      if (i > 0) await new Promise((listo) => setTimeout(listo, 80));
      const salida = await ejecutar(x.nombre, x.args ?? {});
      if (salida === false) hablado = false;
      else if (typeof salida === 'string' && hablado !== false) hablado = hablado ? `${hablado} ${salida}` : salida;
    }
    return hablado;
  }

  async function preguntarIA(crudo: string) {
    if (!supabase || !navigator.onLine || Date.now() < iaCaidaHasta.current) return null;
    const p = pantalla.current;
    const todas = { ...globales(), ...(p?.acciones?.() ?? {}) };
    setPensando(true);
    try {
      const { data, error } = await supabase.functions.invoke('asistente', {
        body: {
          texto: crudo,
          idioma: idiomaRef.current,
          pantalla: p?.nombre ?? '',
          estado: p?.estado?.() ?? {},
          acciones: Object.entries(todas).map(([nombre, x]) => ({ nombre, descripcion: x.descripcion })),
          historial: historial.current.slice(0, -1),
        },
      });
      if (error || !data || data.error) {
        iaCaidaHasta.current = Date.now() + 60_000; // un minuto sin insistir
        return null;
      }
      return data as { decir: string; acciones: { nombre: string; args: Args }[] };
    } catch {
      iaCaidaHasta.current = Date.now() + 60_000;
      return null;
    } finally {
      setPensando(false);
    }
  }

  procesar.current = async (crudo: string) => {
    const x = normalizar(crudo);
    if (!x) return;
    setOido(crudo);
    historial.current = [...historial.current, { quien: 'persona' as const, texto: crudo }].slice(-6);
    const p = pantalla.current;
    const palabras = x.split(' ').length;
    const dice = (re: RegExp) => re.test(x);

    // 1. Lo de siempre.
    if (palabras <= 3 && dice(/\b(cierra|cerrar|adios|chau|apagate|close|bye)\b/)) return setActivo(false);
    if (palabras <= 4 && dice(/\b(repite|repetir|otra vez|de nuevo|repeat|again)\b/)) return decir(dicho || a.ayuda);
    if (dice(/^(ayuda|help)$|\b(que puedo|que hago|no entiendo|what can)\b/)) return decir(a.ayuda);
    if (dice(/\b(apaga|silencia|mute|quita)\b.*\b(voz|sonido|voice|sound)\b|^(silencio|mute)$/)) return void voz(false);
    if (dice(/\b(activa|prende|enciende|turn on|unmute)\b.*\b(voz|sonido|voice|sound)\b/)) return decir(String(voz(true)));
    if (dice(/\b(recorrido|tour|como funciona|ensename|ensena|muestrame como|guiame por|how it works|show me how)\b/)) {
      const cual = dice(/\b(todo|completo|entero|full|whole)\b/)
        ? 'completo'
        : dice(/\b(convenio|recib\w*|comprador|quien recibe|partner|receiv\w*|buyer)\b/) || /^convenio|^recojo|^resumen/.test(p?.nombre ?? '')
          ? 'convenio'
          : 'casera';
      return void empezarTour(cual);
    }
    const lengua = PALABRAS_IDIOMA.find(([re]) => re.test(x));
    if (lengua && (palabras <= 4 || dice(/\b(cambia|habla|pon|ponlo|idioma|lengua|language|switch|speak)\b/))) return void cambiarIdioma(lengua[1]);

    // 2. Las frases cortas de la pantalla y abrir otra pantalla.
    if (p?.reglas?.(x, crudo)) return;
    const destino = PALABRAS_DESTINO.find(([re]) => re.test(x));
    if (destino && palabras <= 5 && (palabras <= 2 || VERBO_IR.test(x))) return decir(String(await irA(destino[1])));

    // 3. La IA.
    const r = await preguntarIA(crudo);
    if (!r) {
      // 4. Sin IA.
      if (p?.sinIA?.(crudo)) return;
      if (destino) return decir(String(await irA(destino[1])));
      return decir(supabase ? a.noEntendi : a.sinIA);
    }
    const hablado = await ejecutarTodas(r.acciones ?? []);
    if (hablado === false) {
      if (r.decir) setDicho(r.decir);
      return;
    }
    decir([r.decir, hablado].filter(Boolean).join(' ') || a.listo);
  };

  function oir() {
    if (escuchando) return parar.current();
    setEscuchando(true);
    setOido('');
    parar.current = escuchar(
      idiomaRef.current,
      (texto) => void procesar.current(texto),
      () => setEscuchando(false),
    );
  }

  function abrir() {
    setActivo(true);
    if (!dicho) decir(a.hola);
    // Desde un toque, el teléfono deja usar el micrófono.
    if (puedeEscuchar()) setTimeout(oir, 50);
  }

  function cerrar() {
    parar.current();
    setActivo(false);
  }

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const texto = escrito.trim();
    if (!texto) return;
    setEscrito('');
    void procesar.current(texto);
  }

  const accion = useCallback((nombre: string, args?: Args) => ejecutar(nombre, args), []); // eslint-disable-line react-hooks/exhaustive-deps
  const valor = useMemo(() => ({ registrar, decir, accion }), [registrar, decir, accion]);

  // Para las pruebas automáticas (solo en desarrollo): ejecutar acciones como si las eligiera la IA.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as unknown as Record<string, unknown>).__asistente = {
      ejecutar: (acciones: { nombre: string; args?: Args }[]) => ejecutarTodas(acciones),
      procesar: (texto: string) => procesar.current(texto),
      pantalla: () => pantalla.current?.nombre ?? null,
      estado: () => pantalla.current?.estado?.() ?? null,
      acciones: () => Object.keys({ ...globales(), ...(pantalla.current?.acciones?.() ?? {}) }),
      dicho: () => document.querySelector('[data-asistente-dicho]')?.textContent ?? '',
      tour: () => document.querySelector('[data-tour-paso]')?.getAttribute('data-tour-paso') ?? null,
    };
  });

  const lugar = lugarDelBoton(hash);
  const sugerencias = (pantalla.current?.sugerencias?.() ?? []).slice(0, 4);
  const alto = pantalla.current?.botonAlto?.() ?? false;
  const estado = pensando ? a.pensando : escuchando ? t.escuchando : !puedeEscuchar() ? a.sinDictado : a.tocaHablar;

  return (
    <Contexto.Provider value={valor}>
      {children}

      {tour && (
        <Tour
          nombre={tour}
          alTerminar={(completo) => {
            setTour(null);
            if (completo) decir(t.tour.fin);
          }}
        />
      )}

      {/* El mundo de la casera (`.margen`) sin caja propia: el botón y el panel toman sus colores, la letra y
          el botón vivo. `margen-asistente`: las hojas (`Hoja`) no se dibujan acá adentro. */}
      <div className="margen margen-asistente contents">
      {lugar === 'rol' && !tour && !activo && (
        // La posición va en un envoltorio: `.boton-vivo` pone el botón en `relative` (para su capa de fondo).
        // En el celular, sobre la barra de abajo (o sobre la de confirmar); en la PC, en la esquina de abajo a la derecha.
        <div className={cn('fixed right-4 z-40 sm:right-[max(1rem,calc(50%-17rem))] lg:right-8 lg:bottom-8', alto ? 'bottom-48' : 'bottom-28')}>
          <button
            type="button"
            onClick={abrir}
            aria-label={a.boton}
            data-asistente-boton
            className="boton-vivo grid size-16 place-items-center rounded-full bg-tinta text-crema ring-1 ring-tinta/10 shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.4),0_2px_6px_rgb(42_28_18/0.07),0_18px_40px_-18px_rgb(42_28_18/0.32)]"
          >
            <Mic className="size-7" aria-hidden />
          </button>
        </div>
      )}

      {lugar !== 'oculto' && !tour && activo && (
        <section
          aria-label={a.boton}
          className={cn(
            // En el celular, una hoja abajo (como `Hoja`); en la PC, una tarjeta en la esquina donde estaba el micrófono.
            'fixed inset-x-0 bottom-0 z-40 mx-auto max-w-xl rounded-t-[28px] bg-hoja px-5 pt-2.5 pb-[max(1rem,env(safe-area-inset-bottom))] text-tinta ring-1 ring-tinta/10',
            'shadow-[0_2px_6px_rgb(42_28_18/0.07),0_18px_40px_-18px_rgb(42_28_18/0.32)]',
            'lg:inset-x-auto lg:right-8 lg:bottom-8 lg:w-[27rem] lg:rounded-[28px] lg:pt-5',
          )}
        >
          <span className="mx-auto mb-2.5 block h-1.5 w-10 rounded-full bg-tinta/15 lg:hidden" aria-hidden />
          <div className="flex items-start gap-3">
            <p className="min-h-12 flex-1 text-[1.2rem] leading-snug font-semibold tracking-[-0.01em]" aria-live="polite" data-asistente-dicho>
              {dicho || a.hola}
            </p>
            <button
              type="button"
              onClick={cerrar}
              className="grid size-12 shrink-0 place-items-center rounded-full bg-tinta/[0.06] transition-colors hover:bg-tinta/10"
              aria-label={a.cerrar}
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <p className="mt-1 flex items-center gap-2 text-[15px] text-tinta/80">
            {(escuchando || pensando) && (
              <span className={cn('size-2.5 shrink-0 animate-pulse rounded-full motion-reduce:animate-none', escuchando ? 'bg-alerta' : 'bg-tinta')} aria-hidden />
            )}
            <span>
              {estado}
              {oido && !escuchando && !pensando && (
                <>
                  {' '}
                  {a.entendi} «{oido}»
                </>
              )}
            </span>
          </p>
          {sugerencias.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {sugerencias.map((frase) => (
                <button
                  key={frase}
                  type="button"
                  onClick={() => void procesar.current(frase)}
                  className="boton-vivo min-h-11 rounded-full bg-boton-suave px-4 text-[15px] font-semibold text-tinta shadow-[inset_0_-2px_0_0_rgb(42_28_18/0.12)] ring-1 ring-tinta/10"
                >
                  {frase}
                </button>
              ))}
            </div>
          )}
          <form className="mt-3 flex items-center gap-2" onSubmit={enviar}>
            <input
              value={escrito}
              onChange={(e) => setEscrito(e.target.value)}
              placeholder={a.escribe}
              aria-label={a.escribe}
              autoComplete="off"
              className="h-14 min-w-0 flex-1 rounded-2xl bg-hoja px-4 text-[17px] ring-1 ring-tinta/15 outline-none placeholder:text-tinta/60 focus:ring-2 focus:ring-tinta"
            />
            {escrito.trim() ? (
              <button className="boton-vivo grid size-14 shrink-0 place-items-center rounded-2xl bg-tinta text-crema shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.4)]" aria-label={a.enviar}>
                <SendHorizontal className="size-6" aria-hidden />
              </button>
            ) : (
              <button
                type="button"
                onClick={oir}
                disabled={!puedeEscuchar()}
                aria-label={escuchando ? a.dejarEscuchar : t.hablar}
                aria-pressed={escuchando}
                className={cn(
                  'boton-vivo grid size-14 shrink-0 place-items-center rounded-2xl text-crema shadow-[inset_0_-3px_0_0_rgb(0_0_0/0.4)] disabled:opacity-40',
                  escuchando ? 'bg-alerta' : 'bg-tinta',
                )}
              >
                {escuchando ? <Square className="size-5" fill="currentColor" aria-hidden /> : <Mic className="size-6" aria-hidden />}
              </button>
            )}
          </form>
        </section>
      )}
      </div>
    </Contexto.Provider>
  );
}
