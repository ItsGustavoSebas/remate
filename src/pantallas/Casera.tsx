import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState, type ReactNode } from 'react';
import { AlertTriangle, ArrowUpRight, Ban, Check, ChevronDown, ChevronRight, Loader2, Minus, Plus } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Analisis, CausaDescarte, Defecto, Etapa, Fruta, Lote, Producto } from '@/tipos';
import { DEFECTOS, ETAPAS, PRODUCTOS } from '@/tipos';
import { analizar, cargarImagen, miniatura, type Avance } from '@/vision/analizar';
import { rasgosLote, vidaUtil } from '@/reglas';
import { guardarLote, nuevoId, useLotes, useOrdenador } from '@/datos/almacen';
import { actualizarUbicacion, ubicacionGuardada } from '@/datos/ubicacion';
import { hora, modoDemo, useAhora, ventana } from '@/datos/tiempo';
import { limpiarPuesto, usePuesto } from '@/datos/puesto';
import { convenio, pagoLote } from '@/destino/convenios';
import { opciones, puedeElegir, rutaDe, situacion } from '@/destino/ordenador';
import { aptitud, leerModeloAptitud } from '@/destino/aptitud';
import { Recomendacion } from '@/componentes/Recomendacion';
import { FotoMarcada, COLOR_ETAPA, COLOR_MOHO } from '@/componentes/FotoMarcada';
import { Hoja } from '@/componentes/Hoja';
import { BotonHablar } from '@/asistente/BotonHablar';
import { PasosLote } from '@/componentes/PasosLote';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { DibujoAbierto, Subrayado } from '@/componentes/AMano';
import { Trama } from '@/portada/Trama';
import { useModoTarea } from '@/lib/tarea';
import { hablar } from '@/voz/voz';
import { interpretar, type Orden } from '@/voz/ordenes';
import { usePantalla, type Accion } from '@/asistente/Asistente';

/*
 * El flujo de la casera: su puesto (una sola vez) → la cámara → analizando → el resultado → avisado.
 * Mientras analiza y en el resultado, la barra de abajo de la app se esconde (`useModoTarea`) y la
 * pantalla lleva su propia barra de acción, con el micrófono adentro. Criterio: `DESIGN.md`, «La app de
 * la casera».
 */

type Paso = 'camara' | 'analizando' | 'resultado' | 'publicado';
/** En qué va el análisis: las frutas que ya encontró (cuántas y dónde) y la etapa. */
type EnCurso = { etapa: 'contando' | 'mirando' | 'decidiendo'; circulos?: { x: number; y: number; r: number }[]; ancho?: number; alto?: number };
type Resultado = Analisis & { canvas: HTMLCanvasElement };

const EJEMPLOS = ['/ejemplos/tomates.jpg', '/ejemplos/bananas.jpg', '/ejemplos/mandarinas.jpg'];
const EJEMPLO_DE: Partial<Record<Producto, string>> = { tomate: EJEMPLOS[0], banana: EJEMPLOS[1], mandarina: EJEMPLOS[2] };

