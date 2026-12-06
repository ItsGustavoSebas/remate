import { useState, type ReactNode } from 'react';
import { DoodleIcon } from '@oreo-design/doodle-icons';
import { textosDe, useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Destino, Lote } from '@/tipos';
import { guardarLote, useLotes } from '@/datos/almacen';
import { hora, modoDemo, useAhora, ventana } from '@/datos/tiempo';
import { usePuesto } from '@/datos/puesto';
import { convenio } from '@/destino/convenios';
import { situacion, type Situacion } from '@/destino/ordenador';
import { EtiquetaEstado, pagoDe } from '@/componentes/TarjetaLote';
import { PasosLote } from '@/componentes/PasosLote';
import { TableroAvanzado } from '@/componentes/TableroAvanzado';
import { DibujoAbierto, Subrayado } from '@/componentes/AMano';
import { Trama } from '@/portada/Trama';
import { cargarImagen } from '@/vision/analizar';
import { parecido, UMBRAL_MISMO_LOTE } from '@/vision/entrega';
import { hablar } from '@/voz/voz';
import { usePantalla } from '@/asistente/Asistente';

/*
 * «Mis lotes»: los de hoy de su puesto, en el mundo de la portada. A la izquierda (fijo en la PC) el resumen del
 * día con el reporte en PDF; a la derecha los lotes agrupados por lo que piden: para entregar, esperando
 * respuesta, recogidos y sin destino. Cada lote tiene su PDF: la constancia de entrega si ya se recogió, la
 * ficha si todavía no (\`src/lib/pdf.ts\`). Así no queda solo como historial: hay respaldo.
 */

type ConSit = { l: Lote; s: Situacion };

/** Los paneles, como los de la ficha del resultado: tintados, borde fino y la sombra flotante de la cápsula. */
const PANEL = 'rounded-[28px] bg-[color-mix(in_oklab,var(--casera)_50%,var(--crema))] p-5 shadow-[var(--sombra-flotante)] ring-1 ring-tinta/10 sm:p-7';
const ICONO: Record<Destino, string> = { personas: 'users', animales: 'paw-print', compost: 'leaf', descarte: 'trash' };

