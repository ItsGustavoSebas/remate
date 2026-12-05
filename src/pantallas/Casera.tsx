import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Ban, Brain, Camera as IconoCamara, Check, ImageUp, Loader2, Minus, Plus, RotateCcw, Sparkles } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn, kg } from '@/lib/utils';
import type { Analisis, CausaDescarte, Defecto, Destino, Etapa, Fruta, Lote, Producto } from '@/tipos';
import { DEFECTOS, DESTINOS_APTITUD, ETAPAS, PRODUCTOS } from '@/tipos';
import { analizar, cargarImagen, miniatura } from '@/vision/analizar';
import { rasgosLote, vidaUtil } from '@/reglas';
import { guardarLote, nuevoId, useLotes, useOrdenador } from '@/datos/almacen';
import { actualizarUbicacion, ubicacionGuardada } from '@/datos/ubicacion';
import { cuenta, useAhora, ventana } from '@/datos/tiempo';
import { convenio } from '@/destino/convenios';
import { opciones, rutaDe } from '@/destino/ordenador';
import { aptitud, destinoConAptitud, leerModeloAptitud, razonesAptitud } from '@/destino/aptitud';
import { Recomendacion } from '@/componentes/Recomendacion';
import { FotoMarcada, COLOR_ETAPA } from '@/componentes/FotoMarcada';
import { Hoja } from '@/componentes/Hoja';
import { BotonVoz } from '@/componentes/BotonVoz';
import { hablar } from '@/voz/voz';
import type { Orden } from '@/voz/ordenes';

type Paso = 'camara' | 'analizando' | 'resultado' | 'publicado';
type Resultado = Analisis & { canvas: HTMLCanvasElement };

const EJEMPLOS = ['/ejemplos/tomates.jpg', '/ejemplos/bananas.jpg', '/ejemplos/mandarinas.jpg'];

