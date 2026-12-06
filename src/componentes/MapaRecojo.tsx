import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Map as MapaML, Marker } from 'maplibre-gl';
import { useIdioma } from '@/i18n';
import { kg } from '@/lib/utils';
import type { Lote } from '@/tipos';
import { CONTORNO_MERCADO, MERCADO } from '@/datos/ubicacion';

export interface Punto {
  lote: Lote;
  /** «recoger»: ya aceptado, hay que ir. «ofrecido»: le están ofreciendo el lote ahora. «entregado»: ya se recogió. */
  tipo: 'recoger' | 'ofrecido' | 'entregado';
}

/** Mapa libre (OpenStreetMap, sin clave), con los edificios en 3D. */
const ESTILO = 'https://tiles.openfreemap.org/styles/liberty';

/** MapLibre mueve el elemento con transform: la gota rotada va adentro para que no se pise. */
function pin(texto: string, tipo: Punto['tipo']) {
  const el = document.createElement('div');
  el.className = 'pin-recojo';
  el.dataset.tipo = tipo;
  el.setAttribute('aria-label', texto);
  const gota = document.createElement('div');
  const etiqueta = document.createElement('span');
  etiqueta.textContent = texto;
  gota.appendChild(etiqueta);
  el.appendChild(gota);
  return el;
}

/** Mapa del recojo: el mercado en 3D y un pin por puesto, con el número de puesto encima. */
export function MapaRecojo({ puntos, alto = 'h-80 sm:h-96', className }: { puntos: Punto[]; alto?: string; className?: string }) {
  const { t } = useIdioma();
  const caja = useRef<HTMLDivElement>(null);
  const mapa = useRef<MapaML | null>(null);
  const ml = useRef<typeof import('maplibre-gl') | null>(null);
  const marcas = useRef<Marker[]>([]);
  const [listo, setListo] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let vivo = true;
    void (async () => {
      try {
        const lib = await import('maplibre-gl');
        await import('maplibre-gl/dist/maplibre-gl.css');
        if (!vivo || !caja.current) return;
        ml.current = lib;
        const m = new lib.Map({
          container: caja.current,
          style: ESTILO,
          center: [MERCADO.lng, MERCADO.lat],
          zoom: 16.2,
          pitch: 58,
          bearing: -28,
          attributionControl: false,
          cooperativeGestures: true,
        });
        mapa.current = m;
        m.addControl(new lib.NavigationControl({ visualizePitch: true }), 'top-right');
        m.addControl(new lib.AttributionControl({ compact: true }), 'bottom-right');
        m.on('load', () => {
          m.addSource('mercado', {
            type: 'geojson',
            data: { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [CONTORNO_MERCADO] } },
          });
          m.addLayer({ id: 'mercado-fondo', type: 'fill', source: 'mercado', paint: { 'fill-color': '#c8833a', 'fill-opacity': 0.14 } });
          m.addLayer({ id: 'mercado-borde', type: 'line', source: 'mercado', paint: { 'line-color': '#5a3a22', 'line-width': 2.5, 'line-dasharray': [2, 1.5] } });
          // Los créditos quedan como una «i» que se abre al tocarla, para no tapar el mapa.
          caja.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
          if (vivo) setListo(true);
        });
        m.on('error', (e) => {
          // Un mosaico que falla no es grave; si no carga ni el estilo, avisamos.
          if (!m.isStyleLoaded() && String(e.error?.message ?? '').includes('style')) setError(true);
        });
      } catch {
        if (vivo) setError(true);
      }
    })();
    return () => {
      vivo = false;
      mapa.current?.remove();
      mapa.current = null;
    };
  }, []);

  useEffect(() => {
    const m = mapa.current;
    const lib = ml.current;
    if (!listo || !m || !lib) return;
    marcas.current.forEach((x) => x.remove());
    marcas.current = [];
    const conLugar = puntos.filter((p) => p.lote.ubicacion);
    const limites = new lib.LngLatBounds();
    for (const { lote, tipo } of conLugar) {
      const u = lote.ubicacion!;
      const popup = new lib.Popup({ offset: 28, closeButton: false }).setText(
        `${t.puesto} ${lote.puesto} · ${kg(lote.kilos)} ${t.producto(lote.producto)} · ±${u.precision} m`,
      );
      const marca = new lib.Marker({ element: pin(lote.puesto, tipo), anchor: 'bottom' }).setLngLat([u.lng, u.lat]).setPopup(popup).addTo(m);
      marcas.current.push(marca);
      limites.extend([u.lng, u.lat]);
    }
    if (conLugar.length) m.fitBounds(limites, { padding: 70, maxZoom: 17, pitch: 58, bearing: -28, duration: 900 });
  }, [listo, puntos, t]);

  if (error) return <p className="rounded-2xl bg-tinta/5 p-4 text-sm text-tinta/70">{t.mapaSinConexion}</p>;

  return (
    <div className={cn('relative overflow-hidden rounded-2xl border border-regla bg-[#e8e0d2]', className)}>
      <div ref={caja} className={`${alto} w-full`} role="region" aria-label={t.mapaRecojo} />
      <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1.5 text-xs font-semibold">
        <span className="flex items-center gap-1 rounded-full bg-hoja/95 px-2 py-1 shadow-sm">
          <i className="size-2.5 rounded-full bg-accion" aria-hidden /> {t.porRecoger}
        </span>
        <span className="flex items-center gap-1 rounded-full bg-hoja/95 px-2 py-1 shadow-sm">
          <i className="size-2.5 rounded-full border-2 border-accion bg-hoja" aria-hidden /> {t.teOfrecen}
        </span>
        {puntos.some((p) => p.tipo === 'entregado') && (
          <span className="flex items-center gap-1 rounded-full bg-hoja/95 px-2 py-1 shadow-sm">
            <i className="size-2.5 rounded-full bg-ok" aria-hidden /> {t.entregadoMapa}
          </span>
        )}
      </div>
    </div>
  );
}
