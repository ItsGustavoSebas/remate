import { useMemo, useState, type ReactNode } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Destino, Etapa, Lote, Producto } from '@/tipos';
import { ETAPAS } from '@/tipos';
import { ventana } from '@/datos/tiempo';
import { CONVENIOS, convenio } from '@/destino/convenios';
import { situacion, type Situacion } from '@/destino/ordenador';
import { COLOR_ETAPA } from './FotoMarcada';
import { pagoDe } from './TarjetaLote';

/*
 * El tablero avanzado de «Mis lotes»: para la casera que quiere más información, y para mostrarle al jurado que
 * detrás de la vista simple hay un sistema que mide. Todo sale de los lotes guardados (nada inventado).
 *
 * Formas (skill dataviz): una cifra principal con su medidor (la tasa de rescate), cifras de apoyo, una barra
 * segmentada alta (a dónde fueron los kilos), columnas de un solo tono (a qué hora se publica), barras ordenadas
 * (en qué aviso se aceptó), barras apiladas con los colores de las etapas (estado por producto) y una tabla
 * (desempeño de cada convenio). Filtros en una fila arriba: período y alcance. Cada gráfico tiene su tabla.
 *
 * Paletas (validadas con scripts/validate_palette.js sobre el panel #f3e6cc):
 * - Destinos, en orden (personas → animales → compost → relleno): una escala de madera, de oscuro a claro.
 * - Columnas y barras de un solo tono: el nogal.
 * - Etapas: los colores de toda la app (los aros de la foto). Separan bien en daltonismo, pero quedan fuera de la
 *   banda de luminosidad de la skill; no se cambian (el mismo estado tendría dos colores) y van con etiqueta,
 *   leyenda, separación de 2 px y tabla.
 */

const DESTINOS_ORDEN: (Destino | 'relleno')[] = ['personas', 'animales', 'compost', 'relleno'];
const COLOR_DESTINO: Record<Destino | 'relleno', string> = { personas: '#2f1d12', animales: '#674126', compost: '#97683a', relleno: '#b88f5f', descarte: '#b88f5f' } as Record<
  Destino | 'relleno',
  string
>;
/** El texto encima de cada color: blanco sobre lo oscuro, tinta sobre lo claro. */
const TEXTO_DESTINO: Record<Destino | 'relleno', string> = { personas: '#fff', animales: '#fff', compost: '#fff', relleno: '#2a1c12' } as Record<Destino | 'relleno', string>;
const TEXTO_ETAPA: Record<Etapa, string> = { verde: '#fff', punto: '#2a1c12', madura: '#fff', pasada: '#fff' };
export const NOGAL = '#5a3a22';
export const PANEL = 'rounded-[28px] bg-[color-mix(in_oklab,var(--casera)_50%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7';

type Periodo = 'hoy' | '7' | '30' | 'todo';
type Alcance = 'puesto' | 'abasto';
type ConSit = { l: Lote; s: Situacion };

export const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : 0);
export const mediana = (xs: number[]) => {
  if (!xs.length) return null;
  const o = [...xs].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
};
export const minutos = (ms: number | null) => (ms === null ? '—' : ms < 60_000 ? '< 1 min' : `${Math.round(ms / 60_000)} min`);