export function Casera() {
  const { t, idioma } = useIdioma();
  const [puesto, setPuesto] = useState(() => localStorage.getItem('remate:puesto') || '');
  const [paso, setPaso] = useState<Paso>('camara');
  const [res, setRes] = useState<Resultado | null>(null);
  const [frutas, setFrutas] = useState<Fruta[]>([]);
  const [producto, setProducto] = useState<Producto>('tomate');
  const [cajas, setCajas] = useState(1);
  const [elegido, setElegido] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [fruta, setFruta] = useState<number | null>(null);
  const [verRegla, setVerRegla] = useState(false);
  const [publicado, setPublicado] = useState<Lote | null>(null);
  const [causa, setCausa] = useState<CausaDescarte | null>(null);
  const [eligiendoCausa, setEligiendoCausa] = useState(false);
  const fuenteRef = useRef<CanvasImageSource | null>(null);
  const camaraRef = useRef<{ capturar: () => HTMLCanvasElement | null } | null>(null);
  // La ubicación del puesto se pide al abrir y con cada foto, para que esté lista al publicar (sin esperar al GPS).
  const conFoto = paso === 'resultado';
  useEffect(() => {
    if (puesto) void actualizarUbicacion();
  }, [puesto, conFoto]);

  // Cálculos a partir de las frutas (con las correcciones de la casera).
  const rasgos = useMemo(() => rasgosLote(producto, frutas, cajas), [producto, frutas, cajas]);
  const { etapas, kilos } = rasgos;
  const defectos = rasgos.defectos!;
  const conteo = etapas.verde + etapas.punto + etapas.madura + etapas.pasada;
  const vida = vidaUtil(etapas, defectos);
  const porRevisar = frutas.filter((f) => f.revisar && !f.corregida).length;
  const podridas = defectos.moho + defectos.podredumbre;

  // Aptitud por destino (aprendida de cajas etiquetadas; si no hay modelo, manda la jerarquía).
  const modeloApt = useMemo(() => leerModeloAptitud(), []);
  const apt = useMemo(() => (modeloApt ? aptitud(modeloApt, rasgos) : null), [modeloApt, rasgos]);

  // Seguridad (reglas) y orden de los convenios (aprendido).
  const ahora = useAhora(5000);
  const { modelo, kilosHoy } = useOrdenador(useLotes(), ahora);
  const ops = useMemo(() => opciones(rasgos, modelo, kilosHoy, apt), [rasgos, modelo, kilosHoy, apt]);
  const ruta = rutaDe(ops, elegido ?? undefined);
  const primero = ops.find((o) => o.convenio.id === ruta[0]);

  const procesar = useCallback(
    async (fuente: CanvasImageSource, productoFijo?: Producto) => {
      fuenteRef.current = fuente;
      setPaso('analizando');
      setAviso(null);
      await new Promise((r) => setTimeout(r, 30));
      const r = await analizar(fuente, productoFijo);
      if (r.control.problemas.length && !productoFijo) setAviso(t[r.control.problemas[0]]);
      if (!r.frutas.length) {
        setAviso(t.sinFrutas);
        hablar(t.sinFrutas, idioma);
        setPaso('camara');
        return;
      }
      setRes(r);
      setFrutas(r.frutas);
      setProducto(r.producto);
      setElegido(null);
      setCausa(null);
      setVerRegla(false);
      setPaso('resultado');
    },
    [t, idioma],
  );

  const leer = () => {
    if (podridas > 0) return hablar(t.peligroAviso(podridas, t.defecto[defectos.moho ? 'moho' : 'podredumbre'].toLowerCase()), idioma);
    if (rasgos.dudas) return hablar(t.dudaAviso(rasgos.dudas), idioma);
    if (primero) hablar(t.leerAnalisis(conteo, t.producto(producto, conteo), t.vidas[vida], primero.convenio.nombre, t.pago(primero.pago)), idioma);
  };

  // Al llegar al resultado, lo leemos en voz alta.
  useEffect(() => {
    if (paso !== 'resultado' || !res) return;
    leer();
    // Solo al entrar al resultado o al cambiar de producto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paso, res, producto]);

  const cambiarProducto = (p: Producto) => {
    setProducto(p);
    localStorage.setItem('remate:producto', p);
    if (fuenteRef.current) void procesar(fuenteRef.current, p);
  };

  /** La casera miró la unidad: su etapa manda y las dudas de la IA quedan resueltas. */
  const corregir = (i: number, etapa: Etapa) => {
    setFrutas((fs) => fs.map((f, k) => (k === i ? { ...f, etapa, dudas: [], revisar: false, corregida: true } : f)));
    setFruta(null);
  };

  const alternarDefecto = (i: number, d: Defecto) =>
    setFrutas((fs) =>
      fs.map((f, k) => {
        if (k !== i) return f;
        const tiene = f.defectos.includes(d) || f.dudas.includes(d);
        const defectos = tiene ? f.defectos.filter((x) => x !== d) : [...f.defectos, d];
        return { ...f, defectos, dudas: f.dudas.filter((x) => x !== d), dano: defectos.some((x) => x === 'golpe' || x === 'herida' || x === 'podredumbre'), corregida: true, revisar: false };
      }),
    );

  const publicar = async () => {
    if (!res) return;
    if (!ruta.length && !causa) return;
    const u = ubicacionGuardada();
    const lote: Lote = {
      ...rasgos,
      id: nuevoId(),
      puesto,
      cajas,
      conteo,
      vida,
      creado: Date.now(),
      foto: miniatura(res.canvas),
      // Lo que va al relleno no se ofrece a ningún convenio.
      ruta: causa ? [] : ruta,
      respuestas: [],
      estado: 'ofrecido',
      ...(causa ? { causaDescarte: causa } : {}),
      ...(u ? { ubicacion: { lat: u.lat, lng: u.lng, precision: u.precision } } : {}),
    };
    await guardarLote(lote);
    localStorage.setItem('remate:producto', producto);
    setPublicado(lote);
    setPaso('publicado');
    hablar(causa ? t.descartadoListo : t.leerAvisado(convenio(ruta[0])?.nombre ?? ''), idioma);
  };

  const otra = () => {
    setPaso('camara');
    setRes(null);
    setFrutas([]);
    setCajas(1);
    setPublicado(null);
    setAviso(null);
    setCausa(null);
  };

  const alOrdenar = (o: Orden) => {
    if (o.tipo === 'foto' && paso === 'camara') {
      const c = camaraRef.current?.capturar();
      if (c) void procesar(c);
      return true;
    }
    if (paso === 'resultado') {
      if (o.tipo === 'confirmar') return void publicar(), true;
      if (o.tipo === 'cancelar') return otra(), true;
      if (o.tipo === 'cajas') return setCajas(Math.max(1, Math.round(o.valor))), true;
      if (o.tipo === 'destino') {
        const op = ops.find((x) => x.convenio.destino === o.valor && !x.impedimento);
        if (op) setElegido(op.convenio.id), hablar(op.convenio.nombre, idioma);
        else hablar(`${t.noPuede}: ${t.destinos[o.valor]}`, idioma);
        return true;
      }
      if (o.tipo === 'producto') return cambiarProducto(o.valor), true;
      if (o.tipo === 'leer') return leer(), true;
    }
    if (paso === 'publicado' && (o.tipo === 'foto' || o.tipo === 'cancelar')) return otra(), true;
    return false;
  };

  if (!puesto) return <ElegirPuesto alGuardar={setPuesto} />;

  return (
    <div className="pb-6">
      {paso === 'camara' && (
        <section className="space-y-4">
          <div>
            <p className="ceja">
              {t.puesto} {puesto}
            </p>
            <h1 className="mt-1 text-3xl font-extrabold">{t.tituloCamara}</h1>
            <p className="mt-1 text-tinta/70">{t.fraseCamara}</p>
          </div>
          {aviso && <Aviso texto={aviso} />}
          <Camara ref={camaraRef} alCapturar={(c) => void procesar(c)} />
          <div className="grid grid-cols-2 gap-2">
            <label className="boton-claro cursor-pointer">
              <ImageUp className="size-5" aria-hidden />
              {t.elegirFoto}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) void procesar(await cargarImagen(URL.createObjectURL(f)));
                  e.target.value = '';
                }}
              />
            </label>
            <button
              className="boton-claro"
              onClick={async () => void procesar(await cargarImagen(EJEMPLOS[Math.floor(Math.random() * EJEMPLOS.length)]))}
            >
              <Sparkles className="size-5" aria-hidden />
              {t.fotoEjemplo}
            </button>
          </div>
        </section>
      )}

      {paso === 'analizando' && (
        <section className="grid min-h-[60dvh] place-items-center text-center" aria-live="polite">
          <div>
            <Loader2 className="mx-auto size-12 animate-spin text-accion" aria-hidden />
            <p className="mt-4 text-lg font-semibold">{t.analizando}</p>
          </div>
        </section>
      )}

      {paso === 'resultado' && res && (
        <section className="space-y-4">
          {aviso && <Aviso texto={aviso} />}
          <div className="relative">
            <FotoMarcada
              foto={res.canvas}
              ancho={res.ancho}
              alto={res.alto}
              frutas={frutas}
              verRegla={verRegla}
              seleccionada={fruta}
              alTocar={(i) => setFruta(i)}
            />
            <button
              onClick={() => setVerRegla((v) => !v)}
              aria-pressed={verRegla}
              className={cn(
                'absolute left-3 top-3 min-h-11 rounded-full px-4 text-sm font-semibold shadow',
                verRegla ? 'bg-tinta text-white' : 'bg-hoja/95 text-tinta',
              )}
            >
              {verRegla ? t.comparacion : res.metodo === 'red' ? t.red : t.comparacion}
            </button>
          </div>

          <Leyenda etapas={etapas} defectos={defectos} />

          {porRevisar > 0 && (
            <p className="flex items-center gap-2 rounded-2xl bg-alerta-suave px-4 py-3 text-sm font-semibold text-alerta">
              <AlertTriangle className="size-5 shrink-0" aria-hidden />
              {t.revisar(porRevisar)}. {t.tocaRevisar}
            </p>
          )}

          <Comparacion res={res} frutas={frutas} />

          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Producto">
            {PRODUCTOS.map((p) => (
              <button
                key={p}
                role="radio"
                aria-checked={producto === p}
                onClick={() => cambiarProducto(p)}
                className={cn(
                  'min-h-11 rounded-full border-2 px-4 text-sm font-semibold capitalize',
                  producto === p ? 'border-accion bg-accion text-white' : 'border-regla bg-hoja',
                )}
              >
                {t.producto(p)}
              </button>
            ))}
          </div>

          <div className="tarjeta divide-y divide-regla">
            <Fila etiqueta={t.cajas(cajas)} valor={kg(kilos)} nota={`${t.frutas(conteo)} ${t.visibles}`}>
              <Contador valor={cajas} alCambiar={setCajas} min={1} etiqueta={t.cajas(cajas)} />
            </Fila>
            <Fila etiqueta={t.vida} valor={t.vidas[vida]} />
          </div>

          {podridas > 0 && <Aviso texto={t.peligroAviso(podridas, t.defecto[defectos.moho ? 'moho' : 'podredumbre'].toLowerCase())} />}
          {!!rasgos.dudas && <Aviso texto={t.dudaAviso(rasgos.dudas)} />}
          {podridas === 0 && etapas.pasada > 0 && etapas.pasada < conteo / 2 && (
            <p className="rounded-2xl bg-accion-suave px-4 py-3 text-sm font-semibold text-accion">{t.pasadaAviso(etapas.pasada)}</p>
          )}

          {apt && modeloApt && <Aptitud apt={apt} razones={razonesAptitud(modeloApt, rasgos, destinoConAptitud(rasgos, modeloApt))} n={modeloApt.n} />}

          {causa ? (
            <div className="tarjeta space-y-2 p-4">
              <p className="flex items-center gap-2 font-titular text-xl font-extrabold">
                <Ban className="size-5 text-alerta" aria-hidden /> {t.destinos.descarte}: {t.causas[causa]}
              </p>
              <p className="text-sm text-tinta/70">{t.avisoDescarte}</p>
              <button className="boton-claro" onClick={() => setCausa(null)}>
                ← {t.destino}
              </button>
            </div>
          ) : (
            <Recomendacion ops={ops} ruta={ruta} alElegir={setElegido} />
          )}
          {!causa && (
            <button className="boton-claro w-full text-sm" onClick={() => setEligiendoCausa(true)}>
              <Ban className="size-4" aria-hidden /> {t.noSirve}
            </button>
          )}

          <div className="sticky bottom-24 z-10 grid grid-cols-[auto_1fr] gap-2 rounded-3xl bg-papel/90 py-2 backdrop-blur">
            <button className="boton-claro" onClick={otra} aria-label={t.otraFoto}>
              <RotateCcw className="size-5" aria-hidden />
            </button>
            <button className="boton text-lg" onClick={() => void publicar()} disabled={!ruta.length && !causa}>
              <Check className="size-6" aria-hidden />
              {t.confirmar}
            </button>
          </div>

          {fruta !== null && (
            <Hoja titulo={`${t.etapa[frutas[fruta].etapa]} · ${Math.round(frutas[fruta].confianza * 100)} %`} alCerrar={() => setFruta(null)}>
              {frutas[fruta].afectado >= 0.05 && <p className="mb-2 text-sm text-tinta/70">{t.afectado(Math.round(frutas[fruta].afectado * 100))}</p>}
              <div className="grid grid-cols-2 gap-2">
                {ETAPAS.map((e) => (
                  <button
                    key={e}
                    onClick={() => corregir(fruta, e)}
                    className={cn(
                      'flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 text-left font-semibold',
                      frutas[fruta].etapa === e ? 'border-tinta' : 'border-regla',
                    )}
                  >
                    <span className="size-5 shrink-0 rounded-full border-4" style={{ borderColor: COLOR_ETAPA[e] }} aria-hidden />
                    {t.etapa[e]}
                  </button>
                ))}
              </div>
              <p className="mb-1 mt-4 text-sm font-semibold text-tinta/70">{t.defectos}</p>
              <div className="flex flex-wrap gap-2">
                {DEFECTOS.filter((d) => (d === 'verdeo' || d === 'brote' ? producto === 'papa' || producto === 'cebolla' : true)).map((d) => {
                  const f = frutas[fruta];
                  const tiene = f.defectos.includes(d);
                  const duda = f.dudas.includes(d);
                  return (
                    <button
                      key={d}
                      aria-pressed={tiene}
                      onClick={() => alternarDefecto(fruta, d)}
                      className={cn(
                        'min-h-11 rounded-full border-2 px-4 text-sm font-semibold',
                        tiene ? 'border-alerta bg-alerta-suave text-alerta' : duda ? 'border-dashed border-alerta' : 'border-regla',
                      )}
                    >
                      {t.defecto[d]}
                      {duda && ' ?'}
                    </button>
                  );
                })}
              </div>
            </Hoja>
          )}

          {eligiendoCausa && (
            <Hoja titulo={t.causaDescarte} alCerrar={() => setEligiendoCausa(false)}>
              <p className="mb-3 text-sm text-tinta/70">{t.avisoDescarte}</p>
              <div className="grid gap-2">
                {(Object.keys(t.causas) as CausaDescarte[]).map((c) => (
                  <button
                    key={c}
                    className="flex min-h-14 items-center rounded-2xl border-2 border-regla px-4 text-left font-semibold"
                    onClick={() => {
                      setCausa(c);
                      setEligiendoCausa(false);
                    }}
                  >
                    {t.causas[c]}
                  </button>
                ))}
              </div>
            </Hoja>
          )}
        </section>
      )}

      {paso === 'publicado' && publicado && (
        <section className="space-y-4 pt-2 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-ok-suave text-ok">
            <Check className="size-10" aria-hidden />
          </div>
          <p className="text-lg">
            {t.cajas(publicado.cajas)} · {t.producto(publicado.producto)} · {kg(publicado.kilos)}
          </p>
          <h1 className="text-3xl font-extrabold">
            {publicado.causaDescarte ? t.descartadoListo : `${t.avisado} ${convenio(publicado.ruta[0])?.nombre}`}
          </h1>
          {!publicado.causaDescarte && <p className="text-sm text-tinta/65">({t.ejemplo})</p>}
          {publicado.ruta[1] && !convenio(publicado.ruta[0])?.autoAcepta && (
            <p className="text-tinta/75">{t.siNoResponde(cuenta(ventana()), convenio(publicado.ruta[1])?.nombre ?? '')}</p>
          )}
          <div className="grid gap-2 pt-2">
            <button className="boton text-lg" onClick={otra}>
              {t.otraFoto}
            </button>
            <a className="boton-claro" href="#/lotes">
              {t.misLotes}
            </a>
          </div>
        </section>
      )}

      {paso !== 'analizando' && <BotonVoz alOrdenar={alOrdenar} alto={paso === 'resultado'} />}
    </div>
  );
}