export function MisLotes() {
  const { t, idioma } = useIdioma();
  const [puesto] = usePuesto();
  const ahora = useAhora();
  const todos = useLotes();
  const lotes = todos.filter((l) => l.puesto === puesto && ahora - l.creado < 24 * 3600_000);
  // Simple (la casera, lo de hoy) o avanzado (el tablero: más datos, para quien los quiere y para el jurado).
  const [vista, setVistaEstado] = useState<'simple' | 'avanzado'>(() => {
    try {
      return localStorage.getItem('remate:vista-lotes') === 'avanzado' ? 'avanzado' : 'simple';
    } catch {
      return 'simple';
    }
  });
  const setVista = (v: 'simple' | 'avanzado') => {
    setVistaEstado(v);
    try {
      localStorage.setItem('remate:vista-lotes', v);
    } catch {
      /* sin almacenamiento: igual cambia */
    }
  };
  const [aviso, setAviso] = useState<Record<string, { ok: boolean; valor: number }>>({});
  const [armando, setArmando] = useState<string | null>(null);
  // En el tablero del celular, «Para entregar» muestra uno y despliega el resto con «Ver todos».
  const [verTodos, setVerTodos] = useState(false);
  const [errorPdf, setErrorPdf] = useState(false);
  const v = ventana();
  const conSit: ConSit[] = lotes.map((l) => ({ l, s: situacion(l, ahora, v) })).sort((a, b) => b.l.creado - a.l.creado);

  const grupo = (...estados: Situacion['estado'][]) => conSit.filter(({ s }) => estados.includes(s.estado));
  const paraEntregar = grupo('aceptado');
  const esperando = grupo('ofrecido');
  const recogidos = grupo('entregado');
  const sinDestino = grupo('sin-destino', 'descartado');

  const marcarEntregado = (l: Lote, s: Situacion, valor: number) =>
    guardarLote({ ...l, estado: 'entregado', aceptadoPor: s.convenio, pago: pagoDe(l, s), entregadoCon: valor });

  const rescatados = [...paraEntregar, ...recogidos];
  usePantalla({
    nombre: 'lotes',
    sugerencias: () => t.asistente.sugerencias.lotes,
    estado: () => ({
      pantalla: 'Los lotes de hoy de la casera',
      puesto,
      lotes: conSit.map(({ l, s }, i) => ({
        numero: i + 1,
        hora: hora(l.creado),
        producto: l.producto,
        kilos: Math.round(l.kilos * 10) / 10,
        cajas: l.cajas,
        estado: t.estados[s.estado],
        convenio: convenio(s.convenio)?.nombre ?? null,
        respondeAntesDe: s.estado === 'ofrecido' && s.hasta ? hora(s.hasta) : null,
        rechazos: s.pasos.filter((p) => !p.acepta && !p.sinRespuesta).length,
        sinRespuesta: s.pasos.filter((p) => p.sinRespuesta).length,
      })),
      rescatadosKg: Math.round(rescatados.reduce((x, { l }) => x + l.kilos, 0)),
      paraLaCaseraBs: Math.round(rescatados.reduce((x, { l, s }) => x + pagoDe(l, s), 0) * 10) / 10,
      entregar: 'Para entregar un lote aceptado se toma una foto de la caja con el botón «Entregar con foto» de su tarjeta.',
    }),
  });

  const entregar = async (l: Lote, s: Situacion, archivo: File) => {
    const [a, b] = await Promise.all([cargarImagen(l.foto), cargarImagen(URL.createObjectURL(archivo))]);
    const valor = parecido(a, b);
    const ok = valor >= UMBRAL_MISMO_LOTE;
    setAviso((x) => ({ ...x, [l.id]: { ok, valor } }));
    hablar(ok ? t.coincide : t.noCoincide, idioma);
    if (ok) await marcarEntregado(l, s, valor);
  };

  /** Arma un PDF (se carga jsPDF recién ahora) y avisa si no se pudo. */
  const pdf = async (clave: string, armar: () => Promise<void>) => {
    setErrorPdf(false);
    setArmando(clave);
    try {
      await armar();
    } catch {
      setErrorPdf(true);
    } finally {
      setArmando(null);
    }
  };
  const documento = (l: Lote, s: Situacion) =>
    // Los PDF van siempre en castellano: son un respaldo para el convenio y el municipio, y la letra del PDF
    // no tiene las vocales nasales del guaraní.
    pdf(l.id, async () => (await import('@/lib/pdf')).descargarDocumentoLote(l, s, textosDe('es')));
  const reporte = () => pdf('dia', async () => (await import('@/lib/pdf')).descargarReporteDia(conSit, puesto, textosDe('es'), pagoDe));

  const fila = (c: ConSit, hijos?: ReactNode, oculto = false) => (
    <FilaLote key={c.l.id} {...c} armando={armando === c.l.id} oculto={oculto} alPdf={() => void documento(c.l, c.s)}>
      {hijos}
    </FilaLote>
  );

  // Las secciones de lotes, compartidas por la vista simple y la avanzada: las acciones son las mismas.
  /** `unoEnMovil`: en el celular, solo el primero y «Ver todos» (en la PC, todos: la columna tiene su desplazamiento). */
  const paraEntregarEn = (unoEnMovil = false) => paraEntregar.length > 0 && (
    <Grupo titulo={t.paraEntregar} n={paraEntregar.length}>
      {paraEntregar.map((c, i) => {
        const a = aviso[c.l.id];
        const oculto = unoEnMovil && i > 0 && !verTodos;
        return fila(
          c,
          <>
            <label className="boton-vivo boton-principal w-full cursor-pointer">
              <DoodleIcon name="camera" size={26} />
              {t.entregar}
              <input
                type="file"
                accept="image/*"
                capture="environment"
                className="sr-only"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void entregar(c.l, c.s, f);
                  e.target.value = '';
                }}
              />
            </label>
            {a && (
              <p role="status" className={cn('text-[17px] font-semibold', a.ok ? 'text-ok' : 'text-alerta')}>
                {a.ok ? t.coincide : t.noCoincide} ({Math.round(a.valor * 100)} %)
              </p>
            )}
            {a && !a.ok && (
              <button className="boton-vivo boton-secundario w-full" onClick={() => void marcarEntregado(c.l, c.s, a.valor)}>
                {t.entregarIgual}
              </button>
            )}
          </>,
          oculto,
        );
      })}
      {unoEnMovil && paraEntregar.length > 1 && (
        <button
          onClick={() => setVerTodos((v) => !v)}
          aria-expanded={verTodos}
          className="boton-vivo boton-secundario mt-2 w-full lg:hidden"
        >
          <DoodleIcon name={verTodos ? 'chevron-up' : 'chevron-down'} size={22} />
          {verTodos ? t.verMenos : t.verTodosMas(paraEntregar.length - 1)}
        </button>
      )}
    </Grupo>
  );
  const otrosGrupos = (
    <>
      {esperando.length > 0 && (
        <Grupo titulo={t.esperandoRespuesta} n={esperando.length}>
          {esperando.map((c) => fila(c))}
        </Grupo>
      )}
      {recogidos.length > 0 && (
        <Grupo titulo={t.recogidos} n={recogidos.length}>
          {recogidos.map((c) => fila(c))}
        </Grupo>
      )}
      {sinDestino.length > 0 && (
        <Grupo titulo={t.sinDestinoGrupo} n={sinDestino.length}>
          {sinDestino.map((c) => fila(c))}
        </Grupo>
      )}
    </>
  );
  const reporteDelDia = (
    <>
      <button className="boton-vivo boton-secundario w-full" onClick={() => void reporte()} disabled={armando !== null}>
        <DoodleIcon name="download" size={24} />
        {armando === 'dia' ? t.armandoPdf : t.descargarReporte}
      </button>
      {errorPdf && (
        <p role="alert" className="text-[17px] font-semibold text-alerta">
          {t.noSePudoPdf}
        </p>
      )}
      <p className="flex items-start gap-2.5 px-1 text-[15px] text-tinta/80">
        <DoodleIcon name="shield-check" size={22} className="mt-0.5 shrink-0 text-tinta" />
        {t.notaPdf}
      </p>
    </>
  );

  return (
    <section className="casera-firme relative isolate overflow-x-clip">
      <Trama className="top-0 left-0 hidden h-[620px] w-full text-[var(--trama-suave)] [mask-image:linear-gradient(to_bottom,black_25%,transparent)] lg:block" />
      <div className="mx-auto max-w-[1240px] px-4 pt-4 pb-8 sm:px-6 lg:pt-10">
        <h1 className="titular text-[clamp(2.4rem,5.2vw,4.2rem)] leading-[1.06] font-semibold tracking-[-0.025em]">
          {t.lotesAntes}
          <Subrayado>{t.lotesPalabra}</Subrayado>
          {t.lotesDespues}
        </h1>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <p className="text-xl text-tinta/80">{vista === 'avanzado' ? t.fraseTablero : t.fraseLotes}</p>
          {/* Simple o avanzado: la misma información de base; el avanzado agrega el tablero. */}
          <div className="flex w-full items-center rounded-full bg-hoja/70 p-1 ring-1 ring-tinta/10 sm:w-auto" role="group" aria-label={t.vista}>
            {(['simple', 'avanzado'] as const).map((x) => (
              <button
                key={x}
                aria-pressed={vista === x}
                onClick={() => setVista(x)}
                className={cn(
                  'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full px-4 text-[17px] font-semibold sm:flex-none',
                  vista === x ? 'bg-tinta text-crema' : 'text-tinta/80 hover:text-tinta',
                )}
              >
                <DoodleIcon name={x === 'simple' ? 'list-checks' : 'layout-grid'} size={20} />
                {x === 'simple' ? t.vistaSimple : t.vistaAvanzada}
              </button>
            ))}
          </div>
        </div>

        {vista === 'avanzado' ? (
          // Avanzado = lo mismo que simple, más lo técnico. En la PC: a la izquierda (ancho) el tablero; a la derecha
          // (angosto) los lotes de hoy con sus acciones y el reporte, en una columna fija con alto máximo y su propio
          // desplazamiento (con muchos lotes no se alarga sin fin). En el celular (con `order` y el envoltorio
          // `contents`): primero «Para entregar», después el tablero y al final el resto de los lotes.
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,0.8fr)] lg:items-start lg:gap-8">
            <div className="contents lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:-m-3 lg:block lg:max-h-[calc(100dvh-7.5rem)] lg:space-y-6 lg:overflow-y-auto lg:overscroll-contain lg:p-3 lg:[scrollbar-color:var(--color-regla)_transparent] lg:[scrollbar-width:thin]">
              {/* El reporte del día, arriba de todo: lo primero que se baja de este lado. */}
              {lotes.length > 0 && <div className="order-1 space-y-3">{reporteDelDia}</div>}
              {paraEntregar.length > 0 && <div className="order-1">{paraEntregarEn(true)}</div>}
              {lotes.length > 0 && <div className="order-3 space-y-6">{otrosGrupos}</div>}
            </div>
            <div className="order-2 lg:col-start-1 lg:row-start-1">
              <TableroAvanzado todos={todos} puesto={puesto} ahora={ahora} />
            </div>
          </div>
        ) : lotes.length === 0 ? (
          <div className="mx-auto mt-6 max-w-md space-y-4 text-center">
            <DibujoAbierto nombre="foto-caja" entrada={0} className="mx-auto w-[220px]" />
            <h2 className="text-[clamp(1.6rem,3.5vw,2.2rem)] leading-tight font-semibold tracking-[-0.025em] text-balance">{t.sinLotes}</h2>
            <p className="text-lg text-tinta/80">{t.sinLotesFrase}</p>
            <a href="#/" className="boton-vivo boton-principal w-full">
              <DoodleIcon name="camera" size={26} />
              {t.tomarFoto}
            </a>
          </div>
        ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-10">
          <aside className="space-y-3 lg:sticky lg:top-24">
            <ResumenDia lotes={conSit} />
            {reporteDelDia}
          </aside>

          <div className="space-y-6">
            {paraEntregarEn()}
            {otrosGrupos}
          </div>
        </div>
        )}
      </div>
    </section>
  );
}