export function Casera() {
  const { t, idioma } = useIdioma();
  const [puesto, setPuesto] = usePuesto();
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
  const [hoja, setHoja] = useState<'producto' | 'causa' | null>(null);
  const [sinCamara, setSinCamara] = useState(false);
  const [modo, setModo] = useState<'camara' | 'archivo'>(() => (matchMedia('(pointer: fine)').matches ? 'archivo' : 'camara'));
  const desdeArchivo = async (f: File) => void procesar(await cargarImagen(URL.createObjectURL(f)));
  const fuenteRef = useRef<CanvasImageSource | null>(null);
  const [enCurso, setEnCurso] = useState<EnCurso>({ etapa: 'contando' });
  // Cada análisis tiene su número: si la casera eligió otra foto mientras tanto, el resultado viejo se ignora.
  const intento = useRef(0);
  const camaraRef = useRef<{ capturar: () => HTMLCanvasElement | null } | null>(null);
  useModoTarea(paso === 'analizando' || paso === 'resultado');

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

  // Aptitud por destino (aprendida de cajas etiquetadas; si no hay modelo, manda la jerarquía). Ordena por
  // dentro; sus porcentajes no se le muestran a la casera.
  const modeloApt = useMemo(() => leerModeloAptitud(), []);
  const apt = useMemo(() => (modeloApt ? aptitud(modeloApt, rasgos) : null), [modeloApt, rasgos]);

  // Seguridad (reglas) y orden de los convenios (aprendido).
  const ahora = useAhora(5000);
  const lotes = useLotes();
  const { modelo, kilosHoy } = useOrdenador(lotes, ahora);
  const ops = useMemo(() => opciones(rasgos, modelo, kilosHoy, apt), [rasgos, modelo, kilosHoy, apt]);
  const ruta = rutaDe(ops, elegido ?? undefined);
  const primero = ops.find((o) => o.convenio.id === ruta[0]);

  const procesar = useCallback(
    async (fuente: CanvasImageSource, productoFijo?: Producto) => {
      const mio = ++intento.current;
      fuenteRef.current = fuente;
      setEnCurso({ etapa: 'contando' });
      setPaso('analizando');
      setAviso(null);
      window.scrollTo(0, 0);
      const inicio = performance.now();
      let decidiendoDesde = 0;
      await new Promise((r) => setTimeout(r, 30));
      const r = await analizar(fuente, productoFijo, (a: Avance) => {
        if (intento.current !== mio) return;
        if (a.etapa === 'mirando') setEnCurso({ etapa: 'mirando', circulos: a.circulos, ancho: a.ancho, alto: a.alto });
        else {
          decidiendoDesde = performance.now();
          setEnCurso((e) => ({ ...e, etapa: 'decidiendo' }));
        }
      });
      // Sin destellos: la pantalla dura al menos 1,4 s y el último paso se alcanza a ver marcado. No es una espera
      // inventada: si el análisis tarda más, no se agrega nada.
      const ahora = performance.now();
      const falta = Math.max(1400 - (ahora - inicio), decidiendoDesde ? 450 - (ahora - decidiendoDesde) : 0);
      if (falta > 0) await new Promise((res) => setTimeout(res, falta));
      if (intento.current !== mio) return;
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
    if (primero) hablar(t.leerAnalisis(conteo, t.producto(producto, conteo), t.vidas[vida], primero.convenio.nombre, t.teDeja(primero.pago.total).toLowerCase()), idioma);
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
    window.scrollTo(0, 0);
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
    setHoja(null);
    window.scrollTo(0, 0);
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
        const op = ops.find((x) => x.convenio.destino === o.valor && !x.impedimento && !x.descartado);
        if (!op) hablar(`${t.noPuede}: ${t.destinos[o.valor]}`, idioma);
        else if (!puedeElegir(ops, op.convenio.id)) hablar(`${op.convenio.nombre}: ${t.soloSiNo}`, idioma);
        else setElegido(op.convenio.id), hablar(op.convenio.nombre, idioma);
        return true;
      }
      if (o.tipo === 'producto') return cambiarProducto(o.valor), true;
      if (o.tipo === 'leer') return leer(), true;
    }
    if (paso === 'publicado' && (o.tipo === 'foto' || o.tipo === 'cancelar')) return otra(), true;
    return false;
  };

  const guardarPuesto = (n: string) => {
    const limpio = n.replace(/[^0-9A-Za-z-]/g, '').slice(0, 6);
    if (!limpio) return t.asistente.noEntendi;
    localStorage.setItem('remate:puesto', limpio);
    setPuesto(limpio);
    return `${t.puesto} ${limpio}.`;
  };
  const fotoEjemplo = async (p?: unknown) => {
    const pedido = EJEMPLO_DE[p as Producto] ? (p as Producto) : undefined;
    const url = pedido ? EJEMPLO_DE[pedido]! : EJEMPLOS[Math.floor(Math.random() * EJEMPLOS.length)];
    // Si se pidió una fruta, ya sabemos qué muestra la foto: no hace falta adivinarla.
    void procesar(await cargarImagen(url), pedido);
  };
  const elegirDestino = (x: { destino?: unknown; convenio?: unknown }) => {
    const buscado = normalizarTexto(String(x.convenio ?? ''));
    const op = ops.find((o) =>
      buscado ? o.convenio.id === buscado || normalizarTexto(o.convenio.nombre).includes(buscado) : o.convenio.destino === x.destino && !o.impedimento && !o.descartado,
    );
    if (!op) return `${t.noPuede}: ${x.destino ? t.destinos[x.destino as keyof typeof t.destinos] ?? '' : buscado}`;
    if (op.impedimento) return `${op.convenio.nombre}: ${t.noPuede}, ${t.motivos[op.impedimento]}.`;
    if (!puedeElegir(ops, op.convenio.id)) return `${op.convenio.nombre}: ${t.soloSiNo}.`;
    setElegido(op.convenio.id);
    return `${t.recomendado}: ${op.convenio.nombre}.`;
  };

  // Lo que el asistente de voz puede hacer aquí.
  usePantalla({
    nombre: !puesto ? 'casera:puesto' : `casera:${paso}`,
    botonAlto: () => paso === 'resultado',
    sugerencias: () => (!puesto ? t.asistente.sugerencias.puesto : t.asistente.sugerencias[paso === 'analizando' ? 'camara' : paso]),
    estado: () => {
      if (!puesto) return { pantalla: 'La casera todavía no dijo su número de puesto.' };
      const base = { pantalla: 'Cámara de la casera', paso, puesto };
      if (paso !== 'resultado') return publicado && paso === 'publicado' ? { ...base, ultimoLote: { producto: publicado.producto, kilos: publicado.kilos, avisado: convenio(publicado.ruta[0])?.nombre ?? null, relleno: publicado.causaDescarte ?? null } } : base;
      return {
        ...base,
        producto,
        cajas,
        kilos: Math.round(kilos * 10) / 10,
        frutas: conteo,
        etapas,
        defectos,
        frutasPorRevisar: porRevisar,
        vidaUtil: t.vidas[vida],
        alRelleno: causa,
        recomendado: primero ? { convenio: primero.convenio.nombre, destino: primero.convenio.destino, teDejaBs: primero.pago.total } : null,
        siNoResponde: ruta.slice(1).map((id) => convenio(id)?.nombre),
        convenios: ops.map((o) => ({ id: o.convenio.id, nombre: o.convenio.nombre, destino: o.convenio.destino, sePuede: !o.impedimento && !o.descartado, porQueNo: o.impedimento ? t.motivos[o.impedimento] : o.descartado ? t.descartado : null, teDejaBs: o.pago.total })),
      };
    },
    acciones: (): Record<string, Accion> => {
      const cambiarPuesto = { descripcion: 'Guardar o cambiar el número de puesto de la casera. args: {"numero": "112"}', hacer: (x: Record<string, unknown>) => guardarPuesto(String(x.numero ?? '')) };
      if (!puesto)
        return {
          poner_puesto: cambiarPuesto,
          foto_ejemplo: {
            descripcion:
              'Probar con una foto de ejemplo. Primero hace falta el puesto: si lo dijo, va después de poner_puesto en la misma respuesta. args opcional: {"producto": "tomate" | "banana" | "mandarina"}',
            hacer: () => t.elegirPuesto,
          },
        };
      if (paso === 'camara')
        return {
          cambiar_puesto: cambiarPuesto,
          tomar_foto: {
            descripcion: 'Tomar la foto de la caja con la cámara y analizarla. Sin args.',
            hacer: () => {
              const c = camaraRef.current?.capturar();
              if (!c) return t.sinCamara;
              void procesar(c);
              return false;
            },
          },
          foto_ejemplo: {
            descripcion: 'Probar con una foto de ejemplo (sirve si no hay caja o cámara). args opcional: {"producto": "tomate" | "banana" | "mandarina"}',
            hacer: (x) => (void fotoEjemplo(x.producto), false),
          },
        };
      if (paso === 'resultado')
        return {
          cambiar_producto: {
            descripcion: `Corregir qué producto es (la foto se vuelve a analizar). args: {"producto": ${PRODUCTOS.map((p) => `"${p}"`).join(' | ')}}`,
            hacer: (x) => (PRODUCTOS.includes(x.producto as Producto) ? (cambiarProducto(x.producto as Producto), false) : t.asistente.noEntendi),
          },
          poner_cajas: {
            descripcion: 'Decir cuántas cajas son (los kilos se calculan solos). args: {"cajas": 3}',
            hacer: (x) => {
              const n = Math.round(Number(x.cajas));
              if (!(n >= 1 && n <= 99)) return t.asistente.noEntendi;
              setCajas(n);
              return `${t.cajas(n)}.`;
            },
          },
          elegir_destino: {
            descripcion:
              'Elegir a qué convenio va primero, entre los que se pueden (ver "convenios" en estado). Las reglas de seguridad deciden qué se puede: si no se puede, lo dice. args: {"destino": "personas" | "animales" | "compost"} o {"convenio": "id o nombre"}',
            hacer: (x) => elegirDestino(x),
          },
          leer_resultado: { descripcion: 'Leer el resultado en voz alta. Sin args.', hacer: () => (leer(), false) },
          confirmar_y_avisar: {
            descripcion: 'Confirmar el lote y avisar al convenio. Solo si la persona lo pide claramente. Sin args.',
            hacer: () => (!ruta.length && !causa ? t.asistente.noAqui : (void publicar(), false)),
          },
          otra_foto: { descripcion: 'Descartar este resultado y volver a la cámara. Sin args.', hacer: () => (otra(), t.tituloCamara) },
          mandar_al_relleno: {
            descripcion:
              'Marcar que el lote no sirve ni para compost y va al relleno (no se ofrece a nadie). Solo si la persona lo dice. args: {"causa": "quimico" (tiene químicos o aceite) | "no-organico" (mezclado con plástico o vidrio) | "otro"}',
            hacer: (x) => {
              const c = (['quimico', 'no-organico', 'otro'] as CausaDescarte[]).find((k) => k === x.causa) ?? 'otro';
              setCausa(c);
              return `${t.destinos.descarte}: ${t.causas[c]}. ${t.avisoDescarte}`;
            },
          },
          quitar_relleno: { descripcion: 'Deshacer «va al relleno» y volver a los convenios. Sin args.', hacer: () => (setCausa(null), t.destino) },
          ver_regla_color: {
            descripcion: 'Mostrar en la foto lo que ve la regla de color en vez de la red, o volver a la red. args: {"ver": true | false}',
            hacer: (x) => (setVerRegla(x.ver !== false), x.ver !== false ? t.comparacion : t.red),
          },
        };
      if (paso === 'publicado') return { otra_foto: { descripcion: 'Tomar la foto de otra caja. Sin args.', hacer: () => (otra(), t.tituloCamara) } };
      return {};
    },
    // Frases cortas sin IA: las de siempre de la casera.
    reglas: (_x, crudo) => {
      const corta = _x.split(' ').length <= 5;
      if (!puesto) {
        // «214» o «mi puesto es 214». Una frase larga va a la IA, que también tiene poner_puesto.
        const n = crudo.match(/\d+/)?.[0];
        if (!n || !corta) return false;
        hablar(guardarPuesto(n), idioma);
        return true;
      }
      if (paso === 'camara' && /\b(ejemplo|sample|example)\b/.test(_x)) {
        const fruta = /mandarin/.test(_x) ? 'mandarina' : /tomate|tomato/.test(_x) ? 'tomate' : /banan|platan/.test(_x) ? 'banana' : undefined;
        return void fotoEjemplo(fruta), true;
      }
      return corta && alOrdenar(interpretar(crudo));
    },
    sinIA: (crudo) => {
      if (!puesto) {
        const n = crudo.match(/\d+/)?.[0];
        return n ? (hablar(guardarPuesto(n), idioma), true) : false;
      }
      return alOrdenar(interpretar(crudo));
    },
  });

  if (!puesto) return <ElegirPuesto alGuardar={setPuesto} />;

  /* ---- 1. La cámara: el primer paso, en el mundo de la portada ---- */
  if (paso === 'camara') {
    const tomar = () => {
      const c = camaraRef.current?.capturar();
      if (c) void procesar(c);
    };
    const subir = (clase: string, children: ReactNode) => (
      <label className={cn('boton-vivo cursor-pointer', clase)}>
        {children}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void desdeArchivo(f);
            e.target.value = '';
          }}
        />
      </label>
    );
    const iconoSubir = <DoodleIcon name="image" size={26} />;
    const iconoCamara = <DoodleIcon name="camera" size={28} />;
    return (
      <section className="casera-firme relative isolate overflow-x-clip lg:flex lg:min-h-[calc(100dvh-76px-4rem)] lg:items-center">
        {/* La trama de la portada, detrás del titular, desvaneciéndose hacia abajo. */}
        <Trama className="top-0 left-0 hidden h-[620px] w-full text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)] lg:block" />
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-6 px-4 pt-4 sm:px-6 lg:grid-cols-2 lg:grid-rows-[auto_auto] lg:gap-x-16 lg:gap-y-8 lg:pt-0">
          <div className="text-center lg:col-start-1 lg:row-start-1 lg:self-end lg:text-left">
            <h1 className="titular text-[clamp(2.4rem,5.2vw,4.2rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-balance">
              {t.tituloCamaraAntes}
              <Subrayado>{t.tituloCamaraPalabra}</Subrayado>
              {t.tituloCamaraDespues}
            </h1>
            <p className="mx-auto mt-4 max-w-[34ch] text-lg text-pretty text-tinta/80 lg:mx-0 lg:text-xl">{t.bajadaCamara}</p>
            <LotesDelDia lotes={lotes} puesto={puesto} ahora={ahora} />
          </div>

          <div className="space-y-3 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-center">
            {aviso && <Aviso texto={aviso} />}
            <div data-tour="camara">
            <ZonaFoto
              ref={camaraRef}
              modo={modo}
              alTomar={tomar}
              alArchivo={desdeArchivo}
              alFallar={() => {
                setSinCamara(true);
                setModo('archivo');
              }}
            />
            </div>
          </div>

          <div className="lg:col-start-1 lg:row-start-2 lg:self-start">
            {/* Una sola acción grande (en tinta), y «Hablar» con su palabra. En el celular, la otra manera de
                dar la foto va como enlace: menos opciones, menos dudas. En la PC, las dos como botones. */}
            <div className="flex flex-col gap-3 lg:flex-row lg:flex-wrap lg:items-center">
              {modo === 'camara' ? (
                <button className="boton-vivo boton-principal min-h-[72px] w-full text-xl lg:min-h-14 lg:w-auto lg:px-6 lg:text-[17px]" onClick={tomar}>
                  {iconoCamara}
                  {t.tomarFoto}
                </button>
              ) : (
                subir('boton-principal min-h-[72px] w-full text-xl lg:min-h-14 lg:w-auto lg:px-6 lg:text-[17px]', (
                  <>
                    {iconoSubir}
                    {t.usarArchivo}
                  </>
                ))
              )}
              {modo === 'camara'
                ? subir('boton-secundario hidden lg:inline-flex lg:px-5', (
                    <>
                      {iconoSubir}
                      {t.usarArchivo}
                    </>
                  ))
                : !sinCamara && (
                    <button className="boton-vivo boton-secundario w-full text-lg lg:w-auto lg:px-5 lg:text-base" onClick={() => setModo('camara')}>
                      {iconoCamara}
                      {t.usarCamara}
                    </button>
                  )}
              <BotonHablar className="lg:w-auto" />
            </div>
            {modo === 'camara' && (
              <label className="mx-auto mt-3 flex min-h-12 w-fit cursor-pointer items-center gap-2 px-2 text-[17px] font-semibold text-tinta underline decoration-tinta/30 underline-offset-4 lg:hidden">
                {t.desdeGaleria}
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void desdeArchivo(f);
                    e.target.value = '';
                  }}
                />
              </label>
            )}
            {/* La foto de ejemplo (para probar y para la demo, que también se hace en el teléfono): un enlace discreto,
                debajo de las acciones, que no compite con «Tomar foto». */}
            <button
              className="mx-auto mt-3 flex min-h-12 items-center px-1 text-[17px] font-semibold text-tinta/80 underline decoration-tinta/30 underline-offset-4 hover:text-tinta lg:mx-0"
              data-tour="foto-ejemplo"
              onClick={() => void fotoEjemplo()}
            >
              {t.fotoEjemplo}
            </button>
            {/* Para que la foto salga bien: lo que más falla es la luz y que no entre la caja. */}
            <ul className="mt-6 flex flex-col items-center gap-3 border-t border-tinta/10 pt-6 text-lg text-tinta lg:flex-row lg:flex-wrap lg:gap-x-6 lg:text-[17px]">
              {(
                [
                  ['sun', t.consejoLuz],
                  ['maximize', t.consejoEntera],
                  ['arrow-down', t.consejoArriba],
                ] as const
              ).map(([icono, texto]) => (
                <li key={icono} className="flex items-center gap-2">
                  <DoodleIcon name={icono} size={26} className="shrink-0" />
                  {texto}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  /* ---- 2 y 3. Revisando → el resultado: una sola pantalla que se transforma en el lugar ----
     La foto no se mueve: los aros crema de lo encontrado pasan a tener el color de cada estado. Donde estaban
     los pasos aparece lo que vimos, la seguridad, a quién le sirve y «Confirmar y avisar». */
  if (paso === 'analizando' || (paso === 'resultado' && res)) {
    const listo = paso === 'resultado' ? res : null;
    const fuente = fuenteRef.current;
    const aspecto = listo ? listo.ancho / listo.alto : enCurso.ancho && enCurso.alto ? enCurso.ancho / enCurso.alto : fuente ? aspectoDe(fuente) : 4 / 3;
    const cancelar = () => {
      intento.current++;
      otra();
    };
    const hayAvisos = porRevisar > 0 || podridas > 0 || !!rasgos.dudas || (etapas.pasada > 0 && etapas.pasada < conteo / 2);
    const esPC = matchMedia('(min-width: 1024px)').matches;
    const confirmar = (clase: string, enPC: boolean) => (
      <button className={cn('boton-vivo boton-principal', clase)} data-tour={enPC === esPC ? 'confirmar' : undefined} onClick={() => void publicar()} disabled={!ruta.length && !causa}>
        {t.confirmar}
      </button>
    );
    return (
      <section className="casera-firme relative isolate overflow-x-clip" aria-busy={!listo}>
        <Trama className="top-0 left-0 hidden h-[620px] w-full text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)] lg:block" />
        <div className={cn('mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-6 px-4 pt-4 sm:px-6 lg:grid-cols-2 lg:items-start lg:gap-16 lg:pt-10', listo ? 'pb-32 lg:pb-12' : 'pb-8')}>
          <div className="space-y-2 lg:sticky lg:top-24 lg:order-2" data-tour={listo ? 'foto' : undefined}>
            <MarcoFoto aspecto={aspecto}>
              {listo ? (
                <>
                  <FotoMarcada
                    foto={fuente ?? listo.canvas}
                    ancho={listo.ancho}
                    alto={listo.alto}
                    frutas={frutas}
                    verRegla={verRegla}
                    seleccionada={fruta}
                    alTocar={(i) => setFruta(i)}
                    className="size-full rounded-none bg-transparent"
                  />
                  <button
                    onClick={() => setHoja('producto')}
                    aria-label={`${t.cambiarProducto}: ${t.producto(producto)}`}
                    className="absolute top-3 left-3 flex min-h-12 items-center gap-1.5 rounded-full bg-hoja/95 pr-3.5 pl-4 text-[17px] font-semibold capitalize shadow-[var(--sombra-apoyada)] ring-1 ring-tinta/10"
                  >
                    {t.producto(producto)}
                    <ChevronDown className="size-5" aria-hidden />
                  </button>
                </>
              ) : (
                fuente && <FotoEnRevision fuente={fuente} enCurso={enCurso} />
              )}
            </MarcoFoto>
            {listo && (
              <div className="flex flex-col gap-1 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-x-6">
                <LeyendaAros />
                <button
                  onClick={otra}
                  className="flex min-h-12 items-center gap-2 text-[17px] font-semibold text-tinta underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta"
                >
                  <DoodleIcon name="refresh-cw" size={22} />
                  {t.otraFoto}
                </button>
              </div>
            )}
          </div>

          <div className="lg:order-1">
            {listo ? (
              <div key="resultado" className="animate-[entrar_0.5s_cubic-bezier(0.22,1,0.36,1)_both] space-y-6 motion-reduce:animate-none lg:space-y-8">
                <div>
                  <h1 className="titular text-[clamp(2.4rem,5.2vw,4.2rem)] leading-[1.06] font-semibold tracking-[-0.025em] tabular-nums">
                    {conteo} <Subrayado>{t.producto(producto, conteo)}</Subrayado>.
                  </h1>
                  <p className="mt-3 text-xl text-tinta/80">{t.vidas[vida]}</p>
                </div>

                {/* La seguridad, antes que todo lo demás. */}
                {(aviso || hayAvisos) && (
                  <div className="space-y-2">
                    {aviso && <Aviso texto={aviso} />}
                    {podridas > 0 && <Aviso texto={t.peligroAviso(podridas, t.defecto[defectos.moho ? 'moho' : 'podredumbre'].toLowerCase())} />}
                    {!!rasgos.dudas && <Aviso texto={t.dudaAviso(rasgos.dudas)} />}
                    {porRevisar > 0 && <Aviso texto={`${t.revisar(porRevisar)}. ${t.tocaRevisar}`} />}
                    {podridas === 0 && etapas.pasada > 0 && etapas.pasada < conteo / 2 && (
                      <p className="rounded-2xl bg-hoja/70 px-4 py-3 text-[17px] font-semibold text-tinta ring-1 ring-tinta/10">{t.pasadaAviso(etapas.pasada)}</p>
                    )}
                  </div>
                )}

                <div data-tour="leyenda">
                  <EstadoCaja etapas={etapas} defectos={defectos} />
                </div>

                <div data-tour="cajas">
                <FichaLote
                  res={listo}
                  frutas={frutas}
                  kilos={kilos}
                  cajas={cajas}
                  conteo={conteo}
                  alCambiarCajas={setCajas}
                  verRegla={verRegla}
                  alVerRegla={() => setVerRegla((v) => !v)}
                />
                </div>

                {causa ? (
                  <section aria-live="polite">
                    <p className="flex items-center gap-2.5 border-b border-tinta/20 pb-3 text-[1.7rem] leading-tight font-semibold tracking-[-0.02em]">
                      <Ban className="size-7 shrink-0 text-alerta" aria-hidden /> {t.destinos.descarte}: {t.causas[causa]}
                    </p>
                    <p className="mt-2 max-w-[46ch] text-[17px] text-tinta/80">{t.avisoDescarte}</p>
                    <button className="boton-vivo boton-secundario mt-4" onClick={() => setCausa(null)}>
                      {t.destino}
                    </button>
                  </section>
                ) : (
                  <div data-tour="recomendacion">
                    <Recomendacion ops={ops} ruta={ruta} alElegir={setElegido} alNoSirve={() => setHoja('causa')} />
                  </div>
                )}

                {/* En la PC, la acción va aquí, debajo de lo que se decide; en el celular, en la barra de abajo. */}
                <div className="hidden items-center gap-3 lg:flex">
                  {confirmar('min-w-[17rem]', true)}
                  <BotonHablar className="w-auto" />
                </div>
              </div>
            ) : (
              <div key="revision" className="text-center lg:text-left">
                <h1 className="titular text-[clamp(2.4rem,5.2vw,4.2rem)] leading-[1.06] font-semibold tracking-[-0.025em] text-balance">
                  {t.revisandoAntes}
                  <Subrayado>{t.revisandoPalabra}</Subrayado>
                  {t.revisandoDespues}
                </h1>
                <PasosAnalisis enCurso={enCurso} />
                <p className="mx-auto mt-8 flex w-fit items-center gap-2.5 border-t border-tinta/10 pt-6 text-[17px] text-tinta/80 lg:mx-0">
                  <DoodleIcon name="shield-check" size={26} className="shrink-0 text-tinta" />
                  {t.aquiMismo}
                </p>
                <button
                  onClick={cancelar}
                  className="mx-auto mt-4 flex min-h-12 items-center px-1 text-[17px] font-semibold text-tinta underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta lg:mx-0"
                >
                  {t.elegirOtra}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* En el celular: «Hablar» y «Confirmar y avisar» abajo, al pulgar, en la cápsula de la landing. */}
        {listo && (
          <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
            <div className="mx-auto flex max-w-md items-center gap-2 rounded-[28px] border border-hoja/70 bg-hoja/80 p-2 shadow-[var(--sombra-flotante)] backdrop-blur-xl backdrop-saturate-150">
              <BotonHablar className="w-auto" />
              {confirmar('min-w-0 flex-1 px-4 text-[17px]', false)}
            </div>
          </div>
        )}

        {listo && (
          <>
          {fruta !== null && (
            <Hoja
              titulo={t.estaFruta}
              descripcion={t.laVimos(t.etapa[frutas[fruta].etapa].toLowerCase(), Math.round(frutas[fruta].confianza * 100))}
              alCerrar={() => setFruta(null)}
            >
              {frutas[fruta].afectado >= 0.05 && (
                <p className="mb-4 rounded-2xl bg-alerta-suave px-4 py-3 text-[17px] font-semibold text-alerta">{t.afectado(Math.round(frutas[fruta].afectado * 100))}</p>
              )}
              <h3 className="mb-2 text-[15px] font-semibold text-tinta/70">{t.comoEstaFruta}</h3>
              <div className="grid grid-cols-2 gap-2">
                {ETAPAS.map((e) => {
                  const elegida = frutas[fruta].etapa === e;
                  return (
                    <button key={e} aria-pressed={elegida} onClick={() => corregir(fruta, e)} className={cn(OPCION, elegida && OPCION_ELEGIDA)}>
                      <span className="size-5 shrink-0 rounded-full border-4" style={{ borderColor: COLOR_ETAPA[e] }} aria-hidden />
                      <span className="flex-1">{t.etapa[e]}</span>
                      {/* En el celular, sin el visto: no entra «En punto» (la elegida ya tiene borde y fondo). */}
                      {elegida && <Check className="hidden size-5 shrink-0 sm:block" aria-hidden />}
                    </button>
                  );
                })}
              </div>
              <h3 className="mt-6 mb-2 text-[15px] font-semibold text-tinta/70">{t.defectos}</h3>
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
                        'min-h-12 rounded-full border-2 px-4 text-[17px] font-semibold transition-colors',
                        tiene ? 'border-alerta bg-alerta-suave text-alerta' : duda ? 'border-dashed border-alerta bg-hoja' : 'border-tinta/15 bg-hoja hover:border-tinta/40',
                      )}
                    >
                      {t.defecto[d]}
                      {duda && ' ?'}
                    </button>
                  );
                })}
              </div>
              <button className="boton-vivo boton-principal mt-6 w-full" onClick={() => setFruta(null)}>
                {t.listoBoton}
              </button>
            </Hoja>
          )}

          {hoja === 'producto' && (
            <Hoja titulo={t.queHay} descripcion={t.queHayDesc} alCerrar={() => setHoja(null)}>
              <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t.queHay}>
                {PRODUCTOS.map((p) => (
                  <button
                    key={p}
                    role="radio"
                    aria-checked={producto === p}
                    onClick={() => {
                      setHoja(null);
                      if (p !== producto) cambiarProducto(p);
                    }}
                    className={cn(OPCION, 'justify-between capitalize', producto === p && OPCION_ELEGIDA)}
                  >
                    {t.producto(p)}
                    {producto === p && <Check className="size-5 shrink-0" aria-hidden />}
                  </button>
                ))}
              </div>
            </Hoja>
          )}

          {hoja === 'causa' && (
            <Hoja titulo={t.causaDescarte} descripcion={t.avisoDescarte} alCerrar={() => setHoja(null)}>
              <div className="grid gap-2">
                {(Object.keys(t.causas) as CausaDescarte[]).map((c) => (
                  <button
                    key={c}
                    className={OPCION}
                    onClick={() => {
                      setCausa(c);
                      setHoja(null);
                    }}
                  >
                    <Ban className="size-5 shrink-0 text-alerta" aria-hidden />
                    {t.causas[c]}
                  </button>
                ))}
              </div>
            </Hoja>
          )}
          </>
        )}
      </section>
    );
  }

  /* ---- 4. Avisado: lo que se mandó y en qué va, en vivo ---- */
  if (paso === 'publicado' && publicado) {
    // El lote como está ahora en el almacén: si un convenio responde, esta pantalla lo muestra al momento.
    const actual = lotes.find((l) => l.id === publicado.id) ?? publicado;
    const destino = convenio(publicado.ruta[0]);
    const descarte = !!publicado.causaDescarte;
    return (
      <section className="casera-firme relative isolate overflow-x-clip lg:flex lg:min-h-[calc(100dvh-76px-4rem)] lg:items-center">
        <Trama className="top-0 left-0 hidden h-[620px] w-full text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)] lg:block" />
        {/* En la PC, dos columnas que entran en una pantalla: a la izquierda el titular y el resumen; a la derecha
            quien recibe, debajo «En qué va» (juntos: lo que pasa con el lote lo hace él) y debajo los botones, con lo
            que se acaba de mirar. En el celular (con \`order\`): dibujo, titular, «En qué va», resumen y, al final, los
            botones. */}
        <div className="mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-6 px-4 pt-4 pb-8 sm:px-6 lg:grid-cols-2 lg:gap-x-12 lg:gap-y-5 lg:pt-0 lg:pb-0">
          {/* El dibujo de quien recibe, que va en camino. */}
          <div className="order-1 lg:col-start-2 lg:row-start-1 lg:self-end">
            {descarte ? (
              <div className="mx-auto grid size-24 place-items-center rounded-full bg-hoja/70 ring-1 ring-tinta/10">
                <Ban className="size-10 text-tinta" aria-hidden />
              </div>
            ) : (
              <DibujoAbierto nombre="recibe-cajas" entrada={0} className="mx-auto w-[240px] -scale-x-100 sm:w-[280px] lg:w-[340px]" />
            )}
          </div>

          <div className="order-2 lg:col-start-1 lg:row-start-1 lg:self-end">
            <div className="text-center lg:text-left">
              <h1 className="titular text-[clamp(2.4rem,5vw,4rem)] leading-[1.04] font-semibold tracking-[-0.025em] text-balance">
                {descarte ? (
                  t.descartadoListo
                ) : (
                  <>
                    <Subrayado>{t.avisadoPalabra}</Subrayado>
                    {t.avisadoDespues(destino?.nombre ?? '')}
                  </>
                )}
              </h1>
              <p className="mt-3 text-xl text-tinta/80">
                {t.cajas(publicado.cajas)} · {t.producto(publicado.producto, publicado.conteo)} · {kg(publicado.kilos)}
              </p>
              {!descarte && <p className="mt-1 text-[15px] text-tinta/70">({t.ejemplo})</p>}
            </div>
          </div>

          {/* «En qué va» y, pegados debajo, los dos botones (mitad y mitad, del ancho del panel): lo que se acaba de
              mirar y qué hacer después, juntos. En el celular este envoltorio no cuenta (\`contents\`): sus dos partes
              se ordenan solas y los botones bajan al final, después del resumen. */}
          <div className="contents lg:col-start-2 lg:row-start-2 lg:block lg:space-y-5">
            {!descarte && (
              <div className="order-3">
                <EnQueVa lote={actual} />
              </div>
            )}
            <div className="order-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button className="boton-vivo boton-principal" onClick={otra}>
                <DoodleIcon name="camera" size={26} />
                {t.otraFoto}
              </button>
              <a className="boton-vivo boton-secundario" href="#/lotes">
                <DoodleIcon name="list-checks" size={24} />
                {t.verMisLotes}
              </a>
            </div>
          </div>
          <div className="order-4 lg:col-start-1 lg:row-start-2">
            <ResumenLote lote={publicado} />
          </div>
        </div>
      </section>
    );
  }

  return null;
}

