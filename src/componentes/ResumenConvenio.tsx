import { Clock, FlaskConical, MapPin, TimerOff } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { bs, cn, kg } from '@/lib/utils';
import type { Lote, Producto } from '@/tipos';
import { pagoLote, type Convenio } from '@/destino/convenios';
import { situacion } from '@/destino/ordenador';
import { hayDemo, useHistorial } from '@/datos/almacen';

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

  const dia = (ms: number) => new Date(ms).toLocaleDateString(idioma === 'es' ? 'es-BO' : 'en-US', { weekday: 'short' }).replace('.', '');

  if (recibidos.length === 0) return <p className="tarjeta p-6 text-center text-tinta/70">{t.sinResumen}</p>;

  return (
    <div className="space-y-4">
      {hayDemo(semana.map(({ l }) => l)) && (
        <p className="flex items-center gap-1.5 text-sm font-semibold text-accion">
          <FlaskConical className="size-4" aria-hidden />
          {t.datosDemo}
        </p>
      )}

      <section className="tarjeta p-4">
        <div className={cn('grid divide-x divide-regla', paga ? 'grid-cols-2' : 'grid-cols-1')}>
          <div className="pr-4">
            <p className="font-titular text-4xl font-extrabold tabular-nums">{Math.round(kilos).toLocaleString('es-BO')}</p>
            <p className="text-sm font-semibold text-tinta/70">
              {t.recibidos} · {t.lotesRecibidos(recibidos.length)}
            </p>
          </div>
          {paga && (
            <div className="pl-4">
              <p className="font-titular text-4xl font-extrabold tabular-nums">{bs(pagado).replace('Bs ', '')}</p>
              <p className="text-sm font-semibold text-tinta/70">{t.pagaste}</p>
            </div>
          )}
        </div>
        <p className="mt-3 text-sm text-tinta/75">{t.aceptaste(recibidos.length, tocados.length)}</p>
      </section>

      <section className="tarjeta p-4">
        <h2 className="text-lg font-extrabold">{t.porDia}</h2>
        <div className="mt-3 flex h-32 items-end gap-2" role="img" aria-label={dias.map((d) => `${dia(d.ini)}: ${kg(d.kg)}`).join(', ')}>
          {dias.map((d, i) => (
            <div key={d.ini} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[11px] font-semibold tabular-nums text-tinta/70">{d.kg ? Math.round(d.kg) : ''}</span>
              <div className={cn('w-full rounded-t-lg', i === 6 ? 'bg-accion' : 'bg-tinta/70')} style={{ height: `${Math.max(d.kg ? 6 : 2, (d.kg / maxDia) * 100)}%` }} />
              <span className={cn('text-xs capitalize', i === 6 ? 'font-bold' : 'text-tinta/70')}>{dia(d.ini)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="tarjeta p-4">
        <h2 className="text-lg font-extrabold">{t.porProducto}</h2>
        <ul className="mt-3 space-y-3">
          {productos.map(([p, k]) => (
            <li key={p}>
              <div className="flex justify-between text-sm font-semibold">
                <span className="capitalize">{t.producto(p)}</span>
                <span className="tabular-nums">{kg(k)}</span>
              </div>
              <div className="mt-1 h-3 rounded-full bg-tinta/10">
                <div className="h-3 rounded-full bg-tinta" style={{ width: `${(k / maxProducto) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="tarjeta p-4">
        <h2 className="text-lg font-extrabold">{t.puestosFrecuentes}</h2>
        <ol className="mt-2 divide-y divide-regla">
          {puestos.map(([puesto, k]) => (
            <li key={puesto} className="flex items-center justify-between py-2 text-sm">
              <span className="flex items-center gap-1.5 font-semibold">
                <MapPin className="size-4 text-accion" aria-hidden />
                {t.puesto} {puesto}
              </span>
              <span className="tabular-nums">{kg(k)}</span>
            </li>
          ))}
        </ol>
      </section>

      <ul className="space-y-2 text-sm text-tinta/80">
        {pico !== undefined && (
          <li className="flex items-start gap-2">
            <Clock className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t.horaOfertas(pico)}
          </li>
        )}
        {sinContestar > 0 && (
          <li className="flex items-start gap-2">
            <TimerOff className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t.sinContestar(sinContestar)}
          </li>
        )}
      </ul>
    </div>
  );
}