/**
 * El resumen del día: lo rescatado, lo que le dejan y cuántos lotes, en grande; debajo, los kilos por destino y
 * lo que fue al relleno. Todo de los lotes de hoy, nada inventado.
 */
function ResumenDia({ lotes }: { lotes: ConSit[] }) {
  const { t } = useIdioma();
  const rescatados = lotes.filter(({ s }) => s.estado === 'aceptado' || s.estado === 'entregado');
  const kilos = rescatados.reduce((a, { l }) => a + l.kilos, 0);
  const plata = rescatados.reduce((a, { l, s }) => a + pagoDe(l, s), 0);
  const relleno = lotes.filter(({ s }) => s.estado === 'descartado' || s.estado === 'sin-destino').reduce((a, { l }) => a + l.kilos, 0);
  const destinos: Destino[] = ['personas', 'animales', 'compost'];
  const grande = (titulo: string, valor: ReactNode) => (
    <div>
      <p className="text-[15px] text-tinta/70">{titulo}</p>
      <p className="mt-0.5 text-[1.6rem] leading-none font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums sm:text-[1.9rem]">{valor}</p>
    </div>
  );
  return (
    <section aria-labelledby="titulo-dia" className={PANEL}>
      <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <h2 id="titulo-dia" className="text-[clamp(1.5rem,2.6vw,1.9rem)] font-semibold tracking-[-0.025em]">
          {t.resumenDia}
        </h2>
        <span className="shrink-0 text-[15px] text-tinta/70">{new Date().toLocaleDateString('es-BO', { day: 'numeric', month: 'short' })}</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {grande(t.rescatadosDato, kg(kilos))}
        {grande(t.teDejanDato, <span className="text-ok">{bs(plata)}</span>)}
        {grande(t.lotesDato, lotes.length)}
      </div>
      <dl className="mt-5 border-t border-tinta/10 pt-2 text-[17px]">
        <dt className="sr-only">{t.porDestinoDato}</dt>
        {destinos.map((d) => {
          const k = rescatados.filter(({ s }) => convenio(s.convenio)?.destino === d).reduce((a, { l }) => a + l.kilos, 0);
          return (
            <dd key={d} className="flex items-center justify-between gap-3 border-b border-tinta/10 py-2.5">
              <span className="flex items-center gap-2.5">
                <DoodleIcon name={ICONO[d]} size={24} className="shrink-0" />
                {t.destinos[d]}
              </span>
              <span className={cn('font-semibold tabular-nums', !k && 'font-normal text-tinta/70')}>{kg(k)}</span>
            </dd>
          );
        })}
        <dd className="flex items-center justify-between gap-3 py-2.5">
          <span className="flex items-center gap-2.5">
            <DoodleIcon name="trash" size={24} className="shrink-0" />
            {t.alRellenoDato}
          </span>
          <span className={cn('font-semibold tabular-nums', !relleno && 'font-normal text-tinta/70')}>{kg(relleno)}</span>
        </dd>
      </dl>
    </section>
  );
}

