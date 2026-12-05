import { useState } from 'react';
import { Check, Info, Truck, X } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { cn, kg } from '@/lib/utils';
import type { Lote, MotivoRechazo } from '@/tipos';
import { CONVENIOS, convenio } from '@/destino/convenios';
import { advertencias } from '@/destino/seguridad';
import { situacion } from '@/destino/ordenador';
import { guardarLote, useLotes, useOrdenador } from '@/datos/almacen';
import { useAhora, ventana } from '@/datos/tiempo';
import { TarjetaLote } from '@/componentes/TarjetaLote';
import { Hoja } from '@/componentes/Hoja';

const MOTIVOS: MotivoRechazo[] = ['poco', 'producto', 'estado', 'lleno', 'otro'];

/** Lo que ve un convenio: los lotes que le ofrecen ahora, su lista de recojo y lo que la app aprendió de él. */
export function Convenio() {
  const { t } = useIdioma();
  const lotes = useLotes();
  const ahora = useAhora();
  const { modelo } = useOrdenador(lotes, ahora);
  const [id, setId] = useState<string>(() => {
    const q = new URLSearchParams(location.hash.split('?')[1]).get('id');
    return convenio(q ?? undefined) ? q! : localStorage.getItem('remate:convenio') || 'banco';
  });
  const [rechazando, setRechazando] = useState<Lote | null>(null);
  const yo = convenio(id)!;
  const v = ventana();

  const conSit = lotes.map((l) => ({ l, s: situacion(l, ahora, v) }));
  const ofrecidos = conSit.filter(({ s }) => s.estado === 'ofrecido' && s.convenio === id).map(({ l }) => l);
  const hoy = new Date(ahora).toDateString();
  const aceptados = conSit.filter(({ l, s }) => s.convenio === id && (s.estado === 'aceptado' || s.estado === 'entregado') && new Date(l.creado).toDateString() === hoy);
  const kilosHoy = aceptados.reduce((a, { l }) => a + l.kilos, 0);
  const porRecoger = aceptados.filter(({ s }) => s.estado === 'aceptado');
  const kgPorRecoger = porRecoger.reduce((a, { l }) => a + l.kilos, 0);
  const porPuesto = new Map<string, number>();
  for (const { l } of porRecoger) porPuesto.set(l.puesto, (porPuesto.get(l.puesto) ?? 0) + l.kilos);

  const elegir = (nuevo: string) => {
    setId(nuevo);
    localStorage.setItem('remate:convenio', nuevo);
  };

  const responder = async (l: Lote, acepta: boolean, motivo?: MotivoRechazo) => {
    const en = Date.now();
    const respuestas = [...l.respuestas.filter((r) => r.convenio !== id), { convenio: id, acepta, en, ...(motivo ? { motivo } : {}) }];
    await guardarLote(
      acepta ? { ...l, respuestas, estado: 'aceptado', aceptadoPor: id, aceptadoEn: en, pago: Math.round(l.kilos * yo.precioKg) } : { ...l, respuestas },
    );
    setRechazando(null);
  };

  return (
    <div className="space-y-4 pb-6">
      <div>
        <h1 className="text-3xl font-extrabold">{t.tituloConvenio}</h1>
        <p className="mt-1 text-tinta/70">{t.fraseConvenio}</p>
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-tinta/70">{t.verComo}</span>
        <select value={id} onChange={(e) => elegir(e.target.value)} className="mt-1 h-12 w-full rounded-2xl border-2 border-regla bg-hoja px-3 font-semibold">
          {CONVENIOS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre} · {t.destinos[c.destino]}
            </option>
          ))}
        </select>
        <span className="mt-1 block text-xs text-tinta/60">({t.ejemplo})</span>
      </label>

      {ofrecidos.length === 0 ? (
        <p className="tarjeta p-6 text-center text-tinta/70">{t.sinOfertas}</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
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

      <section className="tarjeta space-y-3 p-4">
        <h2 className="flex items-center gap-2 text-lg font-extrabold">
          <Truck className="size-5" aria-hidden />
          {t.listaRecojo}
        </h2>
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
              .map(([puesto, k]) => (
                <li key={puesto} className="flex justify-between py-2 text-sm">
                  <span className="font-semibold">
                    {t.puesto} {puesto}
                  </span>
                  <span className="tabular-nums">{kg(k)}</span>
                </li>
              ))}
          </ul>
        )}
        <p className="text-xs text-tinta/65">
          {t.recogeEn}: {yo.recojo} · {t.cupo}: {Math.round(kilosHoy)} / {yo.kgDia} kg
        </p>
        {!yo.autoAcepta && (
          <p className="text-xs text-tinta/65">
            {t.loAprendido}: {t.aceptaDe(modelo.si[id] ?? 0, modelo.n[id] ?? 0)}
          </p>
        )}
      </section>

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
