import { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Info, LogOut, MapPin, Navigation, Truck, X } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn, kg } from '@/lib/utils';
import type { Lote, MotivoRechazo } from '@/tipos';
import { CONVENIOS, convenio, pagoLote, type Convenio as TipoConvenio } from '@/destino/convenios';
import { usePantalla } from '@/asistente/Asistente';
import { hora } from '@/datos/tiempo';
import { advertencias } from '@/destino/seguridad';
import { situacion } from '@/destino/ordenador';
import { conServidor, guardarLote, registrarRespuesta, useLotes, useOrdenador } from '@/datos/almacen';
import { salir, useSesion } from '@/datos/sesion';
import { useAhora, ventana } from '@/datos/tiempo';
import { TarjetaLote } from '@/componentes/TarjetaLote';
import { Hoja } from '@/componentes/Hoja';
import { EntrarConvenio, UnirmeConvenio } from '@/componentes/EntrarConvenio';
import { MapaRecojo, type Punto } from '@/componentes/MapaRecojo';
import { ResumenConvenio } from '@/componentes/ResumenConvenio';

const MOTIVOS: MotivoRechazo[] = ['poco', 'producto', 'estado', 'lleno', 'otro'];

/**
 * Lo que ve un convenio: los lotes que le ofrecen ahora, su lista de recojo con el mapa y lo que la app aprendió de él.
 * Con sesión iniciada se parte en pestañas (ofertas, recojo y resumen); sin servidor van las ofertas y el recojo juntos,
 * y el resumen en `#/resumen`.
 */