function ElegirPuesto({ alGuardar }: { alGuardar: (p: string) => void }) {
  const { t } = useIdioma();
  const [valor, setValor] = useState('');
  return (
    <form
      className="space-y-4 pt-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valor.trim()) return;
        localStorage.setItem('remate:puesto', valor.trim());
        alGuardar(valor.trim());
      }}
    >
      <h1 className="text-3xl font-extrabold">{t.elegirPuesto}</h1>
      <p className="text-tinta/70">{t.elegirPuestoFrase}</p>
      <input
        inputMode="numeric"
        autoFocus
        value={valor}
        onChange={(e) => setValor(e.target.value.replace(/[^0-9A-Za-z-]/g, '').slice(0, 6))}
        className="h-20 w-full rounded-3xl border-2 border-regla bg-hoja text-center font-titular text-4xl font-extrabold outline-none focus:border-accion"
        aria-label={t.puesto}
        placeholder="112"
      />
      <button className="boton w-full text-lg" disabled={!valor.trim()}>
        {t.guardar}
      </button>
    </form>
  );
}

function Aviso({ texto }: { texto: string }) {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-2xl bg-alerta-suave px-4 py-3 text-sm font-semibold text-alerta">
      <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
      {texto}
    </p>
  );
}

function Aptitud({ apt, razones, n }: { apt: Record<Destino, number>; razones: ReturnType<typeof razonesAptitud>; n: number }) {
  const { t } = useIdioma();
  const mejor = DESTINOS_APTITUD.reduce((a, d) => (apt[d] > apt[a] ? d : a), DESTINOS_APTITUD[0]);
  return (
    <section className="tarjeta space-y-2 p-4" aria-label={t.aptitudTitulo}>
      <p className="flex items-center gap-1.5 text-sm font-semibold text-tinta/70">
        <Brain className="size-4" aria-hidden /> {t.aptitudTitulo}
      </p>
      <ul className="grid grid-cols-4 gap-1 text-center text-xs">
        {DESTINOS_APTITUD.map((d) => (
          <li key={d} className={cn('rounded-xl py-1.5', d === mejor && 'bg-accion-suave font-bold text-accion')}>
            <span className="block font-titular text-lg font-extrabold">{Math.round(apt[d] * 100)} %</span>
            {t.destinos[d]}
          </li>
        ))}
      </ul>
      {razones.length > 0 && <p className="text-xs text-tinta/70">{razones.map((r) => t.rasgoAptitud(r.rasgo, r.signo, r.valor)).filter(Boolean).join(' · ')}</p>}
      {mejor === 'descarte' && <p className="text-xs font-semibold text-alerta">{t.aptitudSugiereDescarte}</p>}
      <p className="text-xs text-tinta/60">{t.aptitudFrase(n)}</p>
    </section>
  );
}