/* ---- Piezas ------------------------------------------------------------- */

/** Una opción de una hoja (etapa, producto, motivo): clara, con borde fino; la elegida, en paja con borde en tinta. */
const OPCION =
  'flex min-h-14 w-full items-center gap-3 rounded-2xl bg-hoja px-4 text-left text-[17px] font-semibold ring-1 ring-tinta/15 transition-[box-shadow,background-color] hover:ring-tinta/40';
const OPCION_ELEGIDA = 'bg-[color-mix(in_oklab,var(--casera)_55%,var(--hoja))] ring-2 ring-tinta hover:ring-tinta';

/** La primera vez: el número de puesto. Con el dibujo de la casera y una palabra subrayada a mano. */
function ElegirPuesto({ alGuardar }: { alGuardar: (p: string) => void }) {
  const { t } = useIdioma();
  const [valor, setValor] = useState('');
  return (
    <section className="relative isolate overflow-x-clip">
      <Trama className="top-0 left-0 h-[420px] w-full text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)]" />
      <form
        className="mx-auto max-w-md space-y-5 px-4 pt-4 pb-6 lg:pt-10"
        onSubmit={(e) => {
          e.preventDefault();
          if (valor.trim()) alGuardar(valor);
        }}
      >
        <DibujoAbierto nombre="casera-puesto" entrada={0} className="mx-auto w-[230px]" />
        <div className="text-center">
          <h1 className="titular text-[clamp(2.2rem,5vw,3.2rem)] text-balance">
            {t.elegirPuestoAntes}
            <Subrayado>{t.elegirPuestoPalabra}</Subrayado>
            {t.elegirPuestoDespues}
          </h1>
          <p className="mt-3 text-lg text-tinta/80">{t.elegirPuestoFrase}</p>
        </div>
        <input
          inputMode="numeric"
          autoFocus
          value={valor}
          onChange={(e) => setValor(limpiarPuesto(e.target.value))}
          className="h-20 w-full rounded-2xl bg-hoja text-center text-4xl font-semibold tracking-[-0.03em] tabular-nums ring-1 ring-tinta/15 outline-none placeholder:text-tinta/30 focus:ring-2 focus:ring-tinta"
          aria-label={t.puesto}
          placeholder="112"
        />
        <button className="boton-vivo boton-principal w-full" disabled={!valor.trim()}>
          {t.guardar}
        </button>
        <p className="text-center text-[15px] text-tinta/80">
          {t.otroLado}{' '}
          <a href="#/entrar" className="inline-flex min-h-11 items-center gap-1 font-semibold text-tinta underline decoration-tinta/30 underline-offset-4">
            {t.soyConvenio}
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </p>
      </form>
    </section>
  );
}