/** Un grupo de lotes en su panel, con el título y cuántos son. */
function Grupo({ titulo, n, children }: { titulo: string; n: number; children: ReactNode }) {
  return (
    <section className={PANEL}>
      <h2 className="flex items-baseline justify-between gap-4 border-b border-tinta/25 pb-3">
        <span className="text-[clamp(1.4rem,2.4vw,1.75rem)] font-semibold tracking-[-0.025em]">{titulo}</span>
        <span className="shrink-0 text-[15px] text-tinta/70 tabular-nums">{n}</span>
      </h2>
      <div>{children}</div>
    </section>
  );
}

/**
 * Un lote: la foto chica, qué es, cuánto pesa y a qué hora salió, con quién está y lo que deja; la línea de
 * pasos si todavía está en camino; lo que pide (entregar) y su PDF.
 */
function FilaLote({
  l,
  s,
  armando,
  alPdf,
  oculto,
  children,
}: ConSit & { armando: boolean; alPdf: () => void; oculto?: boolean; children?: ReactNode }) {
  const { t } = useIdioma();
  const c = convenio(s.convenio);
  const pago = pagoDe(l, s);
  const enCamino = s.estado === 'ofrecido' || s.estado === 'aceptado';
  return (
    // `oculto`: en el celular no se ve (queda detrás de «Ver todos»); en la PC, sí.
    <article className={cn('space-y-4 border-t border-tinta/10 py-5 first:border-t-0 first:pt-4 last:pb-1', oculto && 'hidden lg:block')}>
      <div className="flex gap-4">
        <img
          src={l.foto}
          alt={t.producto(l.producto)}
          width={88}
          height={88}
          loading="lazy"
          decoding="async"
          className="size-[88px] shrink-0 rounded-2xl object-cover ring-1 ring-tinta/10"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-xl font-semibold capitalize">{t.producto(l.producto, l.conteo)}</h3>
            {pago > 0 ? (
              <p className="shrink-0 text-xl font-semibold whitespace-nowrap text-ok tabular-nums">{bs(pago)}</p>
            ) : (
              !enCamino && <EtiquetaEstado estado={s.estado} />
            )}
          </div>
          <p className="text-[17px] text-tinta/80 tabular-nums">
            {kg(l.kilos)} · {t.cajas(l.cajas)} · <span className="whitespace-nowrap">{hora(l.creado)}</span>
          </p>
          {c && (
            <p className="mt-0.5 text-[17px]">
              <span className="font-semibold">{c.nombre}</span>
              {s.estado === 'ofrecido' && s.hasta ? (
                <span className="text-tinta/80 tabular-nums">
                  {' '}
                  · <span className="whitespace-nowrap">{t.hastaLas(hora(s.hasta))}</span>
                  {modoDemo() && <span className="block text-[15px] text-tinta/70">({t.demoAcelerada})</span>}
                </span>
              ) : s.estado === 'aceptado' ? (
                <span className="text-tinta/80">
                  {' '}
                  · <span className="whitespace-nowrap">{t.recoge(c.recojo)}</span>
                </span>
              ) : null}
            </p>
          )}
        </div>
      </div>
      {enCamino && <PasosLote estado={s.estado} />}
      {children && <div className="space-y-2">{children}</div>}
      <button
        onClick={alPdf}
        disabled={armando}
        className="flex min-h-12 items-center gap-2 text-[17px] font-semibold underline decoration-tinta/30 underline-offset-4 hover:decoration-tinta disabled:opacity-60"
      >
        <DoodleIcon name="download" size={22} />
        {armando ? t.armandoPdf : s.estado === 'entregado' ? t.pdfConstancia : t.pdfFicha}
      </button>
    </article>
  );
}
