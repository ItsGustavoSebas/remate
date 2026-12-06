/**
 * Dónde está el puesto. La casera no tiene cuenta: el teléfono guarda su última ubicación (GPS, funciona sin internet)
 * y cada lote la lleva, para que el convenio sepa a qué puesto ir.
 * Bajo el techo del mercado el GPS puede errar decenas de metros: por eso el lote lleva también el número de puesto
 * y la precisión, que el convenio ve en el mapa.
 */
export interface Ubicacion {
  lat: number;
  lng: number;
  /** Radio de error en metros, según el teléfono. */
  precision: number;
  en: number;
}

const CLAVE = 'remate:ubicacion';
/** Una ubicación de más de 12 h no se usa (la casera pudo cambiar de puesto o de teléfono). */
const VENCE = 12 * 3600_000;

/**
 * Mercado Mayorista Nuevo Abasto, según OpenStreetMap: polígono «Abasto Sud» (way 540861435, unas 12 ha),
 * junto a un comercio etiquetado «Mercado Nuevo Abasto», en el octavo anillo cerca de la Doble Vía a La Guardia.
 * [SUPUESTO] Confirmar en la visita al mercado.
 */
export const MERCADO = { lat: -17.8498, lng: -63.231 };
export const CONTORNO_MERCADO: [number, number][] = [
  [-63.233569, -17.850197],
  [-63.232192, -17.849044],
  [-63.231785, -17.849361],
  [-63.23109, -17.848774],
  [-63.230213, -17.848013],
  [-63.229708, -17.848555],
  [-63.228338, -17.850134],
  [-63.22982, -17.851585],
  [-63.230621, -17.85138],
  [-63.233569, -17.850197],
];

export function ubicacionGuardada(): Ubicacion | null {
  try {
    const u = JSON.parse(localStorage.getItem(CLAVE) || 'null') as Ubicacion | null;
    return u && Date.now() - u.en < VENCE ? u : null;
  } catch {
    return null;
  }
}

/** Pide la ubicación sin trabar nada: si el teléfono no la da, queda la última guardada. */
export function actualizarUbicacion(espera = 15000): Promise<Ubicacion | null> {
  return new Promise((listo) => {
    if (!('geolocation' in navigator)) return listo(ubicacionGuardada());
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const u: Ubicacion = {
          lat: Number(p.coords.latitude.toFixed(6)),
          lng: Number(p.coords.longitude.toFixed(6)),
          precision: Math.round(p.coords.accuracy),
          en: Date.now(),
        };
        const previa = ubicacionGuardada();
        // Una lectura peor no pisa una buena y reciente.
        if (!previa || u.precision <= previa.precision * 1.5 || Date.now() - previa.en > 3600_000) localStorage.setItem(CLAVE, JSON.stringify(u));
        listo(ubicacionGuardada());
      },
      () => listo(ubicacionGuardada()),
      { enableHighAccuracy: true, timeout: espera, maximumAge: 5 * 60_000 },
    );
  });
}

/** Distancia en metros (fórmula del haversine). */
export function metros(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = 6371000;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}
