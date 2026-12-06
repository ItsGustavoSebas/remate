import { DoodleIcon } from '@oreo-design/doodle-icons';
import { localeDe, useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Lote, Producto } from '@/tipos';
import { pagoLote, type Convenio } from '@/destino/convenios';
import { situacion } from '@/destino/ordenador';
import { hayDemo, useHistorial } from '@/datos/almacen';
import { Bloque, PANEL_RECIBE } from './Ficha';

/** Las barras, en nogal (la rampa de madera del tablero de la casera); hoy, en tinta. */
const NOGAL = '#5a3a22';

const DIA = 24 * 3600_000;

/**
 * La semana de un convenio: lo que recibió del Abasto en los últimos 7 días, de qué puestos, a qué
 * hora llegan las ofertas y cuántas se le pasaron sin contestar. Todo sale de los lotes y sus
 * respuestas: no hay cifras inventadas (con los datos de demostración, lo dice).
 */
export function ResumenConvenio({ lotes, yo, ahora, ventana }: { lotes: Lote[]; yo: Convenio; ahora: number; ventana: number }) {
  const { t, idioma } = useIdioma();
  // Los lotes de hoy (con foto) y el historial de los días anteriores (sin foto): el de hoy manda.
  const historial = useHistorial();
  const recientes = new Set(lotes.map((l) => l.id));
  const todos: Omit<Lote, 'foto'>[] = [...historial.filter((l) => !recientes.has(l.id)), ...lotes];
  const hoy0 = new Date(ahora);
  hoy0.setHours(0, 0, 0, 0);
  const desde = hoy0.getTime() - 6 * DIA;
  const semana = todos.filter((l) => l.creado >= desde).map((l) => ({ l, s: situacion(l as Lote, ahora, ventana) }));

  // Los que le tocaron: se los ofrecieron (contestó, no contestó o los tiene ahora) o los recibió.
  const tocados = semana.filter(({ s }) => s.convenio === yo.id || s.pasos.some((p) => p.convenio === yo.id));
  const recibidos = tocados.filter(({ s }) => s.convenio === yo.id && (s.estado === 'aceptado' || s.estado === 'entregado'));
  const sinContestar = tocados.filter(({ s }) => s.pasos.some((p) => p.convenio === yo.id && p.sinRespuesta)).length;
  const kilos = recibidos.reduce((a, { l }) => a + l.kilos, 0);
  // Lo que paga el convenio (sin el bono de la alcaldía, que no sale de él).
  const paga = Object.values(yo.precioKg).some((p) => (p ?? 0) > 0);
  const pagado = recibidos.reduce((a, { l }) => a + pagoLote(yo, l.producto, l.kilos).criador, 0);

  const dias = Array.from({ length: 7 }, (_, i) => {
    const ini = desde + i * DIA;
    return {
      ini,
      kg: recibidos.filter(({ l }) => l.creado >= ini && l.creado < ini + DIA).reduce((a, { l }) => a + l.kilos, 0),
    };
  });
  const maxDia = Math.max(1, ...dias.map((d) => d.kg));

  const porProducto = new Map<Producto, number>();
  for (const { l } of recibidos) porProducto.set(l.producto, (porProducto.get(l.producto) ?? 0) + l.kilos);
  const productos = [...porProducto].sort((a, b) => b[1] - a[1]).slice(0, 4);
  const maxProducto = Math.max(1, ...productos.map(([, k]) => k));

  const porPuesto = new Map<string, number>();
  for (const { l } of recibidos) porPuesto.set(l.puesto, (porPuesto.get(l.puesto) ?? 0) + l.kilos);
  const puestos = [...porPuesto].sort((a, b) => b[1] - a[1]).slice(0, 3);

  // La hora en que más ofertas le llegan.
  const horas = new Map<number, number>();
  for (const { l } of tocados) {
    const h = new Date(l.creado).getHours();
    horas.set(h, (horas.get(h) ?? 0) + 1);
  }
  const pico = [...horas].sort((a, b) => b[1] - a[1])[0]?.[0];

  const dia = (ms: number) => new Date(ms).toLocaleDateString(localeDe(idioma), { weekday: 'short' }).replace('.', '');

  if (recibidos.length === 0)
    return (
      <div className="flex flex-col items-center px-4 py-8 text-center lg:py-14">
        <img src="/doodles/recibe-cajas.svg" alt="" width={220} height={220} className="w-[180px] -scale-x-100 lg:w-[220px]" />
        <p className="mt-6 max-w-[34ch] text-[1.3rem] leading-snug font-semibold tracking-[-0.02em]">{t.sinResumen}</p>
      </div>
    );

  const nota = (icono: string, texto: string) => (
    <li className="flex items-start gap-2.5">
      <DoodleIcon name={icono} size={20} className="mt-0.5 shrink-0" />
      {texto}
    </li>
  );

  return (
    <div className="space-y-6">
      {hayDemo(semana.map(({ l }) => l)) && (
        <p className="flex items-center gap-2 text-[15px] font-semibold text-tinta/80">
          <DoodleIcon name="flask" size={20} className="shrink-0" />
          {t.datosDemo}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start lg:gap-8">
        <div className="space-y-6">
          {/* Lo grande: los kilos que recibió y lo que dejó a las caseras. */}
          <section className={PANEL_RECIBE} aria-label={t.recibidos}>
            <div className={cn('grid gap-5', paga && 'grid-cols-2')}>
              <div>
                <p className="text-[clamp(2.6rem,5vw,3.4rem)] leading-none font-semibold tracking-[-0.03em] tabular-nums">{Math.round(kilos).toLocaleString('es-BO')}</p>
                <p className="mt-2 text-[15px] text-tinta/80">
                  {t.recibidos} · {t.lotesRecibidos(recibidos.length)}
                </p>
              </div>
              {paga && (
                <div>
                  <p className="text-[clamp(2.6rem,5vw,3.4rem)] leading-none font-semibold tracking-[-0.03em] tabular-nums">{bs(pagado).replace('Bs ', '')}</p>
                  <p className="mt-2 text-[15px] text-tinta/80">{t.pagaste}</p>
                </div>
              )}
            </div>
            <ul className="mt-5 space-y-2 border-t border-tinta/25 pt-4 text-[17px] text-tinta/80">
              {nota('check', t.aceptaste(recibidos.length, tocados.length))}
              {pico !== undefined && nota('bell', t.horaOfertas(pico))}
              {sinContestar > 0 && nota('warning', t.sinContestar(sinContestar))}
            </ul>
          </section>

          <Bloque id="semana-puestos" titulo={t.puestosFrecuentes}>
            <ol>
              {puestos.map(([puesto, k]) => (
                <li key={puesto} className="flex min-h-12 items-center justify-between border-t border-tinta/10 py-2 text-[17px] first:border-t-0">
                  <span className="flex items-center gap-2 font-semibold">
                    <DoodleIcon name="map-pin" size={20} className="shrink-0" />
                    {t.puesto} {puesto}
                  </span>
                  <span className="tabular-nums">{kg(k)}</span>
                </li>
              ))}
            </ol>
          </Bloque>
        </div>

        <div className="space-y-6">
          <Bloque id="semana-dias" titulo={t.porDia}>
            <div className="mt-3 flex h-44 items-end gap-2 sm:gap-3" role="img" aria-label={dias.map((d) => `${dia(d.ini)}: ${kg(d.kg)}`).join(', ')}>
              {dias.map((d, i) => (
                <div key={d.ini} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[13px] font-semibold text-tinta/80 tabular-nums">{d.kg ? Math.round(d.kg) : ''}</span>
                  <div
                    className="w-full max-w-12 rounded-t-[4px]"
                    style={{ height: `${Math.max(d.kg ? 4 : 1, (d.kg / maxDia) * 100)}%`, background: i === 6 ? 'var(--tinta)' : NOGAL, opacity: d.kg ? 1 : 0.25 }}
                  />
                  <span className={cn('text-[13px] capitalize', i === 6 ? 'font-semibold' : 'text-tinta/70')}>{dia(d.ini)}</span>
                </div>
              ))}
            </div>
          </Bloque>

          <Bloque id="semana-productos" titulo={t.porProducto}>
            <ul className="space-y-3 pt-2">
              {productos.map(([p, k]) => (
                <li key={p}>
                  <div className="flex justify-between text-[17px]">
                    <span className="font-semibold capitalize">{t.producto(p)}</span>
                    <span className="tabular-nums">{kg(k)}</span>
                  </div>
                  <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-tinta/[0.07]">
                    <div className="h-full rounded-full" style={{ width: `${(k / maxProducto) * 100}%`, background: NOGAL }} />
                  </div>
                </li>
              ))}
            </ul>
          </Bloque>
        </div>
      </div>
    </div>
  );
}