export function TableroAvanzado({ todos, puesto, ahora }: { todos: Lote[]; puesto: string; ahora: number }) {
  const { t } = useIdioma();
  const [periodo, setPeriodo] = useState<Periodo>('todo');
  const [alcance, setAlcance] = useState<Alcance>('puesto');

  const datos = useMemo(() => {
    const desde = periodo === 'hoy' ? new Date(ahora).setHours(0, 0, 0, 0) : periodo === 'todo' ? 0 : ahora - Number(periodo) * 86_400_000;
    const v = ventana();
    const lotes: ConSit[] = todos
      .filter((l) => l.creado >= desde && (alcance === 'abasto' || l.puesto === puesto))
      .map((l) => ({ l, s: situacion(l, ahora, v) }));
    const rescatados = lotes.filter(({ s }) => s.estado === 'aceptado' || s.estado === 'entregado');
    const relleno = lotes.filter(({ s }) => s.estado === 'descartado' || s.estado === 'sin-destino');
    const kgRescatados = rescatados.reduce((a, { l }) => a + l.kilos, 0);
    const kgRelleno = relleno.reduce((a, { l }) => a + l.kilos, 0);

    // A dónde fueron los kilos.
    const porDestino = DESTINOS_ORDEN.map((d) => ({
      d,
      kg: d === 'relleno' ? kgRelleno : rescatados.filter(({ s }) => convenio(s.convenio)?.destino === d).reduce((a, { l }) => a + l.kilos, 0),
    }));

    // Cuánto tardó en aceptarse y en qué aviso.
    const tiempos = rescatados.map(({ l, s }) => s.desde - l.creado).filter((x) => x >= 0);
    const enAviso = [0, 0, 0];
    for (const { l, s } of rescatados) enAviso[Math.min(2, Math.max(0, l.ruta.indexOf(s.convenio ?? '')))]++;
    const sinDestino = lotes.filter(({ s }) => s.estado === 'sin-destino').length;

    // Las horas a las que se publica.
    const porHora = Array.from({ length: 24 }, () => 0);
    for (const { l } of lotes) porHora[new Date(l.creado).getHours()]++;

    // El estado de la fruta, por producto (los que más kilos tienen).
    const prod = new Map<Producto, { etapas: Record<Etapa, number>; kg: number }>();
    for (const { l } of lotes) {
      const p = prod.get(l.producto) ?? { etapas: { verde: 0, punto: 0, madura: 0, pasada: 0 }, kg: 0 };
      for (const e of ETAPAS) p.etapas[e] += l.etapas[e];
      p.kg += l.kilos;
      prod.set(l.producto, p);
    }
    const porProducto = [...prod.entries()].sort((a, b) => b[1].kg - a[1].kg).slice(0, 6);

    // Cada convenio: cuántas veces tuvo un lote y qué hizo.
    const conv = new Map(CONVENIOS.map((c) => [c.id, { avisos: 0, acepto: 0, rechazo: 0, sinResp: 0, espera: 0, tiempos: [] as number[], kg: 0 }]));
    for (const { l, s } of lotes) {
      let t0 = l.creado;
      for (const p of s.pasos) {
        const x = conv.get(p.convenio);
        if (!x) continue;
        x.avisos++;
        if (p.sinRespuesta) x.sinResp++;
        else {
          if (p.acepta) x.acepto++;
          else x.rechazo++;
          x.tiempos.push(p.en - t0);
        }
        t0 = p.en;
      }
      const actual = s.convenio ? conv.get(s.convenio) : undefined;
      if (actual && (s.estado === 'aceptado' || s.estado === 'entregado')) {
        if (!s.pasos.some((p) => p.convenio === s.convenio)) {
          actual.avisos++;
          actual.acepto++;
        }
        actual.kg += l.kilos;
      } else if (actual && s.estado === 'ofrecido') {
        actual.avisos++;
        actual.espera++;
      }
    }

    const entregados = lotes.filter(({ l, s }) => s.estado === 'entregado' && l.entregadoCon !== undefined);
    return {
      lotes,
      demo: lotes.filter(({ l }) => l.demo).length,
      rescatados,
      kgRescatados,
      kgRelleno,
      plata: rescatados.reduce((a, { l, s }) => a + pagoDe(l, s), 0),
      tasa: pct(kgRescatados, kgRescatados + kgRelleno),
      porDestino,
      medianaAceptacion: mediana(tiempos),
      primerAviso: pct(enAviso[0], rescatados.length),
      enAviso,
      sinDestino,
      porHora,
      porProducto,
      conv: CONVENIOS.map((c) => ({ c, ...conv.get(c.id)! })).filter((x) => x.avisos > 0),
      verificacion: entregados.length ? Math.round((entregados.reduce((a, { l }) => a + (l.entregadoCon ?? 0), 0) / entregados.length) * 100) : null,
      nEntregados: entregados.length,
    };
  }, [todos, periodo, alcance, puesto, ahora]);

  const periodos: [Periodo, string][] = [
    ['hoy', t.periodoHoy],
    ['7', t.periodo7],
    ['30', t.periodo30],
    ['todo', t.periodoTodo],
  ];

  return (
    <div className="space-y-6">
      {/* Los filtros, en una fila arriba: lo que se elige acá cambia todo lo de abajo. */}
      {/* El período (cuatro opciones a lo ancho en el celular) y el alcance, que es un sí o no: un interruptor. */}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <Segmentado etiqueta={t.periodo} opciones={periodos} valor={periodo} alCambiar={setPeriodo} />
        <button
          role="switch"
          aria-checked={alcance === 'abasto'}
          onClick={() => setAlcance((a) => (a === 'abasto' ? 'puesto' : 'abasto'))}
          className="flex min-h-12 items-center gap-3 rounded-full bg-hoja/70 py-1.5 pr-4 pl-1.5 ring-1 ring-tinta/10 transition-colors hover:bg-hoja"
        >
          <span className={cn('relative h-8 w-14 shrink-0 rounded-full transition-colors', alcance === 'abasto' ? 'bg-tinta' : 'bg-tinta/20')} aria-hidden>
            <span className={cn('absolute top-1 left-1 size-6 rounded-full bg-hoja shadow transition-transform motion-reduce:transition-none', alcance === 'abasto' && 'translate-x-6')} />
          </span>
          <span className="text-[15px] font-semibold">{t.verTodoAbasto}</span>
        </button>
        <span className="text-[15px] text-tinta/70 tabular-nums">{alcance === 'abasto' ? t.lotesDelAbasto(datos.lotes.length) : t.lotesDePuesto(datos.lotes.length)}</span>
        {/* La verdad antes que el efecto: si hay lotes simulados, se dice. */}
        {datos.demo > 0 && (
          <span className="flex items-center gap-1.5 rounded-full bg-hoja/70 px-3 py-1.5 text-[15px] font-semibold ring-1 ring-tinta/15">
            <DoodleIcon name="flask" size={18} />
            {t.incluyeDemo(datos.demo)}
          </span>
        )}
      </div>

      {datos.lotes.length === 0 ? (
        <p className={cn(PANEL, 'text-lg text-tinta/80')}>{t.sinLotesPeriodo}</p>
      ) : (
        <>
          {/* La cifra principal y las de apoyo. */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className={PANEL} aria-labelledby="titulo-rescate">
              <h2 id="titulo-rescate" className="text-[15px] text-tinta/70">
                {t.tasaRescate}
              </h2>
              <p className="mt-1 text-[clamp(3.5rem,8vw,5rem)] leading-none font-semibold tracking-[-0.04em]">{datos.tasa} %</p>
              <div className="mt-4 h-3 overflow-hidden rounded-full bg-[#e3d2b4]" role="meter" aria-valuenow={datos.tasa} aria-valuemin={0} aria-valuemax={100} aria-label={t.tasaRescate}>
                <div className="h-full rounded-full" style={{ width: `${datos.tasa}%`, background: NOGAL }} />
              </div>
              <p className="mt-3 text-[17px] text-tinta/80">{t.tasaRescateFrase(kg(datos.kgRescatados), kg(datos.kgRescatados + datos.kgRelleno))}</p>
            </section>
            <div className="grid grid-cols-2 gap-4">
              <Cifra titulo={t.rescatadosDato} valor={kg(datos.kgRescatados)} nota={t.lotesN(datos.rescatados.length)} />
              <Cifra titulo={t.ingresosDato} valor={<span className="text-ok">{bs(datos.plata)}</span>} nota={t.ingresosNota} />
              <Cifra titulo={t.tiempoAceptacion} valor={minutos(datos.medianaAceptacion)} nota={t.mediana} />
              <Cifra
                titulo={t.verificacionDato}
                valor={datos.verificacion === null ? '—' : `${datos.verificacion} %`}
                nota={datos.verificacion === null ? t.sinEntregasVerificadas : t.entregasVerificadas(datos.nEntregados)}
              />
            </div>
          </div>

          <BarraDestinos partes={datos.porDestino} />

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <ColumnasHora porHora={datos.porHora} />
            <AceptadoEnAviso enAviso={datos.enAviso} sinDestino={datos.sinDestino} primerAviso={datos.primerAviso} />
          </div>

          <EstadoPorProducto filas={datos.porProducto} />
          <TablaConvenios filas={datos.conv} />
        </>
      )}
    </div>
  );
}

/* ---- Piezas ------------------------------------------------------------- */

export function Segmentado<T extends string>({ etiqueta, opciones, valor, alCambiar }: { etiqueta: string; opciones: [T, string][]; valor: T; alCambiar: (v: T) => void }) {
  return (
    <div className="flex w-full items-center rounded-full bg-hoja/70 p-1 ring-1 ring-tinta/10 sm:w-auto" role="group" aria-label={etiqueta}>
      {opciones.map(([v, texto]) => (
        <button
          key={v}
          aria-pressed={valor === v}
          onClick={() => alCambiar(v)}
          className={cn('min-h-10 flex-1 rounded-full px-3.5 text-[15px] font-semibold whitespace-nowrap sm:flex-none', valor === v ? 'bg-tinta text-crema' : 'text-tinta/80 hover:text-tinta')}
        >
          {texto}
        </button>
      ))}
    </div>
  );
}

export function Cifra({ titulo, valor, nota }: { titulo: string; valor: ReactNode; nota: string }) {
  return (
    <div className={cn(PANEL, 'p-4 sm:p-5')}>
      <p className="text-[15px] text-tinta/70">{titulo}</p>
      <p className="mt-1 text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] sm:text-[2rem]">{valor}</p>
      <p className="mt-1 text-[15px] text-tinta/70">{nota}</p>
    </div>
  );
}

/** El título de un gráfico con su dato al costado y la raya fina. */
export function Cabeza({ id, titulo, meta }: { id: string; titulo: string; meta?: ReactNode }) {
  return (
    <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
      <h2 id={id} className="text-[clamp(1.3rem,2.2vw,1.6rem)] font-semibold tracking-[-0.02em]">
        {titulo}
      </h2>
      {meta && <span className="shrink-0 text-[15px] text-tinta/70 tabular-nums">{meta}</span>}
    </div>
  );
}

/** La ventanita que aparece al pasar o enfocar una marca: el valor primero, el nombre después. */
export function Globo({ valor, nombre, color, estilo }: { valor: string; nombre: string; color?: string; estilo?: React.CSSProperties }) {
  return (
    <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl bg-tinta px-3 py-2 text-crema shadow-lg" style={estilo} role="status">
      <p className="text-[15px] font-semibold whitespace-nowrap tabular-nums">{valor}</p>
      <p className="flex items-center gap-1.5 text-[13px] whitespace-nowrap text-crema/80">
        {color && <span className="h-0.5 w-3 rounded-full" style={{ background: color }} aria-hidden />}
        {nombre}
      </p>
    </div>
  );
}

/** «Ver como tabla»: los mismos números sin depender del color ni del hover. */
export function ComoTabla({ titulos, filas }: { titulos: string[]; filas: (string | number)[][] }) {
  const { t } = useIdioma();
  return (
    <details className="group mt-4 text-[15px]">
      <summary className="flex min-h-11 w-fit cursor-pointer list-none items-center gap-1.5 font-semibold underline decoration-tinta/30 underline-offset-4 [&::-webkit-details-marker]:hidden">
        {t.verComoTabla}
      </summary>
      <table className="mt-2 w-full text-left tabular-nums">
        <thead>
          <tr className="border-b border-tinta/25 text-tinta/70">
            {titulos.map((x, i) => (
              <th key={x} className={cn('py-1.5 font-normal', i > 0 && 'text-right')}>
                {x}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((f, i) => (
            <tr key={i} className="border-b border-tinta/10">
              {f.map((c, j) => (
                <td key={j} className={cn('py-1.5', j > 0 && 'text-right')}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}

/** A dónde fueron los kilos: una barra segmentada alta (un todo en cuatro partes), con su leyenda y su tabla. */
function BarraDestinos({ partes }: { partes: { d: Destino | 'relleno'; kg: number }[] }) {
  const { t } = useIdioma();
  const total = partes.reduce((a, p) => a + p.kg, 0);
  const [encima, setEncima] = useState<number | null>(null);
  const nombre = (d: Destino | 'relleno') => (d === 'relleno' ? t.alRellenoDato : t.destinos[d]);
  return (
    <section className={PANEL} aria-labelledby="titulo-destinos">
      <Cabeza id="titulo-destinos" titulo={t.dondeFueron} meta={kg(total)} />
      <div className="relative">
        <div className="flex h-7 w-full gap-0.5" role="img" aria-label={partes.map((p) => `${nombre(p.d)}: ${kg(p.kg)} (${pct(p.kg, total)} %)`).join(', ')}>
          {partes
            .filter((p) => p.kg > 0)
            .map((p, i) => {
              const parte = pct(p.kg, total);
              return (
                <button
                  key={p.d}
                  className={cn('relative flex h-full min-w-1 items-center rounded-[4px] px-2 text-[13px] font-semibold outline-offset-2 transition-opacity', encima !== null && encima !== i && 'opacity-60')}
                  style={{ width: `${(p.kg / total) * 100}%`, background: COLOR_DESTINO[p.d], color: TEXTO_DESTINO[p.d] }}
                  onPointerEnter={() => setEncima(i)}
                  onPointerLeave={() => setEncima(null)}
                  onFocus={() => setEncima(i)}
                  onBlur={() => setEncima(null)}
                  aria-label={`${nombre(p.d)}: ${kg(p.kg)}, ${parte} %`}
                >
                  {parte >= 12 && <span className="tabular-nums">{parte} %</span>}
                  {encima === i && <Globo valor={`${kg(p.kg)} · ${parte} %`} nombre={nombre(p.d)} color={COLOR_DESTINO[p.d]} estilo={{ left: '50%', top: -6 }} />}
                </button>
              );
            })}
        </div>
      </div>
      {/* La leyenda, con los nombres en el orden de los bloques. */}
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
        {partes.map((p) => (
          <li key={p.d} className="flex items-center gap-2">
            <span className="size-3.5 rounded-[3px]" style={{ background: COLOR_DESTINO[p.d] }} aria-hidden />
            {nombre(p.d)}
          </li>
        ))}
      </ul>
      <ComoTabla titulos={[t.destinoDato, 'kg', '%']} filas={partes.map((p) => [nombre(p.d), kg(p.kg), `${pct(p.kg, total)} %`])} />
    </section>
  );
}

/** A qué hora se publican los lotes: columnas de un solo tono, de 0 a 23 h. */
export function ColumnasHora({ porHora, titulo, id = 'titulo-horas' }: { porHora: number[]; titulo?: string; id?: string }) {
  const { t } = useIdioma();
  const max = Math.max(1, ...porHora);
  const tope = Math.max(1, Math.ceil(max / 2) * 2);
  const pico = porHora.indexOf(max);
  const [encima, setEncima] = useState<number | null>(null);
  return (
    <section className={PANEL} aria-labelledby={id}>
      <Cabeza id={id} titulo={titulo ?? t.horasPublicacion} meta={t.picoA(`${String(pico).padStart(2, '0')}:00`)} />
      <div className="relative h-44 pl-7">
        {/* Las rayas de referencia y sus números (recesivas). */}
        {[0, 0.5, 1].map((f) => (
          <div key={f} className="absolute right-0 left-7 border-t border-tinta/10" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 -left-7 w-6 text-right text-[12px] text-tinta/70 tabular-nums">{Math.round(tope * f)}</span>
          </div>
        ))}
        <div className="absolute inset-0 left-7 flex items-end gap-[2px]">
          {porHora.map((n, h) => (
            <button
              key={h}
              className="group relative flex h-full flex-1 items-end justify-center outline-offset-2"
              onPointerEnter={() => setEncima(h)}
              onPointerLeave={() => setEncima(null)}
              onFocus={() => setEncima(h)}
              onBlur={() => setEncima(null)}
              aria-label={`${String(h).padStart(2, '0')}:00 · ${t.lotesN(n)}`}
            >
              <span
                className={cn('block w-full max-w-6 rounded-t-[4px] transition-opacity', encima !== null && encima !== h && 'opacity-60')}
                style={{ height: `${(n / tope) * 100}%`, background: NOGAL, minHeight: n ? 2 : 0 }}
              />
              {encima === h && <Globo valor={t.lotesN(n)} nombre={`${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00`} estilo={{ left: '50%', top: `max(3.5rem, ${100 - (n / tope) * 100}%)` }} />}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-1.5 flex pl-7 text-[12px] text-tinta/70 tabular-nums">
        {porHora.map((_, h) => (
          <span key={h} className="flex-1 text-center">
            {h % 6 === 0 ? `${h}h` : ''}
          </span>
        ))}
      </div>
      <ComoTabla titulos={[t.horaCol, t.lotesDato]} filas={porHora.map((n, h) => [`${String(h).padStart(2, '0')}:00`, n]).filter((f) => Number(f[1]) > 0)} />
    </section>
  );
}

/** En qué aviso se aceptó: barras ordenadas de un solo tono (lo que no tuvo destino, en gris). */
function AceptadoEnAviso({ enAviso, sinDestino, primerAviso }: { enAviso: number[]; sinDestino: number; primerAviso: number }) {
  const { t } = useIdioma();
  const filas: [string, number, string][] = [
    [t.primerAvisoFila, enAviso[0], NOGAL],
    [t.segundoAvisoFila, enAviso[1], NOGAL],
    [t.terceroAvisoFila, enAviso[2], NOGAL],
    [t.sinDestinoFila, sinDestino, '#b3a594'],
  ];
  const total = filas.reduce((a, f) => a + f[1], 0) || 1;
  const max = Math.max(1, ...filas.map((f) => f[1]));
  return (
    <section className={PANEL} aria-labelledby="titulo-aviso">
      <Cabeza id="titulo-aviso" titulo={t.enQueAviso} meta={t.alPrimero(primerAviso)} />
      <ul className="space-y-4">
        {filas.map(([nombre, n, color]) => (
          <li key={nombre} className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)_5rem] items-center gap-3 text-[15px] sm:grid-cols-[10rem_minmax(0,1fr)_5rem]" title={`${nombre}: ${n} (${pct(n, total)} %)`}>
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
      <p className="mt-4 text-[15px] text-tinta/80">{t.enQueAvisoNota}</p>
    </section>
  );
}

/** El estado de la fruta por producto: barras apiladas con los colores de las etapas (dato del análisis). */
export function EstadoPorProducto({
  filas,
  titulo,
  id = 'titulo-productos',
}: {
  filas: [Producto, { etapas: Record<Etapa, number>; kg: number }][];
  titulo?: string;
  id?: string;
}) {
  const { t } = useIdioma();
  const [encima, setEncima] = useState<string | null>(null);
  return (
    <section className={PANEL} aria-labelledby={id}>
      <Cabeza id={id} titulo={titulo ?? t.estadoPorProducto} meta={t.etapasDeLaFruta} />
      <ul className="mb-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px]">
        {ETAPAS.map((e) => (
          <li key={e} className="flex items-center gap-2">
            <span className="size-3.5 rounded-[3px]" style={{ background: COLOR_ETAPA[e] }} aria-hidden />
            {t.etapa[e]}
          </li>
        ))}
      </ul>
      <div className="space-y-3">
        {filas.map(([p, x]) => {
          const total = ETAPAS.reduce((a, e) => a + x.etapas[e], 0) || 1;
          return (
            <div key={p} className="grid grid-cols-[6rem_minmax(0,1fr)_4.5rem] items-center gap-3 text-[15px] sm:grid-cols-[8rem_minmax(0,1fr)_5rem]">
              <span className="truncate capitalize">{t.producto(p)}</span>
              <span className="relative flex h-6 gap-0.5">
                {ETAPAS.filter((e) => x.etapas[e] > 0).map((e) => {
                  const parte = pct(x.etapas[e], total);
                  const clave = `${p}-${e}`;
                  return (
                    <button
                      key={e}
                      className={cn('relative flex h-full items-center rounded-[4px] px-1.5 text-[12px] font-semibold outline-offset-2', encima && encima !== clave && 'opacity-60')}
                      style={{ width: `${(x.etapas[e] / total) * 100}%`, background: COLOR_ETAPA[e], color: TEXTO_ETAPA[e] }}
                      onPointerEnter={() => setEncima(clave)}
                      onPointerLeave={() => setEncima(null)}
                      onFocus={() => setEncima(clave)}
                      onBlur={() => setEncima(null)}
                      aria-label={`${t.producto(p)}, ${t.etapa[e]}: ${x.etapas[e]} (${parte} %)`}
                    >
                      {parte >= 14 && <span className="tabular-nums">{parte}%</span>}
                      {encima === clave && <Globo valor={`${x.etapas[e]} · ${parte} %`} nombre={`${t.producto(p)} · ${t.etapa[e]}`} color={COLOR_ETAPA[e]} estilo={{ left: '50%', top: -6 }} />}
                    </button>
                  );
                })}
              </span>
              <span className="text-right text-tinta/80 tabular-nums">{kg(x.kg)}</span>
            </div>
          );
        })}
      </div>
      <ComoTabla
        titulos={[t.productoDato, ...ETAPAS.map((e) => t.etapa[e]), 'kg']}
        filas={filas.map(([p, x]) => [t.producto(p), ...ETAPAS.map((e) => x.etapas[e]), kg(x.kg)])}
      />
    </section>
  );
}

/** El desempeño de cada convenio, en tabla: lo que se le ofreció, qué hizo y en cuánto respondió. */
function TablaConvenios({
  filas,
}: {
  filas: { c: (typeof CONVENIOS)[number]; avisos: number; acepto: number; rechazo: number; sinResp: number; espera: number; tiempos: number[]; kg: number }[];
}) {
  const { t } = useIdioma();
  return (
    <section className={PANEL} aria-labelledby="titulo-convenios">
      <Cabeza id="titulo-convenios" titulo={t.desempenoConvenios} meta={t.convenioEjemplo} />
      <div className="-mx-1 overflow-x-auto px-1">
        <table className="w-full min-w-[640px] text-left text-[15px] tabular-nums">
          <thead>
            <tr className="border-b border-tinta/25 text-tinta/70">
              <th className="py-2 font-normal">{t.convenioCol}</th>
              <th className="px-2 py-2 text-right font-normal">{t.avisosCol}</th>
              <th className="px-2 py-2 text-right font-normal">{t.aceptoCol}</th>
              <th className="px-2 py-2 text-right font-normal">{t.rechazoCol}</th>
              <th className="px-2 py-2 text-right font-normal">{t.sinRespCol}</th>
              <th className="w-28 py-2 pl-3 font-normal">{t.tasaCol}</th>
              <th className="px-2 py-2 text-right font-normal">{t.respondeCol}</th>
              <th className="px-2 py-2 text-right font-normal">{t.kgRecibidosCol}</th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => {
              const tasa = pct(f.acepto, f.acepto + f.rechazo + f.sinResp);
              return (
                <tr key={f.c.id} className="border-b border-tinta/10">
                  <td className="py-2.5">
                    <span className="flex items-center gap-2">
                      <DoodleIcon name={f.c.destino === 'personas' ? 'users' : f.c.destino === 'animales' ? 'paw-print' : 'leaf'} size={20} className="shrink-0" />
                      <span className="font-semibold">{f.c.nombre}</span>
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-right">{f.avisos}</td>
                  <td className="px-2 py-2.5 text-right">{f.acepto}</td>
                  <td className="px-2 py-2.5 text-right">{f.rechazo}</td>
                  <td className="px-2 py-2.5 text-right">{f.sinResp}</td>
                  <td className="py-2.5 pl-3">
                    <span className="flex items-center gap-2">
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e3d2b4]" aria-hidden>
                        <span className="block h-full rounded-full" style={{ width: `${tasa}%`, background: NOGAL }} />
                      </span>
                      <span className="w-10 text-right">{tasa}%</span>
                    </span>
                  </td>
                  <td className="px-2 py-2.5 text-right">{f.c.autoAcepta ? t.automatico : minutos(mediana(f.tiempos))}</td>
                  <td className="py-2.5 pl-2 text-right font-semibold">{kg(f.kg)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-[15px] text-tinta/80">{t.desempenoNota}</p>
    </section>
  );
}
