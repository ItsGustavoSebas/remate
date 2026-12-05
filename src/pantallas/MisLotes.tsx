import { useState } from 'react';
import { Camera } from 'lucide-react';
import { useIdioma } from '@/i18n';
import type { Lote } from '@/tipos';
import { guardarLote, useLotes } from '@/datos/almacen';
import { estadoEfectivo, useAhora } from '@/datos/tiempo';
import { TarjetaLote } from '@/componentes/TarjetaLote';
import { cargarImagen } from '@/vision/analizar';
import { parecido, UMBRAL_MISMO_LOTE } from '@/vision/entrega';
import { hablar } from '@/voz/voz';

export function MisLotes() {
  const { t, idioma } = useIdioma();
  const puesto = localStorage.getItem('remate:puesto') || '';
  const lotes = useLotes().filter((l) => l.puesto === puesto && Date.now() - l.creado < 24 * 3600_000);
  const ahora = useAhora();
  const [aviso, setAviso] = useState<Record<string, { ok: boolean; valor: number }>>({});

  const entregar = async (l: Lote, archivo: File) => {
    const [a, b] = await Promise.all([cargarImagen(l.foto), cargarImagen(URL.createObjectURL(archivo))]);
    const valor = parecido(a, b);
    const ok = valor >= UMBRAL_MISMO_LOTE;
    setAviso((v) => ({ ...v, [l.id]: { ok, valor } }));
    hablar(ok ? t.coincide : t.noCoincide, idioma);
    if (ok) await guardarLote({ ...l, estado: 'entregado', entregadoCon: valor });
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
      {lotes.length === 0 ? (
        <div className="tarjeta p-6 text-center">
          <p className="text-tinta/70">{t.sinLotes}</p>
          <a href="#/" className="boton mt-4">
            {t.tomarFoto}
          </a>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {lotes.map((l) => {
            const estado = estadoEfectivo(l, ahora);
            const a = aviso[l.id];
            return (
              <TarjetaLote key={l.id} lote={l} ahora={ahora}>
                {l.reservadoPor && <p className="text-sm font-semibold">{t.reservado}: {l.reservadoPor}</p>}
                {estado === 'reservado' && (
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
                        if (f) void entregar(l, f);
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
                {a && !a.ok && (
                  <button className="boton-claro w-full" onClick={() => void guardarLote({ ...l, estado: 'entregado', entregadoCon: a.valor })}>
                    {idioma === 'es' ? 'Entregar igual' : 'Deliver anyway'}
                  </button>
                )}
              </TarjetaLote>
            );
          })}
        </div>
      )}
    </div>
  );
}