/**
 * Lo que pasa con sus cajas de hoy, arriba de la cámara: si un convenio aceptó, lo dice y lleva a
 * entregar; si no, cuántas esperan respuesta. Sin lotes, nada.
 */
function LotesDelDia({ lotes, puesto, ahora }: { lotes: Lote[]; puesto: string; ahora: number }) {
  const { t } = useIdioma();
  const v = ventana();
  const deHoy = lotes.filter((l) => l.puesto === puesto && ahora - l.creado < 24 * 3600_000).map((l) => ({ l, s: situacion(l, ahora, v) }));
  const aceptado = deHoy.find(({ s }) => s.estado === 'aceptado');
  const esperando = deHoy.filter(({ s }) => s.estado === 'ofrecido').length;

  if (aceptado)
    return (
      <a
        href="#/lotes"
        className="mt-6 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 rounded-2xl bg-ok-suave px-4 py-3 text-left text-ok ring-1 ring-ok/20 transition-colors hover:bg-ok-suave/70 sm:grid-cols-[auto_1fr_auto]"
      >
        <DoodleIcon name="check" size={24} className="shrink-0" />
        {/* La hora no se corta en dos renglones («12:24 / a. m.»). */}
        <span className="min-w-0 text-[17px] font-semibold">
          {t.aceptoTuCaja(convenio(aceptado.s.convenio)?.nombre ?? '', hora(aceptado.l.creado).replace(/ /g, ' '))}
        </span>
        {/* En el celular, «Entregar» va debajo del texto; desde 640 px, al costado. */}
        <span className="col-start-2 flex items-center gap-0.5 text-[17px] font-bold sm:col-start-3">
          {t.entregarAhora}
          <ChevronRight className="size-4" aria-hidden />
        </span>
      </a>
    );
  if (esperando > 0)
    return (
      <a
        href="#/lotes"
        className="mt-6 flex min-h-14 items-center gap-3 rounded-2xl bg-hoja/70 px-4 text-left text-[17px] text-tinta ring-1 ring-tinta/10 transition-colors hover:bg-hoja"
      >
        <DoodleIcon name="inbox" size={24} className="shrink-0" />
        <span className="min-w-0 flex-1">{t.cajasEsperando(esperando)}</span>
        <ChevronRight className="size-4 shrink-0" aria-hidden />
      </a>
    );
  return null;
}

