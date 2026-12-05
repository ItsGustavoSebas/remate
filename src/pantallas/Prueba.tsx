import { useEffect, useState } from 'react';
import type { Analisis } from '@/tipos';
import { analizar, cargarImagen, separar } from '@/vision/analizar';
import { aLienzo } from '@/vision/imagen';
import { contarEtapas, estimarKilos, fraccionDano, vidaUtil } from '@/reglas';
import { opciones, rutaDe } from '@/destino/ordenador';
import { FotoMarcada } from '@/componentes/FotoMarcada';

const FOTOS = ['/ejemplos/tomates.jpg', '/ejemplos/bananas.jpg', '/ejemplos/mandarinas.jpg'];

/** Banco de prueba del análisis: corre todas las fotos de ejemplo y muestra el resultado. */
export function Prueba() {
  const [res, setRes] = useState<(Analisis & { canvas: HTMLCanvasElement; src: string; mascara: string })[]>([]);
  useEffect(() => {
    void (async () => {
      const out = [];
      for (const src of FOTOS) {
        const img = await cargarImagen(src);
        const l = aLienzo(img, 480);
        const m = separar(l);
        const c = document.createElement('canvas');
        c.width = l.ancho;
        c.height = l.alto;
        const ctx = c.getContext('2d')!;
        const d = ctx.createImageData(l.ancho, l.alto);
        for (let i = 0; i < m.length; i++) {
          d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = m[i] ? 255 : 0;
          d.data[i * 4 + 3] = 255;
        }
        ctx.putImageData(d, 0, 0);
        out.push({ ...(await analizar(img)), src, mascara: c.toDataURL() });
      }
      setRes(out);
      document.title = 'listo';
    })();
  }, []);
  return (
    <div className="grid gap-4 p-4 md:grid-cols-3" id="prueba">
      {res.map((r) => {
        const c = contarEtapas(r.frutas);
        return (
          <div key={r.src} className="tarjeta p-3 text-sm">
            <FotoMarcada foto={r.canvas} ancho={r.ancho} alto={r.alto} frutas={r.frutas} />
            <img src={r.mascara} alt="" className="mt-2 w-full rounded-xl" />
            <pre className="mt-2 whitespace-pre-wrap">
              {JSON.stringify(
                {
                  src: r.src,
                  producto: r.producto,
                  frutas: r.frutas.length,
                  revisar: r.frutas.filter((f) => f.revisar).length,
                  dano: r.frutas.filter((f) => f.dano).length,
                  etapas: c,
                  vida: vidaUtil(c),
                  ruta: rutaDe(
                    opciones({ producto: r.producto, kilos: estimarKilos(r.producto, r.frutas.length), etapas: c, dano: fraccionDano(r.frutas), hora: 17 }, null),
                  ),
                  control: r.control,
                  ms: r.ms,
                },
                null,
                1,
              )}
            </pre>
          </div>
        );
      })}
    </div>
  );
}
