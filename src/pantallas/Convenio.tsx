import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Defecto, Etapa, Lote, MotivoRechazo } from '@/tipos';
import { DEFECTOS, ETAPAS } from '@/tipos';
import { pagoLote, type Convenio as TipoConvenio } from '@/destino/convenios';
import { usePantalla } from '@/asistente/Asistente';
import { hora, modoDemo, useAhora, ventana } from '@/datos/tiempo';
import { advertencias, impedimento } from '@/destino/seguridad';
import { situacion, type Situacion } from '@/destino/ordenador';
import { conServidor, guardarLote, registrarRespuesta, useLotes, useOrdenador } from '@/datos/almacen';
import { useSesion } from '@/datos/sesion';
import { responderPrueba, useLotesConPrueba } from '@/datos/pruebaLocal';
import { elegirConvenio, setUniendo, useConvenioActual } from '@/datos/convenioActual';
import { useModoTarea } from '@/lib/tarea';
import { Hoja } from '@/componentes/Hoja';
import { EntrarConvenio, UnirmeConvenio } from '@/componentes/EntrarConvenio';
import { MapaRecojo, type Punto } from '@/componentes/MapaRecojo';
import { TableroConvenio } from '@/componentes/TableroConvenio';
import { Bloque, EstadoCaja, OPCION } from '@/componentes/Ficha';
import { Subrayado } from '@/componentes/AMano';
import { COLOR_ETAPA } from '@/componentes/FotoMarcada';
import type { SeccionConvenio } from '@/componentes/MarcoConvenio';
import { Trama } from '@/portada/Trama';

const MOTIVOS: MotivoRechazo[] = ['poco', 'producto', 'estado', 'lleno', 'otro'];
/** Cuántas ofertas tiene que ver como mínimo un convenio (se completa con ejemplos, para la exposición). */
const MINIMO_A_LA_VISTA = 3;
const CLAVE_VISTOS = 'remate:ejemplos-vistos';
function leerVistos(): string[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_VISTOS) ?? '[]');
  } catch {
    return [];
  }
}
function guardarVistos(ids: string[]) {
  try {
    localStorage.setItem(CLAVE_VISTOS, JSON.stringify(ids));
  } catch {
    /* sin almacenamiento: vuelven al recargar */
  }
}
const SIN_DEFECTOS = Object.fromEntries(DEFECTOS.map((d) => [d, 0])) as Record<Defecto, number>;

/**
 * Lo que ve quien recibe, en el mundo de la portada (`DESIGN.md`, «El convenio»): las ofertas como una bandeja
 * (la lista a la izquierda y la elegida a la derecha, con la foto, el estado de la fruta y lo que significa para
 * él), el recojo con el mapa y el viaje, y su semana. En el celular, la lista y al tocar se abre la oferta, con
 * «No me sirve» y «Aceptar» abajo, al pulgar. El marco (cabecera, cápsula y «Tu convenio») está en `MarcoConvenio`.
 */