/** Dibuja la foto que se está analizando (un canvas o una imagen) tal cual, sin marcas ni recorte. */
function FotoQuieta({ fuente, className }: { fuente: CanvasImageSource; className?: string }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = lienzo.current;
    if (!c) return;
    const f = fuente as HTMLCanvasElement | HTMLImageElement;
    const ancho = 'naturalWidth' in f ? f.naturalWidth : f.width;
    const alto = 'naturalHeight' in f ? f.naturalHeight : f.height;
    if (!ancho || !alto) return;
    const escala = Math.min(1, 1100 / Math.max(ancho, alto));
    c.width = Math.round(ancho * escala);
    c.height = Math.round(alto * escala);
    c.getContext('2d')?.drawImage(fuente, 0, 0, c.width, c.height);
  }, [fuente]);
  return <canvas ref={lienzo} className={cn('block', className)} aria-hidden="true" />;
}

/** Cuánto mide la foto (ancho / alto), para reservarle su lugar desde el principio. */
function aspectoDe(fuente: CanvasImageSource) {
  const f = fuente as HTMLCanvasElement | HTMLImageElement;
  const ancho = 'naturalWidth' in f ? f.naturalWidth : f.width;
  const alto = 'naturalHeight' in f ? f.naturalHeight : f.height;
  return ancho && alto ? ancho / alto : 4 / 3;
}

