import { useMemo, useState } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { localeDe, useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Etapa, Lote, MotivoRechazo, Producto, Respuesta } from '@/tipos';
import { ETAPAS, PRODUCTOS } from '@/tipos';
import { hora } from '@/datos/tiempo';
import { hayDemo, useHistorial } from '@/datos/almacen';
import { pagoLote, type Convenio } from '@/destino/convenios';
import { PRIOR, probabilidad, situacion, type Modelo, type Situacion } from '@/destino/ordenador';
import { Cabeza, Cifra, ColumnasHora, ComoTabla, EstadoPorProducto, Globo, mediana, minutos, NOGAL, PANEL, pct, Segmentado } from './TableroAvanzado';

/*
 * El resumen técnico de quien recibe (siempre completo, sin vista simple): lo que le ofrecieron, qué hizo con cada
 * oferta, cuánto tarda en responder, qué recibió y en qué estado, y lo que aprendió el ordenador de sus respuestas.
 * Todo sale de los lotes y sus respuestas, en el teléfono; con datos de demostración, lo dice.
 *
 * Formas (skill dataviz, las mismas piezas que el tablero de la casera): una cifra principal con su medidor (la tasa
 * de aceptación), cifras de apoyo, columnas de un tono con una línea de referencia (kilos por día y su cupo), barras
 * ordenadas (qué hizo, por qué dijo que no, lo aprendido por producto), las columnas por hora, barras apiladas con
 * los colores de las etapas y tablas. Filtro de período arriba; cada gráfico con su tabla.
 */

type Periodo = 'hoy' | '7' | '30';
const DIA = 86_400_000;
const MOTIVOS: MotivoRechazo[] = ['poco', 'producto', 'estado', 'lleno', 'otro'];
/** Un lote típico para mostrar lo aprendido: en punto, 20 kg, a la hora del cierre. */
const TIPICO = (producto: Producto) => ({ producto, kilos: 20, etapas: { verde: 0, punto: 10, madura: 0, pasada: 0 }, dano: 0, hora: 17 });

type Oferta = {
  l: Omit<Lote, 'foto'>;
  /** Cuándo le llegó la oferta (cuando el anterior de la ruta dijo que no o se le venció). */
  llego: number;
  /** Qué hizo: su respuesta, si contestó. */
  r?: Respuesta & { sinRespuesta?: boolean };
  estado: 'acepto' | 'rechazo' | 'sinResp' | 'espera';
};