export function Convenio({ seccion }: { seccion: SeccionConvenio }) {
  const { t } = useIdioma();
  const { lista, dentro, pruebaLocal } = useSesion();
  // Con la cuenta de prueba local, sus respuestas (solo en este teléfono) van encima de los lotes de verdad.
  const lotes = useLotesConPrueba(useLotes(), pruebaLocal);
  // Cada 5 s alcanza: no hay segundos que contar, solo ofertas que llegan o se van.
  const ahora = useAhora(5000);
  const { modelo } = useOrdenador(lotes, ahora);
  const { disponibles, actual: yo, uniendo } = useConvenioActual();
  const [rechazando, setRechazando] = useState<Lote | null>(null);
  const [elegida, setElegida] = useState<string | null>(null);
  const [abierta, setAbierta] = useState(false);
  const [hecho, setHecho] = useState<{ acepta: boolean; puesto: string; ejemplo?: boolean } | null>(null);
  // Los lotes de ejemplo que ya se respondieron (solo en este teléfono): no vuelven a la lista.
  const [vistos, setVistos] = useState<string[]>(leerVistos);
  const [error, setError] = useState<string | null>(null);
  // El puesto elegido en el recojo (tocando su punto en el mapa o su fila en «El viaje»).
  const [puestoSel, setPuestoSel] = useState<string | null>(null);
  const esPC = usePC();
  // Elegido desde el mapa: que su fila se vea (en el celular, «El viaje» queda debajo del mapa).
  useEffect(() => {
    if (!puestoSel) return;
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // En la PC «El viaje» está al lado del mapa; en el celular, debajo: ahí la fila sube hasta arriba.
    document.getElementById(`puesto-${puestoSel}`)?.scrollIntoView({ block: matchMedia('(min-width: 1024px)').matches ? 'nearest' : 'start', behavior: quieto ? 'auto' : 'smooth' });
  }, [puestoSel]);
  const v = ventana();
  // En el celular, la oferta abierta lleva su propia barra de acción: la cápsula se esconde.
  useModoTarea(abierta && !esPC && seccion === 'ofertas');

  // Lo que el asistente de voz ve y puede hacer aquí. Se llena más abajo, según lo que se muestra.
  const vista = useRef<{
    necesita?: string;
    yo?: TipoConvenio;
    disponibles?: TipoConvenio[];
    ofrecidos?: Lote[];
    porPuesto?: [string, number][];
    kgPorRecoger?: number;
    kilosHoy?: number;
    responder?: (l: Lote, acepta: boolean, motivo?: MotivoRechazo) => Promise<void>;
  }>({});
  const buscarOferta = (x: Record<string, unknown>) => {
    const lista = vista.current.ofrecidos ?? [];
    if (x.puesto) return lista.find((l) => l.puesto === String(x.puesto));
    return lista[Math.max(0, Math.round(Number(x.numero ?? 1)) - 1)];
  };
  usePantalla({
    nombre: `convenio:${seccion}`,
    sugerencias: () => t.asistente.sugerencias[seccion === 'ofertas' ? 'convenio' : seccion],
    estado: () => {
      const d = vista.current;
      if (d.necesita) return { pantalla: 'Vista de quien recibe', necesita: d.necesita };
      const yo = d.yo;
      return {
        pantalla: seccion === 'recojo' ? 'Recojo de quien recibe' : seccion === 'resumen' ? 'Resumen de la semana de quien recibe' : 'Ofertas para quien recibe',
        convenio: yo ? { id: yo.id, nombre: yo.nombre, destino: yo.destino, horarioRecojo: yo.recojo, cupoKgDia: yo.kgDia, minimoKgViaje: yo.minimoKg, deEjemplo: true } : null,
        otrosConvenios: d.disponibles?.map((c) => ({ id: c.id, nombre: c.nombre })),
        ofertas:
          seccion !== 'ofertas'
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
            elegirConvenio(c.id);
            return `${t.verComo}: ${c.nombre}.`;
          },
        },
        ...(seccion === 'ofertas'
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

  // Con servidor, solo responde quien inició sesión y representa al convenio. Sin servidor (demo local), abierto.
  if (conServidor && !lista) {
    vista.current = { necesita: 'Cargando la sesión.' };
    return <p className="px-4 pt-16 text-center text-lg text-tinta/70">{t.cargando}</p>;
  }
  if (conServidor && !dentro) {
    vista.current = { necesita: 'Entrar con Google o con la cuenta de prueba: quien responde por un convenio tiene que tocar el botón. El asistente no puede iniciar la sesión.' };
    return <EntrarConvenio />;
  }
  if (!yo || uniendo) {
    vista.current = { necesita: 'Elegir a qué convenio representa, en la lista de la pantalla.' };
    return <UnirmeConvenio alTerminar={disponibles.length ? () => setUniendo(false) : undefined} />;
  }

  const actual = yo.id;
  const conSit = lotes.map((l) => ({ l, s: situacion(l, ahora, v) }));
  const ofrecidos = conSit.filter(({ s }) => s.estado === 'ofrecido' && s.convenio === actual).sort((a, b) => (a.s.hasta ?? 0) - (b.s.hasta ?? 0));
  // Para la exposición: si le llegan menos de 3 ofertas, se completa con lotes reales del día que no le tocaban (y
  // que la seguridad sí le deja), marcados «De ejemplo». Lo que responda a esos queda en este teléfono.
  const ejemplos =
    ofrecidos.length >= MINIMO_A_LA_VISTA
      ? []
      : conSit
          .filter(
            ({ l, s }) =>
              s.convenio !== actual &&
              !l.causaDescarte &&
              ahora - l.creado < 24 * 3600_000 &&
              !vistos.includes(l.id) &&
              !impedimento(l, yo, 0) &&
              !s.pasos.some((p) => p.convenio === actual),
          )
          .sort((a, b) => b.l.creado - a.l.creado)
          .slice(0, MINIMO_A_LA_VISTA - ofrecidos.length);
  const idsEjemplo = new Set(ejemplos.map(({ l }) => l.id));
  const aLaVista = [...ofrecidos, ...ejemplos];
  // Lo que aceptó: cuenta la hora en que aceptó, no la del lote. Con 6 horas por convenio, un lote de anoche se puede
  // aceptar de madrugada, y tiene que estar en el recojo igual.
  const hoy = new Date(ahora).toDateString();
  const aceptadoEn = (l: Lote, s: Situacion) => s.pasos.find((p) => p.convenio === actual && p.acepta)?.en ?? l.aceptadoEn ?? l.creado;
  const aceptados = conSit.filter(({ s }) => s.convenio === actual && (s.estado === 'aceptado' || s.estado === 'entregado'));
  const kilosHoy = aceptados.filter(({ l, s }) => new Date(aceptadoEn(l, s)).toDateString() === hoy).reduce((a, { l }) => a + l.kilos, 0);
  // Por recoger: lo aceptado y todavía no entregado, de las últimas 48 horas.
  const porRecoger = aceptados.filter(({ l, s }) => s.estado === 'aceptado' && ahora - aceptadoEn(l, s) < 48 * 3600_000);
  const kgPorRecoger = porRecoger.reduce((a, { l }) => a + l.kilos, 0);
  const porPuesto = new Map<string, { kilos: number; lugar?: Lote['ubicacion']; lotes: { l: Lote; s: Situacion }[] }>();
  for (const x of porRecoger) {
    const previo = porPuesto.get(x.l.puesto);
    porPuesto.set(x.l.puesto, { kilos: (previo?.kilos ?? 0) + x.l.kilos, lugar: previo?.lugar ?? x.l.ubicacion, lotes: [...(previo?.lotes ?? []), x] });
  }
  const puntos: Punto[] = [...porRecoger.map(({ l }) => ({ lote: l, tipo: 'recoger' as const })), ...ofrecidos.map(({ l }) => ({ lote: l, tipo: 'ofrecido' as const }))];

  const responder = async (l: Lote, acepta: boolean, motivo?: MotivoRechazo) => {
    setError(null);
    if (idsEjemplo.has(l.id)) {
      // De ejemplo: no se escribe nada, solo sale de la lista.
      const nuevos = [...vistos, l.id].slice(-200);
      setVistos(nuevos);
      guardarVistos(nuevos);
      setRechazando(null);
      setAbierta(false);
      setElegida(null);
      setHecho({ acepta, puesto: l.puesto, ejemplo: true });
      scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      return;
    }
    if (pruebaLocal) {
      responderPrueba(l.id, { convenio: actual, acepta, en: Date.now(), ...(motivo ? { motivo } : {}) });
    } else if (conServidor) {
      const e = await registrarRespuesta(l.id, { convenio: actual, acepta, ...(motivo ? { motivo } : {}) });
      if (e) return setError(e);
    } else {
      const en = Date.now();
      const respuestas = [...l.respuestas.filter((r) => r.convenio !== actual), { convenio: actual, acepta, en, ...(motivo ? { motivo } : {}) }];
      await guardarLote(
        acepta ? { ...l, respuestas, estado: 'aceptado', aceptadoPor: actual, aceptadoEn: en, pago: pagoLote(yo, l.producto, l.kilos).total } : { ...l, respuestas },
      );
    }
    setRechazando(null);
    setAbierta(false);
    setElegida(null);
    setHecho({ acepta, puesto: l.puesto });
    // La confirmación está arriba de la lista: que se vea.
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  vista.current = {
    yo,
    disponibles,
    ofrecidos: ofrecidos.map(({ l }) => l),
    porPuesto: [...porPuesto.entries()].map(([p, x]) => [p, x.kilos]),
    kgPorRecoger,
    kilosHoy,
    responder,
  };

  const aprendido = !yo.autoAcepta && (
    <p className="text-[15px] text-tinta/70">
      {t.loAprendido}: {t.aceptaDe(modelo.si[actual] ?? 0, modelo.n[actual] ?? 0)}
    </p>
  );
  const errorCuenta = error && (
    <p role="alert" className="rounded-2xl bg-alerta-suave px-4 py-3 text-[17px] font-semibold text-alerta ring-1 ring-alerta/15">
      {t.errorCuenta(error)}
    </p>
  );
  const motivos = rechazando && (
    <Hoja titulo={t.motivoRechazo} descripcion={`${mayuscula(t.producto(rechazando.producto, rechazando.conteo))} · ${t.puesto} ${rechazando.puesto}`} alCerrar={() => setRechazando(null)}>
      <div className="grid gap-2">
        {MOTIVOS.map((m) => (
          <button key={m} className={OPCION} onClick={() => void responder(rechazando, false, m)}>
            {t.motivosRechazo[m]}
          </button>
        ))}
      </div>
    </Hoja>
  );

  /* ---- Recojo ---- */
  if (seccion === 'recojo')
    return (
      <section className="relative isolate mx-auto w-full max-w-[1240px] px-4 pt-4 sm:px-6 lg:pt-10" data-tour="recojo">
        <Fondo />
        <Titular partes={t.titularRecojo} bajada={t.fraseRecojo} />
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-10">
          <div>
            <MapaPuntos puntos={puntos} elegido={puestoSel} alElegir={(p) => setPuestoSel(p)} />
            {/* El mapa solo muestra los puestos con la ubicación del teléfono de la casera: los demás, en la lista. */}
            {[...porPuesto.values()].some((p) => !p.lugar) && (
              <p className="mt-3 flex items-start gap-2 text-[15px] text-tinta/80">
                <DoodleIcon name="map-pin" size={18} className="mt-0.5 shrink-0" />
                {t.sinUbicacionNota([...porPuesto.values()].filter((p) => !p.lugar).length)}
              </p>
            )}
          </div>
          <Bloque id="titulo-viaje" tono="recibe" titulo={t.elViaje} meta={t.puestosN(porPuesto.size)}>
            {yo.minimoKg > 0 && (
              <div className="py-3">
                <p className="text-[clamp(2rem,4vw,2.6rem)] leading-none font-semibold tracking-[-0.03em] tabular-nums">{kg(kgPorRecoger)}</p>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-tinta/10" aria-hidden>
                  <div className="h-full rounded-full bg-tinta" style={{ width: `${Math.min(100, (kgPorRecoger / yo.minimoKg) * 100)}%` }} />
                </div>
                <p className={cn('mt-2 text-[17px] font-semibold', kgPorRecoger >= yo.minimoKg ? 'text-ok' : 'text-tinta/80')}>
                  {kgPorRecoger >= yo.minimoKg ? t.valeViaje : t.juntados(Math.round(kgPorRecoger), yo.minimoKg)}
                </p>
              </div>
            )}
            {porPuesto.size === 0 ? (
              <p className="border-t border-tinta/10 py-4 text-[17px] text-tinta/80">{t.recojoVacio}</p>
            ) : (
              <ul className="border-t border-tinta/10">
                {[...porPuesto.entries()]
                  .sort((a, b) => a[0].localeCompare(b[0], 'es', { numeric: true }))
                  .map(([puesto, { kilos, lugar, lotes }]) => {
                    const abierto = puestoSel === puesto;
                    return (
                      <li
                        key={puesto}
                        id={`puesto-${puesto}`}
                        className={cn('scroll-mt-24 border-b border-tinta/10 last:border-b-0', abierto && '-mx-3 rounded-2xl border-b-0 bg-hoja/60 px-3 ring-1 ring-tinta/15')}
                      >
                        <button
                          aria-expanded={abierto}
                          onClick={() => setPuestoSel(abierto ? null : puesto)}
                          className="flex min-h-16 w-full items-center gap-2 py-2 text-left"
                        >
                          <DoodleIcon name="map-pin" size={22} className="shrink-0" />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[17px] font-semibold">
                              {t.puesto} {puesto}
                            </span>
                            <span className="block text-[15px] text-tinta/70 tabular-nums">
                              {kg(kilos)}
                              {!lugar && ` · ${t.sinUbicacion}`}
                            </span>
                          </span>
                          <ChevronDown className={cn('size-5 shrink-0 text-tinta/70 transition-transform motion-reduce:transition-none', abierto && 'rotate-180')} aria-hidden />
                        </button>
                        {abierto && <DetallePuesto lotes={lotes} lugar={lugar} actual={actual} />}
                      </li>
                    );
                  })}
                {/* Un punto de «Te ofrecen» elegido en el mapa: no está para recoger, pero se puede ir a la oferta. */}
                {puestoSel && !porPuesto.has(puestoSel) && ofrecidos.some(({ l }) => l.puesto === puestoSel) && (
                  <li id={`puesto-${puestoSel}`} className="-mx-3 mt-2 scroll-mt-24 rounded-2xl bg-hoja/60 px-3 py-3 ring-1 ring-tinta/15">
                    <p className="flex items-center gap-2 text-[17px] font-semibold">
                      <DoodleIcon name="map-pin" size={22} className="shrink-0" />
                      {t.puesto} {puestoSel}
                    </p>
                    <p className="mt-1 pl-8 text-[15px] text-tinta/80">{t.teOfrecenAhora}</p>
                    <a href="#/convenio" className="boton-vivo boton-principal mt-3 ml-8 min-h-12 px-5 text-[15px]">
                      {t.verOfertaBoton}
                    </a>
                  </li>
                )}
              </ul>
            )}
            <div className="mt-2 space-y-1 border-t border-tinta/25 pt-3 text-[15px] text-tinta/80">
              <p>
                {t.recogeEn}: <span className="font-semibold text-tinta">{yo.recojo}</span> · {t.cupo}:{' '}
                <span className="font-semibold text-tinta tabular-nums">{t.cupoValor(Math.round(kilosHoy), yo.kgDia)}</span>
              </p>
              {aprendido}
            </div>
          </Bloque>
        </div>
      </section>
    );

  /* ---- Resumen ---- */
  if (seccion === 'resumen')
    return (
      <section className="relative isolate mx-auto w-full max-w-[1240px] px-4 pt-4 sm:px-6 lg:pt-10">
        <Fondo />
        <Titular partes={t.titularResumen} bajada={t.fraseResumen} />
        <div className="mt-8" data-tour="resumen">
          <TableroConvenio lotes={lotes} yo={yo} ahora={ahora} ventana={v} modelo={modelo} />
        </div>
      </section>
    );

  /* ---- Ofertas ---- */
  const sel = aLaVista.find(({ l }) => l.id === elegida) ?? aLaVista[0];
  const detalle = (enMovil: boolean) =>
    sel && (
      <Detalle
        lote={sel.l}
        s={sel.s}
        yo={yo}
        kilosHoy={kilosHoy}
        aprendido={aprendido}
        enMovil={enMovil}
        ejemplo={idsEjemplo.has(sel.l.id)}
        alAceptar={() => void responder(sel.l, true)}
        alRechazar={() => setRechazando(sel.l)}
        alVolver={() => setAbierta(false)}
      />
    );

  // En el celular, la oferta abierta ocupa la pantalla, con su barra abajo.
  if (!esPC && abierta && sel)
    return (
      <section className="mx-auto w-full max-w-xl px-4 pt-2 pb-28">
        {errorCuenta}
        {detalle(true)}
        {motivos}
      </section>
    );

  const confirmacion = hecho && (
    <p role="status" className="flex items-start gap-3 rounded-2xl bg-ok-suave px-4 py-3 text-left text-[17px] text-ok ring-1 ring-ok/20">
      <DoodleIcon name="check" size={22} className="mt-0.5 shrink-0" />
      <span className="min-w-0 flex-1 font-semibold">
        {hecho.ejemplo ? t.ejemploRespondido(hecho.acepta) : hecho.acepta ? t.aceptasteLote(hecho.puesto) : t.rechazasteLote}
        {hecho.acepta && !hecho.ejemplo && (
          <a href="#/recojo" className="mt-1 flex w-fit items-center gap-1 underline underline-offset-4">
            {t.verRecojo}
            <ChevronRight className="size-4" aria-hidden />
          </a>
        )}
      </span>
    </p>
  );

  const otrosConOfertas = disponibles
    .filter((c) => c.id !== actual)
    .map((c) => ({ c, n: conSit.filter(({ s }) => s.estado === 'ofrecido' && s.convenio === c.id).length }))
    .filter(({ n }) => n > 0);

  // Sin ofertas: una sola columna centrada (el titular, la confirmación si recién respondió, el dibujo y qué va a
  // pasar). Nada a la izquierda mezclado con algo centrado.
  if (aLaVista.length === 0)
    return (
      <section className="relative isolate mx-auto flex w-full max-w-[40rem] flex-col items-center px-4 pt-6 text-center sm:pt-10 lg:pt-14">
        <Fondo />
        <Titular partes={t.titularOfertas} bajada={t.fraseConvenio} centrado />
        {(errorCuenta || confirmacion) && <div className="mt-6 w-full space-y-3">{errorCuenta}{confirmacion}</div>}
        <Vacio />
        {/* Una oferta le aparece solo al convenio al que le toca. Si representa a otros que sí tienen, se lo decimos. */}
        {otrosConOfertas.length > 0 && (
          <div className="mt-8 w-full border-t border-tinta/10 pt-6">
            <p className="text-[17px] text-tinta/80">{t.hayParaOtros}</p>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {otrosConOfertas.map(({ c, n }) => (
                <button key={c.id} onClick={() => elegirConvenio(c.id)} className="boton-vivo boton-secundario min-h-12 px-5 text-[15px]">
                  {c.nombre} · {t.ofertasN(n)}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    );

  return (
    <section className="relative isolate mx-auto grid w-full max-w-[1240px] grid-cols-1 gap-6 px-4 pt-4 sm:px-6 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] lg:items-start lg:gap-12 lg:pt-10">
      <Fondo />
      <div className="space-y-5">
        <Titular partes={t.titularOfertas} bajada={t.fraseConvenio} />
        {errorCuenta}
        {confirmacion}
        {aLaVista.length > 0 && (
          <div>
            <p className="mb-2 text-[15px] text-tinta/70">
              {t.ofertasN(ofrecidos.length)}
              {ejemplos.length > 0 && ` · ${t.masEjemplos(ejemplos.length)}`}
            </p>
            <ul className="space-y-2.5" data-tour="ofertas">
              {aLaVista.map(({ l, s }) => (
                <li key={l.id}>
                  <FilaOferta
                    lote={l}
                    s={s}
                    ejemplo={idsEjemplo.has(l.id)}
                    elegida={esPC && sel?.l.id === l.id}
                    alTocar={() => {
                      setElegida(l.id);
                      setHecho(null);
                      if (!esPC) {
                        setAbierta(true);
                        scrollTo(0, 0);
                      }
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {esPC && <div>{detalle(false)}</div>}
      {motivos}
    </section>
  );
}

/* ---- Piezas ------------------------------------------------------------- */

/** La trama de la portada, suave y solo en la PC (en el celular nada se mueve detrás del texto). */
function Fondo() {
  return (
    <Trama className="top-0 left-1/2 -z-10 hidden h-[560px] w-screen -translate-x-1/2 text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)] lg:block" />
  );
}

/** El titular de cada sección, con su palabra subrayada a mano, y una línea debajo. */
function Titular({ partes, bajada, centrado }: { partes: readonly string[]; bajada: string; centrado?: boolean }) {
  return (
    <div className={cn(centrado && 'flex flex-col items-center text-center')}>
      <h1 className="titular text-[clamp(2.4rem,5vw,3.8rem)] leading-[1.04] font-semibold tracking-[-0.025em]">
        {partes[0]}
        <Subrayado>{partes[1]}</Subrayado>
        {partes[2]}
      </h1>
      <p className="mt-3 max-w-[40ch] text-lg text-tinta/80">{bajada}</p>
    </div>
  );
}

/** Sin ofertas: el dibujo de quien recibe y qué va a pasar, centrados debajo del titular. */
function Vacio() {
  const { t } = useIdioma();
  return (
    <div className="mt-10 flex flex-col items-center text-center sm:mt-12" data-tour="ofertas">
      <img src="/doodles/recibe-cajas.svg" alt="" width={260} height={260} className="w-[190px] sm:w-[250px]" />
      <p className="mt-8 max-w-[30ch] text-[1.4rem] leading-snug font-semibold tracking-[-0.02em] text-balance">{t.sinOfertas}</p>
      <p className="mt-2 max-w-[40ch] text-[17px] text-pretty text-tinta/80">{t.sinOfertasFrase}</p>
    </div>
  );
}

/** Las etapas de la fruta como una barra partida (los colores de las etapas, solo en lo que se vio). */
function BarraEtapas({ etapas }: { etapas: Record<Etapa, number> }) {
  const total = ETAPAS.reduce((a, e) => a + etapas[e], 0) || 1;
  return (
    <span className="flex h-2 w-full gap-0.5 overflow-hidden rounded-full" aria-hidden>
      {ETAPAS.filter((e) => etapas[e] > 0).map((e) => (
        <span key={e} className="h-full" style={{ width: `${(etapas[e] / total) * 100}%`, background: COLOR_ETAPA[e] }} />
      ))}
    </span>
  );
}

/** La etapa que más hay, en texto: el estado nunca depende solo del color. */
function dominante(etapas: Record<Etapa, number>) {
  const total = ETAPAS.reduce((a, e) => a + etapas[e], 0) || 1;
  const e = [...ETAPAS].sort((a, b) => etapas[b] - etapas[a])[0];
  return { etapa: e, pct: Math.round((etapas[e] / total) * 100) };
}

/** Una oferta en la lista: la foto chica, qué y cuánto, el puesto, hasta qué hora y cómo viene la fruta. */
function FilaOferta({ lote: l, s, ejemplo, elegida, alTocar }: { lote: Lote; s: Situacion; ejemplo?: boolean; elegida: boolean; alTocar: () => void }) {
  const { t } = useIdioma();
  const dom = dominante(l.etapas);
  return (
    <button
      onClick={alTocar}
      aria-current={elegida ? 'true' : undefined}
      aria-label={t.verOferta(t.producto(l.producto, l.conteo), l.puesto)}
      className={cn(
        'flex w-full items-center gap-3 rounded-[24px] p-3 text-left ring-1 transition-[box-shadow,background-color] sm:gap-4',
        elegida
          ? 'bg-[color-mix(in_oklab,var(--recibe)_42%,var(--crema))] shadow-[var(--sombra-flotante)] ring-2 ring-tinta'
          : 'bg-hoja/70 ring-tinta/10 hover:bg-hoja hover:ring-tinta/25',
      )}
    >
      <img src={l.foto} alt="" width={80} height={80} loading="lazy" decoding="async" className="size-16 shrink-0 rounded-2xl object-cover ring-1 ring-tinta/10 sm:size-20" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[19px] font-semibold tracking-[-0.01em]">
          <span className="capitalize">{t.producto(l.producto, l.conteo)}</span> · <span className="tabular-nums">{kg(l.kilos)}</span>
        </span>
        <span className="block text-[15px] text-tinta/80">
          <span className="whitespace-nowrap">
            {t.puesto} {l.puesto}
          </span>
          {ejemplo ? (
            <>
              {' '}
              <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-tinta/[0.07] px-2 py-0.5 text-[13px] font-semibold whitespace-nowrap text-tinta ring-1 ring-tinta/15">
                <DoodleIcon name="flask" size={14} className="shrink-0" />
                {t.deEjemplo}
              </span>
            </>
          ) : (
            s.hasta && (
              <>
                {' '}
                <span className="whitespace-nowrap tabular-nums">· {t.hastaLas(hora(s.hasta))}</span>
              </>
            )
          )}
        </span>
        <span className="mt-2 flex items-center gap-2.5">
          <span className="w-12 shrink-0 sm:w-20">
            <BarraEtapas etapas={l.etapas} />
          </span>
          <span className="truncate text-[15px] text-tinta/80">{t.estadoDominante(t.etapa[dom.etapa].toLowerCase(), dom.pct)}</span>
        </span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-tinta/60 lg:hidden" aria-hidden />
    </button>
  );
}

/**
 * La oferta elegida, como ficha: la foto, qué y cuánto, hasta qué hora responde, el estado de la fruta (en paja:
 * lo que se vio en la caja) y lo que significa para este convenio (en madera tostada: destino, lo que paga, cuándo
 * recoge, su cupo y las advertencias). Abajo, «No me sirve» y «Aceptar».
 */
function Detalle({
  lote: l,
  s,
  yo,
  kilosHoy,
  aprendido,
  enMovil,
  ejemplo,
  alAceptar,
  alRechazar,
  alVolver,
}: {
  lote: Lote;
  s: Situacion;
  yo: TipoConvenio;
  kilosHoy: number;
  aprendido: ReactNode;
  enMovil: boolean;
  /** Un lote que no le tocaba, para mostrar: lo que responda queda en el teléfono. */
  ejemplo?: boolean;
  alAceptar: () => void;
  alRechazar: () => void;
  alVolver: () => void;
}) {
  const { t } = useIdioma();
  const pago = pagoLote(yo, l.producto, l.kilos).criador;
  const Titulo = enMovil ? 'h1' : 'h2';
  const dato = (titulo: string, valor: ReactNode) => (
    <div className="border-t border-tinta/10 py-3 [&:nth-child(-n+2)]:border-t-0">
      <dt className="text-[15px] text-tinta/70">{titulo}</dt>
      <dd className="mt-0.5 text-lg font-semibold tabular-nums">{valor}</dd>
    </div>
  );
  const acciones = (
    <>
      <button className="boton-vivo boton-secundario min-w-0 flex-1 px-4" onClick={alRechazar}>
        {t.rechazar}
      </button>
      <button className="boton-vivo boton-principal min-w-0 flex-[1.4] px-4" onClick={alAceptar}>
        {t.aceptar}
      </button>
    </>
  );

  return (
    <article className="space-y-6" aria-labelledby={`oferta-${l.id}`}>
      {enMovil && (
        <button onClick={alVolver} className="-ml-2 flex min-h-12 items-center gap-1.5 px-2 text-[17px] font-semibold">
          <ArrowLeft className="size-5" aria-hidden />
          {t.ofertas}
        </button>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-end">
      <div className="relative">
        <img
          src={l.foto}
          alt={t.producto(l.producto, l.conteo)}
          width={640}
          height={480}
          className="aspect-[4/3] w-full rounded-[28px] bg-tinta/5 object-cover shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 lg:aspect-[16/10] xl:aspect-[4/3]"
        />
        <span className="absolute top-3 left-3 flex min-h-11 items-center rounded-full bg-hoja/95 px-4 text-[17px] font-semibold shadow-[var(--sombra-apoyada)] ring-1 ring-tinta/10">
          {t.puesto} {l.puesto}
        </span>
      </div>

      <div>
        <Titulo id={`oferta-${l.id}`} className="text-[clamp(2rem,4vw,3rem)] leading-[1.06] font-semibold tracking-[-0.025em]">
          <span className="tabular-nums">{kg(l.kilos)}</span> · <Subrayado>{t.producto(l.producto, l.conteo)}</Subrayado>
        </Titulo>
        <p className="mt-2 text-lg text-tinta/80">
          {t.cajas(l.cajas)} · {t.frutas(l.conteo)} · {t.vidas[l.vida]}
        </p>
        {ejemplo && (
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-hoja/70 px-4 py-3 text-[15px] text-tinta ring-1 ring-tinta/15">
            <DoodleIcon name="flask" size={18} className="mt-0.5 shrink-0" />
            {t.ejemploNota}
          </p>
        )}
        {!ejemplo && s.hasta && (
          <p className="mt-1 text-[17px] font-semibold tabular-nums">
            {t.respondesHasta(hora(s.hasta))}
            {modoDemo() && <span className="font-normal text-tinta/70"> ({t.demoAcelerada})</span>}
          </p>
        )}
        {/* En la PC, decidir va arriba, junto a lo que se ve primero; los detalles siguen debajo para quien los busca. */}
        {!enMovil && <div className="mt-5 flex max-w-md items-center gap-3">{acciones}</div>}
      </div>
      </div>

      <EstadoCaja etapas={l.etapas} defectos={l.defectos ?? SIN_DEFECTOS} id={`estado-${l.id}`} />

      <Bloque id={`para-ti-${l.id}`} tono="recibe" titulo={t.paraTi} meta={yo.nombre}>
        <dl className="grid grid-cols-2 gap-x-5">
          {dato(t.destinoDato, t.destinos[yo.destino])}
          {dato(t.pagasDato, pago > 0 ? bs(pago) : t.sinPagoValor)}
          {dato(t.recogeDato, yo.recojo)}
          {dato(t.cupo, t.cupoValor(Math.round(kilosHoy), yo.kgDia))}
        </dl>
        <ul className="mt-2 space-y-2 border-t border-tinta/25 pt-3">
          {advertencias(l.producto, yo).map((a) => (
            <li key={a} className="flex items-start gap-2 text-[15px] text-tinta/80">
              <DoodleIcon name="info" size={18} className="mt-0.5 shrink-0" />
              {t.advertencias[a]}
            </li>
          ))}
        </ul>
        <div className="mt-3">{aprendido}</div>
      </Bloque>

      {enMovil ? (
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto flex max-w-md items-center gap-2 rounded-[28px] border border-hoja/70 bg-hoja/80 p-2 shadow-[var(--sombra-flotante)] backdrop-blur-xl backdrop-saturate-150">
            {acciones}
          </div>
        </div>
      ) : null}
    </article>
  );
}

/**
 * Un puesto desplegado en «El viaje»: sus lotes (foto, qué y cuánto, cajas y a qué hora se aceptó) y «Cómo llegar»
 * (si la casera compartió su ubicación; si no, qué hacer).
 */
function DetallePuesto({ lotes, lugar, actual }: { lotes: { l: Lote; s: Situacion }[]; lugar?: Lote['ubicacion']; actual: string }) {
  const { t } = useIdioma();
  return (
    <div className="space-y-3 pb-4 pl-8">
      <ul className="space-y-2.5">
        {lotes.map(({ l, s }) => {
          const en = s.pasos.find((p) => p.convenio === actual && p.acepta)?.en ?? l.aceptadoEn ?? l.creado;
          return (
            <li key={l.id} className="flex items-center gap-3">
              <img src={l.foto} alt="" width={48} height={48} loading="lazy" decoding="async" className="size-12 shrink-0 rounded-xl object-cover ring-1 ring-tinta/10" />
              <span className="min-w-0">
                <span className="block text-[17px] font-semibold">
                  <span className="capitalize">{t.producto(l.producto, l.conteo)}</span> · <span className="tabular-nums">{kg(l.kilos)}</span>
                </span>
                <span className="block text-[15px] text-tinta/70">
                  {t.cajas(l.cajas)} · <span className="whitespace-nowrap tabular-nums">{t.aceptadoALas(hora(en))}</span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      {lugar ? (
        <a
          className="boton-vivo boton-principal min-h-12 w-full px-5 text-[15px]"
          href={`https://www.google.com/maps/dir/?api=1&destination=${lugar.lat},${lugar.lng}&travelmode=driving`}
          target="_blank"
          rel="noreferrer"
        >
          {t.comoLlegar}
          <ArrowUpRight className="size-5" aria-hidden />
        </a>
      ) : (
        <p className="text-[15px] text-tinta/80">{t.sinUbicacionPuesto}</p>
      )}
    </div>
  );
}

/** El mapa no se rehace en cada tic del reloj: solo cuando cambian los lotes o su tipo. */
function MapaPuntos({ puntos, elegido, alElegir }: { puntos: Punto[]; elegido: string | null; alElegir: (puesto: string) => void }) {
  const clave = puntos.map((p) => `${p.lote.id}:${p.tipo}`).join(',');
  const estables = useMemo(() => puntos, [clave]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <MapaRecojo
      puntos={estables}
      alto="h-72 sm:h-96 lg:h-[560px]"
      className="rounded-[28px] border-0 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10"
      elegido={elegido}
      alElegir={alElegir}
    />
  );
}

const PC = '(min-width: 1024px)';
function usePC() {
  const [pc, setPc] = useState(() => matchMedia(PC).matches);
  useEffect(() => {
    const m = matchMedia(PC);
    const f = () => setPc(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, []);
  return pc;
}

const mayuscula = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