function Leyenda({ etapas, defectos }: { etapas: Record<Etapa, number>; defectos: Record<Defecto, number> }) {
  const { t } = useIdioma();
  const total = Math.max(1, etapas.verde + etapas.punto + etapas.madura + etapas.pasada);
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded-full bg-tinta/10" aria-hidden>
        {ETAPAS.map((e) => (
          <div key={e} style={{ width: `${(etapas[e] / total) * 100}%`, background: COLOR_ETAPA[e] }} />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-4 gap-1 text-center text-xs">
        {ETAPAS.map((e) => (
          <li key={e}>
            <span className="mx-auto mb-1 block size-3 rounded-full border-[3px]" style={{ borderColor: COLOR_ETAPA[e] }} aria-hidden />
            <span className="font-titular text-lg font-extrabold">{etapas[e]}</span>
            <span className="block text-tinta/70">{t.etapa[e]}</span>
          </li>
        ))}
      </ul>
      {DEFECTOS.some((d) => defectos[d] > 0) && (
        <ul className="mt-2 flex flex-wrap gap-1.5 text-xs" aria-label={t.defectos}>
          {DEFECTOS.filter((d) => defectos[d] > 0).map((d) => (
            <li key={d} className="rounded-full bg-alerta-suave px-3 py-1 font-semibold text-alerta">
              {t.defecto[d]} · {defectos[d]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Comparacion({ res, frutas }: { res: Resultado; frutas: Fruta[] }) {
  const { t, idioma } = useIdioma();
  const iguales = frutas.filter((f) => f.etapa === f.etapaRegla).length;
  if (res.metodo === 'regla')
    return (
      <p className="text-xs text-tinta/65">
        {idioma === 'es'
          ? `Clasificado con la regla de color en ${res.ms} ms, sin internet. La red propia se activa al cargar su modelo.`
          : `Classified with the color rule in ${res.ms} ms, offline. Our network turns on once its model is loaded.`}
      </p>
    );
  return (
    <p className="text-xs text-tinta/65">
      {t.red} · {res.ms} ms ·{' '}
      {idioma === 'es'
        ? `la ${t.comparacion.toLowerCase()} coincide en ${iguales} de ${frutas.length}`
        : `the color rule agrees on ${iguales} of ${frutas.length}`}
    </p>
  );
}

function Fila({ etiqueta, valor, nota, grande, children }: { etiqueta: string; valor: string; nota?: string; grande?: boolean; children?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-tinta/70">{etiqueta}</p>
        <p className={cn('font-titular font-extrabold', grande ? 'text-3xl' : 'text-xl')}>{valor}</p>
        {nota && <p className="text-xs text-tinta/65">{nota}</p>}
      </div>
      {children}
    </div>
  );
}

function Contador({ valor, alCambiar, min = 0, paso = 1, etiqueta }: { valor: number; alCambiar: (v: number) => void; min?: number; paso?: number; etiqueta: string }) {
  return (
    <div className="flex items-center gap-1">
      <button className="grid size-12 place-items-center rounded-full border-2 border-regla" onClick={() => alCambiar(Math.max(min, valor - paso))} aria-label={`− ${etiqueta}`}>
        <Minus className="size-5" />
      </button>
      <button className="grid size-12 place-items-center rounded-full border-2 border-regla" onClick={() => alCambiar(valor + paso)} aria-label={`+ ${etiqueta}`}>
        <Plus className="size-5" />
      </button>
    </div>
  );
}

const Camara = forwardRef<{ capturar: () => HTMLCanvasElement | null }, { alCapturar: (c: HTMLCanvasElement) => void }>(function Camara(
  { alCapturar },
  ref,
) {
  const { t } = useIdioma();
  const video = useRef<HTMLVideoElement>(null);
  const [lista, setLista] = useState(false);
  const [falla, setFalla] = useState(false);

  useEffect(() => {
    let flujo: MediaStream | null = null;
    let vivo = true;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (!vivo) return s.getTracks().forEach((tr) => tr.stop());
        flujo = s;
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play();
          setLista(true);
        }
      })
      .catch(() => setFalla(true));
    if (!navigator.mediaDevices) setFalla(true);
    return () => {
      vivo = false;
      flujo?.getTracks().forEach((tr) => tr.stop());
    };
  }, []);

  const capturar = () => {
    const v = video.current;
    if (!v || !lista || !v.videoWidth) return null;
    const c = document.createElement('canvas');
    c.width = v.videoWidth;
    c.height = v.videoHeight;
    c.getContext('2d')!.drawImage(v, 0, 0);
    return c;
  };
  useImperativeHandle(ref, () => ({ capturar }));

  if (falla) return <Aviso texto={t.sinCamara} />;

  return (
    <div className="relative overflow-hidden rounded-3xl bg-tinta">
      <video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover" />
      <div className="pointer-events-none absolute inset-6 rounded-2xl border-4 border-dashed border-white/80" aria-hidden />
      <button
        onClick={() => {
          const c = capturar();
          if (c) alCapturar(c);
        }}
        disabled={!lista}
        className="absolute bottom-4 left-1/2 flex min-h-16 -translate-x-1/2 items-center gap-2 rounded-full bg-hoja px-7 text-lg font-bold text-tinta shadow-lg disabled:opacity-60"
      >
        <IconoCamara className="size-6 text-accion" aria-hidden />
        {t.tomarFoto}
      </button>
    </div>
  );
});