export function TableroConvenio({ lotes, yo, ahora, ventana, modelo }: { lotes: Lote[]; yo: Convenio; ahora: number; ventana: number; modelo: Modelo }) {
  const { t, idioma } = useIdioma();
  const historial = useHistorial();
  const [periodo, setPeriodo] = useState<Periodo>('7');

  const datos = useMemo(() => {
    // Los lotes de hoy (con foto) y el historial (sin foto): el de hoy manda.
    const recientes = new Set(lotes.map((l) => l.id));
    const todos: Omit<Lote, 'foto'>[] = [...historial.filter((l) => !recientes.has(l.id)), ...lotes];
    const hoy0 = new Date(ahora).setHours(0, 0, 0, 0);
    const desde = periodo === 'hoy' ? hoy0 : hoy0 - (Number(periodo) - 1) * DIA;

    // Cada vez que este convenio tuvo un lote: cuándo le llegó y qué hizo.
    const ofertas: Oferta[] = [];
    const recibidos: { l: Omit<Lote, 'foto'>; s: Situacion; en: number }[] = [];
    for (const l of todos) {
      const s = situacion(l as Lote, ahora, ventana);
      let t0 = l.creado;
      for (const p of s.pasos) {
        if (p.convenio === yo.id) ofertas.push({ l, llego: t0, r: p, estado: p.sinRespuesta ? 'sinResp' : p.acepta ? 'acepto' : 'rechazo' });
        t0 = p.en;
      }
      if (s.convenio === yo.id && !s.pasos.some((p) => p.convenio === yo.id)) {
        if (s.estado === 'ofrecido') ofertas.push({ l, llego: s.desde, estado: 'espera' });
        else if (s.estado === 'aceptado' || s.estado === 'entregado') ofertas.push({ l, llego: s.desde, estado: 'acepto' });
      }
      if (s.convenio === yo.id && (s.estado === 'aceptado' || s.estado === 'entregado')) {
        const en = s.pasos.find((p) => p.convenio === yo.id && p.acepta)?.en ?? l.aceptadoEn ?? s.desde;
        recibidos.push({ l, s, en });
      }
    }
    const enPeriodo = ofertas.filter((o) => o.llego >= desde).sort((a, b) => b.llego - a.llego);
    const recibidosP = recibidos.filter((x) => x.en >= desde);
    const cuenta = (e: Oferta['estado']) => enPeriodo.filter((o) => o.estado === e).length;
    const acepto = cuenta('acepto');
    const rechazo = cuenta('rechazo');
    const sinResp = cuenta('sinResp');
    const espera = cuenta('espera');
    const kilos = recibidosP.reduce((a, { l }) => a + l.kilos, 0);
    const pagado = recibidosP.reduce((a, { l }) => a + pagoLote(yo, l.producto, l.kilos).criador, 0);
    const tiempos = enPeriodo.filter((o) => o.r && !o.r.sinRespuesta).map((o) => o.r!.en - o.llego).filter((x) => x >= 0);

    // Kilos por día: los últimos 7 o 30 días, con el cupo como referencia.
    const nDias = periodo === '30' ? 30 : 7;
    const dias = Array.from({ length: nDias }, (_, i) => {
      const ini = hoy0 - (nDias - 1 - i) * DIA;
      return { ini, kg: recibidos.filter((x) => x.en >= ini && x.en < ini + DIA).reduce((a, { l }) => a + l.kilos, 0) };
    });

    // Por qué dijo que no.
    const motivos = MOTIVOS.map((m) => ({ m, n: enPeriodo.filter((o) => o.estado === 'rechazo' && o.r?.motivo === m).length }));
    const sinMotivo = enPeriodo.filter((o) => o.estado === 'rechazo' && !o.r?.motivo).length;

    // A qué hora le llegan las ofertas.
    const porHora = Array.from({ length: 24 }, () => 0);
    for (const o of enPeriodo) porHora[new Date(o.llego).getHours()]++;

    // Cómo llegó la fruta, por producto (lo recibido).
    const prod = new Map<Producto, { etapas: Record<Etapa, number>; kg: number }>();
    for (const { l } of recibidosP) {
      const p = prod.get(l.producto) ?? { etapas: { verde: 0, punto: 0, madura: 0, pasada: 0 }, kg: 0 };
      for (const e of ETAPAS) p.etapas[e] += l.etapas[e];
      p.kg += l.kilos;
      prod.set(l.producto, p);
    }

    // Los puestos que más le dan.
    const puestos = new Map<string, { kg: number; lotes: number }>();
    for (const { l } of recibidosP) {
      const p = puestos.get(l.puesto) ?? { kg: 0, lotes: 0 };
      p.kg += l.kilos;
      p.lotes++;
      puestos.set(l.puesto, p);
    }

    return {
      demo: hayDemo(enPeriodo.map((o) => o.l)),
      enPeriodo,
      acepto,
      rechazo,
      sinResp,
      espera,
      tasa: pct(acepto, acepto + rechazo + sinResp),
      kilos,
      nRecibidos: recibidosP.length,
      porRecoger: recibidosP.filter(({ s }) => s.estado === 'aceptado').length,
      entregados: recibidosP.filter(({ s }) => s.estado === 'entregado').length,
      pagado,
      respuesta: mediana(tiempos),
      dias,
      motivos,
      sinMotivo,
      porHora,
      porProducto: [...prod.entries()].sort((a, b) => b[1].kg - a[1].kg).slice(0, 6),
      puestos: [...puestos.entries()].sort((a, b) => b[1].kg - a[1].kg).slice(0, 5),
    };
  }, [lotes, historial, yo, ahora, ventana, periodo]);

  const paga = Object.values(yo.precioKg).some((p) => (p ?? 0) > 0);
  const periodos: [Periodo, string][] = [
    ['hoy', t.periodoHoy],
    ['7', t.periodo7],
    ['30', t.periodo30],
  ];
  const dia = (ms: number) => new Date(ms).toLocaleDateString(localeDe(idioma), datos.dias.length > 7 ? { day: 'numeric' } : { weekday: 'short' }).replace('.', '');
  const textoEstado = (o: Oferta) =>
    o.estado === 'acepto'
      ? t.aceptasteFila
      : o.estado === 'sinResp'
        ? t.sinContestarFila
        : o.estado === 'espera'
          ? t.enEsperaFila
          : o.r?.motivo
            ? `${t.rechazasteFila}: ${t.motivosRechazo[o.r.motivo].toLowerCase()}`
            : t.rechazasteFila;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Segmentado etiqueta={t.periodo} opciones={periodos} valor={periodo} alCambiar={setPeriodo} />
        <span className="text-[15px] text-tinta/70 tabular-nums">{t.ofertasN(datos.enPeriodo.length)}</span>
        {datos.demo && (
          <span className="flex items-center gap-1.5 rounded-full bg-hoja/70 px-3 py-1.5 text-[15px] font-semibold ring-1 ring-tinta/15">
            <DoodleIcon name="flask" size={18} />
            {t.datosDemo}
          </span>
        )}
      </div>

      {datos.enPeriodo.length === 0 ? (
        <div className="flex flex-col items-center px-4 py-8 text-center lg:py-12">
          <img src="/doodles/recibe-cajas.svg" alt="" width={220} height={220} className="w-[180px] lg:w-[220px]" />
          <p className="mt-6 max-w-[34ch] text-[1.3rem] leading-snug font-semibold tracking-[-0.02em]">{t.sinOfertasPeriodo}</p>
        </div>
      ) : (
        <>
          {/* La cifra principal y las de apoyo. */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className={PANEL} aria-labelledby="titulo-aceptacion">
              <h2 id="titulo-aceptacion" className="text-[15px] text-tinta/70">
                {t.tasaAceptacion}
              </h2>
              <p className="mt-1 text-[clamp(3.5rem,8vw,5rem)] leading-none font-semibold tracking-[-0.04em]">{datos.tasa} %</p>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#e3d2b4]" role="meter" aria-valuenow={datos.tasa} aria-valuemin={0} aria-valuemax={100} aria-label={t.tasaAceptacion}>
                <div className="h-full rounded-full" style={{ width: `${datos.tasa}%`, background: NOGAL }} />
              </div>
              <p className="mt-3 text-[17px] text-tinta/80">{t.tasaAceptacionFrase(datos.acepto, datos.acepto + datos.rechazo + datos.sinResp)}</p>
            </section>
            <div className="grid grid-cols-2 gap-4">
              <Cifra titulo={t.kgRecibidosDato} valor={kg(datos.kilos)} nota={t.lotesN(datos.nRecibidos)} />
              {paga ? (
                <Cifra titulo={t.pagaste} valor={<span className="text-ok">{bs(datos.pagado)}</span>} nota={t.pagasteNota} />
              ) : (
                <Cifra titulo={t.destinoDato} valor={t.destinos[yo.destino]} nota={t.sinPagoNota} />
              )}
              <Cifra titulo={t.respondesEnDato} valor={minutos(datos.respuesta)} nota={t.mediana} />
              <Cifra titulo={t.porRecogerDato} valor={String(datos.porRecoger)} nota={t.recogidosN(datos.entregados)} />
            </div>
          </div>

          <KilosPorDia dias={datos.dias} cupo={yo.kgDia} etiqueta={dia} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Barras
              id="titulo-respuestas"
              titulo={t.tusRespuestas}
              meta={t.ofertasN(datos.enPeriodo.length)}
              filas={[
                [t.aceptasteFila, datos.acepto, NOGAL],
                [t.rechazasteFila, datos.rechazo, '#97683a'],
                [t.sinContestarFila, datos.sinResp, '#b3a594'],
                [t.enEsperaFila, datos.espera, '#b3a594'],
              ]}
              nota={t.respuestasNota}
            />
            {datos.rechazo > 0 ? (
              <Barras
                id="titulo-motivos"
                titulo={t.motivosTitulo}
                meta={t.vecesN(datos.rechazo)}
                filas={[...datos.motivos.map(({ m, n }) => [t.motivosRechazo[m], n, NOGAL] as [string, number, string]), ...(datos.sinMotivo ? [[t.sinMotivoFila, datos.sinMotivo, '#b3a594'] as [string, number, string]] : [])]}
                nota={t.motivosNota}
              />
            ) : (
              <section className={PANEL} aria-labelledby="titulo-motivos">
                <Cabeza id="titulo-motivos" titulo={t.motivosTitulo} />
                <p className="text-[17px] text-tinta/80">{t.sinRechazos}</p>
              </section>
            )}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ColumnasHora porHora={datos.porHora} titulo={t.horasOfertas} id="titulo-horas-ofertas" />
            <LoAprendido yo={yo} modelo={modelo} />
          </div>

          {datos.porProducto.length > 0 && <EstadoPorProducto filas={datos.porProducto} titulo={t.estadoRecibido} id="titulo-recibido" />}

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
            <section className={PANEL} aria-labelledby="titulo-puestos">
              <Cabeza id="titulo-puestos" titulo={t.puestosFrecuentes} meta={t.puestosN(datos.puestos.length)} />
              {datos.puestos.length === 0 ? (
                <p className="text-[17px] text-tinta/80">{t.sinRecibidos}</p>
              ) : (
                <table className="w-full text-left text-[15px] tabular-nums">
                  <thead>
                    <tr className="border-b border-tinta/25 text-tinta/70">
                      <th className="py-2 font-normal">{t.puesto}</th>
                      <th className="px-2 py-2 text-right font-normal">{t.lotesDato}</th>
                      <th className="py-2 pl-2 text-right font-normal">kg</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datos.puestos.map(([p, x]) => (
                      <tr key={p} className="border-b border-tinta/10">
                        <td className="py-2.5">
                          <span className="flex items-center gap-2 font-semibold">
                            <DoodleIcon name="map-pin" size={18} className="shrink-0" />
                            {p || t.sinNumero}
                          </span>
                        </td>
                        <td className="px-2 py-2.5 text-right">{x.lotes}</td>
                        <td className="py-2.5 pl-2 text-right font-semibold">{kg(x.kg)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>

            <section className={PANEL} aria-labelledby="titulo-ultimas">
              <Cabeza id="titulo-ultimas" titulo={t.ultimasOfertas} meta={t.ofertasN(Math.min(12, datos.enPeriodo.length))} />
              <div className="-mx-1 overflow-x-auto px-1">
                <table className="w-full min-w-[520px] text-left text-[15px] tabular-nums">
                  <thead>
                    <tr className="border-b border-tinta/25 text-tinta/70">
                      <th className="py-2 font-normal">{t.horaCol}</th>
                      <th className="px-2 py-2 font-normal">{t.puesto}</th>
                      <th className="px-2 py-2 font-normal">{t.productoDato}</th>
                      <th className="px-2 py-2 text-right font-normal">kg</th>
                      <th className="px-2 py-2 font-normal">{t.queHicisteCol}</th>
                      <th className="py-2 pl-2 text-right font-normal">{t.respondeCol}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datos.enPeriodo.slice(0, 12).map((o, i) => (
                      <tr key={`${o.l.id}-${i}`} className="border-b border-tinta/10">
                        <td className="py-2.5 whitespace-nowrap">{hora(o.llego)}</td>
                        <td className="px-2 py-2.5">{o.l.puesto || '—'}</td>
                        <td className="px-2 py-2.5 capitalize">{t.producto(o.l.producto)}</td>
                        <td className="px-2 py-2.5 text-right whitespace-nowrap">{kg(o.l.kilos)}</td>
                        <td className={cn('px-2 py-2.5', o.estado === 'acepto' && 'font-semibold text-ok')}>{textoEstado(o)}</td>
                        <td className="py-2.5 pl-2 text-right">{o.r && !o.r.sinRespuesta ? minutos(o.r.en - o.llego) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}

/* ---- Piezas ------------------------------------------------------------- */

/** Kilos recibidos por día: columnas de un tono (hoy en tinta) y el cupo del convenio como línea de referencia. */
function KilosPorDia({ dias, cupo, etiqueta }: { dias: { ini: number; kg: number }[]; cupo: number; etiqueta: (ms: number) => string }) {
  const { t } = useIdioma();
  const max = Math.max(...dias.map((d) => d.kg));
  // La escala llega al cupo si se acerca a él; si no, el cupo quedaría como una raya lejana que aplasta las columnas.
  const tope = Math.max(1, max >= cupo * 0.5 ? Math.max(max, cupo) * 1.1 : max * 1.15);
  const conCupo = cupo <= tope;
  const [encima, setEncima] = useState<number | null>(null);
  const total = dias.reduce((a, d) => a + d.kg, 0);
  return (
    <section className={PANEL} aria-labelledby="titulo-kilos-dia">
      <Cabeza id="titulo-kilos-dia" titulo={t.porDia} meta={kg(total)} />
      <div className="relative h-48 pl-9">
        {[0, 0.5, 1].map((f) => (
          <div key={f} className="absolute right-0 left-9 border-t border-tinta/10" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 -left-9 w-8 text-right text-[12px] text-tinta/70 tabular-nums">{Math.round(tope * f)}</span>
          </div>
        ))}
        {conCupo && (
          <div className="absolute right-0 left-9 border-t-2 border-dashed border-tinta/60" style={{ bottom: `${(cupo / tope) * 100}%` }} aria-hidden>
            <span className="absolute -top-6 left-1 rounded-full bg-hoja/90 px-2 text-[12px] font-semibold text-tinta">{t.cupoLinea(cupo)}</span>
          </div>
        )}
        <div className="absolute inset-0 left-9 flex items-end gap-1">
          {dias.map((d, i) => {
            const hoy = i === dias.length - 1;
            return (
              <button
                key={d.ini}
                className="relative flex h-full flex-1 items-end justify-center outline-offset-2"
                onPointerEnter={() => setEncima(i)}
                onPointerLeave={() => setEncima(null)}
                onFocus={() => setEncima(i)}
                onBlur={() => setEncima(null)}
                aria-label={`${etiqueta(d.ini)}: ${kg(d.kg)}`}
              >
                <span
                  className={cn('block w-full max-w-12 rounded-t-[4px] transition-opacity', encima !== null && encima !== i && 'opacity-60')}
                  style={{ height: `${(d.kg / tope) * 100}%`, minHeight: d.kg ? 3 : 1, background: hoy ? 'var(--tinta)' : NOGAL, opacity: d.kg ? 1 : 0.25 }}
                />
                {encima === i && <Globo valor={kg(d.kg)} nombre={etiqueta(d.ini)} estilo={{ left: '50%', top: `max(3.5rem, ${100 - (d.kg / tope) * 100}%)` }} />}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-1.5 flex gap-1 pl-9 text-[12px] text-tinta/70 tabular-nums">
        {dias.map((d, i) => (
          <span key={d.ini} className={cn('flex-1 text-center capitalize', i === dias.length - 1 && 'font-semibold text-tinta')}>
            {dias.length <= 7 || i % 5 === 4 || i === dias.length - 1 ? etiqueta(d.ini) : ''}
          </span>
        ))}
      </div>
      {!conCupo && <p className="mt-3 text-[15px] text-tinta/80">{t.cupoLejos(cupo)}</p>}
      <ComoTabla titulos={[t.diaCol, 'kg']} filas={dias.map((d) => [etiqueta(d.ini), kg(d.kg)])} />
    </section>
  );
}

/** Barras ordenadas de un tono: cada fila con su nombre, su barra y el número con su porcentaje. */
function Barras({ id, titulo, meta, filas, nota }: { id: string; titulo: string; meta?: string; filas: [string, number, string][]; nota?: string }) {
  const total = filas.reduce((a, f) => a + f[1], 0) || 1;
  const max = Math.max(1, ...filas.map((f) => f[1]));
  return (
    <section className={PANEL} aria-labelledby={id}>
      <Cabeza id={id} titulo={titulo} meta={meta} />
      <ul className="space-y-4">
        {filas.map(([nombre, n, color]) => (
          <li key={nombre} className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_4.5rem] items-center gap-3 text-[15px] sm:grid-cols-[11rem_minmax(0,1fr)_5rem]" title={`${nombre}: ${n} (${pct(n, total)} %)`}>
            <span>{nombre}</span>
            <span className="h-5" aria-hidden>
              <span className="block h-full rounded-r-[4px]" style={{ width: `${(n / max) * 100}%`, background: color, minWidth: n ? 3 : 0 }} />
            </span>
            <span className="text-right font-semibold whitespace-nowrap tabular-nums">
              {n} <span className="font-normal text-tinta/70">· {pct(n, total)}%</span>
            </span>
          </li>
        ))}
      </ul>
      {nota && <p className="mt-4 text-[15px] text-tinta/80">{nota}</p>}
    </section>
  );
}

/**
 * Lo que aprendió el ordenador de este convenio: la probabilidad de que acepte un lote típico (en punto, 20 kg, al
 * cierre) de cada producto que recibe. Sale del modelo que corre en el teléfono; sin respuestas, todos en el prior.
 */
function LoAprendido({ yo, modelo }: { yo: Convenio; modelo: Modelo }) {
  const { t } = useIdioma();
  const n = modelo.respondidas?.[yo.id] ?? 0;
  const filas = PRODUCTOS.filter((p) => yo.acepta.includes(p))
    .map((p) => ({ p, prob: Math.round(probabilidad(modelo, yo, TIPICO(p)) * 100) }))
    .sort((a, b) => b.prob - a.prob);
  return (
    <section className={PANEL} aria-labelledby="titulo-aprendido">
      <Cabeza id="titulo-aprendido" titulo={t.aprendioTitulo} meta={t.respuestasN(n)} />
      <ul className="space-y-3.5">
        {filas.map(({ p, prob }) => (
          <li key={p} className="grid grid-cols-[6.5rem_minmax(0,1fr)_3.5rem] items-center gap-3 text-[15px]">
            <span className="capitalize">{t.producto(p)}</span>
            <span className="h-4 overflow-hidden rounded-full bg-[#e3d2b4]" aria-hidden>
              <span className="block h-full rounded-full" style={{ width: `${prob}%`, background: NOGAL }} />
            </span>
            <span className="text-right font-semibold tabular-nums">{prob} %</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-[15px] text-tinta/80">{n ? t.aprendioNota : t.aprendioSinDatos(Math.round(PRIOR * 100))}</p>
      <ComoTabla titulos={[t.productoDato, '%']} filas={filas.map(({ p, prob }) => [t.producto(p), `${prob} %`])} />
    </section>
  );
}
