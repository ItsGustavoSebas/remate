import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useIdioma } from '@/i18n';
import { bs, kg } from '@/lib/utils';
import type { Lote } from '@/tipos';
import { guardarLote, useLotes } from '@/datos/almacen';
import { hora, useAhora, ventana } from '@/datos/tiempo';
import { convenio } from '@/destino/convenios';
import { situacion, type Situacion } from '@/destino/ordenador';
import { pagoDe, TarjetaLote } from '@/componentes/TarjetaLote';
import { cargarImagen } from '@/vision/analizar';
import { parecido, UMBRAL_MISMO_LOTE } from '@/vision/entrega';
import { hablar } from '@/voz/voz';
import { usePantalla } from '@/asistente/Asistente';

export function MisLotes() {
  const { t, idioma } = useIdioma();
  const puesto = localStorage.getItem('remate:puesto') || '';
  const lotes = useLotes().filter((l) => l.puesto === puesto && Date.now() - l.creado < 24 * 3600_000);
  const ahora = useAhora();
  const [aviso, setAviso] = useState<Record<string, { ok: boolean; valor: number }>>({});
  const v = ventana();
  const conSit = lotes.map((l) => ({ l, s: situacion(l, ahora, v) }));
  const rescatados = conSit.filter(({ s }) => s.estado === 'aceptado' || s.estado === 'entregado');
  const kilos = rescatados.reduce((a, { l }) => a + l.kilos, 0);
  const plata = rescatados.reduce((a, { l, s }) => a + pagoDe(l, s), 0);

  const marcarEntregado = (l: Lote, s: Situacion, valor: number) =>
    guardarLote({ ...l, estado: 'entregado', aceptadoPor: s.convenio, pago: pagoDe(l, s), entregadoCon: valor });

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
      rescatadosKg: Math.round(kilos),
      paraLaCaseraBs: Math.round(plata * 10) / 10,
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

  return (
    <div className="space-y-4 pb-6">
      <div>
        <p className="ceja">
          {t.puesto} {puesto}
        </p>
        <h1 className="mt-1 text-3xl font-extrabold">{t.tituloLotes}</h1>
        <p className="mt-1 text-tinta/70">{t.fraseLotes}</p>
      </div>
      {rescatados.length > 0 && (
        <div className="tarjeta grid grid-cols-2 divide-x divide-regla">
          <div className="p-4">
            <p className="font-titular text-3xl font-extrabold tabular-nums">{Math.round(kilos)}</p>
            <p className="text-sm font-semibold text-tinta/70">{t.desviados}</p>
          </div>
          <div className="p-4">
            <p className="font-titular text-3xl font-extrabold tabular-nums">{bs(plata)}</p>
            <p className="text-sm font-semibold text-tinta/70">{t.paraCaseras}</p>
          </div>
        </div>
      )}
      {lotes.length === 0 ? (
        <div className="tarjeta p-6 text-center">
          <p className="text-tinta/70">{t.sinLotes}</p>
          <a href="#/" className="boton mt-4">
            {t.tomarFoto}
          </a>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {conSit.map(({ l, s }) => {
            const a = aviso[l.id];
            return (
              <TarjetaLote key={l.id} lote={l} ahora={ahora}>
                {s.estado === 'aceptado' && (
                  <label className="boton-claro w-full cursor-pointer">
                    <Camera className="size-5" aria-hidden />
                    {t.entregar}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void entregar(l, s, f);
                        e.target.value = '';
                      }}
                    />
                  </label>
                )}
                {a && (
                  <p role="status" className={a.ok ? 'text-sm font-semibold text-ok' : 'text-sm font-semibold text-alerta'}>
                    {a.ok ? t.coincide : t.noCoincide} ({Math.round(a.valor * 100)} %)
                  </p>
                )}
                {a && !a.ok && s.estado === 'aceptado' && (
                  <button className="boton-claro w-full" onClick={() => void marcarEntregado(l, s, a.valor)}>
                    {t.entregarIgual}
                  </button>
                )}
                {s.estado === 'entregado' && (
                  <p className="rounded-xl bg-ok-suave px-3 py-2 text-xs text-ok">
                    <span className="font-bold">{t.constancia}:</span> {kg(l.kilos)} · {t.producto(l.producto)} → {convenio(s.convenio)?.nombre} ·{' '}
                    {hora(l.creado)}
                    {l.entregadoCon !== undefined && ` · ${Math.round(l.entregadoCon * 100)} %`}
                  </p>
                )}
              </TarjetaLote>
            );
          })}
        </div>
      )}
    </div>
  );
}