export function Convenio({ seccion = 'todo' }: { seccion?: 'ofertas' | 'recojo' | 'resumen' | 'todo' }) {
  const { t } = useIdioma();
  const lotes = useLotes();
  const ahora = useAhora();
  const { modelo } = useOrdenador(lotes, ahora);
  const [id, setId] = useState<string>(() => {
    const q = new URLSearchParams(location.hash.split('?')[1]).get('id');
    return convenio(q ?? undefined) ? q! : localStorage.getItem('remate:convenio') || 'banco';
  });
  const [rechazando, setRechazando] = useState<Lote | null>(null);
  const [uniendo, setUniendo] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { lista, sesion, correo, misConvenios, prueba } = useSesion();
  const v = ventana();

  // Lo que el asistente de voz ve y puede hacer aquí. Se llena más abajo, según lo que se muestra.
  const vista = useRef<{
    necesita?: string;
    yo?: TipoConvenio;
    disponibles?: TipoConvenio[];
    ofrecidos?: Lote[];
    porPuesto?: [string, number][];
    kgPorRecoger?: number;
    kilosHoy?: number;
    elegir?: (id: string) => void;
    responder?: (l: Lote, acepta: boolean, motivo?: MotivoRechazo) => Promise<void>;
  }>({});
  const buscarOferta = (x: Record<string, unknown>) => {
    const lista = vista.current.ofrecidos ?? [];
    if (x.puesto) return lista.find((l) => l.puesto === String(x.puesto));
    return lista[Math.max(0, Math.round(Number(x.numero ?? 1)) - 1)];
  };
  // Sin sesión, «recojo» es parte de la vista entera: se baja a esa parte.
  const enRecojo = seccion === 'todo' && location.hash.split('?')[0] === '#/recojo';
  useEffect(() => {
    if (!enRecojo) return;
    const id = setTimeout(() => document.querySelector('[data-tour="recojo"]')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
    return () => clearTimeout(id);
  }, [enRecojo]);
  usePantalla({
    nombre: `convenio:${enRecojo ? 'recojo' : seccion}`,
    sugerencias: () => t.asistente.sugerencias[enRecojo ? 'recojo' : seccion === 'todo' || seccion === 'ofertas' ? 'convenio' : seccion],
    estado: () => {
      const d = vista.current;
      if (d.necesita) return { pantalla: 'Vista de quien recibe', necesita: d.necesita };
      const yo = d.yo;
      return {
        pantalla: seccion === 'recojo' || enRecojo ? 'Recojo de quien recibe' : seccion === 'resumen' ? 'Resumen de la semana de quien recibe' : 'Ofertas para quien recibe',
        convenio: yo ? { id: yo.id, nombre: yo.nombre, destino: yo.destino, horarioRecojo: yo.recojo, cupoKgDia: yo.kgDia, minimoKgViaje: yo.minimoKg, deEjemplo: true } : null,
        otrosConvenios: d.disponibles?.map((c) => ({ id: c.id, nombre: c.nombre })),
        ofertas:
          seccion === 'recojo' || seccion === 'resumen'
            ? undefined
            : d.ofrecidos?.map((l, i) => ({ numero: i + 1, puesto: l.puesto, producto: l.producto, kilos: Math.round(l.kilos * 10) / 10, cajas: l.cajas, etapas: l.etapas, hora: hora(l.creado) })),
        porRecoger: d.porPuesto?.map(([puesto, kilos]) => ({ puesto, kilos: Math.round(kilos) })),
        kgPorRecoger: Math.round(d.kgPorRecoger ?? 0),
        valeElViaje: yo ? (d.kgPorRecoger ?? 0) >= yo.minimoKg : null,
        kilosHoy: Math.round(d.kilosHoy ?? 0),
        resumen: seccion === 'resumen' ? (document.querySelector('[data-tour="resumen"]') as HTMLElement | null)?.innerText.slice(0, 1500) : undefined,
      };
    },
    acciones: () => {
      const d = vista.current;
      if (d.necesita) return {};
      return {
        ver_como: {
          descripcion: `Cambiar qué convenio es quien recibe. args: {"convenio": ${(d.disponibles ?? []).map((c) => `"${c.id}" (${c.nombre})`).join(' | ')}}`,
          hacer: (x) => {
            const q = String(x.convenio ?? '').toLowerCase();
            const c = d.disponibles?.find((k) => k.id === q || k.nombre.toLowerCase().includes(q));
            if (!c) return t.asistente.noEntendi;
            d.elegir?.(c.id);
            return `${t.verComo}: ${c.nombre}.`;
          },
        },
        ...(seccion === 'todo' || seccion === 'ofertas'
          ? {
              aceptar_oferta: {
                descripcion: 'Aceptar una oferta. Solo si la persona lo pide. args: {"numero": 1} (el número en "ofertas") o {"puesto": "112"}',
                hacer: async (x: Record<string, unknown>) => {
                  const l = buscarOferta(x);
                  if (!l) return t.sinOfertas;
                  await d.responder?.(l, true);
                  return `${t.aceptar}: ${t.puesto} ${l.puesto}, ${kg(l.kilos)}.`;
                },
              },
              rechazar_oferta: {
                descripcion: `Decir que una oferta no sirve, con el motivo. Si no dijo el motivo, no lo inventes: se abre la lista para elegirlo. args: {"numero": 1} o {"puesto": "112"}, y "motivo"?: ${MOTIVOS.map((m) => `"${m}"`).join(' | ')} (poco = es muy poco, producto = no ese producto, estado = no en ese estado, lleno = no tengo espacio)`,
                hacer: async (x: Record<string, unknown>) => {
                  const l = buscarOferta(x);
                  if (!l) return t.sinOfertas;
                  const m = MOTIVOS.find((k) => k === x.motivo);
                  if (!m) return setRechazando(l), t.motivoRechazo;
                  await d.responder?.(l, false, m);
                  return `${t.rechazar}: ${t.motivosRechazo[m]}.`;
                },
              },
            }
          : {}),
      };
    },
  });

  const titulo = (
    <div>
      <h1 className="text-3xl font-extrabold">{seccion === 'recojo' ? t.tituloRecojo : seccion === 'resumen' ? t.tituloResumen : t.tituloConvenio}</h1>
      <p className="mt-1 text-tinta/70">{seccion === 'recojo' ? t.fraseRecojo : seccion === 'resumen' ? t.fraseResumen : t.fraseConvenio}</p>
    </div>
  );
  // Con servidor, solo responde quien inició sesión y representa al convenio. Sin servidor (demo local), abierto.
  if (conServidor && !lista) {
    vista.current = { necesita: 'Cargando la sesión.' };
    return (
      <div className="space-y-4 pb-6">
        {titulo}
        <p className="tarjeta p-6 text-center text-tinta/70">{t.cargando}</p>
      </div>
    );
  }
  if (conServidor && !sesion) {
    vista.current = { necesita: 'Entrar con Google: quien responde por un convenio tiene que tocar «Entrar con Google». El asistente no puede iniciar la sesión.' };
    return (
      <div className="space-y-4 pb-6">
        {titulo}
        <EntrarConvenio />
      </div>
    );
  }
  const cuenta = conServidor && (
    <p className="flex flex-wrap items-center gap-x-2 text-sm text-tinta/70">
      {prueba ? (
        t.cuentaPrueba
      ) : (
        <>
          {t.entrasteComo} <span className="font-semibold text-tinta">{correo}</span>
        </>
      )}
      <button className="inline-flex items-center gap-1 font-semibold text-accion underline-offset-4 hover:underline" onClick={() => void salir()}>
        <LogOut className="size-4" aria-hidden />
        {t.salir}
      </button>
    </p>
  );
  const disponibles = conServidor ? CONVENIOS.filter((c) => misConvenios.includes(c.id)) : CONVENIOS;
  if (disponibles.length === 0 || uniendo) {
    vista.current = { necesita: 'Elegir a qué convenio representa, en la lista de la pantalla.' };
    return (
      <div className="space-y-4 pb-6">
        {titulo}
        {cuenta}
        <UnirmeConvenio alTerminar={disponibles.length ? () => setUniendo(false) : undefined} />
      </div>
    );
  }
  const actual = disponibles.some((c) => c.id === id) ? id : disponibles[0].id;
  const yo = convenio(actual)!;

  const conSit = lotes.map((l) => ({ l, s: situacion(l, ahora, v) }));
  const ofrecidos = conSit.filter(({ s }) => s.estado === 'ofrecido' && s.convenio === actual).map(({ l }) => l);
  const hoy = new Date(ahora).toDateString();
  const aceptados = conSit.filter(({ l, s }) => s.convenio === actual && (s.estado === 'aceptado' || s.estado === 'entregado') && new Date(l.creado).toDateString() === hoy);
  const kilosHoy = aceptados.reduce((a, { l }) => a + l.kilos, 0);
  const porRecoger = aceptados.filter(({ s }) => s.estado === 'aceptado');
  const kgPorRecoger = porRecoger.reduce((a, { l }) => a + l.kilos, 0);
  const porPuesto = new Map<string, { kilos: number; lugar?: Lote['ubicacion'] }>();
  for (const { l } of porRecoger) {
    const previo = porPuesto.get(l.puesto);
    porPuesto.set(l.puesto, { kilos: (previo?.kilos ?? 0) + l.kilos, lugar: previo?.lugar ?? l.ubicacion });
  }
  const puntos: Punto[] = [...porRecoger.map(({ l }) => ({ lote: l, tipo: 'recoger' as const })), ...ofrecidos.map((l) => ({ lote: l, tipo: 'ofrecido' as const }))];

  const elegir = (nuevo: string) => {
    if (nuevo === '+') return setUniendo(true);
    setId(nuevo);
    localStorage.setItem('remate:convenio', nuevo);
  };

  const responder = async (l: Lote, acepta: boolean, motivo?: MotivoRechazo) => {
    setError(null);
    if (conServidor) {
      const e = await registrarRespuesta(l.id, { convenio: actual, acepta, ...(motivo ? { motivo } : {}) });
      if (e) setError(e);
    } else {
      const en = Date.now();
      const respuestas = [...l.respuestas.filter((r) => r.convenio !== actual), { convenio: actual, acepta, en, ...(motivo ? { motivo } : {}) }];
      await guardarLote(
        acepta ? { ...l, respuestas, estado: 'aceptado', aceptadoPor: actual, aceptadoEn: en, pago: pagoLote(yo, l.producto, l.kilos).total } : { ...l, respuestas },
      );
    }
    setRechazando(null);
  };
  vista.current = { yo, disponibles, ofrecidos, porPuesto: [...porPuesto.entries()].map(([p, x]) => [p, x.kilos]), kgPorRecoger, kilosHoy, elegir, responder };

  return (
    <div className="space-y-4 pb-6">
      {titulo}
      {cuenta}

      <label className="block" data-tour="ver-como">
        <span className="text-sm font-semibold text-tinta/70">{t.verComo}</span>
        <select value={actual} onChange={(e) => elegir(e.target.value)} className="mt-1 h-12 w-full rounded-2xl border-2 border-regla bg-hoja px-3 font-semibold">
          {disponibles.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre} · {t.destinos[c.destino]}
            </option>
          ))}
          {conServidor && <option value="+">{t.otroConvenio}…</option>}
        </select>
        <span className="mt-1 block text-xs text-tinta/60">({t.ejemplo})</span>
      </label>

      {error && (
        <p role="alert" className="rounded-2xl bg-alerta-suave p-3 text-sm font-semibold text-alerta">
          {t.errorCuenta(error)}
        </p>
      )}

      {seccion === 'resumen' && (
        <div data-tour="resumen">
          <ResumenConvenio lotes={lotes} yo={yo} ahora={ahora} ventana={v} />
        </div>
      )}

      {seccion === 'recojo' || seccion === 'resumen' ? null : ofrecidos.length === 0 ? (
        <p className="tarjeta p-6 text-center text-tinta/70" data-tour="ofertas">
          {t.sinOfertas}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2" data-tour="ofertas">
          {ofrecidos.map((l) => (
            <TarjetaLote key={l.id} lote={l} ahora={ahora}>
              <ul className="space-y-1">
                {advertencias(l.producto, yo).map((a) => (
                  <li key={a} className="flex items-start gap-1.5 text-xs text-tinta/75">
                    <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                    {t.advertencias[a]}
                  </li>
                ))}
              </ul>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button className="boton-claro" onClick={() => setRechazando(l)}>
                  <X className="size-5" aria-hidden />
                  {t.rechazar}
                </button>
                <button className="boton" onClick={() => void responder(l, true)}>
                  <Check className="size-5" aria-hidden />
                  {t.aceptar}
                </button>
              </div>
            </TarjetaLote>
          ))}
        </div>
      )}

      {(seccion === 'recojo' || seccion === 'todo') && (
      <section className="tarjeta scroll-mt-24 space-y-3 p-4" data-tour="recojo">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Truck className="size-5" aria-hidden />
          {t.listaRecojo}
        </h2>
        <MapaPuntos puntos={puntos} />
        {yo.minimoKg > 0 && (
          <div>
            <p className={cn('text-sm font-semibold', kgPorRecoger >= yo.minimoKg ? 'text-ok' : 'text-tinta/75')}>
              {kgPorRecoger >= yo.minimoKg ? `${t.valeViaje} · ${kg(kgPorRecoger)}` : t.juntados(Math.round(kgPorRecoger), yo.minimoKg)}
            </p>
            <div className="mt-1 h-2.5 rounded-full bg-tinta/10">
              <div className="h-2.5 rounded-full bg-ok" style={{ width: `${Math.min(100, (kgPorRecoger / yo.minimoKg) * 100)}%` }} />
            </div>
          </div>
        )}
        {porPuesto.size > 0 && (
          <ul className="divide-y divide-regla">
            {[...porPuesto.entries()]
              .sort((a, b) => a[0].localeCompare(b[0], 'es', { numeric: true }))
              .map(([puesto, { kilos, lugar }]) => (
                <li key={puesto} className="flex items-center justify-between gap-3 py-2 text-sm">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <MapPin className={cn('size-4', lugar ? 'text-accion' : 'text-tinta/35')} aria-hidden />
                    {t.puesto} {puesto}
                    {!lugar && <span className="text-xs font-normal text-tinta/60">({t.sinUbicacion})</span>}
                  </span>
                  <span className="flex items-center gap-3">
                    <span className="tabular-nums">{kg(kilos)}</span>
                    {lugar && (
                      <a
                        className="inline-flex items-center gap-1 rounded-full bg-accion-suave px-2.5 py-1 text-xs font-semibold text-accion"
                        href={`https://www.google.com/maps/dir/?api=1&destination=${lugar.lat},${lugar.lng}&travelmode=driving`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Navigation className="size-3.5" aria-hidden />
                        {t.comoLlegar}
                      </a>
                    )}
                  </span>
                </li>
              ))}
          </ul>
        )}
        <p className="text-xs text-tinta/65">
          {t.recogeEn}: {yo.recojo} · {t.cupo}: {Math.round(kilosHoy)} / {yo.kgDia} kg
        </p>
        {!yo.autoAcepta && (
          <p className="text-xs text-tinta/65">
            {t.loAprendido}: {t.aceptaDe(modelo.si[actual] ?? 0, modelo.n[actual] ?? 0)}
          </p>
        )}
      </section>
      )}

      {rechazando && (
        <Hoja titulo={t.motivoRechazo} alCerrar={() => setRechazando(null)}>
          <div className="grid gap-2">
            {MOTIVOS.map((m) => (
              <button key={m} className="boton-claro justify-start" onClick={() => void responder(rechazando, false, m)}>
                {t.motivosRechazo[m]}
              </button>
            ))}
          </div>
        </Hoja>
      )}
    </div>
  );
}

/** El mapa no se rehace en cada tic del reloj: solo cuando cambian los lotes o su tipo. */
function MapaPuntos({ puntos }: { puntos: Punto[] }) {
  const clave = puntos.map((p) => `${p.lote.id}:${p.tipo}`).join(',');
  const estables = useMemo(() => puntos, [clave]);
  return <MapaRecojo puntos={estables} />;
}