/**
 * El marco de la foto, igual mientras se revisa y en el resultado: así la foto no salta al terminar. Ocupa el
 * ancho que tiene, sin pasar de 58 % del alto de la pantalla (560 px como mucho).
 */
function MarcoFoto({ aspecto, children }: { aspecto: number; children: ReactNode }) {
  return (
    <div
      className="relative mx-auto overflow-hidden rounded-[28px] bg-tinta shadow-[var(--sombra-apoyada)] ring-1 ring-tinta/10"
      style={{ aspectRatio: String(aspecto), width: `min(100%, calc(min(58dvh, 560px) * ${aspecto}))` }}
    >
      {children}
    </div>
  );
}

/**
 * La foto mientras se analiza. Mientras busca y mira, una franja de luz la recorre; cuando encuentra las
 * frutas, cada una aparece con su aro en crema, en su lugar, una tras otra (todavía sin color: el color es
 * el estado, y eso se sabe al final). Al decidir, la franja se detiene.
 */
function FotoEnRevision({ fuente, enCurso }: { fuente: CanvasImageSource; enCurso: EnCurso }) {
  const { circulos, ancho, alto, etapa } = enCurso;
  return (
    <>
      <FotoQuieta fuente={fuente} className="size-full" />
      {circulos && ancho && alto && (
        <svg viewBox={`0 0 ${ancho} ${alto}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
          {circulos.map((c, i) => (
            <g key={i} className="aro-encontrado" style={{ animationDelay: `${Math.min(i * 35, 1100)}ms` }}>
              <circle cx={c.x} cy={c.y} r={c.r} fill="none" stroke="rgb(42 28 18 / 0.45)" strokeWidth={5} vectorEffect="non-scaling-stroke" />
              <circle cx={c.x} cy={c.y} r={c.r} fill="none" stroke="var(--hoja)" strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
            </g>
          ))}
        </svg>
      )}
      {etapa !== 'decidiendo' && <div className="barrido" aria-hidden="true" />}
    </>
  );
}

/**
 * Los tres pasos del análisis, sobre una línea como la del recorrido de la portada: lo hecho con su visto en
 * tinta, lo que está pasando con su ruedita, lo que falta hueco. Cada paso dice su estado también en texto.
 */
function PasosAnalisis({ enCurso }: { enCurso: EnCurso }) {
  const { t } = useIdioma();
  const orden = ['contando', 'mirando', 'decidiendo'] as const;
  const actual = orden.indexOf(enCurso.etapa);
  const n = enCurso.circulos?.length ?? 0;
  const pasos = [
    { texto: actual > 0 ? t.contadas(n) : t.pasoContar },
    { texto: t.pasoMirar, detalle: t.pasoMirarDetalle },
    { texto: t.pasoDecidir },
  ];
  return (
    <ol className="mx-auto mt-8 w-fit text-left lg:mx-0" aria-live="polite">
      {pasos.map((p, i) => {
        const hecho = i < actual;
        const ahora = i === actual;
        return (
          <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
            {i < pasos.length - 1 && (
              <span className={cn('absolute top-10 bottom-1 left-[17px] w-[2px] rounded-full', hecho ? 'bg-tinta' : 'bg-tinta/15')} aria-hidden="true" />
            )}
            <span
              className={cn(
                'relative grid size-9 shrink-0 place-items-center rounded-full',
                hecho ? 'bg-tinta text-crema' : ahora ? 'border-2 border-tinta bg-hoja' : 'border-2 border-tinta/25',
              )}
              aria-hidden="true"
            >
              {hecho ? <Check className="size-5" strokeWidth={3} /> : ahora ? <Loader2 className="size-5 animate-spin motion-reduce:animate-none" /> : null}
            </span>
            <span className="pt-1">
              <span className={cn('block text-lg', ahora ? 'font-semibold text-tinta' : hecho ? 'text-tinta' : 'text-tinta/70')}>
                {p.texto}
                <span className="sr-only"> ({hecho ? t.hecho : ahora ? t.enCurso : t.falta})</span>
              </span>
              {p.detalle && <span className={cn('block max-w-[30ch] text-[17px] text-pretty', ahora ? 'text-tinta/80' : 'text-tinta/70')}>{p.detalle}</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function Aviso({ texto }: { texto: string }) {
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-2xl bg-alerta-suave px-4 py-3 text-[17px] font-semibold text-alerta ring-1 ring-alerta/15">
      <AlertTriangle className="mt-1 size-5 shrink-0" aria-hidden />
      {texto}
    </p>
  );
}

/**
 * En qué va el lote, en vivo: la línea Avisado → Aceptado → Recogido, quién lo tiene ahora y cuánto le falta
 * para responder, y a quién pasa si no responde. Se mira la situación cada segundo (la cuenta corre).
 */
function EnQueVa({ lote }: { lote: Lote }) {
  const { t } = useIdioma();
  // Cada 5 s alcanza: ya no hay segundos que contar, solo cambios de quién tiene el lote.
  const ahora = useAhora(5000);
  const s = situacion(lote, ahora, ventana());
  const c = convenio(s.convenio);
  const primero = convenio(lote.ruta[0]);
  const siguiente = c ? convenio(lote.ruta[lote.ruta.indexOf(c.id) + 1]) : undefined;
  return (
    <section aria-labelledby="titulo-en-que-va" className={PANEL_CASERA} aria-live="polite">
      <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <h2 id="titulo-en-que-va" className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em]">
          {t.enQueVaTitulo}
        </h2>
        <span className="flex shrink-0 items-center gap-1.5 text-[15px] text-tinta/70">
          <span className="size-2 rounded-full bg-ok" aria-hidden />
          {t.enVivo}
        </span>
      </div>
      <PasosLote estado={s.estado} />
      <div className="mt-5 space-y-1.5 border-t border-tinta/10 pt-4 text-[17px]">
        {s.estado === 'ofrecido' && c && (
          <>
            {primero && c.id !== primero.id && <p className="text-tinta/80">{t.noRespondio(primero.nombre)}</p>}
            {/* La hora límite, tranquila: no una cuenta regresiva en segundos (en la demo el plazo va acelerado, y lo dice). */}
            <p className="font-semibold">
              {t.esperandoA(c.nombre)}
              {s.hasta && <span className="font-normal text-tinta/80 tabular-nums"> {t.hastaLas(hora(s.hasta))}</span>}
            </p>
            {modoDemo() && <p className="text-[15px] text-tinta/70">({t.demoAcelerada})</p>}
            {siguiente && !c.autoAcepta && <p className="text-tinta/80">{t.pasaA(siguiente.nombre)}</p>}
          </>
        )}
        {s.estado === 'aceptado' && c && (
          <>
            <p className="flex items-center gap-2 font-semibold text-ok">
              <DoodleIcon name="check" size={22} className="shrink-0" />
              {t.aceptoLote(c.nombre)}
            </p>
            <p className="text-tinta/80">
              {t.recogeEn}: {c.recojo}
            </p>
          </>
        )}
        {s.estado === 'entregado' && c && <p className="font-semibold text-ok">{t.recogidoLote(c.nombre)}</p>}
        {s.estado === 'sin-destino' && <p className="font-semibold">{t.sinDestinoLote}</p>}
        {s.estado === 'ofrecido' && <p className="pt-1 text-[15px] text-tinta/70">{t.queSigue}</p>}
      </div>
    </section>
  );
}

/** El resumen de lo que se mandó, como ficha: la foto chica, el producto, el destino, lo que deja y las horas. */
function ResumenLote({ lote }: { lote: Lote }) {
  const { t } = useIdioma();
  const c = convenio(lote.ruta[0]);
  const op = c ? pagoLote(c, lote.producto, lote.kilos) : null;
  const dato = (titulo: string, valor: ReactNode) => (
    <div className="border-t border-tinta/10 py-3 first:border-t-0 [&:nth-child(2)]:border-t-0">
      <dt className="text-[15px] text-tinta/70">{titulo}</dt>
      <dd className="mt-0.5 text-lg font-semibold whitespace-nowrap tabular-nums">{valor}</dd>
    </div>
  );
  return (
    <section aria-labelledby="titulo-resumen" className="rounded-[28px] bg-[color-mix(in_oklab,var(--recibe)_42%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7">
      <div className="mb-2 flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <h2 id="titulo-resumen" className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em]">
          {t.resumenLote}
        </h2>
        <span className="shrink-0 text-[15px] text-tinta/70 tabular-nums">{t.puesto} {lote.puesto}</span>
      </div>
      {/* En el celular, la foto arriba a lo ancho: así los datos tienen lugar y no se parten. */}
      <div className="flex flex-col gap-3 pt-3 sm:flex-row sm:items-start sm:gap-4">
        <img src={lote.foto} alt={t.producto(lote.producto)} width={96} height={96} className="h-32 w-full shrink-0 rounded-2xl object-cover ring-1 ring-tinta/10 sm:size-24" />
        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-5">
          {dato(t.productoDato, <span className="capitalize">{t.producto(lote.producto, lote.conteo)}</span>)}
          {dato(t.pesoEstimado, kg(lote.kilos))}
          {c && dato(t.destinoDato, t.destinos[c.destino])}
          {op && dato(t.teDejaDato, <span className="text-ok">{bs(op.total)}</span>)}
          {c && dato(t.recogeDato, c.recojo)}
          {dato(t.avisadoALas, hora(lote.creado))}
        </dl>
      </div>
    </section>
  );
}

/**
 * Los paneles de la ficha, como los bloques de «Las dos historias» de la portada: tintados con el tono de cada
 * lado, un borde fino y la sombra flotante de la cápsula: hojas sobre el kraft, no tarjetas blancas. Lo que vimos en la caja, en el de la casera
 * (paja); a quién le sirve, en el de quien recibe (madera tostada).
 */
const PANEL_CASERA = 'rounded-[28px] bg-[color-mix(in_oklab,var(--casera)_50%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7';

/** Un bloque de la ficha: el título con un dato al costado y una raya fina, precisa, debajo. */
function Bloque({ id, titulo, meta, children }: { id: string; titulo: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={PANEL_CASERA}>
      <div className="mb-2 flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <h2 id={id} className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em]">
          {titulo}
        </h2>
        {meta && <span className="shrink-0 text-[15px] text-tinta/70 tabular-nums">{meta}</span>}
      </div>
      {children}
    </section>
  );
}

/**
 * El estado de la caja como una tabla de distribución: cada etapa con su barra, cuántas frutas y qué parte
 * del total; debajo, los defectos. Las que están en cero también (más claras): «0 pasadas» es un dato. Los
 * colores de las etapas solo viven acá, en el análisis.
 */
function EstadoCaja({ etapas, defectos }: { etapas: Record<Etapa, number>; defectos: Record<Defecto, number> }) {
  const { t } = useIdioma();
  const total = etapas.verde + etapas.punto + etapas.madura + etapas.pasada;
  const conDefecto = DEFECTOS.filter((d) => defectos[d] > 0);
  const fila = 'grid grid-cols-[7.5rem_minmax(0,1fr)_2.5rem_3.25rem] items-center gap-x-3 sm:grid-cols-[9rem_minmax(0,1fr)_3rem_3.5rem]';
  return (
    <Bloque id="titulo-estado" titulo={t.estadoCaja} meta={t.frutas(total)}>
      <div role="table" aria-label={t.estadoCaja} className="text-[17px] tabular-nums">
        <div role="row" className={cn(fila, 'py-2 text-[15px] text-tinta/70')}>
          <span role="columnheader">{t.etapaCol}</span>
          <span role="columnheader" aria-hidden />
          <span role="columnheader" className="text-right">
            {t.frutasCol}
          </span>
          <span role="columnheader" className="text-right">
            %
          </span>
        </div>
        {ETAPAS.map((e) => {
          const parte = total ? Math.round((etapas[e] / total) * 100) : 0;
          return (
            <div key={e} role="row" className={cn(fila, 'border-t border-tinta/10 py-2.5', !etapas[e] && 'text-tinta/70')}>
              <span role="cell" className="flex items-center gap-2">
                <span className={cn('size-4 shrink-0 rounded-full border-[3px]', !etapas[e] && 'opacity-50')} style={{ borderColor: COLOR_ETAPA[e] }} aria-hidden />
                {t.etapa[e]}
              </span>
              <span role="cell" className="h-2 overflow-hidden rounded-full bg-tinta/[0.07]" aria-hidden>
                <span className="block h-full rounded-full" style={{ width: `${parte}%`, background: COLOR_ETAPA[e] }} />
              </span>
              <span role="cell" className={cn('text-right', etapas[e] && 'font-semibold')}>
                {etapas[e]}
              </span>
              <span role="cell" className="text-right">
                {parte} %
              </span>
            </div>
          );
        })}
        <div className="flex items-baseline gap-x-5 border-t border-tinta/25 pt-3">
          <span className="w-[7.5rem] shrink-0 font-semibold sm:w-[9rem]">{t.defectos}</span>
          {conDefecto.length ? (
            <span className="flex flex-wrap gap-x-4 gap-y-1 font-semibold text-alerta">
              {conDefecto.map((d) => (
                <span key={d}>
                  {t.defecto[d]} · {defectos[d]}
                </span>
              ))}
            </span>
          ) : (
            <span className="text-tinta/80">{t.ningunDefecto}</span>
          )}
        </div>
      </div>
    </Bloque>
  );
}

/**
 * La ficha del lote: lo que se midió, como lo vería un técnico. Peso (con las cajas), frutas, superficie
 * manchada, confianza, método, coincidencia con la regla de color y tiempo, todo sin internet. Es lo que antes
 * estaba escondido en «Cómo lo vimos»; los datos salen del análisis, no se inventa nada.
 */
function FichaLote({
  res,
  frutas,
  kilos,
  cajas,
  conteo,
  alCambiarCajas,
  verRegla,
  alVerRegla,
}: {
  res: Resultado;
  frutas: Fruta[];
  kilos: number;
  cajas: number;
  conteo: number;
  alCambiarCajas: (n: number) => void;
  verRegla: boolean;
  alVerRegla: () => void;
}) {
  const { t } = useIdioma();
  const n = Math.max(1, frutas.length);
  const confianza = Math.round((frutas.reduce((a, f) => a + f.confianza, 0) / n) * 100);
  const manchado = Math.round((frutas.reduce((a, f) => a + f.afectado, 0) / n) * 100);
  const iguales = frutas.filter((f) => f.etapa === f.etapaRegla).length;
  const segundos = (res.ms / 1000).toLocaleString('es-BO', { maximumFractionDigits: 1 });
  const dato = (titulo: string, valor: ReactNode, extra?: ReactNode) => (
    <div className="border-t border-tinta/10 py-3 first:border-t-0 [&:nth-child(2)]:border-t-0">
      <dt className="text-[15px] text-tinta/70">{titulo}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{valor}</dd>
      {extra}
    </div>
  );
  return (
    <Bloque id="titulo-ficha" titulo={t.fichaLote} meta={new Date().toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit' })}>
      {/* El peso, con las cajas: lo único que la casera cambia acá. */}
      <div className="flex items-center justify-between gap-4 border-b border-tinta/10 py-4">
        <div className="min-w-0">
          <p className="text-[15px] text-tinta/70">{t.pesoEstimado}</p>
          <p className="mt-0.5 text-[2rem] leading-none font-semibold tracking-[-0.02em] tabular-nums">{kg(kilos)}</p>
          <p className="mt-1 text-[17px] text-tinta/80">{t.cajas(cajas)}</p>
        </div>
        <Contador valor={cajas} alCambiar={alCambiarCajas} min={1} etiqueta={t.cajas(cajas)} />
      </div>
      <dl className="grid grid-cols-2 gap-x-5 sm:gap-x-8">
        {dato(t.frutasDetectadas, `${conteo} ${t.visibles}`)}
        {dato(t.manchado, t.enPromedio(manchado))}
        {dato(t.confianzaMedia, `${confianza} %`)}
        {dato(t.tiempoAnalisis, t.sinInternetMs(segundos))}
        {dato(
          t.metodo,
          res.metodo === 'red' ? t.metodoRed : t.metodoRegla,
          res.metodo === 'red' && (
            <button
              onClick={alVerRegla}
              aria-pressed={verRegla}
              className="mt-1 flex min-h-11 items-center text-left text-[15px] font-semibold underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta"
            >
              {verRegla ? t.verConRed : t.verConRegla}
            </button>
          ),
        )}
        {res.metodo === 'red' && dato(t.coincideReglaRotulo, t.deN(iguales, frutas.length))}
      </dl>
    </Bloque>
  );
}

/** La leyenda de los aros de la foto: qué quiere decir cada marca (ninguna depende solo del color). */
function LeyendaAros() {
  const { t } = useIdioma();
  const muestra = (hijos: ReactNode) => (
    <svg viewBox="0 0 24 24" className="size-6 shrink-0" aria-hidden="true">
      {hijos}
    </svg>
  );
  const items: [ReactNode, string][] = [
    [muestra(<circle cx="12" cy="12" r="8" fill="none" stroke={COLOR_ETAPA.punto} strokeWidth="3" />), t.leyendaColor],
    [
      muestra(
        <>
          <circle cx="12" cy="12" r="9" fill="none" stroke={COLOR_ETAPA.madura} strokeWidth="2.5" />
          <circle cx="12" cy="12" r="5" fill="none" stroke={COLOR_MOHO} strokeWidth="2" strokeDasharray="1.5 2.5" />
        </>,
      ),
      t.leyendaMoho,
    ],
    [muestra(<circle cx="12" cy="12" r="8" fill="none" stroke="var(--color-alerta)" strokeWidth="2.5" strokeDasharray="4 3" />), t.leyendaRevisar],
    [muestra(<path d="M7 7l10 10M17 7L7 17" stroke="var(--color-alerta)" strokeWidth="2.5" strokeLinecap="round" />), t.leyendaDano],
  ];
  return (
    <ul className="grid min-h-11 grid-cols-4 items-center gap-x-2 text-[15px] text-tinta/80 sm:flex sm:gap-x-4">
      {items.map(([icono, texto]) => (
        <li key={texto} className="flex items-center gap-1.5">
          {icono}
          {texto}
        </li>
      ))}
    </ul>
  );
}

function Contador({ valor, alCambiar, min = 0, paso = 1, etiqueta }: { valor: number; alCambiar: (v: number) => void; min?: number; paso?: number; etiqueta: string }) {
  return (
    <div className="flex items-center gap-2">
      <button
        className="boton-vivo boton-secundario size-14 px-0 disabled:opacity-40"
        onClick={() => alCambiar(Math.max(min, valor - paso))}
        disabled={valor <= min}
        aria-label={`− ${etiqueta}`}
      >
        <Minus className="size-5" />
      </button>
      <button className="boton-vivo boton-secundario size-14 px-0" onClick={() => alCambiar(valor + paso)} aria-label={`+ ${etiqueta}`}>
        <Plus className="size-5" />
      </button>
    </div>
  );
}

/**
 * La zona de la foto. `camara`: el visor con las cuatro esquinas que encuadran la caja y, como en la cámara
 * del celular, un disparador redondo flotando sobre el video (además de «Tomar foto» afuera, abajo). `archivo`: un lugar para soltar o elegir la foto, con el dibujo de la casera
 * fotografiando su caja; es lo que se ve en la PC y cuando la cámara no abre (entonces avisa `alFallar`).
 */
const ZonaFoto = forwardRef<
  { capturar: () => HTMLCanvasElement | null },
  { modo: 'camara' | 'archivo'; alTomar: () => void; alArchivo: (f: File) => void; alFallar: () => void }
>(function ZonaFoto({ modo, alTomar, alArchivo, alFallar }, ref) {
  const { t } = useIdioma();
  const video = useRef<HTMLVideoElement>(null);
  const [lista, setLista] = useState(false);
  const [encima, setEncima] = useState(false);
  // Con el dedo no se arrastra: se toca para abrir la galería.
  const conDedo = matchMedia('(pointer: coarse)').matches;

  useEffect(() => {
    if (modo !== 'camara') return;
    let flujo: MediaStream | null = null;
    let vivo = true;
    if (!navigator.mediaDevices) {
      alFallar();
      return;
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 } }, audio: false })
      .then((s) => {
        if (!vivo) return s.getTracks().forEach((tr) => tr.stop());
        flujo = s;
        if (video.current) {
          video.current.srcObject = s;
          void video.current.play().catch(() => {}); // Se corta si se sale de la pantalla mientras arranca.
          setLista(true);
        }
      })
      .catch(() => vivo && alFallar());
    return () => {
      vivo = false;
      setLista(false);
      flujo?.getTracks().forEach((tr) => tr.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modo]);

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

  if (modo === 'archivo')
    return (
      <label
        className={cn(
          'relative flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center rounded-[28px] border-2 border-dashed px-6 text-center transition-colors',
          encima ? 'border-tinta bg-hoja' : 'border-tinta/25 bg-hoja/60 hover:border-tinta/50 hover:bg-hoja/80',
        )}
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => {
          e.preventDefault();
          setEncima(false);
          const f = e.dataTransfer.files?.[0];
          if (f && f.type.startsWith('image/')) alArchivo(f);
        }}
      >
        <DibujoAbierto nombre="foto-caja" entrada={0} className="w-[min(240px,60%)]" />
        <span className="mt-3 text-lg font-semibold text-tinta sm:text-xl">{conDedo ? t.tocaFoto : t.arrastraFoto}</span>
        <span className="mt-1 text-[17px] text-tinta/80">{conDedo ? t.abreGaleria : t.oEligela}</span>
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) alArchivo(f);
            e.target.value = '';
          }}
        />
      </label>
    );

  return (
    <div className="relative overflow-hidden rounded-[28px] bg-tinta shadow-[var(--sombra-apoyada)] ring-1 ring-tinta/10">
      <video ref={video} playsInline muted className="aspect-[4/3] w-full object-cover" />
      <Esquinas />
      {/* El disparador de siempre: un aro claro con un círculo adentro. Se apaga hasta que la cámara está lista. */}
      <button
        onClick={alTomar}
        disabled={!lista}
        aria-label={t.tomarFoto}
        className="group absolute bottom-5 left-1/2 grid size-[76px] -translate-x-1/2 place-items-center rounded-full border-4 border-hoja bg-tinta/20 backdrop-blur-sm transition-transform duration-150 hover:scale-105 active:scale-95 disabled:opacity-40 motion-reduce:transition-none"
      >
        <span className="size-[56px] rounded-full bg-hoja shadow-[0_2px_8px_rgb(0_0_0/0.25)] transition-transform duration-150 group-active:scale-90" />
      </button>
    </div>
  );
});

/** Las esquinas del visor: cuatro ángulos en crema, uno por esquina. */
function Esquinas() {
  const esquina = 'absolute size-10 border-hoja';
  return (
    <div className="pointer-events-none absolute inset-5" aria-hidden="true">
      <span className={cn(esquina, 'top-0 left-0 rounded-tl-2xl border-t-4 border-l-4')} />
      <span className={cn(esquina, 'top-0 right-0 rounded-tr-2xl border-t-4 border-r-4')} />
      <span className={cn(esquina, 'bottom-0 left-0 rounded-bl-2xl border-b-4 border-l-4')} />
      <span className={cn(esquina, 'right-0 bottom-0 rounded-br-2xl border-r-4 border-b-4')} />
    </div>
  );
}
const normalizarTexto = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
